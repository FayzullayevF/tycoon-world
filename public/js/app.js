// Tycoon World — klient. Server hamma narsani hisoblaydi, bu yerda faqat chizish va tugmalar.
import { t, setLang, getLang } from './i18n.js';
import { BOARD, GROUP_COLORS, POS, RENT_MULT, houseCost, baseRent, cellName, dieHtml, skinSvg } from './board.js';

const tg = window.Telegram?.WebApp;
const $app = document.getElementById('app');
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* */ } },
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Number(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const haptic = (k = 'light') => { try { tg?.HapticFeedback?.impactOccurred(k); } catch { /* */ } };
const notify = (k = 'success') => { try { tg?.HapticFeedback?.notificationOccurred(k); } catch { /* */ } };

const ICON = {
  back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
  gem: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F5B942" stroke-width="2.2" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z"/></svg>',
  home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 10l9-7 9 7v11H3z"/></svg>',
  bag: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 7h12l-1 14H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  cup: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/></svg>',
  user: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  friends: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2BC48A" stroke-width="2" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/></svg>',
  lock: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4FB3E8" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  crown: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#F5B942" stroke-width="2" aria-hidden="true"><path d="M2 18h20M4 18l-1-11 5 4 4-7 4 7 5-4-1 11"/></svg>',
  globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F2F4FA" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  check: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F5B942" stroke-width="2.6" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  props: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6"/></svg>',
  smile: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>',
  flag: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 21V4h11l-2 4 2 4H5"/></svg>',
  clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9AA3BD" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>',
  trophy: '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#F5B942" stroke-width="1.6" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>',
};

// ---------------- holat ----------------
const S = {
  conn: false, everConnected: false, me: null, maps: [], skins: [], reactions: { free: [], vip: [] }, colors: [], prices: { m1: 69, m3: 199 }, links: {},
  screen: 'home', selMap: ls.get('tw_map') || 'uz', room: null, game: null, queue: false, top: null,
  sheet: null, log: [], disp: null, rollAnim: false, clockOff: 0, pendingCode: null, shopTab: 'skins',
};
let ws = null, retry = 0;

const mapById = (id) => S.maps.find((m) => m.id === id) || S.maps[0];
const myIdx = () => (S.game ? S.game.players.findIndex((p) => p.id === S.me?.id) : -1);
const isMyTurn = () => S.game && S.game.phase !== 'over' && S.game.turn === myIdx();

function send(msg) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); }

function connect() {
  const qs = new URLSearchParams(location.search);
  const p = new URLSearchParams();
  if (tg?.initData) p.set('tg', tg.initData);
  else {
    let dev = qs.get('dev') || ls.get('tw_dev');
    if (!dev) { dev = 'Guest' + Math.floor(Math.random() * 9000 + 1000); }
    ls.set('tw_dev', dev);
    p.set('dev', dev);
    if (qs.get('lang')) p.set('lang', qs.get('lang'));
  }
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?${p}`);
  ws.onopen = () => { S.conn = true; S.everConnected = true; retry = 0; render(); };
  ws.onmessage = (e) => { try { onMsg(JSON.parse(e.data)); } catch (err) { console.error(err); } };
  ws.onclose = (e) => {
    S.conn = false; render();
    if (e.code === 4001) return;
    setTimeout(connect, Math.min(800 * 2 ** retry++, 8000));
  };
}

function onMsg(m) {
  switch (m.t) {
    case 'hello':
      Object.assign(S, { maps: m.maps, skins: m.skins, reactions: m.reactions, colors: m.colors, prices: m.prices || S.prices, links: m.links || {}, skinPrice: m.skinPrice });
      if (!S.maps.some((x) => x.id === S.selMap)) S.selMap = 'uz';
      if (S.pendingCode) { send({ t: 'join', code: S.pendingCode }); S.pendingCode = null; }
      break;
    case 'me': {
      const first = !S.me;
      S.me = m.me;
      if (first || S.me.lang !== getLang()) setLang(S.me.lang || tg?.initDataUnsafe?.user?.language_code || navigator.language);
      if (!S.me.vip && mapById(S.selMap)?.vip) S.selMap = 'uz';
      break;
    }
    case 'room':
      S.room = m.room;
      if (!m.room) { S.game = null; S.disp = null; S.log = []; S.sheet = null; }
      if (m.room && m.room.status === 'lobby') { S.game = null; S.disp = null; S.log = []; }
      break;
    case 'game': return onGame(m.state, m.events || []);
    case 'queue': S.queue = m.on; break;
    case 'top': S.top = m.list; break;
    case 'error': toast(t('errors.' + m.code), true); if (m.code === 'money') notify('error'); break;
    case 'invoice':
      if (tg?.openInvoice) tg.openInvoice(m.link, (status) => { if (status === 'paid') { toast(t('paid')); notify(); } });
      else window.open(m.link, '_blank');
      return;
    case 'react': return showBubble(m.p, m.e);
    default: return;
  }
  render();
}

// ---------------- o'yin hodisalari ----------------
function evText(e, st) {
  const P = (i) => (i == null ? '' : esc(st.players[i]?.name || '?'));
  const map = mapById(st.mapId);
  const C = (i) => esc(cellName(map, i));
  switch (e.k) {
    case 'roll': return t('ev.roll', { p: P(e.p), d: `${e.d[0]}+${e.d[1]}` });
    case 'money': return e.r === 'start' ? t('ev.start', { p: P(e.p), a: fmt(e.a) }) : t('ev.getCard', { p: P(e.p), a: fmt(e.a) });
    case 'pay':
      if (e.r?.t === 'rent') return t('ev.rent', { p: P(e.p), to: P(e.to), a: fmt(e.a), c: C(e.r.c) });
      if (e.r?.t === 'tax') return t('ev.tax', { p: P(e.p), a: fmt(e.a) });
      return t('ev.payCard', { p: P(e.p), a: fmt(e.a) });
    case 'buy': case 'skip': case 'build': case 'mortgage': case 'unmortgage': case 'sellHouse':
      return t('ev.' + e.k, { p: P(e.p), c: C(e.c), a: fmt(e.a) });
    case 'jail': case 'jailOut': case 'bankrupt': case 'auto': return t('ev.' + e.k, { p: P(e.p) });
    case 'card': return t('ev.card', { p: P(e.p), card: cardText(e.card, map) });
    default: return null;
  }
}
const cardText = (id, map) => t('cards.' + id, { c21: esc(cellName(map, 21)), c13: esc(cellName(map, 13)) });

let animQ = Promise.resolve();
function onGame(state, events) {
  const prevTurn = S.game?.turn;
  const first = !S.game || !S.disp || S.disp.length !== state.players.length;
  S.game = state;
  S.clockOff = state.serverNow - Date.now();
  if (first) S.disp = state.players.map((p) => p.pos);
  const me = myIdx();
  for (const e of events) {
    const line = evText(e, state);
    if (line) S.log.unshift(line);
    if (e.k === 'roll') { S.rollAnim = true; if (e.p === me) haptic('medium'); }
    if (e.k === 'move') {
      const { p, from, to, steps } = e;
      animQ = animQ.then(() => animateMove(p, from, to, steps));
    }
    if (e.k === 'card' && e.p === me) toast(cardText(e.card, mapById(state.mapId)));
    if (e.k === 'pay' && e.r?.t === 'rent' && (e.p === me || e.to === me)) notify(e.p === me ? 'warning' : 'success');
  }
  S.log = S.log.slice(0, 4);
  if (state.phase !== 'buy' && S.sheet?.type === 'buy') S.sheet = null;
  if (isMyTurn() && prevTurn !== state.turn) notify();
  animQ = animQ.then(() => {
    // yakuniy sinxronlash (turma, kartalar va h.k.)
    if (S.game === state) { S.disp = state.players.map((p) => p.pos); placeTokens(); }
  });
  render();
  if (S.rollAnim) setTimeout(() => { S.rollAnim = false; }, 600);
}

async function animateMove(p, from, to, steps) {
  if (!S.disp) return;
  if (steps > 0 && steps <= 24) {
    for (let i = 1; i <= steps; i++) {
      S.disp[p] = (from + i) % 24;
      placeTokens(p);
      await sleep(140);
    }
  } else {
    S.disp[p] = to; placeTokens(); await sleep(180);
  }
}

function placeTokens(hopIdx) {
  const layer = document.querySelector('.tokens');
  if (!layer || !S.game) return;
  const me = myIdx();
  const groups = {};
  S.game.players.forEach((pl, i) => { if (!pl.bankrupt) (groups[S.disp[i]] ||= []).push(i); });
  S.game.players.forEach((pl, i) => {
    let el = layer.querySelector(`[data-p="${i}"]`);
    if (pl.bankrupt) { el?.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.className = 'token' + (i === me ? ' me' : '');
      el.dataset.p = i;
      el.style.background = pl.color;
      el.innerHTML = skinSvg(pl.skin);
      layer.appendChild(el);
    }
    const pos = S.disp[i];
    const [r, c] = POS[pos];
    const g = groups[pos];
    const k = g.indexOf(i), n = g.length;
    const off = n > 1 ? (k - (n - 1) / 2) * 7 : 0;
    el.style.left = `calc(${((c - 0.5) / 7) * 100}% + ${off}px)`;
    el.style.top = `calc(${((r - 0.5) / 7) * 100}% + ${n > 1 ? (k % 2 ? 4 : -4) : 4}px)`;
    if (hopIdx === i) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }
  });
}

function showBubble(p, e) {
  const el = document.querySelector(`.g-pl[data-p="${p}"]`);
  if (!el) return;
  const b = document.createElement('div');
  b.className = 'bubble'; b.textContent = e;
  el.appendChild(b);
  setTimeout(() => b.remove(), 2000);
}

let toastTimer;
function toast(text, err = false) {
  document.querySelector('.toast')?.remove();
  const d = document.createElement('div');
  d.className = 'toast' + (err ? ' err' : '');
  d.innerHTML = text;
  document.body.appendChild(d);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => d.remove(), 2600);
}

// ---------------- umumiy qismlar ----------------
function avatar(u, size = 44, color) {
  const letter = esc((u?.name || '?').trim()[0] || '?').toUpperCase();
  const st = `width:${size}px;height:${size}px;${color ? `background:${color};color:#0E1324;` : ''}`;
  if (u?.photo_url) return `<div class="avatar" style="${st}"><img src="${esc(u.photo_url)}" alt=""></div>`;
  return `<div class="avatar" style="${st}">${letter}</div>`;
}
const diamondPill = () => `<div class="pill">${ICON.gem}${fmt(S.me?.diamonds)}</div>`;
const flag = (m, size = 44) => `<div class="flag" style="background:${m.color};width:${size}px;height:${size}px">${m.vip ? ICON.globe : esc(m.code)}</div>`;

function nav(on) {
  const it = (id, icon, label) => `<button class="${on === id ? 'on' : ''}" data-nav="${id}">${icon}${label}</button>`;
  return `<nav class="nav">${it('home', ICON.home, t('navPlay'))}${it('shop', ICON.bag, t('navShop'))}${it('top', ICON.cup, t('navTop'))}${it('profile', ICON.user, t('navProfile'))}</nav>`;
}

// ---------------- ekranlar ----------------
function homeView() {
  const m = mapById(S.selMap);
  const me = S.me;
  return `<div class="screen">
    <div class="pad row" style="padding-top:18px">
      ${avatar(me, 48)}
      <div class="grow"><div style="font-weight:800;font-size:16px">${esc(me.name)} ${me.vip ? '<span class="badge-vip">VIP</span>' : ''}</div>
      <div class="muted" style="font-size:13px">${t('rating')} ${me.rating}</div></div>
      ${diamondPill()}
    </div>
    <div class="pad" style="padding-top:22px">
      <div class="hero">Tycoon<br><span style="color:var(--gold)">World</span></div>
      <div class="muted" style="font-size:14px;margin-top:8px">${t('tagline')}</div>
    </div>
    <div class="pad" style="margin-top:16px">
      <div class="card row" style="padding:14px 16px">
        ${flag(m)}
        <div class="grow"><div class="muted" style="font-size:12px">${t('map')}</div>
          <div style="font-weight:800;font-size:16px">${esc(m.name[getLang()] || m.name.en)}</div>
          <div class="muted" style="font-size:12px">${m.cities.map(esc).join(' · ')}</div></div>
        <button style="background:none;color:var(--gold);font-weight:800;font-size:14px;padding:12px 4px" data-go="map">${t('change')}</button>
      </div>
    </div>
    <div class="pad col" style="gap:12px;margin-top:14px">
      <button class="quick" data-act="quick"><b>${t('quick')}</b><span style="font-size:13px;font-weight:700">${t('quickSub')}</span></button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <button class="tile" data-act="create">${ICON.friends}<span style="font-weight:800;font-size:15px">${t('friends')}</span><span class="muted" style="font-size:12px">${t('friendsSub')}</span></button>
        <button class="tile" data-act="codeSheet">${ICON.lock}<span style="font-weight:800;font-size:15px">${t('byCode')}</span><span class="muted" style="font-size:12px">${t('byCodeSub')}</span></button>
      </div>
    </div>
    ${me.vip ? '' : `<div class="pad" style="margin-top:14px"><button class="vip-banner row" style="width:100%;text-align:left;color:inherit" data-nav="shop">
      ${ICON.crown}<div class="grow"><div style="font-weight:800;font-size:14px">${t('vipBanner')}</div><div style="font-size:12px;color:#B9AEDB">${t('from', { n: S.prices.m1 })}</div></div>
      <span style="color:var(--gold);font-weight:800;font-size:14px">${t('see')}</span></button></div>`}
    <div style="flex:1"></div>
  </div>${nav('home')}`;
}

function mapView() {
  const lang = getLang();
  const m = mapById(S.selMap);
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-go="home" aria-label="back">${ICON.back}</button><h1 class="h1">${t('chooseMap')}</h1></div>
    <div class="pad muted" style="font-size:13px;padding-top:4px;padding-bottom:12px">${t('mapHint')}</div>
    <div class="pad col" style="gap:10px">
      ${S.maps.map((x) => `<button class="map-item ${x.id === S.selMap ? 'sel' : ''} ${x.vip ? 'vipm' : ''}" data-map="${x.id}" style="color:inherit">
        ${flag(x, 40)}
        <div class="grow"><div style="font-weight:800;font-size:15px">${esc(x.name[lang] || x.name.en)}</div><div class="muted" style="font-size:12px">${x.cities.map(esc).join(' · ')}</div></div>
        ${x.id === S.selMap ? ICON.check : x.vip && !S.me.vip ? '<span class="badge-vip">VIP</span>' : ''}
      </button>`).join('')}
    </div>
    <div class="pad" style="padding-top:18px;padding-bottom:8px;font-weight:800;font-size:14px">${t('placesOn', { m: esc(m.name[lang] || m.name.en) })}</div>
    <div class="pad" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
      ${m.cities.map((c, ci) => `<div class="city"><div style="font-weight:800;font-size:13px">${esc(c)}</div>
        <div style="display:flex;gap:4px"><span class="strip" style="background:${GROUP_COLORS[ci * 2]}"></span><span class="strip" style="background:${GROUP_COLORS[ci * 2 + 1]}"></span></div>
        <small>${[...m.groups[ci * 2], ...m.groups[ci * 2 + 1]].map(esc).join('<br>')}</small></div>`).join('')}
    </div>
    <div class="pad muted" style="font-size:11px;padding-top:8px">+ 4 ${t('transport')}: ${m.rails.map(esc).join(' · ')}</div>
    <div style="flex:1"></div>
    <div class="pad" style="padding-top:12px"><button class="btn gold" data-go="home">${t('pickMap')}</button></div>
  </div>`;
}

function roomView() {
  const r = S.room;
  const lang = getLang();
  const m = mapById(r.mapId);
  const host = r.hostId === S.me.id;
  const seats = [];
  for (let i = 0; i < r.max; i++) {
    const p = r.players[i];
    if (p) {
      seats.push(`<div class="seat">${avatar(p, 40, ['#E5484D', '#2BC48A', '#F5B942', '#4FB3E8', '#A06CF0', '#F08A24'][i])}
        <div class="grow"><div style="font-weight:800;font-size:14px">${esc(p.name)} ${p.vip ? '<span style="color:var(--gold);font-size:11px">VIP</span>' : ''}</div>
        <div class="muted" style="font-size:12px">${p.id === r.hostId ? t('host') + ' · ' : ''}${p.isBot ? t('bot') : p.rating}</div></div>
        ${host && p.id !== S.me.id ? `<button class="icon-btn" data-kick="${esc(p.id)}" aria-label="kick" style="color:var(--muted)">${ICON.close}</button>` : ''}
      </div>`);
    } else if (i < Math.max(4, r.players.length + 1)) {
      seats.push(`<div class="seat empty"><div class="avatar" style="width:40px;height:40px;background:none;border:2px dashed var(--line)"></div>
        <div class="grow muted" style="font-size:13px">${t('emptySeat')}</div>
        ${host ? `<button class="btn sm ghost" data-act="addBot">${t('addBot')}</button>` : ''}</div>`);
    }
  }
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-act="leave" aria-label="leave">${ICON.back}</button>
      <h1 class="h1 grow">${t('room')}</h1>
      <button class="pill" style="margin-right:8px;font-size:12px" ${host ? 'data-act="roomMap"' : ''}>${esc(m.name[lang] || m.name.en)}</button></div>
    <div class="pad" style="margin-top:12px"><div class="code-box">
      <div class="muted" style="font-size:12px;font-weight:700">${t('roomCode')}</div>
      <div class="code">${esc(r.code)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn" style="height:44px;font-size:14px;background:var(--bg)" data-act="copy">${t('copy')}</button>
        <button class="btn tg" style="height:44px;font-size:14px" data-act="share">${t('shareTg')}</button>
      </div></div></div>
    <div class="pad row" style="justify-content:space-between;padding-top:16px;padding-bottom:8px"><b style="font-size:15px">${t('players')}</b><span class="muted" style="font-size:13px">${r.players.length} / ${r.max}</span></div>
    <div class="pad col" style="gap:8px">${seats.join('')}</div>
    <div class="pad" style="padding-top:14px;padding-bottom:8px;font-weight:800;font-size:15px">${t('settings')}</div>
    <div class="pad"><div class="card">
      <div class="kv"><span class="muted">${t('startMoney')}</span><b>1 500</b></div>
      <div class="kv"><span class="muted">${t('gameTime')}</span><b>20 ${t('min')}</b></div>
      <div class="kv"><span class="muted">${t('turnTime')}</span><b>30 ${t('sec')}</b></div>
    </div></div>
    <div style="flex:1"></div>
    <div class="pad" style="padding-top:12px">
      ${host ? `<button class="btn gold" data-act="start" ${r.players.length < 2 ? 'disabled' : ''}>${t('start')}</button>` : ''}
      <div class="muted" style="text-align:center;font-size:12px;margin-top:8px">${host ? (r.players.length < 2 ? t('need2') : '') : t('waitHost')}</div>
    </div>
  </div>`;
}

function cellHtml(idx, g, map) {
  const c = BOARD[idx];
  const [r, col] = POS[idx];
  const pr = g.props[idx];
  const style = `grid-row:${r};grid-column:${col}`;
  const hl = g.pending?.cell === idx ? ' hl' : '';
  let inner = '';
  let cls = 'cell';
  if (['start', 'jail', 'free', 'gotojail'].includes(c.kind)) {
    cls += ' corner';
    const label = c.kind === 'gotojail' ? `${t('cells.gotojail')}<br>${t('cells.gotojail2')}` : t('cells.' + c.kind);
    inner = `<span class="ccorner">${label}</span>${c.kind === 'start' ? '<span class="cp" style="color:var(--text);font-weight:800">+200</span>' : ''}`;
  } else if (c.kind === 'chance' || c.kind === 'tax') {
    inner = `<span class="cbig" style="color:${c.kind === 'chance' ? 'var(--green)' : 'var(--red)'}">${c.kind === 'chance' ? '?' : '%'}</span><span class="cp">${t('cells.' + c.kind)}</span>`;
  } else {
    const strip = c.kind === 'rail' ? '#9AA3BD' : GROUP_COLORS[c.g];
    inner = `<span class="cs" style="background:${strip}"></span>`;
    if (c.kind === 'rail') inner += '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#9AA3BD" stroke-width="2.4" aria-hidden="true" style="margin-top:6px"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M8 21l2-4M16 21l-2-4M5 11h14"/></svg>';
    inner += `<span class="cn">${esc(cellName(map, idx))}</span><span class="cp">${c.price}</span>`;
    if (pr) {
      inner += `<span class="own" style="background:${g.players[pr.owner]?.color}"></span>`;
      if (pr.houses) inner += `<span class="hs">${Array.from({ length: pr.houses }, (_, k) => `<i class="${pr.houses === 3 && k === 2 ? 'hotel' : ''}"></i>`).join('')}</span>`;
      if (pr.mortgaged) cls += ' mort';
    }
  }
  return `<div class="${cls}${hl}" style="${style}" data-cell="${idx}">${inner}</div>`;
}

function centerHtml(g) {
  const cur = g.players[g.turn];
  const mine = isMyTurn();
  const me = g.players[myIdx()];
  const dice = `<div class="dice">${dieHtml(g.dice[0], S.rollAnim ? 'roll' : '')}${dieHtml(g.dice[1], S.rollAnim ? 'roll' : '')}</div>`;
  let actions = '';
  if (mine && g.phase === 'roll') {
    if (me.inJail) {
      actions = `<div class="muted" style="font-size:11px">${t('inJail')}</div><button class="btn gold act" data-g="roll">${t('roll')}</button>
        <div class="act2"><button class="btn" data-g="payJail">${t('pay50')}</button>${me.jailFree ? `<button class="btn" data-g="jailCard">${t('useCard')}</button>` : ''}</div>`;
    } else actions = `<button class="btn gold act" data-g="roll">${t('roll')}</button>`;
  } else if (mine && g.phase === 'end') {
    actions = `<button class="btn green act" data-g="end">${t('endTurn')}</button>`;
  } else if (mine && g.phase === 'buy') {
    actions = `<button class="btn gold act" data-act="openBuy">${t('buyFor', { n: BOARD[g.pending.cell].price })}</button>`;
  }
  if (me?.bankrupt) {
    return `<div class="center"><div style="font-weight:800;font-size:15px;color:#FF7A7E">${t('bankruptL')}</div>
      <div class="muted" style="font-size:12px">${t('turnOf')} <span style="color:${cur.color}">${esc(cur.name)}</span></div>${dice}
      <button class="btn act" data-act="leave">${t('leave')}</button></div>`;
  }
  return `<div class="center">
    <div class="who">${t('turnOf')} <span style="color:${cur.color}">${mine ? t('you') : esc(cur.name)}</span></div>
    ${dice}
    ${actions}
    <div class="tbar"><i id="tbar" style="width:100%"></i></div>
    <div class="muted" style="font-size:11px" id="tleft"></div>
    ${mine && g.phase === 'end' ? `<div class="muted" style="font-size:10px">${t('endHint')}</div>` : ''}
  </div>`;
}

function gameView() {
  const g = S.game;
  const map = mapById(g.mapId);
  const n = g.players.length;
  const players = g.players.map((p, i) => `<div class="g-pl ${p.bankrupt ? 'dead' : ''}" data-p="${i}" style="${i === g.turn && g.phase !== 'over' ? `border-color:${p.color};background:#232036` : ''}">
      <div class="n" style="color:${p.color}">${esc(p.id === S.me.id ? t('you') : p.name)}</div>
      <div class="m">${p.bankrupt ? '—' : fmt(p.money)}</div>
      ${p.inJail ? `<div class="tag">${t('cells.jail')}</div>` : !p.connected && !p.isBot ? `<div class="tag">${t('offline')}</div>` : p.auto ? `<div class="tag">${t('autoPlay')}</div>` : ''}
    </div>`).join('');
  let cells = '';
  for (let i = 0; i < 24; i++) cells += cellHtml(i, g, map);
  return `<div class="screen" style="padding-bottom:0">
    <div class="top-bar" style="padding-top:10px">
      <div class="grow" style="font-weight:800;font-size:14px;padding-left:6px">${esc(map.name[getLang()] || map.name.en)} · ${esc(S.room?.code || '')}</div>
      <div class="pill" style="font-size:13px;padding:6px 10px">${ICON.clock}<span id="gclock">--:--</span></div>
    </div>
    <div class="g-players" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${players}</div>
    <div class="board-wrap"><div class="board">${cells}${centerHtml(g)}<div class="tokens"></div></div></div>
    <div class="g-log">${S.log.map((l) => `<div>${l}</div>`).join('') || '&nbsp;'}</div>
    <div style="flex:1"></div>
    <div class="g-actions">
      <button class="btn" data-act="assets">${ICON.props}${t('myProps')}</button>
      <button class="btn" data-act="react">${ICON.smile}${t('reaction')}</button>
      <button class="btn" data-act="resign">${ICON.flag}${t('resign')}</button>
    </div>
  </div>`;
}

function propCard(idx, g) {
  const c = BOARD[idx];
  const map = mapById(g.mapId);
  const pr = g.props[idx];
  if (c.kind === 'rail') {
    return `<div class="prop-card"><div class="head" style="background:#9AA3BD"><small>${t('transport').toUpperCase()}</small><div>${esc(cellName(map, idx))}</div></div>
      <div class="body"><div class="r"><span>${t('rent')}</span><b>${t('railRent')}</b></div>
      <div class="foot"><span>${t('houseMortgage', { h: '—', m: c.price / 2 })}</span><span>${pr ? `${t('owner')}: ${esc(g.players[pr.owner].name)}` : t('noOwner')}</span></div></div></div>`;
  }
  const base = baseRent(idx);
  const level = pr ? (pr.houses ? pr.houses + 1 : (g.players[pr.owner] && BOARD.every((cc, i) => cc.kind !== 'prop' || cc.g !== c.g || g.props[i]?.owner === pr.owner) ? 1 : 0)) : -1;
  const rows = [t('rent'), t('fullGroup'), t('h1'), t('h2'), t('hotel')];
  const textCol = c.g === 0 || c.g >= 4 || c.g === 2 ? '#fff' : '#1A0E02';
  return `<div class="prop-card"><div class="head" style="background:${GROUP_COLORS[c.g]};color:${textCol}">
      <small>${esc(map.cities[Math.floor(c.g / 2)]).toUpperCase()}</small><div>${esc(cellName(map, idx))}</div></div>
    <div class="body">${rows.map((r, k) => `<div class="r ${k === level ? 'on' : ''}"><span>${r}</span><b>${base * RENT_MULT[k]}</b></div>`).join('')}
      <div class="foot"><span>${t('houseMortgage', { h: houseCost(idx), m: c.price / 2 })}</span>
      <span>${pr ? `${t('owner')}: ${esc(g.players[pr.owner].name)}${pr.mortgaged ? ' · ' + t('mortgaged') : ''}` : t('noOwner')}</span></div></div></div>`;
}

function buySheet() {
  const g = S.game;
  const idx = g.pending.cell;
  const me = g.players[myIdx()];
  const price = BOARD[idx].price;
  return `<div class="overlay" data-overlay="buy"><div class="sheet">
    <div class="grab"></div>
    <div class="muted" style="font-size:13px;text-align:center">${t('landed', { c: esc(cellName(mapById(g.mapId), idx)) })}</div>
    ${propCard(idx, g)}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <button class="btn" data-g="skip">${t('skip')}</button>
      <button class="btn gold" data-g="buy" ${me.money < price ? 'disabled' : ''}>${t('buyFor', { n: price })}</button>
    </div>
    <div class="muted" style="font-size:11px;text-align:center">${t('youHave', { n: fmt(me.money) })} · ${t('autoSkip')}</div>
  </div></div>`;
}

function assetsSheet() {
  const g = S.game;
  const mi = myIdx();
  const me = g.players[mi];
  const map = mapById(g.mapId);
  const mine = Object.entries(g.props).filter(([, pr]) => pr.owner === mi).map(([k]) => +k).sort((a, b) => a - b);
  const turnOk = isMyTurn() && ['roll', 'buy', 'end'].includes(g.phase);
  const rows = mine.map((idx) => {
    const c = BOARD[idx], pr = g.props[idx];
    const group = c.kind === 'prop' ? BOARD.map((cc, i) => (cc.kind === 'prop' && cc.g === c.g ? i : -1)).filter((i) => i >= 0) : [];
    const ownsAll = c.kind === 'prop' && group.every((i) => g.props[i]?.owner === mi);
    const anyMort = group.some((i) => g.props[i]?.mortgaged);
    const groupHouses = group.some((i) => g.props[i]?.houses > 0);
    const btns = [];
    if (c.kind === 'prop' && ownsAll && !anyMort && pr.houses < 3) {
      btns.push(`<button class="btn sm green" data-g="build" data-cell="${idx}" ${!turnOk || me.money < houseCost(idx) ? 'disabled' : ''}>${t('build', { n: houseCost(idx) })}</button>`);
    }
    if (pr.houses > 0) btns.push(`<button class="btn sm" data-g="sellHouse" data-cell="${idx}">${t('sellH', { n: Math.round(houseCost(idx) / 2) })}</button>`);
    if (!pr.mortgaged && !groupHouses) btns.push(`<button class="btn sm ghost" data-g="mortgage" data-cell="${idx}">${t('mortgage', { n: c.price / 2 })}</button>`);
    if (pr.mortgaged) btns.push(`<button class="btn sm" data-g="unmortgage" data-cell="${idx}" ${me.money < Math.round(c.price * 0.55) ? 'disabled' : ''}>${t('unmortgage', { n: Math.round(c.price * 0.55) })}</button>`);
    return `<div class="prop-row"><span class="bar" style="background:${c.kind === 'rail' ? '#9AA3BD' : GROUP_COLORS[c.g]}"></span>
      <div class="grow"><div style="font-size:13px;font-weight:800">${esc(cellName(map, idx))}</div>
      <div style="font-size:11px" class="muted">${pr.mortgaged ? t('mortgaged') : pr.houses ? `<span style="color:var(--green)">${t('houses', { n: pr.houses })}</span>` : ''}</div></div>
      <div class="btns">${btns.join('')}</div></div>`;
  });
  return `<div class="overlay" data-overlay="close"><div class="sheet">
    <div class="grab"></div>
    <div class="row" style="justify-content:space-between"><b style="font-size:16px">${t('myProps')} · ${mine.length}</b><span style="font-weight:800;color:var(--gold)">${fmt(me.money)}</span></div>
    ${rows.join('') || `<div class="muted" style="text-align:center;padding:20px">${t('noProps')}</div>`}
    <button class="btn" data-act="closeSheet">${t('close')}</button>
  </div></div>`;
}

function cellSheet(idx) {
  const c = BOARD[idx];
  if (c.kind !== 'prop' && c.kind !== 'rail') return '';
  return `<div class="overlay center-modal" data-overlay="close"><div class="sheet">${propCard(idx, S.game)}
    <button class="btn" data-act="closeSheet">${t('close')}</button></div></div>`;
}

function reactSheet() {
  const all = [...S.reactions.free.map((e) => [e, false]), ...S.reactions.vip.map((e) => [e, !S.me.vip])];
  return `<div class="overlay" data-overlay="close"><div class="sheet"><div class="grab"></div>
    <div class="react-grid">${all.map(([e, lock]) => `<button class="${lock ? 'lock' : ''}" data-react="${e}">${e}</button>`).join('')}</div>
    ${S.me.vip ? '' : `<div class="muted" style="font-size:12px;text-align:center">${t('vipNeed')}: ${S.reactions.vip.join(' ')}</div>`}
  </div></div>`;
}

function codeSheet() {
  return `<div class="overlay" data-overlay="close"><div class="sheet"><div class="grab"></div>
    <b style="font-size:16px;text-align:center">${t('enterCode')}</b>
    <input class="code-in" id="codeIn" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="K7Q2">
    <button class="btn gold" data-act="joinCode">${t('join')}</button></div></div>`;
}

function queueOverlay() {
  return `<div class="overlay center-modal"><div class="sheet" style="align-items:center;text-align:center;padding:28px 20px">
    <div class="spinner"></div><b style="font-size:16px">${t('searching')}</b><div class="muted" style="font-size:13px">${t('searchingSub')}</div>
    <button class="btn" data-act="cancelQuick">${t('cancel')}</button></div></div>`;
}

function resultsView() {
  const g = S.game;
  const res = g.result;
  const mi = myIdx();
  const myRank = res.ranking.find((r) => r.p === mi);
  const iWon = myRank?.place === 1;
  const winner = g.players[res.ranking[0].p];
  const rw = res.rewards?.[S.me.id];
  const rows = res.ranking.map((r) => {
    const p = g.players[r.p];
    const rr = res.rewards?.[p.id];
    return `<div class="rank ${r.place === 1 ? 'first' : ''}" style="${p.bankrupt ? 'opacity:.75' : ''}">
      <span class="pl">${r.place}</span>${avatar(p, 36, p.color)}
      <div class="grow"><div style="font-weight:800;font-size:15px">${esc(p.name)}</div>
      <div class="muted" style="font-size:12px">${p.bankrupt ? t('bankruptL') : t('worth', { n: fmt(r.worth) })}</div></div>
      <span style="font-weight:800;font-size:14px;color:${rr ? (rr.rating >= 0 ? 'var(--green)' : '#FF7A7E') : 'var(--muted)'}">${rr ? (rr.rating > 0 ? '+' : '') + rr.rating : '—'}</span></div>`;
  }).join('');
  return `<div class="screen">
    <div class="pad col" style="align-items:center;text-align:center;gap:10px;padding-top:36px">
      ${ICON.trophy}
      <h1 class="h1" style="font-size:26px">${iWon ? t('win') : t('gameOver')}</h1>
      <div class="muted" style="font-size:14px">${t('winnerLine', { n: esc(winner.name) })}. ${res.reason === 'time' ? t('byTime') : res.reason === 'last' ? t('byLast') : ''}</div>
    </div>
    <div class="pad col" style="gap:8px;padding-top:22px">${rows}</div>
    ${rw ? `<div class="pad" style="margin-top:16px"><div class="card stats3">
      <div><b>+${rw.diamonds}</b><span>${t('diamonds')}</span></div>
      <div><b>${rw.rating > 0 ? '+' : ''}${rw.rating}</b><span>${t('rating')}</span></div>
      <div><b>${S.me.rating}</b><span>${t('newRating')}</span></div></div></div>` : ''}
    <div style="flex:1"></div>
    <div class="pad col" style="gap:10px;padding-top:12px">
      <button class="btn gold" data-act="rematch">${t('rematch')}</button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button class="btn tg" data-act="shareWin" data-place="${myRank?.place || ''}">${t('shareResult')}</button>
        <button class="btn" data-act="leave">${t('home')}</button>
      </div>
    </div>
  </div>`;
}

function shopView() {
  const me = S.me;
  const vipLine = me.admin ? t('vipForever') : me.vip ? t('vipActive', { d: new Date(me.vip_until).toLocaleDateString() }) : '';
  const skins = S.skins.map((s) => {
    const owned = s === 'classic' || me.skins.includes(s) || me.vip;
    let btn;
    if (me.skin === s) btn = `<div class="btn sm" style="width:100%;height:36px;color:var(--green)">${t('inUse')}</div>`;
    else if (owned) btn = `<button class="btn sm" style="width:100%;height:36px" data-skin="${s}">${t('use')}</button>`;
    else btn = `<button class="btn sm" style="width:100%;height:36px;background:#F2F4FA;color:#0E1324" data-buyskin="${s}">${t('vipOr', { n: S.skinPrice || 300 })} 💎</button>`;
    return `<div class="skin"><div class="pv"><div class="token" style="position:static;margin:0;width:44px;height:44px;background:${S.colors[1] || '#2BC48A'}">${skinSvg(s, '#fff', 22) || ''}</div></div>
      <div style="font-weight:800;font-size:14px;text-transform:capitalize">${s}</div>${btn}</div>`;
  }).join('');
  return `<div class="screen">
    <div class="pad row" style="padding-top:18px"><h1 class="h1 grow" style="font-size:22px">${t('shop')}</h1>${diamondPill()}</div>
    <div class="pad" style="margin-top:16px"><div style="padding:18px;border-radius:22px;background:var(--vip);border:1px solid var(--vip-line)">
      <div class="row" style="gap:8px">${ICON.crown}<span style="font-family:Unbounded,sans-serif;font-weight:800;font-size:18px">${t('vipTitle')}</span></div>
      <div class="col" style="margin-top:12px;gap:7px;font-size:13px;color:#DCD4F2"><div>${t('vipF1')}</div><div>${t('vipF2')}</div><div>${t('vipF3')}</div><div>${t('vipF4')}</div></div>
      ${vipLine ? `<div style="margin-top:12px;font-weight:800;color:var(--gold)">${vipLine}</div>` : ''}
      ${me.admin ? '' : `<div style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn" style="height:64px;flex-direction:column;gap:0;background:#1A1430;border-color:var(--vip-line)" data-vip="m1"><span>${S.prices.m1} ⭐</span><span style="font-size:11px;color:#B9AEDB">${t('month1')}</span></button>
        <button class="btn gold" style="height:64px;flex-direction:column;gap:0" data-vip="m3"><span>${S.prices.m3} ⭐</span><span style="font-size:11px">${t('month3')}</span></button>
      </div>`}
    </div></div>
    <div class="pad" style="padding-top:20px;padding-bottom:10px;font-weight:800;font-size:15px">${t('skins')}</div>
    <div class="pad skin-grid">${skins}</div>
    <div style="flex:1;min-height:16px"></div>
  </div>${nav('shop')}`;
}

function topView() {
  const list = S.top;
  return `<div class="screen">
    <div class="pad" style="padding-top:18px"><h1 class="h1" style="font-size:22px">${t('top')}</h1><div class="muted" style="font-size:13px;margin-top:4px">${t('topSub')}</div></div>
    <div class="pad col" style="gap:8px;margin-top:14px">
      ${!list ? '<div class="spinner" style="align-self:center;margin-top:30px"></div>' : list.map((u, i) => `<div class="top-row ${u.id === S.me.id ? 'me' : ''}">
        <span class="pos" style="${i < 3 ? 'color:var(--gold)' : ''}">${i + 1}</span>${avatar(u, 36)}
        <div class="grow"><div style="font-weight:800;font-size:14px">${esc(u.name)} ${u.vip ? '<span class="badge-vip">VIP</span>' : ''}</div>
        <div class="muted" style="font-size:12px">${t('wins')}: ${u.wins} · ${t('games')}: ${u.games}</div></div>
        <b>${u.rating}</b></div>`).join('')}
    </div><div style="flex:1;min-height:16px"></div>
  </div>${nav('top')}`;
}

function profileView() {
  const me = S.me;
  const rate = me.games ? Math.round((me.wins / me.games) * 100) : 0;
  const langs = [['uz', "O'zbekcha"], ['ru', 'Русский'], ['en', 'English']];
  return `<div class="screen">
    <div class="pad col" style="align-items:center;gap:10px;padding-top:26px;text-align:center">
      ${avatar(me, 88)}
      <div style="font-family:Unbounded,sans-serif;font-weight:800;font-size:20px">${esc(me.name)}</div>
      <div class="row" style="gap:8px">${me.vip ? '<span class="badge-vip">VIP</span>' : ''}${diamondPill()}</div>
    </div>
    <div class="pad" style="margin-top:18px"><div class="card" style="display:grid;grid-template-columns:1fr 1fr;overflow:hidden">
      <div style="grid-column:1/3;text-align:center;padding:16px;border-bottom:1px solid var(--line)"><div class="muted" style="font-size:13px">${t('rating')}</div><div style="font-weight:800;font-size:44px;line-height:1.1">${me.rating}</div></div>
      ${[[me.games, t('games')], [me.wins, t('wins')], [rate + '%', t('winRate')], [me.best_streak, t('bestStreak')]].map(([v, l], i) =>
        `<div style="text-align:center;padding:14px;${i % 2 === 0 ? 'border-right:1px solid var(--line);' : ''}${i < 2 ? 'border-bottom:1px solid var(--line)' : ''}"><div style="font-weight:800;font-size:22px">${v}</div><div class="muted" style="font-size:12px">${l}</div></div>`).join('')}
    </div></div>
    <div class="pad" style="padding-top:18px;padding-bottom:8px;font-weight:800">${t('language')}</div>
    <div class="pad chips">${langs.map(([k, l]) => `<button class="chip ${getLang() === k ? 'on' : ''}" data-lang="${k}">${l}</button>`).join('')}</div>
    <div class="pad row" style="padding-top:18px;padding-bottom:8px;gap:8px"><b>${t('favColor')}</b><span class="badge-vip">VIP</span></div>
    <div class="pad"><div class="card" style="padding:14px">
      <div class="colors">${S.colors.slice(0, 4).map((c, i) => `<button class="${me.color === i ? 'on' : ''}" style="background:${c};${me.vip ? '' : 'opacity:.35'}" data-color="${i}" aria-label="color ${i + 1}"></button>`).join('')}</div>
      <div class="muted" style="font-size:12px;margin-top:10px">${t('favColorHint')}</div></div></div>
    <div style="flex:1;min-height:16px"></div>
  </div>${nav('profile')}`;
}

// ---------------- render ----------------
function render() {
  let html;
  if (!S.me) {
    html = `<div class="screen" style="align-items:center;justify-content:center;gap:16px"><div class="spinner"></div><div class="muted">${t('connecting')}</div></div>`;
  } else if (S.room && S.room.status === 'lobby') html = roomView();
  else if (S.room && S.game && S.game.phase === 'over' && S.room.status === 'over') html = resultsView();
  else if (S.room && S.game) html = gameView();
  else {
    html = { home: homeView, map: mapView, shop: shopView, top: topView, profile: profileView }[S.screen]?.() || homeView();
  }
  if (S.me) {
    const inGame = S.game && S.room && S.game.phase !== 'over';
    if (inGame && S.game.phase === 'buy' && isMyTurn() && S.sheet?.type !== 'assets') S.sheet = { type: 'buy' };
    if (S.sheet && inGame) {
      if (S.sheet.type === 'buy' && S.game.pending) html += buySheet();
      else if (S.sheet.type === 'assets') html += assetsSheet();
      else if (S.sheet.type === 'cell') html += cellSheet(S.sheet.idx);
      else if (S.sheet.type === 'react') html += reactSheet();
    } else if (S.sheet?.type === 'code') html += codeSheet();
    if (S.queue && !S.room) html += queueOverlay();
  }
  if (!S.conn && S.everConnected) html += `<div class="conn">${t('reconnect')}</div>`;
  const scrollY = window.scrollY;
  $app.innerHTML = html;
  window.scrollY !== scrollY && window.scrollTo(0, scrollY);
  if (S.game && document.querySelector('.tokens')) placeTokens();
  updateClocks();
  if (S.sheet?.type === 'code') document.getElementById('codeIn')?.focus();
  // Telegram orqaga tugmasi
  if (tg?.BackButton) {
    const showBack = !S.room && S.screen !== 'home';
    showBack ? tg.BackButton.show() : tg.BackButton.hide();
  }
}

function updateClocks() {
  const g = S.game;
  if (!g || g.phase === 'over') return;
  const now = Date.now() + S.clockOff;
  const left = Math.max(0, g.deadline - now);
  const total = g.phase === 'end' ? 12000 : 30000;
  const bar = document.getElementById('tbar');
  if (bar) bar.style.width = `${Math.min(100, (left / total) * 100)}%`;
  const tl = document.getElementById('tleft');
  if (tl) tl.textContent = t('secLeft', { n: Math.ceil(left / 1000) });
  const gc = document.getElementById('gclock');
  if (gc) {
    const s = Math.max(0, Math.floor((g.endsAt - now) / 1000));
    gc.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
}
setInterval(updateClocks, 250);

// ---------------- tugmalar ----------------
function shareLink(code) {
  const bot = S.links.bot || 'TycoonWorldBot';
  return S.links.app ? `https://t.me/${bot}/${S.links.app}?startapp=${code}` : `https://t.me/${bot}?start=${code}`;
}
function openShare(url, text) {
  const link = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
  if (tg?.openTelegramLink) tg.openTelegramLink(link); else window.open(link, '_blank');
}
function ask(text, cb) {
  if (tg?.showConfirm) { try { return tg.showConfirm(text, (ok) => ok && cb()); } catch { /* eski versiya */ } }
  if (window.confirm(text)) cb();
}

$app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act],[data-g],[data-nav],[data-go],[data-map],[data-cell],[data-react],[data-skin],[data-buyskin],[data-vip],[data-lang],[data-color],[data-kick],[data-overlay]');
  if (!el) return;
  const d = el.dataset;
  if (d.overlay && ev.target === el) { if (d.overlay === 'close') { S.sheet = null; render(); } return; }
  if (d.g) {
    haptic();
    send({ t: 'act', a: d.g, cell: d.cell != null ? Number(d.cell) : undefined });
    if (d.g === 'buy' || d.g === 'skip') S.sheet = null;
    return;
  }
  if (d.nav) { S.screen = d.nav; S.sheet = null; if (d.nav === 'top') { S.top = null; send({ t: 'top' }); } return render(); }
  if (d.go) { S.screen = d.go; return render(); }
  if (d.map) {
    const m = mapById(d.map);
    if (m.vip && !S.me.vip) { toast(t('vipNeed'), true); return; }
    S.selMap = d.map; ls.set('tw_map', d.map);
    if (S.room && S.room.hostId === S.me.id) { send({ t: 'setMap', mapId: d.map }); S.screen = 'home'; }
    return render();
  }
  if (d.cell != null && !d.g) { S.sheet = { type: 'cell', idx: Number(d.cell) }; return render(); }
  if (d.react) {
    if (S.reactions.vip.includes(d.react) && !S.me.vip) return toast(t('vipNeed'), true);
    send({ t: 'react', e: d.react }); S.sheet = null; return render();
  }
  if (d.skin) return send({ t: 'setSkin', skin: d.skin });
  if (d.buyskin) return send({ t: 'buySkin', skin: d.buyskin });
  if (d.vip) return send({ t: 'buyVip', plan: d.vip });
  if (d.lang) { setLang(d.lang); send({ t: 'setLang', lang: d.lang }); return render(); }
  if (d.color != null) { if (!S.me.vip) return toast(t('vipNeed'), true); return send({ t: 'setColor', color: S.me.color === Number(d.color) ? null : Number(d.color) }); }
  if (d.kick) return send({ t: 'kick', id: d.kick });
  switch (d.act) {
    case 'quick': haptic(); return send({ t: 'quick', mapId: S.selMap });
    case 'cancelQuick': S.queue = false; send({ t: 'cancelQuick' }); return render();
    case 'create': haptic(); return send({ t: 'create', mapId: S.selMap });
    case 'codeSheet': S.sheet = { type: 'code' }; return render();
    case 'joinCode': {
      const v = (document.getElementById('codeIn')?.value || '').toUpperCase().trim();
      if (v.length !== 4) return;
      S.sheet = null; send({ t: 'join', code: v }); return render();
    }
    case 'leave': S.screen = 'home'; send({ t: 'leave' }); S.room = null; S.game = null; S.sheet = null; return render();
    case 'addBot': return send({ t: 'addBot' });
    case 'start': haptic('medium'); return send({ t: 'start' });
    case 'roomMap': S.screen = 'map'; S.room = { ...S.room }; S.selMap = S.room.mapId; return renderMapForRoom();
    case 'copy': try { navigator.clipboard.writeText(S.room.code); } catch { /* */ } return toast(t('copied'));
    case 'share': return openShare(shareLink(S.room.code), t('shareText', { c: S.room.code }));
    case 'shareWin': return openShare(shareLink(''), t('shareWin', { p: d.place }));
    case 'rematch': return send({ t: 'rematch' });
    case 'assets': S.sheet = { type: 'assets' }; return render();
    case 'openBuy': S.sheet = { type: 'buy' }; return render();
    case 'react': S.sheet = { type: 'react' }; return render();
    case 'closeSheet': S.sheet = null; return render();
    case 'resign': return ask(t('resignQ'), () => send({ t: 'act', a: 'resign' }));
    default:
  }
});

// Xona egasi xaritani o'zgartirishi: xarita ekranini lobbining ustida ko'rsatamiz
function renderMapForRoom() {
  $app.innerHTML = mapView();
  $app.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); render(); }, { capture: true }));
}

$app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'codeIn') $app.querySelector('[data-act="joinCode"]')?.click(); });

// ---------------- ishga tushirish ----------------
(function init() {
  if (tg) {
    try {
      tg.ready(); tg.expand();
      tg.setHeaderColor?.('#0E1324'); tg.setBackgroundColor?.('#0E1324');
      tg.disableVerticalSwipes?.();
      tg.BackButton?.onClick(() => { S.screen = 'home'; S.sheet = null; render(); });
    } catch { /* */ }
  }
  setLang(tg?.initDataUnsafe?.user?.language_code || new URLSearchParams(location.search).get('lang') || navigator.language || 'uz');
  const code = (tg?.initDataUnsafe?.start_param || new URLSearchParams(location.search).get('code') || '').toUpperCase();
  if (/^[A-Z0-9]{4}$/.test(code)) S.pendingCode = code;
  render();
  connect();
})();
