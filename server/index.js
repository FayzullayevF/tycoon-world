// Tycoon World server: statik UI + WebSocket o'yin + Telegram bot + keep-alive
import http from 'node:http';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { DailyGreeter } from './greet.js';
import { NewYear } from './newyear.js';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { createStore } from './db.js';
import { verifyInitData } from './auth.js';
import { Hub } from './hub.js';
import { TelegramBot, GROUP } from './telegram.js';
import { ImageService } from './images.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const PORT = Number(process.env.PORT || 3000);
const BOT_TOKEN = process.env.BOT_TOKEN || '';
const PUBLIC_URL = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
const DEV_MODE = process.env.DEV_MODE === '1' || !BOT_TOKEN; // tokensiz — brauzerda test rejimi
const ADMIN_USERNAMES = (process.env.ADMIN_USERNAMES || 'fatxullofayzullayev').split(',').map((s) => s.trim().replace(/^@/, '')).filter(Boolean);
const ADMIN_IDS = (process.env.ADMIN_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
// keep-alive faqat Render bepul tarifida kerak (boshqa hostinglarda server uxlamaydi)
const KEEPALIVE_MIN = Number(process.env.KEEPALIVE_MINUTES ?? (process.env.RENDER ? 10 : 0));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.json': 'application/json',
  '.webp': 'image/webp', '.woff2': 'font/woff2',
};

const store = await createStore();
let bot = null;
const APP_SHORT_NAME = process.env.APP_SHORT_NAME || '';
const PRICES = { m1: Number(process.env.VIP_PRICE_1M || 69), m3: Number(process.env.VIP_PRICE_3M || 199) };
const hub = new Hub({
  store, payments: null, adminUsernames: ADMIN_USERNAMES, adminIds: ADMIN_IDS, prices: PRICES,
  links: () => ({ bot: bot?.username || process.env.BOT_USERNAME || 'TycoonWorldBot', app: APP_SHORT_NAME, group: GROUP }),
});

if (BOT_TOKEN) {
  bot = new TelegramBot({ token: BOT_TOKEN, webAppUrl: PUBLIC_URL, store, onVip: (id) => hub.refreshUser(id), isAdmin: (u) => hub.isAdmin(u) });
  hub.payments = bot;
  bot.hub = hub;
  bot.migrateGems();
  hub.greeter = new DailyGreeter({ store, bot });
  bot.start();
} else {
  console.log('[bot] BOT_TOKEN yo\'q — bot o\'chiq, DEV rejim (brauzerda ?dev=Ism bilan kirish mumkin)');
}
// Yangi yil: tabrik (bot bo'lsa) va 1–10 yanvar sovg'asi
hub.newYear = new NewYear({ store, bot, hub });

const images = new ImageService(store);
hub.images = images;

// Telegram Mini Apps Analytics SDK (katalog reytingi uchun) — faqat Render'da TMA_ANALYTICS_TOKEN va TMA_ANALYTICS_APP qo'yilsa yoqiladi
const ANALYTICS = process.env.TMA_ANALYTICS_TOKEN && process.env.TMA_ANALYTICS_APP
  ? `<script defer src="https://tganalytics.xyz/index.js" onload='try{window.telegramAnalytics.init(${JSON.stringify({ token: process.env.TMA_ANALYTICS_TOKEN, appName: process.env.TMA_ANALYTICS_APP }).replace(/'/g, '&#39;')})}catch(e){}'></script>\n`
  : '';
let INDEX = null;
function indexHtml() {
  if (!INDEX || DEV_MODE) INDEX = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8').replace('<script type="module"', ANALYTICS + '<script type="module"');
  return INDEX;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/img')) return images.handle(req, res, url).catch(() => { res.writeHead(500); res.end(); });
  if (url.pathname === '/health') {
    const base = { ok: true, ...hub.stats(), db: store.kind, uptime: Math.round(process.uptime()), mem: Math.round(process.memoryUsage().rss / 1048576) };
    // ?db=1 — bazani ham tekshiradi (oddiy /health bazani uyg'otmaydi, Neon uxlay olsin)
    if (!url.searchParams.has('db') || !store.ping) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(base)); }
    return Promise.race([store.ping(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout 20s')), 20000))])
      .then((ms) => ({ ...base, dbOk: true, dbMs: ms }), (e) => ({ ...base, ok: false, dbOk: false, dbErr: String(e.message).slice(0, 200) }))
      .then((r) => { res.writeHead(r.ok ? 200 : 503, { 'content-type': 'application/json' }); res.end(JSON.stringify(r)); });
  }
  let file = decodeURIComponent(url.pathname);
  if (file === '/privacy' || file === '/terms') file += '.html';
  if (file === '/' || !path.extname(file)) file = '/index.html';
  if (file === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
    return res.end(indexHtml());
  }
  const full = path.normalize(path.join(PUBLIC_DIR, file));
  if (!full.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end(); }
  serveStatic(req, res, full);
});

// Statik fayllar: matnlar (js/css/svg/json) bir marta siqiladi (brotli/gzip) va xotirada turadi;
// ETag bilan telefon faylni qayta yuklamaydi (304). Rasmlar siqilmaydi, faqat ETag.
const TEXT = new Set(['.js', '.css', '.svg', '.json', '.html', '.txt', '.webmanifest']);
const SCACHE = new Map();
function staticEntry(full, cb) {
  fs.stat(full, (err, st) => {
    if (err || !st.isFile()) return cb(null);
    const key = `${st.size}-${st.mtimeMs}`;
    const c = SCACHE.get(full);
    if (c && c.key === key) return cb(c);
    const ext = path.extname(full);
    const e = { key, ext, etag: `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`, size: st.size };
    if (!TEXT.has(ext) || DEV_MODE) { SCACHE.set(full, e); return cb(e); }
    fs.readFile(full, (err2, data) => {
      if (err2) return cb(null);
      e.etag = `"${crypto.createHash('sha1').update(data).digest('base64url').slice(0, 16)}"`;
      e.raw = data;
      e.br = zlib.brotliCompressSync(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } });
      e.gz = zlib.gzipSync(data, { level: 9 });
      SCACHE.set(full, e); cb(e);
    });
  });
}
function serveStatic(req, res, full) {
  staticEntry(full, (e) => {
    if (!e) { res.writeHead(404); return res.end('Not found'); }
    const h = { 'content-type': MIME[e.ext] || 'application/octet-stream', etag: e.etag, vary: 'accept-encoding',
      'cache-control': TEXT.has(e.ext) ? 'no-cache' : 'public, max-age=86400' };
    if (req.headers['if-none-match'] === e.etag) { res.writeHead(304, h); return res.end(); }
    if (e.raw) {
      const ae = String(req.headers['accept-encoding'] || '');
      const body = /\bbr\b/.test(ae) ? (h['content-encoding'] = 'br', e.br) : /gzip/.test(ae) ? (h['content-encoding'] = 'gzip', e.gz) : e.raw;
      h['content-length'] = body.length;
      res.writeHead(200, h); return res.end(body);
    }
    h['content-length'] = e.size;
    res.writeHead(200, h);
    fs.createReadStream(full).on('error', () => res.destroy()).pipe(res);
  });
}

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 1536 * 1024 });

wss.on('connection', async (ws, req) => {
  const url = new URL(req.url, 'http://x');
  let user = verifyInitData(url.searchParams.get('tg') || '', BOT_TOKEN);
  if (!user && DEV_MODE && url.searchParams.get('dev')) {
    const name = url.searchParams.get('dev').slice(0, 20);
    user = { id: 'dev_' + name.toLowerCase().replace(/[^a-z0-9]/g, ''), name, username: name.toLowerCase(), photo_url: null, lang: url.searchParams.get('lang') || null };
  }
  if (!user) {
    const tg = url.searchParams.get('tg') || '';
    console.warn(`[ws] auth rad etildi: initData ${tg ? tg.length + ' belgi' : 'yo\'q'}, hash ${/hash=/.test(tg) ? 'bor' : 'yo\'q'}, token ${BOT_TOKEN ? 'bor' : 'yo\'q'}`);
    ws.send(JSON.stringify({ t: 'error', code: 'auth' })); return ws.close(4001, 'auth');
  }
  // Taklif havolasi: startapp=ref_123 (initData ichida) yoki ?ref=ref_123
  const ref = [user.start, url.searchParams.get('ref')].find((x) => /^ref_[A-Za-z0-9_]+$/.test(x || '')) || null;
  user.ref = ref;
  // Reklama havolasi: startapp=ad_kanal1
  user.ad = [user.start, url.searchParams.get('ad')].find((x) => /^ad_[A-Za-z0-9_]{1,32}$/.test(x || '')) || null;

  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  let ready = false;
  const early = [];
  ws.on('message', (buf) => {
    let msg;
    try { msg = JSON.parse(buf.toString()); } catch { return; }
    if (!ready) return early.push(msg);
    hub.handle(ws.userId, msg).catch((e) => console.error('[ws] handle', e));
  });
  ws.on('close', () => hub.disconnect(ws));
  try {
    if (!(await hub.connect(ws, user))) return console.warn(`[ws] ${user.id} ulanmadi (hub rad etdi)`);
    ready = true;
    console.log(`[ws] + ${user.id} (${user.name})`);
    for (const m of early) await hub.handle(ws.userId, m);
  } catch (e) {
    console.error('[ws] connect', e);
    ws.close(1011, String(e.message || 'server').slice(0, 100));
  }
});

// O'lik ulanishlarni tozalash
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 30_000);

// Keep-alive: Render bepul tarifida server 15 daqiqa so'rov bo'lmasa uxlaydi. O'zimizga har 10 daqiqada so'rov yuboramiz.
if (PUBLIC_URL && KEEPALIVE_MIN > 0) {
  setInterval(() => {
    fetch(PUBLIC_URL + '/health').then((r) => r.text()).catch((e) => console.error('[keepalive]', e.message));
  }, KEEPALIVE_MIN * 60_000);
  console.log(`[keepalive] har ${KEEPALIVE_MIN} daqiqada ${PUBLIC_URL}/health`);
}

server.listen(PORT, () => console.log(`[server] http://localhost:${PORT} (dev=${DEV_MODE})`));

const shutdown = () => { hub.stop(); server.close(); process.exit(0); };
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Ishga tushganda js/css'ni oldindan siqib qo'yamiz — birinchi o'yinchi kutib qolmasin
setTimeout(() => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? walk(path.join(d, x.name)) : [path.join(d, x.name)]));
  try {
    const files = walk(PUBLIC_DIR).filter((f) => ['.js', '.css', '.svg'].includes(path.extname(f)));
    let i = 0;
    const next = () => { if (i < files.length) staticEntry(files[i++], () => setImmediate(next)); };
    next();
  } catch (e) { console.error('[static] warm', e.message); }
}, 1500);
