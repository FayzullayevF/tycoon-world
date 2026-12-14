// Joylarning fotosuratlari.
// 1) Admin o'zi yuklagan rasm (admin panel → Rasmlar) — eng ustun
// 2) Bo'lmasa Wikipedia'dan avtomatik topiladi. Wikimedia faqat STANDART o'lchamlarga ruxsat beradi
//    (250, 330, 500, 960 ...), shuning uchun 250 (katak) va 500 (kartochka) so'raymiz.
// Rasm baytlari bazaga saqlanadi va o'zimizning serverdan tarqatiladi (/api/img).
import { imageQuery } from './maps.js';

const UA = 'TycoonWorldGame/1.2 (Telegram mini app; https://github.com/FayzullayevF/tycoon-world)';
const SIZE = { s: 250, l: 500 };
const NEG_TTL = 3 * 3600_000;

export class ImageService {
  constructor(store) {
    this.store = store;
    this.mem = new Map();      // key -> { mime, s, l } | { miss: at }
    this.pending = new Map();  // key -> Promise
    this.running = 0;
    this.waiters = [];
    this.lastError = new Map();
  }

  async slot() {
    if (this.running < 2) { this.running++; return; }
    await new Promise((r) => this.waiters.push(r));
    this.running++;
  }
  release() { this.running--; const w = this.waiters.shift(); if (w) w(); }

  async get(mapId, idx) {
    const key = `${mapId}:${idx}`;
    const hit = this.mem.get(key);
    if (hit && !hit.miss) return hit;
    if (hit?.miss && Date.now() - hit.miss < NEG_TTL) return null;
    if (this.pending.has(key)) return this.pending.get(key);
    const p = (async () => {
      try {
        let img = await this.store.getImageData(key);
        if (!img) {
          await this.slot();
          try { img = await this.fromWiki(mapId, idx); } finally { this.release(); }
          if (img) await this.store.setImageData(key, img);
        }
        if (img) { this.mem.set(key, img); return img; }
        this.mem.set(key, { miss: Date.now() });
        return null;
      } catch (e) {
        this.lastError.set(key, e.message);
        console.error('[img]', key, e.message);
        this.mem.set(key, { miss: Date.now() - NEG_TTL + 10 * 60_000 }); // xato bo'lsa 10 daqiqadan keyin qayta urinish
        return null;
      } finally {
        this.pending.delete(key);
      }
    })();
    this.pending.set(key, p);
    return p;
  }

  async search(mapId, idx) {
    const q = imageQuery(mapId, idx);
    if (!q) return null;
    const api = `https://${q.wiki}.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=5`
      + `&gsrsearch=${encodeURIComponent(q.q)}&prop=pageimages&piprop=thumbnail|name&pithumbsize=${SIZE.l}`;
    const res = await fetch(api, { headers: { 'user-agent': UA, 'api-user-agent': UA }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`wiki api ${res.status}`);
    const j = await res.json();
    const pages = Object.values(j?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
    const page = pages.find((p) => p.thumbnail?.source && !/\.(svg|gif)/i.test(p.pageimage || p.thumbnail.source));
    return page ? { query: q.q, title: page.title, url: page.thumbnail.source } : { query: q.q, title: null, url: null };
  }

  async download(url) {
    const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`download ${res.status} ${url}`);
    return { mime: res.headers.get('content-type') || 'image/jpeg', buf: Buffer.from(await res.arrayBuffer()) };
  }

  // Thumb URL: .../thumb/a/ab/File.jpg/500px-File.jpg  -> 250px varianti
  static withWidth(url, px) { return url.replace(/\/(\d+)px-/, `/${px}px-`); }

  async fromWiki(mapId, idx) {
    const found = await this.search(mapId, idx);
    if (!found?.url) return null;
    const l = await this.download(found.url);
    let s = l;
    const small = ImageService.withWidth(found.url, SIZE.s);
    if (small !== found.url) { try { s = await this.download(small); } catch { s = l; } }
    return { mime: l.mime, l: l.buf, s: s.buf, source: 'wiki', url: found.url };
  }

  // Admin yuklagan rasm (klientda kichraytirilgan JPEG, base64)
  async setCustom(mapId, idx, lB64, sB64) {
    const key = `${mapId}:${idx}`;
    const l = Buffer.from(String(lB64).replace(/^data:[^,]+,/, ''), 'base64');
    const s = sB64 ? Buffer.from(String(sB64).replace(/^data:[^,]+,/, ''), 'base64') : l;
    if (l.length < 500 || l.length > 900_000) throw new Error('bad image');
    const img = { mime: 'image/jpeg', l, s, source: 'admin', url: null };
    await this.store.setImageData(key, img);
    this.mem.set(key, img);
  }

  async reset(mapId, idx) {
    const key = `${mapId}:${idx}`;
    await this.store.deleteImage(key);
    this.mem.delete(key);
    this.lastError.delete(key);
  }

  async status(mapId) {
    const rows = await this.store.listImages(`${mapId}:`);
    const map = {};
    for (const r of rows) map[r.key.split(':')[1]] = r.source;
    return map;
  }

  async handle(req, res, url) {
    if (url.pathname === '/api/img/debug') {
      const m = url.searchParams.get('m') || 'uz';
      const c = Number(url.searchParams.get('c') || 15);
      let out;
      try { out = { ok: true, ...(await this.search(m, c)) }; } catch (e) { out = { ok: false, error: e.message }; }
      out.cached = !!(await this.store.getImageData(`${m}:${c}`));
      out.lastError = this.lastError.get(`${m}:${c}`) || null;
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify(out, null, 2));
    }
    const m = url.searchParams.get('m');
    const c = Number(url.searchParams.get('c'));
    const s = url.searchParams.get('s') === 's' ? 's' : 'l';
    if (!m || !/^[a-z0-9]+$/.test(m) || !Number.isInteger(c) || c < 0 || c > 23) { res.writeHead(400); return res.end(); }
    const img = await this.get(m, c);
    if (!img) { res.writeHead(404, { 'cache-control': 'public, max-age=600' }); return res.end(); }
    const buf = img[s] || img.l;
    res.writeHead(200, { 'content-type': img.mime || 'image/jpeg', 'content-length': buf.length, 'cache-control': 'public, max-age=604800' });
    res.end(buf);
  }
}
