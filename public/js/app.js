// Tycoon World — klient. Server hamma narsani hisoblaydi, bu yerda faqat chizish va tugmalar.
import { t, tRaw, setLang, getLang, LANGS, loadLang, pack } from './i18n.js';
import { buyBtns, priceLine, GI } from './price.js';
import { BOARD, GROUP_COLORS, POS, RENT_MULT, houseCost, baseRent, cellName, dieHtml, skinSvg, tokenSvg } from './board.js';
import { FACTS } from './facts.js';
import { sfx, setSound } from './sound.js';
import * as Sea from './sea.js';
import * as Dk from './durak.js';
import * as Bm from './boom.js';
import * as Cv from './caravan.js';
import { G2, G2_KEYS, g2ByPrefix, g2Active } from './games2.js';
const G2_SEL = G2.map((g) => `[data-${g.attr}],`).join('');
import * as Bl from './blast.js';
import * as Mt from './match.js';
import * as Vi from './viral.js';
import * as Tf from './g2048.js';
import * as Sd from './sudoku.js';
import { morph } from './morph.js';

const tg = window.Telegram?.WebApp;
const $app = document.getElementById('app');
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* */ } },
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Number(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const haptic = (k = 'light') => { if (S?.me && S.me.haptics === false) return; try { tg?.HapticFeedback?.impactOccurred(k); } catch { /* */ } };
const notify = (k = 'success') => { if (S?.me && S.me.haptics === false) return; try { tg?.HapticFeedback?.notificationOccurred(k); } catch { /* */ } };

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
  gift: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8zM12 8s2-5 4.5-3.5S15 8 12 8z"/></svg>',
  shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>',
  trophy: '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#F5B942" stroke-width="1.6" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>',
};

// ---------------- holat ----------------
const S = {
  conn: false, everConnected: false, me: null, maps: [], skins: [], reactions: { free: [], vip: [] }, colors: [], prices: { m1: 69, m3: 199 }, links: {},
  screen: 'games', selMap: ls.get('tw_map') || 'uz', room: null, game: null, queue: false, top: null,
  sheet: null, log: [], disp: null, rollAnim: false, clockOff: 0, pendingCode: null, shopTab: 'skins',
  catalog: null, uiThemes: [], imgV: 1, lastRoller: null, factIdx: 0,
  chat: { code: null, list: [], open: false, unread: 0 },
  wheel: [], badgesAll: [], badgeGroups: [], badgeVipDays: 1, dailyRewards: [], weeklyPrizes: [], refBonus: 100, badgeReward: 25,
  topBy: 'rating', myRank: null, modal: null, banner: null, trails: [], floats: [], wheelSpin: null, dailyShown: false,
  admin: { tab: 'stats', stats: null, users: null, q: '', filter: 'all', sort: 'new', offset: 0, user: null, payments: [], games: null, msg: '', bc: '', bcResult: null },
};
const PREMIUM_THEMES = ['gold', 'neon'];
const premium = () => !!(S.me?.vip && PREMIUM_THEMES.includes(S.me.theme));
const boardTheme = () => (S.me?.theme && (S.me.vip || !PREMIUM_THEMES.includes(S.me.theme)) ? S.me.theme : 'classic');
const imgUrl = (mapId, idx, s = 'l') => `/api/img?m=${mapId}&c=${idx}&s=${s}&v=${S.imgV || 1}`;
function applyPrefs() {
  const me = S.me;
  if (!me) return;
  document.documentElement.dataset.ui = me.ui || 'night';
  document.documentElement.dataset.vipUser = me.vip ? '1' : '0';
  setSound(me.sound, me.sfx);
  const z = { s: 0.9, m: 1, l: 1.12 }[me.font] || 1;
  $app.style.zoom = z === 1 ? '' : String(z);
  try { tg?.setHeaderColor?.(getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#0E1324'); } catch { /* */ }
}
let ws = null, retry = 0;

const mapById = (id) => S.maps.find((m) => m.id === id) || S.maps[0];
// Xarita nomi joriy tilda (qo'shimcha tillar — til faylidan)
const mapName = (m) => (m ? pack('maps')?.[m.id] || m.name[getLang()] || m.name.ru || m.name.en : '');
const factsOf = (mapId) => pack('facts')?.[mapId] || FACTS[mapId]?.[getLang()] || FACTS[mapId]?.ru || FACTS[mapId]?.uz || [];

// ---------- til tanlash (bayroqli kichik tugma + ro'yxat) ----------
// Dumaloq bayroqlar (16×16, doira ichiga moslab chizilgan — tiniq va tugmadan chiqmaydi)
const FLAGS = {
  uz: '<rect width="16" height="16" fill="#fff"/><rect width="16" height="5.2" fill="#0099B5"/><rect y="10.8" width="16" height="5.2" fill="#1EB53A"/><rect y="5.2" width="16" height=".55" fill="#CE1126"/><rect y="10.25" width="16" height=".55" fill="#CE1126"/><circle cx="5.3" cy="2.7" r="1.55" fill="#fff"/><circle cx="5.9" cy="2.7" r="1.35" fill="#0099B5"/><circle cx="8.2" cy="2" r=".35" fill="#fff"/><circle cx="9.4" cy="2" r=".35" fill="#fff"/><circle cx="10.6" cy="2" r=".35" fill="#fff"/><circle cx="8.8" cy="3.2" r=".35" fill="#fff"/><circle cx="10" cy="3.2" r=".35" fill="#fff"/>',
  ru: '<rect width="16" height="16" fill="#fff"/><rect y="5.33" width="16" height="5.34" fill="#0039A6"/><rect y="10.67" width="16" height="5.33" fill="#D52B1E"/>',
  gb: '<rect width="16" height="16" fill="#012169"/><path d="M0 0L16 16M16 0L0 16" stroke="#fff" stroke-width="3"/><path d="M0 0L16 16M16 0L0 16" stroke="#C8102E" stroke-width="1.1"/><path d="M8 0V16M0 8H16" stroke="#fff" stroke-width="4.6"/><path d="M8 0V16M0 8H16" stroke="#C8102E" stroke-width="2.6"/>',
  kz: '<rect width="16" height="16" fill="#00AFCA"/><circle cx="8" cy="7" r="2.6" fill="#FEC50C"/><circle cx="8" cy="7" r="4" fill="none" stroke="#FEC50C" stroke-width=".7" stroke-dasharray="1 .9"/><path d="M4.6 12q3.4 1.6 6.8 0" stroke="#FEC50C" stroke-width=".8" fill="none"/>',
  kg: '<rect width="16" height="16" fill="#E8112D"/><circle cx="8" cy="8" r="4.6" fill="none" stroke="#FFEF00" stroke-width="1.4" stroke-dasharray=".9 .7"/><circle cx="8" cy="8" r="3.3" fill="#FFEF00"/><circle cx="8" cy="8" r="2" fill="#E8112D"/><path d="M6.2 7.3h3.6M6.2 8.7h3.6" stroke="#FFEF00" stroke-width=".55"/>',
  tj: '<rect width="16" height="16" fill="#fff"/><rect width="16" height="4.8" fill="#CC0000"/><rect y="11.2" width="16" height="4.8" fill="#006600"/><path d="M6.2 9.2h3.6l-.45-1.5-1.35.8-1.35-.8z" fill="#F8C300"/><circle cx="6" cy="6.6" r=".35" fill="#F8C300"/><circle cx="7.3" cy="6" r=".35" fill="#F8C300"/><circle cx="8.7" cy="6" r=".35" fill="#F8C300"/><circle cx="10" cy="6.6" r=".35" fill="#F8C300"/>',
};
const flagSvg = (id, size = 22) => `<span class="flagc" style="--fs:${size}px"><svg viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="geometricPrecision" aria-hidden="true">${FLAGS[id] || ''}</svg></span>`;
// ---------- xona ko'rinishlari (mavsumiy) ----------
const SCENE_IDS = ['classic', 'slate', 'aurora', 'sunset', 'snow', 'newyear'];
const SCENE_TIER = { classic: 'std', slate: 'std', aurora: 'med', sunset: 'med', snow: 'vip', newyear: 'vip' };
function sceneFx(id) {
  if (id === 'snow' || id === 'newyear') {
    const bulbs = id === 'newyear' ? `<div class="garland">${Array.from({ length: 14 }, (_, i) => `<i style="--d:${(i % 4) * 0.35}s"></i>`).join('')}</div>
      <svg class="snowman" viewBox="0 0 46 62" aria-hidden="true"><circle cx="23" cy="45" r="15" fill="#F4F8FF"/><circle cx="23" cy="24" r="10.5" fill="#FFFFFF"/><path d="M14 16h18v-3H14z" fill="#222"/><rect x="17" y="3" width="12" height="11" rx="1.5" fill="#222"/><rect x="17" y="11" width="12" height="2.2" fill="#C8102E"/><circle cx="19.5" cy="22" r="1.2" fill="#222"/><circle cx="26.5" cy="22" r="1.2" fill="#222"/><path d="M23 24.5l7 2-7 1.2z" fill="#F07A12"/><path d="M13 31q10 5 20 0v3q-10 5-20 0z" fill="#C8102E"/><path d="M29 33v8" stroke="#C8102E" stroke-width="3"/><circle cx="23" cy="40" r="1.3" fill="#222"/><circle cx="23" cy="46" r="1.3" fill="#222"/><path d="M8 36l-6-6M38 36l6-6" stroke="#6B3A12" stroke-width="1.6"/></svg>
      <svg class="gifts" viewBox="0 0 40 26" aria-hidden="true"><rect x="1" y="8" width="18" height="17" rx="1.5" fill="#C8102E"/><rect x="8.5" y="8" width="3" height="17" fill="#F5C542"/><path d="M10 8q-6-6-4 0M10 8q6-6 4 0" stroke="#F5C542" stroke-width="1.6" fill="none"/><rect x="21" y="13" width="17" height="12" rx="1.5" fill="#1F7AD8"/><rect x="28" y="13" width="3" height="12" fill="#fff"/><rect x="21" y="17.5" width="17" height="3" fill="#fff"/></svg>
      <svg class="xtree" viewBox="0 0 40 52" aria-hidden="true"><path d="M20 2l8 12h-4l9 12h-5l10 14H2l10-14H7l9-12h-4z" fill="#1F7A3E"/><rect x="17" y="40" width="6" height="8" fill="#6B3A12"/><circle cx="20" cy="3" r="2.5" fill="#F5C542"/><circle cx="15" cy="20" r="1.6" fill="#E5484D"/><circle cx="25" cy="26" r="1.6" fill="#4FB3E8"/><circle cx="13" cy="33" r="1.6" fill="#F5C542"/><circle cx="27" cy="35" r="1.6" fill="#E5484D"/></svg>` : '';
    return `<div class="scenefx fx-${id}" data-keep aria-hidden="true"><i class="snow s1"></i><i class="snow s2"></i>${bulbs}</div>`;
  }
  if (id === 'aurora') return `<div class="scenefx fx-aurora" data-keep aria-hidden="true"><i class="aur"></i></div>`;
  return '';
}
function openLook(game) { S.look = game; S.sheet = null; render(); }
function lookSheet() {
  const game = S.look;
  const cur = S.me.scenes?.[game] || 'classic';
  const tiers = [['std', t('tierStd')], ['med', t('tierMed')], ['vip', '👑 ' + t('tierVip')]];
  const faces = game === 'durak' ? `<b style="font-size:15px;margin-top:4px">${Dk.dkT('face')}</b>
    ${tiers.map(([tier, label]) => `<div class="tierh">${label}</div><div class="faces">${Dk.FACES.filter(([, ti]) => ti === tier).map(([f]) => `<button class="facebtn ${(S.me.durak?.face || 'classic') === f ? 'on' : ''}" data-act="setFace" data-id="${f}">${Dk.faceSample(f)}<span>${Dk.dkT('faceN.' + f)}</span>${tier === 'vip' && !S.me.vip ? '<span class="lock">🔒</span>' : ''}</button>`).join('')}</div>`).join('')}` : '';
  return `<div data-k="look${game}" class="overlay" data-overlay="look"><div class="sheet"><div class="grab"></div>
    <b style="font-size:17px">🎨 ${t('look')}</b><div class="muted" style="font-size:12px">${t('lookSub')}</div>
    ${tiers.map(([tier, label]) => `<div class="tierh">${label}</div><div class="scenes">${SCENE_IDS.filter((id) => SCENE_TIER[id] === tier).map((id) => `<button class="scenebtn ${cur === id ? 'on' : ''}" data-act="setScene" data-game="${game}" data-id="${id}"><span class="sprev g-${game} scene-${id}">${sceneFx(id).replace(' data-keep', '')}</span><b>${t('sceneN.' + id)}</b>${tier === 'vip' && !S.me.vip ? '<span class="lock">🔒</span>' : ''}</button>`).join('')}</div>`).join('')}
    ${faces}
    <button class="btn" data-overlay-close="1" data-act="lookClose">${t('close')}</button></div></div>`;
}

function langBtn() {
  const cur = LANGS.find((l) => l.id === getLang()) || LANGS[0];
  return `<button class="langbtn" data-act="langOpen" aria-label="${t('language')}">${flagSvg(cur.flag)}<b>${cur.id.toUpperCase()}</b><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`;
}
function langMenu() {
  return `<div class="langov" data-act="langClose"><div class="langmenu">${LANGS.map((l) => `<button class="${getLang() === l.id ? 'on' : ''}" data-lang="${l.id}">${flagSvg(l.flag, 26)}<span class="grow">${l.label}</span><small>${l.id.toUpperCase()}</small></button>`).join('')}</div></div>`;
}
async function changeLang(l) {
  S.langOpen = false;
  await loadLang(l);
  ls.set('tw_lang', getLang());
  send({ t: 'setLang', lang: getLang() });
  document.documentElement.lang = getLang();
  render();
}
const myIdx = () => (S.game ? S.game.players.findIndex((p) => p.id === S.me?.id) : -1);
const isMyTurn = () => S.game && S.game.phase !== 'over' && S.game.turn === myIdx();

function send(msg) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); }

function connect() {
  const qs = new URLSearchParams(location.search);
  const p = new URLSearchParams();
  if (tg?.initData) p.set('tg', tg.initData);
  const ref = qs.get('ref'); if (ref) p.set('ref', ref);
  if (qs.get('ad')) p.set('ad', qs.get('ad'));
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
    S.conn = false; S.connTries = (S.connTries || 0) + 1; S.connErr = `ws ${e.code}${e.reason ? ' · ' + String(e.reason).slice(0, 60) : ''}`;
    if (e.code === 4001) S.authFail = true;
    render();
    if (e.code === 4001) return;
    setTimeout(connect, Math.min(800 * 2 ** retry++, 8000));
  };
}

function onMsg(m) {
  if (typeof m.t === 'string' && m.t.startsWith('sea')) return Sea.onMsg(m);
  if (typeof m.t === 'string' && m.t.startsWith('dk')) return Dk.onMsg(m);
  if (typeof m.t === 'string' && m.t.startsWith('bm')) return Bm.onMsg(m);
  if (typeof m.t === 'string' && m.t.startsWith('cv')) return Cv.onMsg(m);
  if (typeof m.t === 'string') { const g2 = g2ByPrefix(m.t); if (g2) return g2.mod.onMsg(m); }
  if (typeof m.t === 'string' && m.t.startsWith('bl')) return Bl.onMsg(m);
  if (typeof m.t === 'string' && m.t.startsWith('mt')) return Mt.onMsg(m);
  if (typeof m.t === 'string' && m.t.startsWith('tf')) return Tf.onMsg(m);
  if (typeof m.t === 'string' && m.t.startsWith('sd')) return Sd.onMsg(m);
  switch (m.t) {
    case 'hello':
      Object.assign(S, { maps: m.maps, skins: m.skins, reactions: m.reactions, colors: m.colors, prices: m.prices || S.prices, links: m.links || {}, skinPrice: m.skinPrice,
        catalog: m.catalog, uiThemes: m.uiThemes || [], imgV: m.imgV || 1,
        wheel: m.wheel || [], badgesAll: m.badges || [], badgeGroups: m.badgeGroups || [], badgeVipDays: m.badgeVipDays || 1, dailyRewards: m.dailyRewards || [], weeklyPrizes: m.weeklyPrizes || [], refBonus: m.refBonus || 100, badgeReward: m.badgeReward || 25,
        seaCat: m.sea || { skins: [], items: [] }, dkCat: m.durak || { backs: [], tables: [] }, partyCat: m.party || {}, packs: m.packs || [] });
      // o'yinga taklif bilan kirgan bo'lsa, guruh oynasi chiqmaydi
      if (!S.groupChecked && !S.pendingDk && !S.pendingSea && !S.pendingBm && !S.pendingCv && !S.pendingCode && !S.direct) send({ t: 'groupCheck' });
      S.groupChecked = true;
      if (S.pendingDk) { send({ t: 'dkJoin', code: S.pendingDk }); S.pendingDk = null; }
      if (S.pendingSea) { send({ t: 'seaJoin', code: S.pendingSea }); S.pendingSea = null; }
      if (S.pendingBm) { send({ t: 'bmJoin', code: S.pendingBm }); S.pendingBm = null; }
      if (S.pendingCv) { send({ t: 'cvJoin', code: S.pendingCv }); S.pendingCv = null; }
      for (const g of G2) if (S['pend_' + g.prefix]) { send({ t: g.prefix + 'Join', code: S['pend_' + g.prefix] }); S['pend_' + g.prefix] = null; }
      if (!S.maps.some((x) => x.id === S.selMap)) S.selMap = 'uz';
      if (S.pendingCode) { send({ t: 'join', code: S.pendingCode }); S.pendingCode = null; }
      break;
    case 'gGo': { // guruhda boshlangan o'yin — to'g'ridan-to'g'ri xonaga kiramiz
      S.spect = null; S.watchN = null;
      const go = { tycoon: ['home', 'join'], durak: ['durak', 'dkJoin'], sea: ['sea', 'seaJoin'], boom: ['boom', 'bmJoin'], caravan: ['caravan', 'cvJoin'], ...Object.fromEntries(G2.map((g) => [g.key, [g.key, g.prefix + 'Join']])) }[m.game];
      if (!go || !/^[A-Z0-9]{4}$/.test(m.code)) break;
      S.sheet = null; S.modal = null; S.direct = false;
      S.screen = go[0];
      send({ t: go[1], code: m.code });
      haptic('medium');
      if (m.note) toast(m.note);
      break;
    }
    case 'spectate': {
      if (m.on) {
        S.spect = { game: m.game, code: m.code, note: m.note || '' };
        S.sheet = null; S.modal = null;
        S.screen = { tycoon: 'home', durak: 'durak', sea: 'sea', boom: 'boom', caravan: 'caravan', ...Object.fromEntries(G2_KEYS.map((k) => [k, k])) }[m.game] || S.screen;
      } else { S.spect = null; S.watchN = null; S.screen = 'games'; }
      break;
    }
    case 'watchN': S.watchN = { code: m.code, n: m.n }; break;
    case 'tourEnd': { // turnir yakuni: sovrin
      const medal = ['', '🥇', '🥈', '🥉'][m.place] || '🏆';
      toast(`${medal} ${m.place === 1 ? '🏆' : ''} +${m.diamonds} 💎`);
      notify('success'); sfx('win');
      break;
    }
    case 'live': S.live = m; break;
    case 'groupState': S.groupAsk = m.member === true ? false : m.member === false || ls.get('tw_group') !== '1'; break;
    case 'firstGift': S.modal = { type: 'firstGift', n: m.n }; notify('success'); sfx('win'); break;
    case 'nyGift': S.modal = { type: 'nyGift', n: m.n }; S.dailyShown = true; notify('success'); sfx('win'); break;
    case 'prices': S.prices = m.prices; S.packs = m.packs || S.packs; break;
    case 'me': {
      const first = !S.me;
      S.me = m.me;
      if (first) {
        // foydalanuvchi o'zi tanlagan til ustun; bo'lmasa serverdagi yoki Telegram tili
        const want = ls.get('tw_lang') || S.me.lang || tg?.initDataUnsafe?.user?.language_code || navigator.language;
        loadLang(want).then(() => { document.documentElement.lang = getLang(); render(); if (S.me.lang !== getLang()) send({ t: 'setLang', lang: getLang() }); });
      }
      if (!S.me.vip && mapById(S.selMap)?.vip) S.selMap = 'uz';
      if (!S.dailyShown && S.me.firstGame !== 'todo' && S.me.daily && !S.me.daily.claimed && !S.room && S.screen !== 'guide' && !(first && S.me.games === 0 && !ls.get('tw_guide'))) { S.dailyShown = true; if (S.modal?.type === 'group') S.groupAsk = true; /* guruh oynasi bonusdan keyin */ S.modal = { type: 'daily' }; }
      if (S.screen === 'admin' && !S.me.admin) S.screen = 'home';
      // yangi odam: qo'llanma o'rniga — bir bosishda boshlanadigan o'yinlar va birinchi o'yin sovg'asi
      const pend = S.pendingCode || S.pendingSea || S.pendingDk || S.pendingBm || S.pendingCv || S.screen !== 'games';
      if (first && !S.room && S.me.firstGame === 'todo' && !pend && ls.get('tw_welcome') !== '1' && S.modal?.type !== 'nyGift') { ls.set('tw_welcome', '1'); S.modal = { type: 'welcome' }; S.dailyShown = true; S.screen = 'games'; }
      else if (first && !S.room && S.me.games === 0 && S.me.firstGame !== 'todo' && !ls.get('tw_guide') && !S.pendingCode && !S.pendingSea && !S.pendingDk && !S.pendingBm && !S.pendingCv && S.screen === 'home') { S.screen = 'guide'; if (S.modal?.type === 'daily') S.modal = null; S.dailyShown = false; }
      if (first && S.me.admin && new URLSearchParams(location.search).get('screen') === 'admin') {
        S.screen = 'admin'; S.modal = null; send({ t: 'admin', op: 'stats' });
      }
      applyPrefs();
      break;
    }
    case 'bought': toast(t('boughtOk')); notify(); break;
    case 'room':
      if ((m.room?.code || null) !== S.chat.code) { S.chat = { code: m.room?.code || null, list: [], open: false, unread: 0 }; chatClose(); }
      S.room = m.room;
      if (!m.room) { S.game = null; S.disp = null; S.log = []; S.sheet = null; S.pin = null; }
      if (m.room && m.room.status === 'lobby') { S.game = null; S.disp = null; S.log = []; }
      break;
    case 'game': return onGame(m.state, m.events || []);
    case 'queue': S.queue = m.on; break;
    case 'top': if ((m.game || 'tycoon') === (S.topGame || 'tycoon') && (m.game !== 'tycoon' || m.by === S.topBy)) { S.top = m.list; S.myRank = m.myRank; } break;
    case 'reward': toast(`+${m.n} 💎`); notify(); if (S.modal?.type === 'daily') S.modal = null; break;
    case 'badges': S.modal = { type: 'badges', ids: m.ids, n: m.n, vip: m.vip || 0 }; notify(m.vip ? 'success' : undefined); break;
    case 'toast': toast(m.key ? t('toastKeys.' + m.key, m) : esc(m.text)); return;
    case 'spin': return startWheel(m.idx, m.prize);
    case 'admin': return onAdmin(m);
    case 'error': toast(t('errors.' + m.code), true); if (m.code === 'no_gems') { S.shopTab = 'gems'; S.screen = 'shop'; S.modal = null; } if (m.code === 'money') notify('error'); if (m.code === 'no_spins') S.wheelSpin = null;
      // yurish rad etildi — ekrandagi holat eskirgan bo'lishi mumkin: serverdan haqiqiy holatni so'raymiz
      if (/_bad_move$|^un_bad$|^mf_/.test(m.code || '')) { const g2 = g2Active(); if (g2) send({ t: g2.prefix + 'Sync' }); }
      break;
    case 'invoice':
      if (tg?.openInvoice) tg.openInvoice(m.link, (status) => { if (status === 'paid') { toast(t('paid')); notify(); } });
      else window.open(m.link, '_blank');
      return;
    case 'react': return showBubble(m.p, m.e);
    case 'chatHistory': if (m.code === S.room?.code || m.code === S.chat.code) { S.chat.code = m.code; S.chat.list = m.list || []; renderChatList(); updateChatFab(); } return;
    case 'chat': return onChat(m.msg);
    case 'shareReady': {
      const p = S.sharePending; S.sharePending = null;
      if (!p) return;
      clearTimeout(p.timer);
      try { tg.shareMessage(m.id, () => {}); } catch { openShare(p.fallbackUrl, p.fallbackText); }
      return;
    }
    case 'shareFail': { const p = S.sharePending; S.sharePending = null; if (p) { clearTimeout(p.timer); openShare(p.fallbackUrl, p.fallbackText); } return; }
    case 'history': if (m.code === S.room?.code) { S.histList = m.list; if (S.sheet?.type === 'history') render(); } return;
    case 'myGames': S.archive = m.list; break;
    case 'gameDetail': S.archiveDetail = m.game; break;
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
    case 'bankrupt': return t(e.r?.t === 'resign' ? 'ev.resign' : 'ev.bankrupt', { p: P(e.p) });
    case 'jail': case 'jailOut': case 'auto': return t('ev.' + e.k, { p: P(e.p) });
    case 'shield': return t('shieldUsed', { p: P(e.p) });
    case 'card': return t('ev.card', { p: P(e.p), card: cardText(e.card, map) });
    case 'auctionWon': return t('ev.auctionWon', { p: P(e.p), c: C(e.c), a: fmt(e.a) });
    case 'tradeOk': return t('ev.tradeOk', { p: P(e.p), to: P(e.to) });
    default: return null;
  }
}
const cardText = (id, map) => t('cards.' + id, { c21: esc(cellName(map, 21)), c13: esc(cellName(map, 13)) });

let animQ = Promise.resolve();
function setBanner(html, kind = '', ms = 2600) {
  S.banner = { html, kind, until: Date.now() + ms, id: Math.random() };
  const slot = document.querySelector('.banner-slot');
  if (slot) drawBanner(slot);
}
function drawBanner(slot) {
  const b = S.banner;
  if (!b || Date.now() > b.until) { slot.innerHTML = ''; return; }
  if (slot.dataset.id === String(b.id)) return;
  slot.dataset.id = String(b.id);
  slot.innerHTML = `<div class="banner ${b.kind}">${b.html}</div>`;
}

// Ekran tepasidagi "pin" xabar: oxirgi muhim hodisa, keyingisi kelguncha turadi
function pinFor(e, st, me) {
  const map = mapById(st.mapId);
  const N = (i) => `<b style="color:${st.players[i]?.color}">${esc(st.players[i]?.name || '?')}</b>`;
  const C = (i) => `<b>${esc(cellName(map, i))}</b>`;
  const mine = e.p === me;
  switch (e.k) {
    case 'pay':
      if (e.r?.t === 'rent') {
        if (mine) return ['bad', t('pin.youPaid', { to: N(e.to), a: fmt(e.a), c: C(e.r.c) })];
        if (e.to === me) return ['good', t('pin.paidYou', { p: N(e.p), a: fmt(e.a), c: C(e.r.c) })];
        return ['info', t('pin.rent', { p: N(e.p), to: N(e.to), a: fmt(e.a), c: C(e.r.c) })];
      }
      if (!mine) return null;
      return ['bad', e.r?.t === 'tax' ? t('pin.youTax', { a: fmt(e.a) }) : t('pin.youPaidCard', { a: fmt(e.a) })];
    case 'money':
      if (!mine) return null;
      return ['good', e.r === 'start' ? t('pin.youStart', { a: fmt(e.a) }) : t('pin.youGot', { a: fmt(e.a) })];
    case 'buy': return ['info', mine ? t('pin.youBought', { c: C(e.c), a: fmt(e.a) }) : t('pin.bought', { p: N(e.p), c: C(e.c) })];
    case 'jail': return [mine ? 'bad' : 'info', mine ? t('pin.youJail') : t('pin.jail', { p: N(e.p) })];
    case 'build': return [mine ? 'good' : 'info', mine ? t('pin.youBuild', { c: C(e.c), h: e.h }) : t('pin.build', { p: N(e.p), c: C(e.c), h: e.h })];
    case 'bankrupt': return ['bad', e.r?.t === 'resign' ? `🏳️ ${t('ev.resign', { p: N(e.p) })}` : t('pin.bankrupt', { p: N(e.p) })];
    case 'shield': return mine ? ['good', t('pin.youShield')] : null;
    case 'card': return mine ? ['info', t('pin.youCard', { card: cardText(e.card, map) })] : null;
    case 'mortgage': return mine ? ['info', t('pin.youMortgage', { c: C(e.c), a: fmt(e.a) })] : null;
    case 'auction': return ['info', t('pin.auction', { c: C(e.c) })];
    case 'auctionWon': return mine ? ['good', t('pin.youAuction', { c: C(e.c), a: fmt(e.a) })] : ['info', t('pin.auctionWon', { p: N(e.p), c: C(e.c), a: fmt(e.a) })];
    case 'auctionNone': return ['info', t('pin.auctionNone', { c: C(e.c) })];
    case 'trade': return e.to === me ? ['info', t('pin.tradeIn', { p: N(e.p) })] : null;
    case 'tradeOk': return [mine || e.to === me ? 'good' : 'info', t('pin.tradeOk', { p: N(e.p), to: N(e.to) })];
    case 'tradeNo':
      if (e.why === 'reject' && mine) return ['bad', t('pin.tradeRej', { to: N(e.to) })];
      if (e.why === 'timeout' && (mine || e.to === me)) return ['info', t('pin.tradeTimeout')];
      return null;
    default: return null;
  }
}
function setPin(p) {
  if (!p) return;
  S.pin = { kind: p[0], html: p[1], id: Math.random() };
  const el = document.querySelector('.gpin-slot');
  if (el) drawPin(el);
  if (p[0] === 'bad') notify('warning');
}
function drawPin(el) {
  const p = S.pin;
  if (!p || el.dataset.id === String(p.id)) return;
  const fresh = S.pinAnimated !== p.id;
  S.pinAnimated = p.id;
  el.dataset.id = String(p.id);
  el.innerHTML = `<div class="gpin ${p.kind} ${fresh ? 'new' : ''}">${p.html}</div>`;
}

function onGame(state, events) {
  const prev = S.game;
  const prevTurn = prev?.turn;
  const first = !prev || !S.disp || S.disp.length !== state.players.length;
  S.game = state;
  S.clockOff = state.serverNow - Date.now();
  if (first) { S.disp = state.players.map((p) => p.pos); S.trails = []; }
  const me = myIdx();
  const map = mapById(state.mapId);
  const nm = (i) => esc(i === me ? t('you') : state.players[i]?.name);
  // pul o'zgarishi -> o'yinchi kartochkasida uchadigan raqam
  if (prev && prev.players.length === state.players.length) {
    state.players.forEach((p, i) => { const d = p.money - prev.players[i].money; if (d) S.floats.push({ p: i, d, at: Date.now() }); });
  }
  if (first) S.pin = null;
  let cardPinned = false;
  const Q = (name) => { animQ = animQ.then(() => sfx(name)); };
  if (!first) for (const e of events) {
    const mine = e.p === me;
    if (e.k === 'roll') sfx('dice');
    else if (e.k === 'buy' && mine) Q('buy');
    else if (e.k === 'pay' && e.r?.t === 'rent' && (mine || e.to === me)) Q(mine ? 'coinOut' : 'coinIn');
    else if (e.k === 'pay' && mine) Q('coinOut');
    else if (e.k === 'money' && mine) Q('coinIn');
    else if (e.k === 'card' && mine) Q('card');
    else if (e.k === 'build') sfx('build');
    else if (e.k === 'jail' && mine) Q('jail');
    else if (e.k === 'auction') Q('gavel');
    else if (e.k === 'bid') sfx('bid');
    else if (e.k === 'auctionWon') Q(mine ? 'buy' : 'gavel');
    else if (e.k === 'trade' && e.to === me) { sfx('trade'); notify('warning'); }
    else if (e.k === 'tradeOk') sfx('trade');
    else if (e.k === 'tradeNo' && e.why === 'reject' && mine) sfx('no');
    else if (e.k === 'over') {
      const r = state.result?.ranking?.find((x) => x.p === me);
      Q(r?.place === 1 ? 'win' : 'lose');
    }
  }
  if (state.phase !== 'auction') S.auHide = null;
  if (!state.trade) { S.tradeHide = null; if (S.sheet?.type === 'trade' && S.tb?.counter) S.sheet = null; }
  for (const e of events) {
    const line = evText(e, state);
    if (line) S.log.unshift(line);
    const pin = pinFor(e, state, me);
    if (pin && !(cardPinned && (e.k === 'pay' || e.k === 'money') && e.r !== 'start' && e.r?.t !== 'rent')) {
      animQ = animQ.then(() => setPin(pin));
      if (e.k === 'card' && e.p === me) cardPinned = true;
    }
    if (e.k === 'roll') {
      S.rollAnim = true; S.lastRoller = e.p; if (e.p === me) haptic('medium');
      if (e.d[0] === e.d[1]) animQ = animQ.then(() => setBanner(t('doubles'), 'dbl', 1200));
    }
    if (e.k === 'move') {
      const { p, from, to, steps } = e;
      S.animating = true;
      animQ = animQ.then(() => animateMove(p, from, to, steps)).then(() => {
        const c = BOARD[to];
        if (c.kind === 'prop' || c.kind === 'rail') {
          const thumb = premium() && c.kind === 'prop' ? `<i class="bthumb" style="background-image:url(${imgUrl(state.mapId, to, 's')})"></i>` : '';
          setBanner(`${thumb}<span><b style="color:${state.players[p].color}">${nm(p)}</b> → ${esc(cellName(map, to))}</span>`);
        }
      });
    }
    if (e.k === 'buy') animQ = animQ.then(() => { setBanner(`<span><b style="color:${state.players[e.p].color}">${nm(e.p)}</b> ${esc(cellName(map, e.c))} ${t('boughtIt')}</span>`, 'buy'); if (premium()) burst(e.c, state.players[e.p].color); });
    if (e.k === 'pay' && e.r?.t === 'rent') {
      animQ = animQ.then(() => setBanner(`<span>${t('rentPaid', { p: `<b style="color:${state.players[e.p].color}">${nm(e.p)}</b>`, to: `<b style="color:${state.players[e.to].color}">${nm(e.to)}</b>`, a: fmt(e.a) })}</span>`, 'rent'));
      if (e.p === me || e.to === me) notify(e.p === me ? 'warning' : 'success');
    }
    if (e.k === 'money' && e.r === 'start') animQ = animQ.then(() => setBanner(t('passStart'), 'start', 1400));
    if (e.k === 'card') {
      const txt = cardText(e.card, map);
      animQ = animQ.then(() => setBanner(`<span>🎲 <b style="color:${state.players[e.p].color}">${nm(e.p)}</b>: ${txt}</span>`, 'card', 3000));
    }
    if (e.k === 'shield') animQ = animQ.then(() => setBanner(`<span>${t('shieldUsed', { p: nm(e.p) })}</span>`, 'buy', 2600));
    if (e.k === 'bankrupt') animQ = animQ.then(() => setBanner(`<span>💥 ${t('ev.bankrupt', { p: nm(e.p) })}</span>`, 'bad', 3000));
  }
  S.log = S.log.slice(0, 3);
  if (S.sheet?.type === 'history' && events.some((e) => ['buy', 'auctionWon', 'tradeOk', 'pay', 'card', 'jail', 'build', 'bankrupt', 'mortgage', 'shield'].includes(e.k))) send({ t: 'history' });
  if (state.phase !== 'buy' && S.sheet?.type === 'buy') S.sheet = null;
  if (isMyTurn() && prevTurn !== state.turn && !first) { notify(); Q('turn'); animQ = animQ.then(() => setBanner(t('yourTurn'), 'turn', 1600)); }
  animQ = animQ.then(() => {
    // yakuniy sinxronlash (turma, kartalar va h.k.)
    if (S.game === state) {
      S.disp = state.players.map((p) => p.pos); placeTokens();
      // figura yurib bo'lgach sotib olish oynasini ochamiz
      if (S.animating) { S.animating = false; if (state.phase === 'buy') render(); }
    }
  });
  render();
  if (S.rollAnim) setTimeout(() => { S.rollAnim = false; }, 600);
}

const TRAIL_MS = 1800;
function cellXY(pos) { const [r, c] = POS[pos]; return { x: ((c - 0.5) / 7) * 100, y: ((r - 0.5) / 7) * 100 }; }
function addTrail(pos, color) {
  const tr = { pos, color, at: Date.now() };
  S.trails.push(tr);
  S.trails = S.trails.filter((x) => Date.now() - x.at < TRAIL_MS);
  const layer = document.querySelector('.tokens');
  if (layer) layer.appendChild(trailEl(tr));
}
function trailEl(tr) {
  const el = document.createElement('div');
  const { x, y } = cellXY(tr.pos);
  el.className = 'trail' + (premium() ? ' prem' : '');
  el.style.cssText = `left:${x}%;top:${y}%;--c:${tr.color};animation-delay:-${Date.now() - tr.at}ms`;
  return el;
}
function burst(pos, color) {
  const layer = document.querySelector('.tokens');
  if (!layer) return;
  const { x, y } = cellXY(pos);
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('i');
    const a = (Math.PI * 2 * i) / 10;
    s.className = 'spark';
    s.style.cssText = `left:${x}%;top:${y}%;--c:${color};--dx:${Math.cos(a) * 28}px;--dy:${Math.sin(a) * 28}px`;
    layer.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
}
function landPulse(pos, color) {
  const layer = document.querySelector('.tokens');
  if (!layer) return;
  const { x, y } = cellXY(pos);
  const el = document.createElement('div');
  el.className = 'land' + (premium() ? ' prem' : '');
  el.style.cssText = `left:${x}%;top:${y}%;--c:${color}`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

async function animateMove(p, from, to, steps) {
  if (!S.disp || !S.game) return;
  const color = S.game.players[p]?.color || '#fff';
  if (steps > 0 && steps <= 24) {
    for (let i = 1; i <= steps; i++) {
      addTrail(S.disp[p], color);
      S.disp[p] = (from + i) % 24;
      placeTokens(p);
      sfx('step');
      await sleep(150);
    }
  } else {
    addTrail(S.disp[p], color);
    S.disp[p] = to; placeTokens(); await sleep(200);
  }
  landPulse(to, color);
  if (premium()) burst(to, color);
}

function placeTokens(hopIdx) {
  const layer = document.querySelector('.tokens');
  if (!layer || !S.game) return;
  const me = myIdx();
  const turn = S.game.phase !== 'over' ? S.game.turn : -1;
  const groups = {};
  S.game.players.forEach((pl, i) => { if (!pl.bankrupt) (groups[S.disp[i]] ||= []).push(i); });
  S.game.players.forEach((pl, i) => {
    let el = layer.querySelector(`.token[data-p="${i}"]`);
    if (pl.bankrupt) { el?.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.dataset.p = i;
      el.style.setProperty('--c', pl.color);
      el.innerHTML = tokenSvg(pl.skin, pl.color, !!pl.vip, 24);
      layer.appendChild(el);
    }
    el.className = 'token' + (i === me ? ' me' : '') + (i === turn ? ' cur' : '') + (premium() ? ' prem' : '');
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

function spawnFloats() {
  const now = Date.now();
  for (const f of S.floats) {
    if (f.done) continue;
    f.done = true;
    const chip = document.querySelector(`.g-pl[data-p="${f.p}"]`);
    if (!chip) continue;
    const r = chip.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'float ' + (f.d > 0 ? 'up' : 'down');
    el.textContent = (f.d > 0 ? '+' : '−') + fmt(Math.abs(f.d));
    el.style.left = `${r.left + r.width / 2}px`;
    el.style.top = `${r.top + 12}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }
  S.floats = S.floats.filter((f) => now - f.at < 3000 && !f.done);
}

function showBubble(p, e, isText = false) {
  const el = document.querySelector(`.g-pl[data-p="${p}"]`);
  if (!el) return;
  el.querySelector('.bubble.txt')?.remove();
  const b = document.createElement('div');
  b.className = 'bubble' + (isText ? ' txt' : ''); b.textContent = e;
  el.appendChild(b);
  setTimeout(() => b.remove(), isText ? 3500 : 2000);
}

// ---------------- chat ----------------
// Sea / Durak xonalari uchun chatni xonaga bog'lash
function syncChat(code) {
  if (code === S.chat.code) return;
  S.chat = { code, list: [], open: false, unread: 0 };
  chatClose();
  if (code) send({ t: 'chatHist' });
}
const chatTime = (ts) => { const d = new Date(ts); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
let chatEl = null;
function chatPanel() {
  if (chatEl) return chatEl;
  chatEl = document.createElement('div');
  chatEl.id = 'chatPanel';
  chatEl.className = 'chatp';
  chatEl.hidden = true;
  chatEl.innerHTML = `<div class="chath"><b class="grow cttl"></b><button class="cclose" data-chat="close" aria-label="close"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="chatlist"></div><div class="chatquick"></div>
    <form class="chatin"><input maxlength="200" enterkeyhint="send" autocomplete="off"><button type="submit" aria-label="send"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg></button></form>`;
  document.body.appendChild(chatEl);
  chatEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-chat="close"]')) return chatClose();
    const q = e.target.closest('[data-q]');
    if (q) { haptic(); send({ t: 'chat', text: q.dataset.q }); }
  });
  chatEl.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = chatEl.querySelector('input');
    const text = inp.value.trim();
    if (!text) return;
    send({ t: 'chat', text });
    inp.value = '';
    haptic();
  });
  return chatEl;
}
function chatOpen() {
  const el = chatPanel();
  el.querySelector('.cttl').textContent = t('chat');
  el.querySelector('input').placeholder = t('chatPh');
  el.querySelector('.chatquick').innerHTML = (tRaw('chatQuick') || []).map((q) => `<button data-q="${esc(q)}">${esc(q)}</button>`).join('');
  el.style.zoom = $app.style.zoom || '';
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('on'));
  S.chat.open = true; S.chat.unread = 0;
  renderChatList();
  updateChatFab();
}
function chatClose() {
  if (!chatEl) return;
  chatEl.classList.remove('on');
  chatEl.hidden = true;
  chatEl.querySelector('input')?.blur();
  S.chat.open = false;
  updateChatFab();
}
function chatRow(m, prev) {
  const mine = m.id === S.me?.id;
  const cont = prev && prev.id === m.id && m.at - prev.at < 120000;
  const name = `${m.vip ? '👑 ' : ''}${esc(m.name)}${mine ? ` <span class="cyou">(${t('you')})</span>` : ''}`;
  return `<div class="cm ${mine ? 'me' : ''} ${cont ? 'cont' : ''}" style="--mc:${m.color}">
    ${cont ? '<span class="cav ghost"></span>' : `<span class="cav">${esc((m.name || '?').trim()[0] || '?').toUpperCase()}</span>`}
    <div class="cb">${cont ? '' : `<div class="cnm">${name}</div>`}<div class="ct">${esc(m.text)}<time>${chatTime(m.at)}</time></div></div></div>`;
}
function renderChatList() {
  if (!chatEl || chatEl.hidden) return;
  const box = chatEl.querySelector('.chatlist');
  const list = S.chat.list;
  box.innerHTML = list.length ? list.map((m, i) => chatRow(m, list[i - 1])).join('') : `<div class="cempty">${t('chatEmpty')}</div>`;
  box.scrollTop = box.scrollHeight;
}
function onChat(msg) {
  S.chat.list.push(msg);
  if (S.chat.list.length > 60) S.chat.list.shift();
  const mine = msg.id === S.me?.id;
  if (S.chat.open) {
    const box = chatEl.querySelector('.chatlist');
    const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.querySelector('.cempty')?.remove();
    box.insertAdjacentHTML('beforeend', chatRow(msg, S.chat.list[S.chat.list.length - 2]));
    if (nearBottom || mine) box.scrollTop = box.scrollHeight;
  } else if (!mine) {
    S.chat.unread++;
    notify('success');
  }
  if (S.game && S.room) {
    const pi = S.game.players.findIndex((p) => p.id === msg.id);
    if (pi >= 0 && !S.chat.open) showBubble(pi, msg.text.length > 40 ? msg.text.slice(0, 38) + '…' : msg.text, true);
  }
  updateChatFab();
}
function chatPreview() {
  const m = S.chat.list[S.chat.list.length - 1];
  return m ? `<b style="color:${m.color}">${m.vip ? '👑 ' : ''}${esc(m.id === S.me?.id ? t('you') : m.name)}:</b> ${esc(m.text)}` : `<span class="muted">${t('chatPh')}</span>`;
}
function updateChatFab() {
  document.querySelectorAll('.chat-fab').forEach((b) => {
    b.classList.toggle('open', S.chat.open);
    const n = b.querySelector('.cbadge');
    if (n) { n.textContent = S.chat.unread > 9 ? '9+' : String(S.chat.unread); n.hidden = !S.chat.unread; }
  });
  document.querySelectorAll('.chat-last').forEach((el) => { el.innerHTML = chatPreview(); });
}
const ICON_CHAT = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5c-4.9 0-8.8 3.4-8.8 7.7 0 2.3 1.1 4.4 3 5.8l-.7 3.5 3.9-2.1c.8.2 1.7.3 2.6.3 4.9 0 8.8-3.4 8.8-7.6S16.9 3.5 12 3.5z"/></svg>';
const chatBtnHtml = () => `<button class="rbtn chat-fab ${S.chat.open ? 'open' : ''}" data-act="chatOpen" aria-label="${t('chat')}">${ICON_CHAT}<span class="cbadge" ${S.chat.unread ? '' : 'hidden'}>${S.chat.unread > 9 ? '9+' : S.chat.unread}</span></button>`;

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
  const vip = u?.vip || (u?.vip_until || 0) > Date.now();
  const cls = 'avatar' + (vip ? ' vipring' : '');
  if (u?.photo_url) return `<div class="${cls}" style="${st}"><img src="${esc(u.photo_url)}" alt=""></div>`;
  return `<div class="${cls}" style="${st}">${letter}</div>`;
}
// tepadagi balans: 🔶 o'yin olmosi va 💎 haqiqiy olmos (bosilsa — olmos do'koni)
const diamondPill = () => `<button class="pill wallet" data-act="shopGo" data-tab="gems"><span class="wg">${GI}${fmt(S.me?.diamonds)}</span><span class="wr">💎${fmt(S.me?.gems)}</span></button>`;
const flag = (m, size = 44) => `<div class="flag" style="background:${m.color};width:${size}px;height:${size}px">${m.vip ? ICON.globe : esc(m.code)}</div>`;

function nav(on) {
  const it = (id, icon, label) => `<button class="${on === id ? 'on' : ''}" data-nav="${id}">${icon}${label}</button>`;
  const dot = S.me && ((S.me.daily && !S.me.daily.claimed) || S.me.spins?.left > 0 || S.me.quests?.some((q) => q.p >= q.target && !q.claimed)) ? '<span class="ndot"></span>' : '';
  return `<nav class="nav">${it('games', ICON.home, t('navPlay'))}${it('tasks', ICON.gift + dot, t('navTasks'))}${it('shop', ICON.bag, t('navShop'))}${it('top', ICON.cup, t('navTop'))}${it('profile', ICON.user, t('navProfile'))}</nav>`;
}

// ---------------- ekranlar ----------------
function homeView() {
  const m = mapById(S.selMap);
  const me = S.me;
  return `<div class="screen">
    <div class="pad row" style="padding-top:18px">
      <button class="icon-btn" data-go="games" aria-label="back">${ICON.back}</button>
      ${avatar(me, 48)}
      <div class="grow"><div style="font-weight:800;font-size:16px">${esc(me.name)} ${me.vip ? '<span class="badge-vip">VIP</span>' : ''}</div>
      <div class="muted" style="font-size:13px">${t('rating')} ${me.rating}</div></div>
      ${langBtn()}${diamondPill()}
    </div>
    <div class="pad" style="padding-top:22px">
      <div class="hero">Tycoon<br><span style="color:var(--gold)">World</span></div>
      <div class="muted" style="font-size:14px;margin-top:8px">${t('tagline')}</div>
    </div>
    <div class="pad" style="margin-top:16px">
      <div class="card row" style="padding:14px 16px">
        ${flag(m)}
        <div class="grow"><div class="muted" style="font-size:12px">${t('map')}</div>
          <div style="font-weight:800;font-size:16px">${esc(mapName(m))}</div>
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
    <div class="pad" style="margin-top:14px"><button class="archive-btn" data-act="guideOpen">
      <span style="font-size:24px">📘</span><div class="grow" style="text-align:left"><b>${t('howTo')}</b><div class="muted" style="font-size:12px">${t('howToSub')}</div></div><span class="muted">›</span></button></div>
    <div class="pad" style="margin-top:10px"><button class="archive-btn" data-act="archiveOpen">
      <span style="font-size:24px">📚</span><div class="grow" style="text-align:left"><b>${t('archive')}</b><div class="muted" style="font-size:12px">${t('archiveSub')}</div></div><span class="muted">›</span></button></div>
    <div style="flex:1;min-height:16px"></div>
  </div>${nav('games')}`;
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
        <div class="grow"><div style="font-weight:800;font-size:15px">${esc(mapName(x))}</div><div class="muted" style="font-size:12px">${x.cities.map(esc).join(' · ')}</div></div>
        ${x.id === S.selMap ? ICON.check : x.vip && !S.me.vip ? '<span class="badge-vip">VIP</span>' : ''}
      </button>`).join('')}
    </div>
    <div class="pad" style="padding-top:18px;padding-bottom:8px;font-weight:800;font-size:14px">${t('placesOn', { m: esc(mapName(m)) })}</div>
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
      <button class="pill" style="margin-right:8px;font-size:12px" ${host ? 'data-act="roomMap"' : ''}>${esc(mapName(m))}</button></div>
    <div class="pad" style="margin-top:12px"><div class="code-box">
      <div class="muted" style="font-size:12px;font-weight:700">${t('roomCode')}</div>
      <div class="code">${esc(r.code)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn" style="height:44px;font-size:14px;background:var(--bg)" data-act="copy">${t('copy')}</button>
        <button class="btn tg" style="height:44px;font-size:14px" data-act="share">${t('shareTg')}</button>
      </div></div></div>
    <div class="pad row" style="padding-top:16px;padding-bottom:8px;gap:10px"><b style="font-size:15px" class="grow">${t('players')} <span class="muted" style="font-size:13px;font-weight:700">${r.players.length} / ${r.max}</span></b><span class="lobby-chat">${chatBtnHtml()}</span></div>
    <div class="pad col" style="gap:8px">${seats.join('')}</div>
    <div class="pad" style="padding-top:14px;padding-bottom:8px;font-weight:800;font-size:15px">${t('settings')}</div>
    <div class="pad"><div class="card">
      <div class="kv"><span class="muted">${t('startMoney')}</span><b>1 500</b></div>
      <div class="kv" style="flex-direction:column;gap:10px;align-items:stretch"><div class="row" style="justify-content:space-between"><span class="muted">${t('gameTime')}</span><b>${r.minutes || 20} ${t('min')}</b></div>
        ${r.quick ? '' : `<div class="mins">${[5, 10, 15, 20, 25, 30].map((m) => {
          const votes = Object.entries(r.votes || {}).filter(([, v]) => v === m).length;
          const mine = !host && r.votes?.[S.me.id] === m;
          return `<button class="minb ${(r.minutes || 20) === m ? 'on' : ''} ${mine ? 'voted' : ''}" data-act="setMinutes" data-m="${m}">${m}${votes ? `<i>${'👍'.repeat(Math.min(votes, 3))}</i>` : ''}</button>`;
        }).join('')}</div>
        <div class="muted" style="font-size:11px">${host ? t('minHost') : t('minVote')}${(r.minutes || 20) <= 10 ? ' · ' + t('minShort') : ''}</div>`}</div>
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
    inner = premium() && c.kind === 'prop' ? `<i class="ph" style="background-image:url(${imgUrl(g.mapId, idx, 's')})"></i>` : '';
    inner += `<span class="cs" style="background:${strip}"></span>`;
    if (c.kind === 'rail') inner += '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#9AA3BD" stroke-width="2.4" aria-hidden="true" style="margin-top:6px"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M8 21l2-4M16 21l-2-4M5 11h14"/></svg>';
    inner += `<span class="cn">${esc(cellName(map, idx))}</span><span class="cp">${c.price}</span>`;
    if (pr) {
      const oc = g.players[pr.owner]?.color || '#fff';
      cls += pr.owner === myIdx() ? ' owned mine' : ' owned';
      inner += `<span class="tint" style="--oc:${oc}"></span><span class="own" style="background:${oc}"></span>`;
      if (pr.houses) inner += `<span class="hs">${Array.from({ length: pr.houses }, (_, k) => `<i class="${pr.houses === 3 && k === 2 ? 'hotel' : ''}"></i>`).join('')}</span>`;
      if (pr.mortgaged) cls += ' mort';
    }
  }
  const ocv = pr ? `;--oc:${g.players[pr.owner]?.color}` : '';
  return `<div class="${cls}${hl}" style="${style}${ocv}" data-cell="${idx}">${inner}</div>`;
}

function centerHtml(g) {
  const cur = g.players[g.turn];
  const mine = isMyTurn();
  const me = g.players[myIdx()];
  const roller = g.players[S.lastRoller ?? g.turn] || cur;
  const ds = roller?.dice || 'classic';
  const dice = `<div class="dice">${dieHtml(g.dice[0], S.rollAnim ? 'roll' : '', ds)}${dieHtml(g.dice[1], S.rollAnim ? 'roll' : '', ds)}</div>`;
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
    return `<div class="center"><div class="banner-slot" data-keep></div><div style="font-weight:800;font-size:15px;color:#FF7A7E">${t('bankruptL')}</div>
      <div class="muted" style="font-size:12px">${t('turnOf')} <span style="color:${cur.color}">${esc(cur.name)}</span></div>${dice}
      <button class="btn act" data-act="leave">${t('leave')}</button></div>`;
  }
  const deco = premium() ? `<div class="cdeco"><i class="ring"></i><i class="coin c1"></i><i class="coin c2"></i><i class="coin c3"></i></div>` : '';
  return `<div class="center ${premium() ? 'prem' : ''}">${deco}
    <div class="banner-slot" data-keep></div>
    <div class="who">${t('turnOf')} <span style="color:${cur.color}">${mine ? t('you') : esc(cur.name)}</span></div>
    ${dice}
    ${actions}
    <div class="tbar"><i id="tbar" style="width:100%"></i></div>
    <div class="muted" style="font-size:11px" id="tleft"></div>
    ${mine && g.phase === 'end' ? `<div class="muted" style="font-size:10px">${t('endHint')}</div>` : factHtml(g.mapId)}
  </div>`;
}

function factHtml(mapId) {
  const list = factsOf(mapId);
  if (!list.length) return '';
  const m = mapById(mapId);
  const f = list[S.factIdx % list.length];
  return `<div class="fact"><span class="fflag" style="background:${m.color}">${esc(m.code === 'W' ? '🌍' : m.code)}</span><div><b>${t('didYouKnow')}</b> <span id="factTxt">${esc(f)}</span></div></div>`;
}
setInterval(() => {
  S.factIdx++;
  const el = document.getElementById('factTxt');
  if (el && S.game) {
    const list = factsOf(S.game.mapId);
    if (list.length) { el.parentElement.parentElement.classList.remove('fin'); void el.offsetWidth; el.textContent = list[S.factIdx % list.length]; el.parentElement.parentElement.classList.add('fin'); }
  }
}, 12000);

function gameView() {
  const g = S.game;
  const map = mapById(g.mapId);
  const n = g.players.length;
  const owned = {};
  for (const pr of Object.values(g.props)) owned[pr.owner] = (owned[pr.owner] || 0) + 1;
  const players = g.players.map((p, i) => `<div class="g-pl ${p.bankrupt ? 'dead' : ''} ${p.vip ? 'vipc' : ''} ${i === g.turn && g.phase !== 'over' ? 'turn' : ''}" data-p="${i}" style="--pc:${p.color}">
      <div class="n" style="color:${p.color}">${p.vip ? '<span class="crown">👑</span>' : ''}${esc(p.id === S.me.id ? t('you') : p.name)}</div>
      <div class="m">${p.bankrupt ? '—' : fmt(p.money)}</div>
      <div class="pc"><span class="pdot" style="background:${p.color}"></span>${owned[i] || 0} ${t('props')}${p.shield ? ' · 🛡' : ''}</div>
      ${p.inJail ? `<div class="tag">${t('cells.jail')}</div>` : !p.connected && !p.isBot ? `<div class="tag">${t('offline')}</div>` : p.auto ? `<div class="tag">${t('autoPlay')}</div>` : ''}
    </div>`).join('');
  let cells = '';
  for (let i = 0; i < 24; i++) cells += cellHtml(i, g, map);
  const scene = S.me?.scenes?.tycoon || 'classic';
  return `<div class="screen scene-${scene} g-tycoon" style="padding-bottom:0">${sceneFx(scene)}
    <div class="top-bar" style="padding-top:10px">
      <div class="grow gpin-slot" data-keep>${S.pin ? '' : `<div class="gtitle">${esc(mapName(map))} · ${esc(S.room?.code || '')}</div>`}</div>
      <div class="pill" style="font-size:13px;padding:6px 10px">${ICON.clock}<span id="gclock">--:--</span></div>
    </div>
    <div class="g-players" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${players}</div>
    <div class="board-wrap th-${boardTheme()} ${premium() ? 'prem' : ''}"><div class="board">${cells}${centerHtml(g)}<div class="tokens" data-keep></div></div></div>
    <button class="g-log" data-act="historyOpen" aria-label="${t('history')}">
      <span class="g-log-h">📜 ${t('history')} <span>›</span></span>
      ${S.log.map((l) => `<div>${l}</div>`).join('') || `<div class="muted">${t('historyEmpty')}</div>`}
    </button>
    <div style="flex:1"></div>
    ${tradeStrip(g)}
    <div class="g-bar">
      <button class="rbtn" data-act="menuOpen" aria-label="${t('menu')}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
      <div class="grow"></div>
      <button class="rbtn" data-act="tradeOpen" aria-label="${t('trade')}"><span style="font-size:24px;line-height:1">🤝</span></button>
      <button class="rbtn" data-act="assets" aria-label="${t('myProps')}">${ICON.props.replace(/width="18" height="18"/, 'width="24" height="24"')}</button>
      <button class="rbtn" data-act="react" aria-label="${t('reaction')}">${ICON.smile.replace(/width="18" height="18"/, 'width="24" height="24"')}</button>
      ${chatBtnHtml()}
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
  const head = premium()
    ? `<div class="head photo" style="--gc:${GROUP_COLORS[c.g]}"><i style="background-image:url(${imgUrl(g.mapId, idx, 'l')})"></i><small>${esc(map.cities[Math.floor(c.g / 2)]).toUpperCase()}</small><div>${esc(cellName(map, idx))}</div></div>`
    : `<div class="head" style="background:${GROUP_COLORS[c.g]};color:${textCol}"><small>${esc(map.cities[Math.floor(c.g / 2)]).toUpperCase()}</small><div>${esc(cellName(map, idx))}</div></div>`;
  return `<div class="prop-card ${premium() ? 'prem' : ''}">${head}
    <div class="body">${rows.map((r, k) => `<div class="r ${k === level ? 'on' : ''}"><span>${r}</span><b>${base * RENT_MULT[k]}</b></div>`).join('')}
      <div class="foot"><span>${t('houseMortgage', { h: houseCost(idx), m: c.price / 2 })}</span>
      <span>${pr ? `${t('owner')}: ${esc(g.players[pr.owner].name)}${pr.mortgaged ? ' · ' + t('mortgaged') : ''}` : t('noOwner')}</span></div></div></div>`;
}

function buySheet() {
  const g = S.game;
  const idx = g.pending.cell;
  const me = g.players[myIdx()];
  const price = BOARD[idx].price;
  return `<div data-k="buy" class="overlay" data-overlay="buy"><div class="sheet">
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

// Joyning hozirgi ijarasi (server formulasi bilan bir xil)
function rentOf(g, idx, housesOverride) {
  const c = BOARD[idx], pr = g.props[idx];
  if (!pr) return 0;
  if (c.kind === 'rail') {
    const n = BOARD.reduce((sum, cc, i) => sum + (cc.kind === 'rail' && g.props[i]?.owner === pr.owner ? 1 : 0), 0);
    return 25 * 2 ** (n - 1);
  }
  const h = housesOverride ?? pr.houses;
  const base = baseRent(idx);
  if (h > 0) return base * RENT_MULT[h + 1];
  const full = BOARD.every((cc, i) => cc.kind !== 'prop' || cc.g !== c.g || (g.props[i]?.owner === pr.owner && !g.props[i]?.mortgaged));
  return full ? base * 2 : base;
}

// Bitta mulk uchun boshqaruv: daraja, ijara, yangilash, garov
function propControls(idx) {
  const g = S.game, mi = myIdx(), me = g.players[mi], map = mapById(g.mapId);
  const c = BOARD[idx], pr = g.props[idx];
  const turnOk = ['roll', 'buy', 'end'].includes(g.phase) && !me.bankrupt;
  const group = c.kind === 'prop' ? BOARD.map((cc, i) => (cc.kind === 'prop' && cc.g === c.g ? i : -1)).filter((i) => i >= 0) : [];
  const ownsAll = c.kind === 'prop' && group.every((i) => g.props[i]?.owner === mi);
  const groupHouses = group.some((i) => g.props[i]?.houses > 0);
  const mortVal = Math.round(c.price / 2), redeem = Math.round(c.price * 0.55);
  let up = '', note = '';
  if (c.kind === 'prop' && !pr.mortgaged) {
    if (pr.houses >= 3) up = `<div class="btn sm inuse" style="width:auto">${t('maxLevel')}</div>`;
    else {
      const hotelLocked = pr.houses === 2 && (!ownsAll || group.some((i) => g.props[i]?.mortgaged));
      const cost = houseCost(idx);
      const dis = !turnOk || hotelLocked || me.money < cost;
      up = `<button class="btn sm green" data-g="build" data-cell="${idx}" ${dis ? 'disabled' : ''}>${t('upgradeCost', { n: cost })}</button>`;
      if (hotelLocked) note = t('needGroupHotel', { a: esc(cellName(map, group[0])), b: esc(cellName(map, group[1])) });
      else if (!turnOk) note = t('notYourTurnBuild');
      else if (pr.houses < 3) note = `${t('rentNow', { n: rentOf(g, idx) })} → ${t('rentNext', { n: rentOf(g, idx, pr.houses + 1) })}`;
    }
  }
  const btns = [up];
  if (pr.houses > 0) btns.push(`<button class="btn sm ghost" data-g="sellHouse" data-cell="${idx}">${t('sellH', { n: Math.round(houseCost(idx) / 2) })}</button>`);
  if (!pr.mortgaged && !groupHouses) btns.push(`<button class="btn sm ghost mortbtn" data-g="mortgage" data-cell="${idx}">🏦 +${mortVal}</button>`);
  if (pr.mortgaged) btns.push(`<button class="btn sm" data-g="unmortgage" data-cell="${idx}" ${me.money < redeem ? 'disabled' : ''}>${t('unmortgage', { n: redeem })}</button>`);
  const stars = c.kind === 'prop' ? `<span class="lvl">${[1, 2, 3].map((k) => `<i class="${pr.houses >= k ? 'on' : ''}">${k === 3 ? '🏨' : '★'}</i>`).join('')}</span>` : '';
  return `<div class="prop-row col" style="align-items:stretch;gap:8px">
    <div class="row" style="gap:10px"><span class="bar" style="background:${c.kind === 'rail' ? '#9AA3BD' : GROUP_COLORS[c.g]}"></span>
      <div class="grow"><div style="font-size:14px;font-weight:800">${esc(cellName(map, idx))} ${stars}</div>
      <div style="font-size:12px" class="muted">${pr.mortgaged ? `<span style="color:#FF9A6A">${t('mortgagedInfo', { r: redeem })}</span>` : `${t('rentNow', { n: rentOf(g, idx) })}${ownsAll ? ' · 🎨×2' : ''}`}</div></div></div>
    ${note ? `<div class="pnote">${note}</div>` : ''}
    <div class="btns" style="justify-content:flex-start">${btns.join('')}</div></div>`;
}

function assetsSheet() {
  const g = S.game;
  const mi = myIdx();
  const me = g.players[mi];
  const mine = Object.entries(g.props).filter(([, pr]) => pr.owner === mi).map(([k]) => +k).sort((a, b) => a - b);
  return `<div data-k="assets" class="overlay" data-overlay="close"><div class="sheet">
    <div class="grab"></div>
    <div class="row" style="justify-content:space-between"><b style="font-size:16px">${t('myProps')} · ${mine.length}</b><span style="font-weight:800;color:var(--gold)">${fmt(me.money)}</span></div>
    ${mine.map(propControls).join('') || `<div class="muted" style="text-align:center;padding:20px">${t('noProps')}</div>`}
    <button class="btn" data-act="closeSheet">${t('close')}</button>
  </div></div>`;
}

function cellSheet(idx) {
  const c = BOARD[idx];
  if (c.kind !== 'prop' && c.kind !== 'rail') return '';
  const pr = S.game.props[idx];
  const mineHere = pr?.owner === myIdx();
  const other = pr && !mineHere && !pr.houses && !S.game.players[myIdx()]?.bankrupt;
  return `<div data-k="cell${idx}" class="overlay center-modal" data-overlay="close"><div class="sheet">${propCard(idx, S.game)}
    ${mineHere ? propControls(idx) : ''}
    ${other ? `<button class="btn gold" data-act="offerBuy" data-c="${idx}">🤝 ${t('offerBuy', { p: esc(S.game.players[pr.owner].name) })}</button>` : ''}
    ${pr && !mineHere && pr.houses ? `<div class="pnote">${t('noTradeHouses')}</div>` : ''}
    <button class="btn" data-act="closeSheet">${t('close')}</button></div></div>`;
}


// ---------------- savdo va auksion ----------------
const PNAME = (g, i) => `<b style="color:${g.players[i]?.color}">${esc(i === myIdx() ? t('you') : g.players[i]?.name || '?')}</b>`;
const cellVal = (g, c) => (g.props[c]?.mortgaged ? BOARD[c].price / 2 : BOARD[c].price);
const offerVal = (o) => o.money + o.cells.reduce((sum, c) => sum + BOARD[c].price, 0);
function tradeable(g, owner) {
  return Object.entries(g.props).filter(([, pr]) => pr.owner === owner && !pr.houses).map(([k]) => +k).sort((a, b) => a - b);
}
// shu joy olinsa, oluvchining guruhi to'ladimi
function completesFor(g, who, c) {
  const cc = BOARD[c];
  if (cc.kind !== 'prop') return false;
  return BOARD.every((x, i) => x.kind !== 'prop' || x.g !== cc.g || i === c || g.props[i]?.owner === who);
}

function tradeStrip(g) {
  const tr = g.trade, me = myIdx();
  if (!tr) return '';
  if (tr.from === me) return `<div class="tstrip"><span class="grow">${t('tradeWait', { p: PNAME(g, tr.to) })} · <span id="trleft"></span></span><button class="btn sm ghost" data-act="tradeCancel">${t('cancel')}</button></div>`;
  if (tr.to === me) return `<div class="tstrip in"><span class="grow">${t('tradeIn', { p: PNAME(g, tr.from) })} · <span id="trleft"></span></span><button class="btn sm gold" data-act="tradeShow">${t('tradeView')}</button></div>`;
  return `<div class="tstrip"><span class="grow">${t('tradeWatch', { p: PNAME(g, tr.from), to: PNAME(g, tr.to) })}</span></div>`;
}

function cellChip(g, c, on, side, mark) {
  const map = mapById(g.mapId);
  const col = BOARD[c].kind === 'rail' ? '#9AA3BD' : GROUP_COLORS[BOARD[c].g];
  const tag = side ? `data-act="tbCell" data-side="${side}" data-c="${c}"` : '';
  return `<${side ? 'button' : 'div'} class="tcell ${on ? 'on' : ''}" ${tag} style="--gc:${col}"><i></i><span class="grow">${esc(cellName(map, c))}${g.props[c]?.mortgaged ? ' 🏦' : ''}${mark ? `<small>${t('completes')}</small>` : ''}</span><b>${BOARD[c].price}</b></${side ? 'button' : 'div'}>`;
}

function offerList(g, o, getter) {
  const rows = o.cells.map((c) => cellChip(g, c, true, null, completesFor(g, getter, c)));
  if (o.money) rows.push(`<div class="tcell on money"><i></i><span class="grow">💵 ${t('money')}</span><b>${fmt(o.money)}</b></div>`);
  return rows.join('') || `<div class="muted" style="font-size:13px;padding:6px 2px">${t('nothing')}</div>`;
}

function fairBar(give, want) {
  const vg = offerVal(give), vw = offerVal(want);
  const lo = Math.min(vg, vw), hi = Math.max(vg, vw);
  const pct = vg + vw ? Math.round((vw / (vg + vw)) * 100) : 50;
  const msg = !give.cells.length && !want.cells.length ? ['warn', t('tradeEmpty')]
    : lo < hi * 0.3 ? ['bad', t('tradeUnfair')] : lo < hi * 0.6 ? ['warn', t('tradeWarn')] : ['ok', t('tradeFair')];
  return { ok: msg[0] !== 'bad' && (give.cells.length || want.cells.length),
    html: `<div class="fair"><div class="fbar"><i style="width:${100 - pct}%"></i></div><div class="frow"><span>${fmt(vg)}</span><span>${fmt(vw)}</span></div><div class="fmsg ${msg[0]}">${msg[1]}</div></div>` };
}

function tradeSheet() {
  const g = S.game, me = myIdx(), tb = S.tb;
  if (tb.to == null) {
    const others = g.players.map((p, i) => i).filter((i) => i !== me && !g.players[i].bankrupt);
    return `<div data-k="tpick" class="overlay" data-overlay="close"><div class="sheet"><div class="grab"></div>
      <b style="font-size:17px">${t('tradePick')}</b>
      <div class="col" style="gap:8px">${others.map((i) => `<button class="tpick" data-act="tbTo" data-p="${i}" style="--pc:${g.players[i].color}"><span class="pdot" style="background:${g.players[i].color}"></span><b class="grow">${esc(g.players[i].name)}</b><span class="muted">${fmt(g.players[i].money)} · ${tradeable(g, i).length} 🏛</span></button>`).join('')}</div>
      ${isMyTurn() && ['roll', 'end'].includes(g.phase) ? '' : `<div class="pnote">${t('tradeOnlyTurn')}</div>`}
      <button class="btn" data-act="closeSheet">${t('close')}</button></div></div>`;
  }
  const to = tb.to;
  const mineC = tradeable(g, me), hisC = tradeable(g, to);
  const side = (key, cells, owner, receiver) => {
    const o = tb[key];
    const maxMoney = g.players[owner].money;
    return `<div class="tside"><div class="tsh">${t(key === 'give' ? 'youGive' : 'youGet')}</div>
      <div class="tcells">${cells.map((c) => cellChip(g, c, o.cells.includes(c), key, completesFor(g, receiver, c))).join('') || `<div class="muted" style="font-size:12px">${t('noTradeCells')}</div>`}</div>
      <div class="tmoney"><button class="btn sm ghost" data-act="tbMoney" data-side="${key}" data-d="-50" ${o.money <= 0 ? 'disabled' : ''}>−50</button>
        <div class="grow" style="text-align:center"><small class="muted">💵 ${t('money')}</small><b>${fmt(o.money)}</b></div>
        <button class="btn sm ghost" data-act="tbMoney" data-side="${key}" data-d="50" ${o.money + 50 > maxMoney ? 'disabled' : ''}>+50</button></div></div>`;
  };
  const fb = fairBar(tb.give, tb.want);
  const canSend = fb.ok && (tb.counter ? g.trade && g.trade.to === me : isMyTurn() && ['roll', 'end'].includes(g.phase) && !g.trade);
  return `<div data-k="trade" class="overlay" data-overlay="close"><div class="sheet tsheet"><div class="grab"></div>
    <div class="row"><b class="grow" style="font-size:17px">${t('tradeWith', { p: PNAME(g, to) })}</b><span class="muted" style="font-size:12px">${fmt(g.players[to].money)}</span></div>
    ${side('give', mineC, me, to)}${side('want', hisC, to, me)}
    ${fb.html}
    ${!tb.counter && !(isMyTurn() && ['roll', 'end'].includes(g.phase)) ? `<div class="pnote">${t('tradeOnlyTurn')}</div>` : ''}
    <div style="display:grid;grid-template-columns:1fr 1.6fr;gap:10px">
      <button class="btn" data-act="closeSheet">${t('cancel')}</button>
      <button class="btn gold" data-act="tbSend" ${canSend ? '' : 'disabled'}>${t(tb.counter ? 'tradeCounterSend' : 'tradeSend')}</button></div>
  </div></div>`;
}

function tradeInSheet() {
  const g = S.game, tr = g.trade;
  return `<div data-k="tin${tr.id}" class="overlay center-modal" data-overlay="tradeHide"><div class="sheet tsheet">
    <b style="font-size:17px">${t(tr.round ? 'tradeInCounter' : 'tradeIn', { p: PNAME(g, tr.from) })}</b>
    <div class="tbar"><i id="trbar"></i></div>
    <div class="tside"><div class="tsh good">${t('youGet')}</div>${offerList(g, tr.give, tr.to)}</div>
    <div class="tside"><div class="tsh bad">${t('youGive')}</div>${offerList(g, tr.want, tr.from)}</div>
    <div style="display:grid;grid-template-columns:${tr.round < 2 ? '1fr 1fr 1.3fr' : '1fr 1.3fr'};gap:8px">
      <button class="btn" data-act="tradeReject">${t('reject')}</button>
      ${tr.round < 2 ? `<button class="btn ghost" data-act="tradeCounter">${t('counter')}</button>` : ''}
      <button class="btn gold" data-act="tradeAccept">${t('accept')}</button></div>
  </div></div>`;
}

function auctionSheet() {
  const g = S.game, au = g.auction, me = myIdx(), map = mapById(g.mapId);
  const c = BOARD[au.cell];
  const meP = g.players[me];
  const leader = au.by === me;
  const col = c.kind === 'rail' ? '#9AA3BD' : GROUP_COLORS[c.g];
  const btn = (d) => {
    const v = Math.max(10, au.bid + d);
    return `<button class="btn gold aubtn" data-bid="${v}" ${leader || meP.bankrupt || v > meP.money ? 'disabled' : ''}>+${d}<small>${fmt(v)}</small></button>`;
  };
  const head = premium() && c.kind === 'prop'
    ? `<div class="auhead photo" style="--gc:${col}"><i style="background-image:url(${imgUrl(g.mapId, au.cell, 'l')})"></i>`
    : `<div class="auhead" style="--gc:${col}">`;
  return `<div data-k="au${au.cell}" class="overlay" data-overlay="auHide"><div class="sheet ausheet"><div class="grab"></div>
    <div class="row"><b class="grow" style="font-size:18px">${t('auction')}</b><span class="pill" style="font-size:13px" id="aleft">9</span></div>
    <div class="muted" style="font-size:12px;margin-top:-6px">${t('auctionSub')}</div>
    ${head}<span>${esc(cellName(map, au.cell))}</span><small>${t('auPrice', { n: c.price })}${completesFor(g, me, au.cell) ? ' · ' + t('completes') : ''}</small></div>
    <div class="tbar"><i id="aubar"></i></div>
    <div class="aubid"><small>${t('auBid')}</small>${au.by == null ? `<b>${t('auNone')}</b><small>${t('auStart')}</small>` : `<b class="${leader ? 'lead' : ''}">${fmt(au.bid)}</b><small>${leader ? t('auLeader') : PNAME(g, au.by)}</small>`}</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${btn(10)}${btn(50)}${btn(100)}</div>
    <div class="row" style="justify-content:space-between"><span class="muted" style="font-size:12px">${t('youHave', { n: fmt(meP.money) })}</span><button class="btn sm ghost" data-act="auHide">${t('auPass')}</button></div>
  </div></div>`;
}

function reactSheet() {
  const all = [...S.reactions.free.map((e) => [e, false]), ...S.reactions.vip.map((e) => [e, !S.me.vip])];
  return `<div data-k="react" class="overlay" data-overlay="close"><div class="sheet"><div class="grab"></div>
    <div class="react-grid">${all.map(([e, lock]) => `<button class="${lock ? 'lock' : ''}" data-react="${e}">${e}</button>`).join('')}</div>
    ${S.me.vip ? '' : `<div class="muted" style="font-size:12px;text-align:center">${t('vipNeed')}: ${S.reactions.vip.join(' ')}</div>`}
  </div></div>`;
}

function menuSheet() {
  const item = (act, icon, label, extra = '') => `<button class="mitem" data-act="${act}" ${extra}><span>${icon}</span>${label}</button>`;
  return `<div data-k="menu" class="overlay" data-overlay="close"><div class="sheet"><div class="grab"></div>
    ${item('assets', '🏠', t('myProps'))}${item('tradeOpen', '🤝', t('trade'))}${item('lookOpen', '🎨', t('look'), 'data-game="tycoon"')}${item('historyOpen', '📜', t('history'))}${item('guideOpen', '📘', t('howTo'))}${item('react', '😊', t('reaction'))}
    ${item('resign', '🏳️', t('resign'), 'style="color:#FF7A7E"')}
    <button class="btn" data-act="closeSheet">${t('close')}</button></div></div>`;
}

// Tarix qatori: vaqt, o'yinchi rangi, matn
function histRows(list, st) {
  const mmss = (s) => `${String(Math.floor((s || 0) / 60)).padStart(2, '0')}:${String((s || 0) % 60).padStart(2, '0')}`;
  const ICONS = { buy: '🏛', pay: '💸', card: '🎲', jail: '🔒', jailOut: '🔓', build: '🏠', sellHouse: '🏚', mortgage: '🏦', unmortgage: '🏦', bankrupt: '💥', shield: '🛡', money: '💰', auctionWon: '🔨', tradeOk: '🤝' };
  return list.map((e) => {
    const txt = evText(e, st);
    if (!txt) return '';
    const col = st.players[e.p]?.color || '#9AA3BD';
    return `<div class="hrow" style="--hc:${col}"><time>${mmss(e.t)}</time><span class="hi">${ICONS[e.k] || '•'}</span><span class="ht">${txt}</span></div>`;
  }).join('');
}

function historySheet() {
  const list = (S.histList || []).slice().reverse();
  return `<div data-k="hist" class="overlay center-modal" data-overlay="close"><div class="sheet hsheet">
    <div class="row"><b class="grow" style="font-size:17px">📜 ${t('history')} · ${esc(S.room?.code || '')}</b><button class="cclose" data-act="closeSheet" aria-label="${t('close')}">${ICON.close}</button></div>
    <div class="hlist">${S.histList == null ? '<div class="spinner" style="margin:20px auto"></div>' : histRows(list, S.game) || `<div class="muted" style="text-align:center;padding:20px">${t('historyEmpty')}</div>`}</div>
  </div></div>`;
}

function codeSheet() {
  return `<div data-k="s1105" class="overlay" data-overlay="close"><div class="sheet"><div class="grab"></div>
    <b style="font-size:16px;text-align:center">${t('enterCode')}</b>
    <input class="code-in" id="codeIn" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="K7Q2">
    <button class="btn gold" data-act="joinCode">${t('join')}</button></div></div>`;
}

function queueOverlay() {
  return `<div data-k="queue" class="overlay center-modal"><div class="sheet" style="align-items:center;text-align:center;padding:28px 20px">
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
  const badges = rw?.badges?.length ? `<div class="pad" style="margin-top:12px"><div class="card row" style="padding:12px 14px;gap:10px;flex-wrap:wrap">
      <b style="font-size:13px">${t('newBadge')}</b>${rw.badges.map((b) => `<span class="bchip">🏅 ${t('b.' + b)}</span>`).join('')}</div></div>` : '';
  const teaser = !S.me.vip ? `<div class="pad" style="margin-top:12px"><button class="vip-banner row" style="width:100%;text-align:left;color:inherit" data-act="premiumPreview">
      ${ICON.crown}<div class="grow" style="font-size:13px;font-weight:700">${t('premiumTeaser')}</div><span style="color:var(--gold);font-weight:800">VIP</span></button></div>` : '';
  return `<div class="screen">
    ${iWon ? '<div class="confetti">' + Array.from({ length: 24 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 6) * 0.25}s;--c:${['#F5B942', '#2BC48A', '#E5484D', '#4FB3E8', '#A06CF0'][i % 5]}"></i>`).join('') + '</div>' : ''}
    <div class="pad col" style="align-items:center;text-align:center;gap:10px;padding-top:30px">
      ${ICON.trophy}
      <h1 class="h1" style="font-size:26px">${iWon ? t('win') : t('gameOver')}</h1>
      <div class="muted" style="font-size:14px">${t('winnerLine', { n: esc(winner.name) })}. ${res.reason === 'time' ? t('byTime') : res.reason === 'last' ? t('byLast') : ''}</div>
    </div>
    <div class="pad col" style="gap:8px;padding-top:18px">${rows}</div>
    ${rw ? `<div class="pad" style="margin-top:14px"><div class="card" style="display:grid;grid-template-columns:repeat(4,1fr);text-align:center;padding:12px 6px">
      <div><b style="display:block;font-size:17px">+${rw.diamonds}</b><span class="muted" style="font-size:10px">${t('diamonds')}</span></div>
      <div><b style="display:block;font-size:17px">${rw.rating > 0 ? '+' : ''}${rw.rating}</b><span class="muted" style="font-size:10px">${t('rating')}</span></div>
      <div><b style="display:block;font-size:17px">+${rw.weekly || 0}</b><span class="muted" style="font-size:10px">${t('weeklyTab')}</span></div>
      <div><b style="display:block;font-size:17px">${S.me.rating}</b><span class="muted" style="font-size:10px">${t('newRating')}</span></div></div></div>` : ''}
    ${badges}${teaser}
    <div style="flex:1"></div>
    <div class="pad col" style="gap:10px;padding-top:12px">
      ${iWon ? Vi.storyBtn('tycoon', 'win') : ''}
      <button class="btn gold" data-act="rematch">${t('rematch')}</button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button class="btn tg" data-act="shareWin" data-place="${myRank?.place || ''}">${t('shareResult')}</button>
        <button class="btn" data-act="leave">${t('home')}</button>
      </div>
    </div>
  </div>`;
}

function itemPreview(kind, id) {
  if (kind === 'skin') return `<div class="pv">${tokenSvg(id, S.colors[1] || '#2BC48A', S.me.vip, 54)}</div>`;
  if (kind === 'dice') return `<div class="pv dicepv">${dieHtml(5, '', id)}</div>`;
  if (kind === 'theme') return `<div class="pv thpv th-${id}"><div class="mini">${Array.from({ length: 9 }, (_, i) => `<i class="${i === 4 ? 'mc' : ''}"></i>`).join('')}</div>${PREMIUM_THEMES.includes(id) ? `<span class="ptag">📷 ${t('premiumTag')}</span>` : ''}</div>`;
  if (kind === 'booster') return `<div class="pv" style="font-size:34px">${id === 'shield' ? '🛡' : '🗝'}</div>`;
  return '';
}

function shopItems(kind) {
  const me = S.me;
  const list = S.catalog?.[kind] || [];
  const cur = kind === 'skin' ? me.skin : me[kind];
  const owned = (id, it) => it.price === 0 || me.vip || (kind === 'skin' ? me.skins.includes(id) : (me.owned?.[kind] || []).includes(id));
  return `<div class="skin-grid">${list.map((it) => {
    const nm = t((kind === 'skin' ? 'skinN.' : kind === 'dice' ? 'diceN.' : 'themeN.') + it.id);
    let btn;
    if (cur === it.id) btn = `<div class="btn sm inuse">${t('inUse')} ✓</div>`;
    else if (owned(it.id, it)) btn = `<button class="btn sm wide" data-act="setItem" data-kind="${kind}" data-id="${it.id}">${t('use')}</button>`;
    else btn = buyBtns(me, it, `data-act="buyItem" data-kind="${kind}" data-id="${it.id}"`, 'data-act="goVipTab"');
    return `<div class="skin ${it.vip ? 'vipitem' : ''}">${itemPreview(kind, it.id)}<div class="row" style="gap:6px"><b class="grow" style="font-size:14px">${nm}</b>${it.vip ? '<span class="badge-vip">VIP</span>' : ''}</div>${!owned(it.id, it) && cur !== it.id ? `<div class="muted" style="font-size:11px">${priceLine(it)}</div>` : ''}${btn}</div>`;
  }).join('')}</div>`;
}

// Olmos to'plamlari + o'zi kiritadigan miqdor (barcha do'konlarda bir xil)
function gemsHtml() {
  const cu = S.prices?.custom || { min: 100, per100: 10 };
  const base = (n) => (n * cu.per100) / 100;
  const packs = (S.packs || []).filter((p) => p.gem);
  const n = S.gemN ?? cu.min;
  const stars = Math.max(1, Math.ceil((Math.max(n, 0) * cu.per100) / 100));
  return `<div class="pnote">💎 ${t('gemsNote')}</div>
    <div class="gemgrid">${packs.map((p) => {
      const bonus = Math.round((base(p.diamonds) / p.stars - 1) * 100);
      return `<button class="gempack" data-vip="${p.id}">${bonus > 0 ? `<span class="gbonus">+${bonus}%</span>` : ''}<span class="gico">💎</span><b>${fmt(p.diamonds)}</b><small class="greal">${t('realGems')}</small><span class="gstar">⭐ ${p.stars}</span></button>`;
    }).join('')}</div>
    <div class="gemcustom"><b>✍️ ${t('gemsCustom')}</b>
      <div class="row" style="gap:8px;margin-top:8px"><input class="ain grow" id="gemN" type="number" inputmode="numeric" min="${cu.min}" step="10" placeholder="${esc(t('gemsPh'))}" value="${n}">
        <button class="btn gold" style="width:auto;padding:0 16px" data-act="buyGems">⭐ <span id="gemStars">${stars}</span></button></div>
      <div class="muted" style="font-size:12px;margin-top:6px">${t('gemsMin', { n: cu.min, s: cu.per100 })}</div></div>`;
}

function shopView() {
  const me = S.me;
  const old = { skin: 1, dice: 1, theme: 1, booster: 1 };
  if (old[S.shopTab]) { S.shopSub = S.shopTab; S.shopTab = 'tycoon'; }
  const tabs = [['vip', '👑 VIP'], ['gems', '💎 ' + t('gemsTab')], ['tycoon', '🏙 Tycoon'], ['durak', '🃏 ' + Dk.dkT('name')], ['sea', '⚓ ' + Sea.seaT('sea')], ['boom', '💣 ' + Bm.bmT('name')], ['caravan', '🐪 ' + Cv.cvT('name')], ...G2.map((g) => [g.key, g.e + ' ' + g.name()]), ['blast', '🧱 ' + Bl.blT('name')], ['match', '🐼 ' + Mt.mtT('name')], ['g2048', '🔢 2048'], ['sudoku', '🧩 ' + Sd.sdT('name')]];
  const tab = tabs.some(([k]) => k === S.shopTab) ? S.shopTab : 'vip';
  let body = '';
  if (tab === 'vip') {
    const vipLine = me.admin ? t('vipForever') : me.vip ? t('vipActive', { d: new Date(me.vip_until).toLocaleDateString() }) : '';
    body = `${vipLine ? `<div class="pnote" style="color:var(--gold);font-weight:800">${vipLine}</div>` : ''}${vipAllHtml(null, true)}
    ${me.admin ? '' : `<div class="row" style="margin:18px 0 10px"><b class="grow">${t('vipForDiamonds')}</b></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${(S.catalog?.vipday || []).map((v) => `<button class="card col" style="padding:14px;gap:6px;align-items:center;color:inherit" data-act="buyItem" data-kind="vipday" data-id="${v.id}" ${me.diamonds < v.price ? 'disabled' : ''}>
      <span style="font-size:26px">👑</span><b>${t('vipDays', { d: v.days })}</b><span class="pill" style="font-size:13px">${GI} ${v.price}</span></button>`).join('')}</div>`}`;
  } else if (tab === 'gems') {
    body = gemsHtml();
  } else if (tab === 'tycoon') {
    const subs = [['skin', t('tabSkins')], ['dice', t('tabDice')], ['theme', t('tabThemes')], ['booster', t('tabBoost')]];
    const sub = subs.some(([k]) => k === S.shopSub) ? S.shopSub : 'skin';
    let inner;
    if (sub === 'booster') {
      inner = `<div class="col" style="gap:10px">${(S.catalog?.booster || []).map((b) => {
      const n = me.inv?.[b.id] || 0;
      const on = me.equip?.[b.id];
      return `<div class="card" style="padding:14px"><div class="row">${itemPreview('booster', b.id)}<div class="grow"><b>${t('boostN.' + b.id)}</b>
        <div class="muted" style="font-size:12px;margin-top:2px">${t('boostD.' + b.id)}</div><div style="font-size:12px;margin-top:4px;font-weight:800">${t('inv', { n })}</div></div></div>
        <div class="row" style="margin-top:10px;gap:8px"><button class="btn sm grow ${on ? 'green' : ''}" data-act="equip" data-id="${b.id}" data-on="${on ? 0 : 1}">${on ? t('equipOn') : t('equipOff')}</button>
        <button class="btn sm buybtn" data-act="buyItem" data-kind="booster" data-id="${b.id}" ${me.diamonds < b.price ? 'disabled' : ''}>+1 · ${GI} ${b.price}</button></div></div>`;
    }).join('')}</div>`;
    } else inner = shopItems(sub);
    body = `<div class="chips sub">${subs.map(([k, l]) => `<button class="chip ${sub === k ? 'on' : ''}" data-act="shopSub" data-tab="${k}">${l}</button>`).join('')}</div><div style="margin-top:12px">${inner}</div>`;
  } else if (tab === 'durak') body = Dk.shopBody();
  else if (tab === 'boom') body = Bm.shopBody();
  else if (tab === 'caravan') body = Cv.shopBody();
  else if (G2_KEYS.includes(tab)) body = G2.find((g) => g.key === tab).mod.shopBody();
  else if (tab === 'blast') body = Bl.shopBody();
  else if (tab === 'match') body = Mt.shopBody();
  else if (tab === 'g2048') body = Tf.shopBody();
  else if (tab === 'sudoku') body = Sd.shopBody();
  else body = Sea.shopBody();
  return `<div class="screen">
    <div class="pad row" style="padding-top:18px"><h1 class="h1 grow" style="font-size:22px">${t('shop')}</h1>${diamondPill()}</div>
    <div class="pad muted" style="font-size:12px;margin-top:2px">${t('shopAll')}</div>
    <div class="pad chips" style="margin-top:10px">${tabs.map(([k, l]) => `<button class="chip ${tab === k ? 'on' : ''}" data-act="shopTab" data-tab="${k}">${l}</button>`).join('')}</div>
    <div class="pad" style="margin-top:14px">${body}</div>
    <div style="flex:1;min-height:16px"></div>
  </div>${nav('shop')}`;
}

function settingsView() {
  const me = S.me;
  const langs = LANGS.map((l) => [l.id, `${flagSvg(l.flag, 18)} ${l.label}`]);
  const ownedThemes = (S.catalog?.theme || []).filter((it) => it.price === 0 || me.vip || (me.owned?.theme || []).includes(it.id));
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-nav="profile" aria-label="back">${ICON.back}</button><h1 class="h1 grow">${t('settings2')}</h1></div>
    <div class="pad set-sec">${t('fontSize')}</div>
    <div class="pad chips">${['s', 'm', 'l'].map((k) => `<button class="chip ${me.font === k ? 'on' : ''}" data-act="pref" data-key="font" data-val="${k}" style="font-size:${{ s: 12, m: 14, l: 16 }[k]}px">Aa · ${t('fs.' + k)}</button>`).join('')}</div>
    <div class="pad set-sec">${t('appTheme')}</div>
    <div class="pad uithemes">${S.uiThemes.map((th) => `<button class="uith ui-${th.id} ${me.ui === th.id ? 'on' : ''}" data-act="pref" data-key="ui" data-val="${th.id}"><i></i><span>${t('uiT.' + th.id)}</span>${th.vip ? '<span class="badge-vip">VIP</span>' : ''}</button>`).join('')}</div>
    <div class="pad set-sec row" style="justify-content:space-between"><span>${t('boardStyle')}</span><button class="btn sm ghost" data-act="shopGo" data-tab="theme">${t('shop')} →</button></div>
    <div class="pad chips">${ownedThemes.map((it) => `<button class="chip ${boardTheme() === it.id ? 'on' : ''}" data-act="setItem" data-kind="theme" data-id="${it.id}">${PREMIUM_THEMES.includes(it.id) ? '✨ ' : ''}${t('themeN.' + it.id)}</button>`).join('')}</div>
    <div class="pad set-sec">${t('language')}</div>
    <div class="pad chips">${langs.map(([k, l]) => `<button class="chip ${getLang() === k ? 'on' : ''}" data-lang="${k}">${l}</button>`).join('')}</div>
    <div class="pad set-sec">${t('haptics')}</div>
    <div class="pad chips"><button class="chip ${me.haptics ? 'on' : ''}" data-act="pref" data-key="haptics" data-val="1">${t('on')}</button><button class="chip ${!me.haptics ? 'on' : ''}" data-act="pref" data-key="haptics" data-val="0">${t('off')}</button></div>
    <div class="pad set-sec">🎨 ${t('look')}</div>
    <div class="pad chips"><button class="chip" data-act="lookOpen" data-game="tycoon">🏙 Tycoon</button><button class="chip" data-act="lookOpen" data-game="durak">🃏 ${Dk.dkT('name')}</button><button class="chip" data-act="lookOpen" data-game="sea">⚓ ${Sea.seaT('sea')}</button><button class="chip" data-act="lookOpen" data-game="boom">💣 ${Bm.bmT('name')}</button><button class="chip" data-act="lookOpen" data-game="caravan">🐪 ${Cv.cvT('name')}</button><button class="chip" data-act="lookOpen" data-game="blast">🧱 ${Bl.blT('name')}</button><button class="chip" data-act="lookOpen" data-game="match">🐼 ${Mt.mtT('name')}</button><button class="chip" data-act="lookOpen" data-game="g2048">🔢 2048</button><button class="chip" data-act="lookOpen" data-game="sudoku">🧩 ${Sd.sdT('name')}</button></div>
    <div class="pad set-sec">🔊 ${t('sound')}</div>
    <div class="pad chips"><button class="chip ${me.sound !== false ? 'on' : ''}" data-act="pref" data-key="sound" data-val="1">${t('on')}</button><button class="chip ${me.sound === false ? 'on' : ''}" data-act="pref" data-key="sound" data-val="0">${t('off')}</button></div>
    <div class="pad set-sec">${t('sfxPack')}</div>
    <div class="pad chips"><button class="chip ${me.sfx !== 'gold' ? 'on' : ''}" data-act="pref" data-key="sfx" data-val="classic">${t('sfx.classic')}</button><button class="chip ${me.sfx === 'gold' ? 'on' : ''}" data-act="pref" data-key="sfx" data-val="gold">${t('sfx.gold')} <span class="badge-vip">VIP</span></button></div>
    <div class="pad set-sec row" style="gap:8px"><span>${t('favColor')}</span><span class="badge-vip">VIP</span></div>
    <div class="pad"><div class="card" style="padding:14px">
      <div class="colors">${S.colors.slice(0, 4).map((c, i) => `<button class="${me.color === i ? 'on' : ''}" style="background:${c};${me.vip ? '' : 'opacity:.35'}" data-color="${i}" aria-label="color ${i + 1}"></button>`).join('')}</div>
      <div class="muted" style="font-size:12px;margin-top:10px">${t('favColorHint')}</div></div></div>
    <div class="pad row legal" style="gap:16px;justify-content:center;margin-top:18px"><button data-act="openDoc" data-doc="privacy">Privacy Policy</button><button data-act="openDoc" data-doc="terms">Terms of Use</button></div>
    <div style="flex:1;min-height:20px"></div>
  </div>`;
}

const LEAGUE_COL = { bronze: '#C8834A', silver: '#B8C2D6', gold: '#F5B942', platinum: '#7FE0D2', diamond: '#8FB8FF' };
const leagueChip = (id, small) => `<span class="lchip ${small ? 'sm' : ''}" style="--lc:${LEAGUE_COL[id] || '#999'}">${small ? '' : '◆ '}${t('lg.' + id)}</span>`;

function topView() {
  const list = S.top;
  const game = S.topGame || 'tycoon';
  const weekly = game === 'tycoon' && S.topBy === 'weekly';
  const [a, b, c] = S.weeklyPrizes;
  const games = [['tycoon', '🏙 Tycoon'], ['durak', '🃏 ' + Dk.dkT('name')], ['sea', '⚓ ' + Sea.seaT('sea')], ['boom', '💣 ' + Bm.bmT('name')], ['caravan', '🐪 ' + Cv.cvT('name')], ...G2.map((g) => [g.key, g.e + ' ' + g.name()]), ['blast', '🧱 ' + Bl.blT('name')], ['match', '🐼 ' + Mt.mtT('name')], ['g2048', '🔢 2048'], ['sudoku', '🧩 ' + Sd.sdT('name')]];
  const mine = game === 'tycoon' ? null : S.me[game];
  const row = (u, i) => {
    const val = game === 'tycoon' ? (weekly ? u.weekly : u.rating) : u.grating;
    const sub = game === 'tycoon' ? `${leagueChip(u.league, true)} ${t('wins')}: ${u.wins}` : t('gamesW', { w: u.gwins, g: u.ggames });
    return `<div class="top-row ${u.id === S.me.id ? 'me' : ''}">
        <span class="pos" style="${i < 3 ? 'color:var(--gold)' : ''}">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>${avatar(u, 36)}
        <div class="grow"><div style="font-weight:800;font-size:14px">${esc(u.name)} ${u.vip ? '<span class="badge-vip">VIP</span>' : ''}</div>
        <div class="muted" style="font-size:12px">${sub}</div></div><b>${val}</b></div>`;
  };
  return `<div class="screen">
    <div class="pad row" style="padding-top:18px"><h1 class="h1 grow" style="font-size:22px">${t('top')}</h1>${langBtn()}</div>
    <div class="pad gtabs">${games.map(([g, l]) => `<button class="gtab ${game === g ? 'on' : ''}" data-act="topGame" data-tg="${g}">${l}</button>`).join('')}</div>
    ${game === 'tycoon' ? `<div class="pad chips" style="margin-top:10px"><button class="chip ${!weekly ? 'on' : ''}" data-act="topBy" data-by="rating">${t('overall')}</button><button class="chip ${weekly ? 'on' : ''}" data-act="topBy" data-by="weekly">${t('weeklyTab')}</button></div>` : ''}
    <div class="pad muted" style="font-size:12px;margin-top:8px">${game !== 'tycoon' ? `${t('rating')}: <b style="color:var(--text)">${mine?.rating ?? 1000}</b>${S.myRank ? ' · ' + t('yourRank', { n: S.myRank }) : ''}` : weekly ? t('weeklyHint', { a, b, c }) + ` · ${t('weeklyTab')}: <b style="color:var(--text)">${S.me.weekly} ${t('pts')}</b>` : S.myRank ? t('yourRank', { n: S.myRank }) + ' · ' + leagueChip(S.me.league, true) : ''}</div>
    <div class="pad col" style="gap:8px;margin-top:10px">
      ${!list ? '<div class="spinner" style="align-self:center;margin-top:30px"></div>' : list.length === 0 ? `<div class="muted" style="text-align:center;padding:30px">${t('noRated')}</div>` : list.map(row).join('')}
    </div><div style="flex:1;min-height:70px"></div>
    ${myRankBar(game, weekly, mine)}
  </div>${nav('top')}`;
}
// Reyting sahifasida doim ko'rinib turadigan "Sizning o'rningiz" qatori
function myRankBar(game, weekly, mine) {
  let txt;
  if (weekly) txt = t('myWeekly', { r: S.me.weekly || 0 });
  else if (game === 'tycoon') txt = S.myRank ? t('myRankBar', { n: S.myRank, r: S.me.rating }) : t('notRanked');
  else txt = S.myRank ? t('myRankBar', { n: S.myRank, r: mine?.rating ?? 1000 }) : t('notRanked');
  return `<div class="myrankbar">${avatar(S.me, 32)}<b class="grow">${txt}</b>${S.myRank && !weekly ? `<span class="mrpos">#${S.myRank}</span>` : ''}</div>`;
}

function profileView() {
  const me = S.me;
  const rate = me.games ? Math.round((me.wins / me.games) * 100) : 0;
  const langs = LANGS.map((l) => [l.id, `${flagSvg(l.flag, 18)} ${l.label}`]);
  // nishonlar o'yinlar bo'yicha guruhlangan; hammasi yig'ilsa — VIP sovg'a
  const groups = [];
  S.badgesAll.forEach((b, i) => {
    const g = S.badgeGroups[i] || 'all';
    let grp = groups.find((x) => x.g === g);
    if (!grp) groups.push(grp = { g, ids: [] });
    grp.ids.push(b);
  });
  const badgeCell = (b) => { const has = me.badges.includes(b); return `<div class="badge ${has ? 'on' : ''}"><div class="bi">${has ? '🏅' : '🔒'}</div><div class="bn">${t('b.' + b)}</div></div>`; };
  const badges = groups.map((grp) => `<div class="bgh"><span>${t('bg.' + grp.g)}</span><i>${grp.ids.filter((b) => me.badges.includes(b)).length}/${grp.ids.length}</i></div><div class="badges">${grp.ids.map(badgeCell).join('')}</div>`).join('');
  const need = S.badgesAll.filter((b) => b !== 'vip');
  const got = need.filter((b) => me.badges.includes(b)).length;
  const goal = `<div class="bgoal ${me.allBadgesVip ? 'done' : ''}"><div class="row" style="gap:8px"><span style="font-size:22px">👑</span><b class="grow" style="font-size:13px">${me.allBadgesVip ? t('badgeGoalDone') : t('badgeGoal', { d: S.badgeVipDays })}</b><b style="font-size:13px;color:var(--gold)">${got}/${need.length}</b></div><div class="bbar"><i style="width:${need.length ? Math.round((got / need.length) * 100) : 0}%"></i></div></div>`;
  return `<div class="screen">
    <div class="pad col" style="align-items:center;gap:10px;padding-top:22px;text-align:center">
      ${avatar(me, 84)}
      <div style="font-family:Unbounded,sans-serif;font-weight:800;font-size:20px">${esc(me.name)}</div>
      <div class="row" style="gap:8px">${leagueChip(me.league)}${me.vip ? '<span class="badge-vip">VIP</span>' : ''}${diamondPill()}</div>
    </div>
    ${me.admin ? `<div class="pad" style="margin-top:14px"><button class="btn" style="border-color:var(--gold);color:var(--gold)" data-act="openAdmin">${ICON.shield}${t('adminPanel')}</button></div>` : ''}
    <div class="pad" style="margin-top:14px"><div class="card" style="display:grid;grid-template-columns:1fr 1fr;overflow:hidden">
      <div style="grid-column:1/3;text-align:center;padding:14px;border-bottom:1px solid var(--line)"><div class="muted" style="font-size:13px">${t('rating')}</div><div style="font-weight:800;font-size:40px;line-height:1.1">${me.rating}</div></div>
      ${[[me.games, t('games')], [me.wins, t('wins')], [rate + '%', t('winRate')], [me.best_streak, t('bestStreak')]].map(([v, l], i) =>
        `<div style="text-align:center;padding:12px;${i % 2 === 0 ? 'border-right:1px solid var(--line);' : ''}${i < 2 ? 'border-bottom:1px solid var(--line)' : ''}"><div style="font-weight:800;font-size:20px">${v}</div><div class="muted" style="font-size:12px">${l}</div></div>`).join('')}
    </div></div>
    <div class="pad row" style="padding-top:18px;padding-bottom:8px;justify-content:space-between"><b>${t('badgesTitle')} · ${me.badges.length}/${S.badgesAll.length}</b><span class="muted" style="font-size:11px">${t('badgeReward', { n: S.badgeReward })}</span></div>
    <div class="pad">${goal}${badges}</div>
    <div class="pad" style="margin-top:16px"><button class="btn" data-nav="settings">⚙️ ${t('settings2')}</button></div>
    <div style="flex:1;min-height:16px"></div>
  </div>${nav('profile')}`;
}

// ---------------- bonuslar: kunlik, g'ildirak, vazifalar, taklif ----------------
function wheelLabel(w) {
  if (w.type === 'diamonds') return [String(w.n), '💎'];
  if (w.type === 'vip') return ['VIP', '👑'];
  return ['skin', '🎲'];
}
function wheelSvg() {
  const n = S.wheel.length || 10;
  const cols = ['#2A3352', '#3A2F5C', '#1E4D3E', '#5A3A10', '#203E5C', '#5A1F25'];
  let paths = '', labels = '', lights = '';
  const R = 96;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    const x0 = 100 + R * Math.cos(a0), y0 = 100 + R * Math.sin(a0), x1 = 100 + R * Math.cos(a1), y1 = 100 + R * Math.sin(a1);
    const w = S.wheel[i] || {};
    const big = w.type === 'diamonds' && w.n >= 250;
    const fill = w.type === 'vip' ? '#F5B942' : big ? '#7A2E8E' : cols[i % cols.length];
    paths += `<path d="M100 100 L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${fill}" stroke="#0E1324" stroke-width="1.6"/>`;
    const am = ((i + 0.5) / n) * 360;
    const [num, ico] = wheelLabel(w);
    const fc = w.type === 'vip' ? '#1A1305' : '#F2F4FA';
    labels += `<g transform="rotate(${am} 100 100)"><text x="100" y="24" text-anchor="middle" font-size="11">${ico}</text><text x="100" y="40" text-anchor="middle" font-size="${num.length > 3 ? 11 : 12.5}" font-weight="900" fill="${fc}" font-family="Manrope, sans-serif">${esc(num)}</text></g>`;
  }
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * 2 * Math.PI;
    lights += `<circle cx="${(100 + 98.5 * Math.cos(a)).toFixed(1)}" cy="${(100 + 98.5 * Math.sin(a)).toFixed(1)}" r="1.5" fill="${i % 2 ? '#FFE9A8' : '#F5B942'}"/>`;
  }
  const rot = S.wheelSpin?.deg || 0;
  return `<div class="wheel-wrap"><div class="wheel-ptr"></div>
    <svg class="wheel" viewBox="0 0 200 200" style="transform:rotate(${rot}deg);${S.wheelSpin?.anim ? 'transition:transform 4.5s cubic-bezier(.17,.67,.2,1)' : ''}" aria-hidden="true"><circle cx="100" cy="100" r="99.5" fill="#0E1324" stroke="#F5B942" stroke-width="3"/>${paths}${lights}${labels}<circle cx="100" cy="100" r="17" fill="#0E1324" stroke="#F5B942" stroke-width="3"/><text x="100" y="105" text-anchor="middle" font-size="13">💎</text></svg></div>`;
}

function startWheel(idx, prize) {
  const n = S.wheel.length || 10;
  const target = 360 - ((idx + 0.5) / n) * 360;
  const base = S.wheelSpin?.deg || 0;
  const deg = base - (base % 360) + 360 * 6 + target;
  S.wheelSpin = { deg: base, anim: false, busy: true };
  render();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    S.wheelSpin = { deg, anim: true, busy: true };
    const svg = document.querySelector('.wheel');
    if (svg) { svg.style.transition = 'transform 4.5s cubic-bezier(.17,.67,.2,1)'; svg.style.transform = `rotate(${deg}deg)`; }
  }));
  setTimeout(() => {
    S.wheelSpin = { deg: deg % 360, anim: false, busy: false };
    const txt = prize.type === 'diamonds' ? t('prizeDiamonds', { n: prize.n }) : prize.type === 'vip' ? t('prizeVip', { d: prize.days }) : t('prizeSkin', { s: prize.skin || '' });
    S.modal = { type: 'prize', text: txt, vip: prize.type === 'vip' };
    notify();
    render();
  }, 4600);
}

function dailyCalendar() {
  const d = S.me.daily;
  return `<div class="daily">${S.dailyRewards.map((r, i) => {
    const day = i + 1;
    const state = day < d.day || (day === d.day && d.claimed) ? 'done' : day === d.day ? 'today' : '';
    return `<div class="dday ${state}"><small>${t('dayN', { n: day })}</small><b>💎${r * d.mult}</b></div>`;
  }).join('')}</div>`;
}

function tasksView() {
  const me = S.me;
  const sp = me.spins;
  const quests = me.quests.map((q) => {
    const done = q.p >= q.target;
    const pct = Math.round((q.p / q.target) * 100);
    return `<div class="quest"><div class="grow"><div style="font-weight:800;font-size:14px">${t('q.' + q.id)}</div>
      <div class="qbar"><i style="width:${pct}%"></i></div><div class="muted" style="font-size:11px">${fmt(q.p)} / ${fmt(q.target)}</div></div>
      ${q.claimed ? `<span class="muted" style="font-size:12px;font-weight:800">${t('claimed')} ✓</span>`
        : `<button class="btn sm ${done ? 'gold' : ''}" ${done ? '' : 'disabled'} data-act="claimQuest" data-q="${q.id}">💎${q.reward}</button>`}</div>`;
  }).join('');
  return `<div class="screen">
    <div class="pad row" style="padding-top:18px"><h1 class="h1 grow" style="font-size:22px">${t('tasks')}</h1>${diamondPill()}</div>
    <div class="pad" style="margin-top:14px"><div class="card" style="padding:14px">
      <div class="row" style="justify-content:space-between"><b>${t('dailyTitle')}</b>${me.vip ? `<span class="badge-vip">${t('vipX2')}</span>` : ''}</div>
      ${dailyCalendar()}
      ${me.daily.claimed ? `<div class="muted" style="font-size:12px;text-align:center">${t('claimed')} ✓ · ${t('dailyHint')}</div>`
        : `<button class="btn gold" style="margin-top:4px" data-act="claimDaily">${t('claim')} 💎${S.dailyRewards[me.daily.day - 1] * me.daily.mult}</button>`}
    </div></div>
    <div class="pad" style="margin-top:14px"><div class="card col" style="padding:14px;align-items:center;gap:10px">
      <div class="row" style="justify-content:space-between;width:100%"><b>${t('wheel')}</b><span class="muted" style="font-size:12px">${sp.left > 0 ? t('spinsLeft', { n: sp.left }) : t('noSpins')}</span></div>
      ${wheelSvg()}
      <button class="btn gold" data-act="spin" ${sp.left > 0 && !S.wheelSpin?.busy ? '' : 'disabled'}>${t('spin')}</button>
      ${me.vip ? '' : `<div class="muted" style="font-size:11px">${t('vipMoreSpins')}</div>`}
    </div></div>
    <div class="pad row" style="padding-top:18px;padding-bottom:8px;justify-content:space-between"><b>${t('quests')}</b><span class="muted" style="font-size:11px">${t('questReset')}</span></div>
    <div class="pad col" style="gap:8px">${quests}</div>
    <div class="pad" style="margin-top:14px"><div class="card row" style="padding:14px">
      ${ICON.friends}<div class="grow"><div style="font-weight:800">${t('invite')}</div><div class="muted" style="font-size:12px">${t('inviteSub', { n: S.refBonus })} · ${t('refs', { n: me.refs })}</div></div>
      <button class="btn sm tg" data-act="invite">${t('inviteBtn')}</button></div></div>
    <div style="flex:1;min-height:16px"></div>
  </div>${nav('tasks')}`;
}

// ---------------- Qanday o'ynaladi ----------------
function guideView() {
  const g = tRaw('guide') || [];
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-act="guideBack" aria-label="back">${ICON.back}</button><h1 class="h1 grow">${t('howTo')}</h1></div>
    <div class="pad col" style="gap:10px;margin-top:10px">${g.map(([ic, title, text], i) => `<div class="guide-card"><span class="gic">${ic}</span><div class="grow"><b>${i + 1}. ${esc(title)}</b><div class="muted" style="font-size:14px;line-height:1.45;margin-top:3px">${esc(text)}</div></div></div>`).join('')}
      <a class="btn tg" href="https://t.me/tycoon_world_2026" target="_blank" rel="noopener" style="text-decoration:none">📖 @tycoon_world_2026</a>
      <button class="btn gold" data-act="guideBack">${t('quick').charAt(0) + t('quick').slice(1).toLowerCase()} 🎲</button>
    </div><div style="flex:1;min-height:20px"></div>
  </div>`;
}

// ---------------- o'yin arxivi ----------------
function archiveView() {
  const lang = getLang();
  const D = S.archiveDetail;
  const medal = (p) => (p === 1 ? '🥇' : p === 2 ? '🥈' : p === 3 ? '🥉' : p ? `${p}.` : '—');
  const when = (ts) => new Date(ts).toLocaleString(lang === 'en' ? 'en-GB' : lang === 'ru' ? 'ru-RU' : 'uz-UZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const dur = (g) => `${Math.max(1, Math.round((g.ended_at - g.started_at) / 60000))} ${t('minS')}`;
  const mapNm = (id) => { const m = mapById(id); return m ? esc(mapName(m)) : esc(id); };
  let body;
  if (D) {
    if (D.loading) body = '<div class="spinner" style="margin:40px auto"></div>';
    else {
      const ranked = D.players.slice().sort((a, b) => (a.place || 99) - (b.place || 99));
      const st = { players: D.players, mapId: D.map_id };
      const log = D.log && D.log.length ? histRows(D.log.slice().reverse(), st) : '';
      body = `<button class="btn sm ghost" data-act="archiveBack">← ${t('archive')}</button>
        <div class="card" style="padding:14px;margin-top:10px">
          <div class="row"><div class="grow"><div class="muted" style="font-size:12px">${t('gameCode')}</div><div style="font-family:Unbounded,sans-serif;font-weight:800;font-size:24px;letter-spacing:3px;color:var(--gold)">${esc(D.code)}</div></div>
          <div style="text-align:right;font-size:12px" class="muted">${mapNm(D.map_id)}<br>${when(D.ended_at)} · ${dur(D)}</div></div>
          <div class="col" style="gap:6px;margin-top:12px">${ranked.map((p) => `<div class="row" style="gap:10px;${p.id === S.me.id ? 'font-weight:800' : ''}"><span style="width:26px">${medal(p.place)}</span>
            <span class="pdot" style="width:10px;height:10px;border-radius:50%;background:${p.color || '#9AA3BD'}"></span>
            <span class="grow">${esc(p.name)}${p.bot ? ' 🤖' : ''}${p.id === S.me.id ? ` (${t('you')})` : ''}</span><span class="muted" style="font-size:13px">💰 ${fmt(p.worth)}</span>
            ${p.rating != null ? `<b style="font-size:13px;color:${p.rating >= 0 ? 'var(--green)' : '#FF7A7E'}">${p.rating > 0 ? '+' : ''}${p.rating}</b>` : ''}</div>`).join('')}</div>
        </div>
        <div class="row" style="margin:16px 0 8px"><b>📜 ${t('allEvents')}</b></div>
        <div class="hlist card" style="padding:6px 10px">${log || `<div class="muted" style="padding:14px;text-align:center">${t('noLog')}</div>`}</div>`;
    }
  } else if (!S.archive) body = '<div class="spinner" style="margin:40px auto"></div>';
  else if (!S.archive.length) body = `<div class="muted" style="text-align:center;padding:40px 10px">${t('noGames')}</div>`;
  else {
    body = `<div class="col" style="gap:8px">${S.archive.map((g) => {
      const me = g.players.find((p) => p.id === S.me.id);
      const others = g.players.filter((p) => p.id !== S.me.id).sort((a, b) => (a.place || 99) - (b.place || 99));
      return `<button class="arch" data-act="archiveGame" data-id="${g.id}">
        <span class="amedal">${medal(me?.place)}</span>
        <div class="grow" style="text-align:left;min-width:0"><div class="row" style="gap:8px"><b style="font-family:Unbounded,sans-serif;letter-spacing:2px;color:var(--gold)">${esc(g.code)}</b><span class="muted" style="font-size:12px">${mapNm(g.map_id)}</span></div>
        <div class="muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${others.map((p) => esc(p.name)).join(', ')}</div>
        <div class="muted" style="font-size:11px">${when(g.ended_at)} · ${dur(g)}</div></div><span class="muted">›</span></button>`;
    }).join('')}</div>`;
  }
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-act="${D ? 'archiveBack' : 'goHome'}" aria-label="back">${ICON.back}</button><h1 class="h1 grow">📚 ${t('archive')}</h1></div>
    <div class="pad" style="margin-top:10px">${body}</div>
    <div style="flex:1;min-height:20px"></div>
  </div>`;
}

// ---------------- modallar ----------------
function modalHtml() {
  const m = S.modal;
  if (!m) return '';
  let body = '';
  if (m.type === 'welcome') body = Vi.welcomeModal();
  else if (m.type === 'firstGift') body = Vi.firstGiftModal(m.n);
  else if (m.type === 'nyGift') body = Vi.nyGiftModal(m.n);
  else if (m.type === 'daily') {
    body = `<div style="font-size:40px;text-align:center">🎁</div><b style="font-size:18px;text-align:center">${t('dailyTitle')}</b>${dailyCalendar()}
      <div class="muted" style="font-size:12px;text-align:center">${t('dailyHint')}</div>
      <button class="btn gold" data-act="claimDaily">${t('claim')} 💎${S.dailyRewards[S.me.daily.day - 1] * S.me.daily.mult}</button>`;
  } else if (m.type === 'badges') {
    body = `<div style="font-size:44px;text-align:center">🏅</div><b style="font-size:18px;text-align:center">${t('newBadge')}</b>
      <div class="row" style="flex-wrap:wrap;justify-content:center;gap:8px">${m.ids.map((b) => `<span class="bchip">${t('b.' + b)}</span>`).join('')}</div>
      <div style="text-align:center;font-weight:800;color:var(--gold)">+${m.n} 💎</div>${m.vip ? `<div class="bgoal done" style="text-align:center;font-weight:800">${t('badgeVipGift', { d: m.vip })}</div>` : ''}<button class="btn gold" data-act="closeModal">OK</button>`;
  } else if (m.type === 'prize') {
    body = `<div style="font-size:44px;text-align:center">${m.vip ? '👑' : '🎉'}</div><b style="font-size:20px;text-align:center">${m.text}</b><button class="btn gold" data-act="closeModal">OK</button>`;
  } else if (m.type === 'group') {
    body = Vi.groupModal();
  } else if (m.type === 'vipAll') {
    body = vipAllHtml(m.game);
  } else if (m.type === 'premiumPreview' || m.type === 'vipLock') {
    const map = mapById(m.mapId || S.selMap);
    const cells = [13, 15, 21, 22, 9, 10].map((i) => `<div class="pv-cell" style="--gc:${GROUP_COLORS[BOARD[i].g]}"><i style="background-image:url(${imgUrl(map.id, i, 's')})"></i><span>${esc(cellName(map, i))}</span></div>`).join('');
    body = `<b style="font-size:18px;text-align:center">${m.type === 'vipLock' ? t('vipMapLocked') : t('premiumTitle')}</b>
      ${m.type === 'vipLock' ? `<div class="muted" style="text-align:center;font-size:13px">${esc(mapName(map))} · ${map.cities.map(esc).join(' · ')}</div>` : ''}
      <div class="pv-grid">${cells}</div>
      <div class="muted" style="font-size:12px;text-align:center">${t('vipF5').replace(/^— /, '')}</div>
      ${S.me.vip ? `<button class="btn" data-act="closeModal">OK</button>` : `<button class="btn gold" data-act="goVip">VIP · ${t('from', { n: S.prices.m1 })}</button><button class="btn ghost" data-act="closeModal">${t('close')}</button>`}`;
  }
  return `<div data-k="modal${S.modal?.type}" class="overlay center-modal" data-overlay="modal"><div class="sheet">${body}</div></div>`;
}

// Umumiy VIP oynasi: avval foydalanuvchi ochmoqchi bo'lgan o'yin, keyin qolgan o'yinlar va umumiy imtiyozlar
function vipAllHtml(game, inline = false) {
  const map = mapById('uz');
  const tPrev = `<div class="vprev">${[16, 13, 22].map((i) => `<i style="background-image:url(${imgUrl(map.id, i, 's')})"><span>${esc(cellName(map, i))}</span></i>`).join('')}</div>`;
  const dPrev = `<div class="vprev cards">${Dk.vipCardsPreview()}</div>`;
  const sPrev = `<div class="vprev ships">${Sea.vipShipsPreview()}</div>`;
  const list = (k) => `<ul>${(tRaw(k) || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const sec = {
    tycoon: ['🏙', 'Tycoon World', tPrev, 'vipT'],
    durak: ['🃏', Dk.dkT('name'), dPrev, 'vipD'],
    sea: ['⚓', Sea.seaT('sea'), sPrev, 'vipS'],
    boom: ['💣', Bm.bmT('name'), `<div class="vprev pkv">${Bm.vipBoomPreview()}</div>`, 'vipB'],
    caravan: ['🐪', Cv.cvT('name'), `<div class="vprev pkv">${Cv.vipCaravanPreview()}</div>`, 'vipC'],
    ...Object.fromEntries(G2.map((g) => [g.key, [g.e, g.name(), `<div class="vprev pkv">${g.vip()}</div>`, 'vipG2']])),
    blast: ['🧱', Bl.blT('name'), `<div class="vprev pkv">${Bl.vipBlastPreview()}</div>`, 'vipK'],
    match: ['🐼', Mt.mtT('name'), `<div class="vprev pkv">${Mt.vipMatchPreview()}</div>`, 'vipM'],
    g2048: ['🔢', '2048', `<div class="vprev pkv">${Tf.vipPreview()}</div>`, 'vipTf'],
    sudoku: ['🧩', Sd.sdT('name'), `<div class="vprev pkv">${Sd.vipPreview()}</div>`, 'vipSd'],
  };
  const all = ['tycoon', 'durak', 'sea', 'boom', 'caravan', ...G2_KEYS, 'blast', 'match', 'g2048', 'sudoku'];
  const order = game && sec[game] ? [game, ...all.filter((g) => g !== game)] : all;
  const card = (g, here) => { const [ic, nm, prev, k] = sec[g]; return `<div class="vsec ${here ? 'here' : ''}">${here ? `<span class="vhere">${t('vipHere')}</span>` : ''}<b>${ic} ${esc(nm)}</b>${prev}${list(k)}</div>`; };
  return `<div class="vipall${inline ? ' inline' : ''}">
    <div class="vtitle">${t('vipAllT')}</div><div class="muted" style="font-size:13px;text-align:center">${t('vipAllS')}</div>
    <div class="vsecs">${order.map((g, i) => card(g, !!game && i === 0)).join('')}
      <div class="vsec"><b>✨ ${t('vipGeneral')}</b>${list('vipG')}</div></div>
    ${S.me.vip ? `<div class="pnote" style="text-align:center">${t('vipActiveAll')}</div>${inline ? '' : '<button class="btn" data-act="closeModal">OK</button>'}`
      : `<div class="vbuy"><button class="btn gold" data-vip="m1">${t('vipBuy1', { n: S.prices.m1 })}</button><button class="btn vip3" data-vip="m3">${t('vipBuy3', { n: S.prices.m3 })}</button></div>
         ${inline ? '' : `<button class="btn ghost" data-act="closeModal">${t('close')}</button>`}`}
  </div>`;
}

// ---------------- admin panel (faqat o'zbekcha) ----------------
function onAdmin(m) {
  const A = S.admin;
  if (m.op === 'stats') A.stats = m.stats;
  else if (m.op === 'users') A.users = m;
  else if (m.op === 'user') { A.user = m.user; A.payments = m.payments || []; }
  else if (m.op === 'games' || m.op === 'endGame') A.games = m;
  else if (m.op === 'ads') A.ads = m.ads;
  else if (m.op === 'stars') A.stars = m.stars;
  else if (m.op === 'prices' || m.op === 'setPrices') { A.prices = m.prices; A.packs = m.packs; if (m.saved) toast('✅ Narxlar saqlandi va darhol kuchga kirdi'); }
  else if (m.op === 'images') { A.imgStatus = { mapId: m.mapId, status: m.status }; if (m.imgV) S.imgV = m.imgV; A.imgBust = Date.now(); }
  else if (m.op === 'botCheck') A.chk = m.running ? 'Tekshiruv allaqachon ketyapti…' : `Tekshirilmoqda… 0/${m.total}`;
  else if (m.op === 'botCheckProg') A.chk = `Tekshirilmoqda… ${m.n}/${m.total} · chiqib ketgan: ${m.blocked + m.deleted}`;
  else if (m.op === 'botCheckDone') { A.chk = `✅ Tayyor: ${m.ok} ta botda, ${m.blocked} ta bloklagan, ${m.deleted} ta akkaunt o'chgan, ${m.nostart} ta /start bosmagan`; adm('stats'); }
  else if (m.op === 'broadcast') A.bcResult = `Yuborilmoqda… (${m.total} ta)`;
  else if (m.op === 'broadcastDone') A.bcResult = `Tayyor: ${m.ok} ta yetkazildi, ${m.fail} ta xato (jami ${m.total})`;
  else if (m.op === 'message') { toast(m.ok ? 'Xabar yuborildi' : 'Bot orqali yuborib bo\'lmadi (user botni bloklagan bo\'lishi mumkin)', !m.ok); A.msg = ''; }
  if (S.screen === 'admin') render();
}
const adm = (op, extra = {}) => send({ t: 'admin', op, ...extra });
const ago = (ts) => {
  if (!ts) return '—';
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'hozir';
  if (s < 3600) return `${Math.floor(s / 60)} daq oldin`;
  if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`;
  return `${Math.floor(s / 86400)} kun oldin`;
};

function adminView() {
  const A = S.admin;
  const tabs = [['stats', 'Statistika'], ['users', 'Userlar'], ['games', "O'yinlar"], ['stars', '⭐ Stars'], ['ads', 'Reklama'], ['price', '⭐ Narxlar'], ['img', 'Rasmlar'], ['bc', 'Xabar']];
  let body = '';
  if (A.tab === 'stats') {
    const s = A.stats;
    const box = (v, l, c = '') => `<div class="astat"><b style="${c}">${v ?? '—'}</b><span>${l}</span></div>`;
    const pct = (n) => (s && s.users ? Math.round((n / s.users) * 100) + '%' : '');
    const fbox = (v, l, sub, c, f) => `<button class="afun" style="--fc:${c}" ${f ? `data-act="admSet" data-k="filter" data-v="${f}" data-tab="users"` : ''}><b>${v ?? '—'}</b><span>${l}</span><small>${sub}</small></button>`;
    body = !s ? '<div class="spinner" style="margin:30px auto"></div>' : `<div class="asec" style="margin-top:0">👥 Userlar holati</div>
      <div class="pnote" style="font-size:12px;margin-bottom:8px">«Jami» — botga bir marta bo'lsa ham kirgan hamma (chiqib ketganlar ham shu sonning ichida). Pastdagi kartochkani bossangiz — o'sha userlar ro'yxati ochiladi.</div>
      <div class="afuns">
        ${fbox(s.users, 'Jami kirgan', 'hammasi', '#8FA3C7', 'all')}
        ${fbox(s.users - (s.left || 0), 'Botda qolgan', pct(s.users - (s.left || 0)), '#3BE38A', '')}
        ${fbox(s.active7d, 'Faol (7 kun)', pct(s.active7d), '#4FB3E8', '')}
        ${fbox(s.inactive, 'Nofaol 7+ kun', "qaytmagan, lekin bloklamagan", '#F5B942', 'inactive')}
        ${fbox(s.left, '🚫 Chiqib ketgan', `botni bloklagan · 7 kunda ${s.left7d ?? 0}`, '#E5484D', 'left')}
        ${fbox(s.noPlay, "Hali o'ynamagan", pct(s.noPlay), '#B57BFF', 'noplay')}
        ${fbox(s.noStart, '/start bosmagan', 'xabar yuborib bo\'lmaydi', '#8A8FA0', '')}
        ${fbox(s.unknown, 'Tekshirilmagan', 'pastdagi tugma bilan tekshiring', '#5A6275', '')}
      </div>
      <button class="btn sm" style="margin-top:8px" data-act="adm" data-op="botCheck">🔍 Kim chiqib ketganini tekshirish</button>
      ${A.chk ? `<div class="muted" style="font-size:12px;margin-top:6px">${esc(A.chk)}</div>` : '<div class="muted" style="font-size:11px;margin-top:6px">Userlarga xabar bormaydi — Telegram faqat botni kim bloklaganini aytadi. Bundan keyin yangi chiqib ketganlar o\'zi avtomatik yoziladi.</div>'}
      <div class="asec">📊 Umumiy</div>
      <div class="astats">
      ${box(s.users, 'Jami userlar')}${box(s.online, 'Hozir onlayn', 'color:var(--green)')}${box(s.newToday, 'Bugun yangi')}${box(s.new7d, '7 kunda yangi')}
      ${box(s.activeToday, 'Bugun faol')}${box(s.vip, 'VIP userlar', 'color:var(--gold)')}${box(s.playing, "Hozir o'yinda")}${box(s.queue, 'Navbatda')}
      ${box(s.gamesToday, "Bugungi o'yinlar")}${box(s.gamesTotal, "Jami o'yinlar")}${box(s.starsTotal + ' ⭐', 'Jami Stars', 'color:var(--gold)')}${box(s.stars30d + ' ⭐', '30 kunda Stars')}
      ${box(s.payments, "To'lovlar soni")}${box(s.banned, 'Bloklangan')}${box(s.rooms, 'Ochiq xonalar')}${box(s.db, 'Baza')}</div>
      <button class="btn" style="margin-top:12px" data-act="adm" data-op="stats">Yangilash</button>`;
  } else if (A.tab === 'users' && A.user) {
    const u = A.user;
    body = `<button class="btn sm ghost" data-act="admBack">← Ro'yxatga</button>
      <div class="card" style="padding:14px;margin-top:10px">
        <div class="row">${avatar(u, 52)}<div class="grow"><div style="font-weight:800;font-size:16px">${esc(u.name)} ${u.vip ? '<span class="badge-vip">VIP</span>' : ''} ${u.banned ? '<span class="badge-vip" style="background:#E5484D;color:#fff">BAN</span>' : ''}</div>
          <div class="muted" style="font-size:12px">${u.username ? '@' + esc(u.username) + ' · ' : ''}ID ${esc(u.id)}</div>
          <div class="muted" style="font-size:12px">${u.online ? '<span style="color:var(--green)">● onlayn</span>' : 'oxirgi: ' + ago(u.last_seen)}${u.room ? ' · xona ' + esc(u.room) : ''}</div>
          <div style="font-size:12px;font-weight:700;color:${['blocked', 'deleted'].includes(u.bot_state) ? '#FF7A7E' : u.bot_state === 'ok' ? 'var(--green)' : 'var(--muted)'}">${{ blocked: '🚫 Botni bloklagan (chiqib ketgan)', deleted: "🚫 Telegram akkaunti o'chirilgan", nostart: '⚠️ Botda /start bosmagan', ok: '✅ Botda bor' }[u.bot_state] || '❔ Bot holati tekshirilmagan'}${u.bot_at ? ' · ' + ago(u.bot_at) : ''}</div></div></div>
        <div class="astats" style="margin-top:12px">
          <div class="astat"><b>${u.rating}</b><span>Reyting</span></div><div class="astat"><b>${fmt(u.diamonds)}</b><span>O'yin olmosi</span></div><div class="astat"><b>💎 ${fmt(u.gems)}</b><span>Haqiqiy olmos</span></div>
          <div class="astat"><b>${u.games}</b><span>O'yinlar</span></div><div class="astat"><b>${u.wins}</b><span>G'alaba</span></div>
          <div class="astat"><b>${u.badges.length}</b><span>Nishon</span></div><div class="astat"><b>${u.refs}</b><span>Taklif</span></div></div>
        <div class="muted" style="font-size:12px;margin-top:10px">Ro'yxatdan: ${u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'} · VIP: ${u.admin ? 'admin' : u.vip ? new Date(u.vip_until).toLocaleDateString() + ' gacha' : "yo'q"}${u.referred_by ? ' · taklif: ' + esc(u.referred_by) : ''}</div>
      </div>
      <div class="asec">VIP berish</div>
      <div class="arow"><button class="btn sm" data-act="adm" data-op="vip" data-days="1">+1 kun</button><button class="btn sm" data-act="adm" data-op="vip" data-days="7">+7 kun</button><button class="btn sm gold" data-act="adm" data-op="vip" data-days="30">+30 kun</button><button class="btn sm" data-act="adm" data-op="vip" data-days="365">+1 yil</button><button class="btn sm ghost" data-act="adm" data-op="vip" data-days="0">Olib tashlash</button></div>
      <div class="asec">O'yin olmosi sovg'a qilish</div>
      <div class="arow"><button class="btn sm" data-act="adm" data-op="diamonds" data-n="50">+50</button><button class="btn sm" data-act="adm" data-op="diamonds" data-n="100">+100</button><button class="btn sm" data-act="adm" data-op="diamonds" data-n="500">+500</button><button class="btn sm" data-act="adm" data-op="diamonds" data-n="1000">+1000</button><button class="btn sm ghost" data-act="adm" data-op="diamonds" data-n="-100">−100</button></div>
      <div class="asec">💎 Haqiqiy olmos (Stars bilan olinadigan)</div>
      <div class="arow"><button class="btn sm" data-act="adm" data-op="gems" data-n="10">+10</button><button class="btn sm" data-act="adm" data-op="gems" data-n="50">+50</button><button class="btn sm" data-act="adm" data-op="gems" data-n="150">+150</button><button class="btn sm ghost" data-act="adm" data-op="gems" data-n="-10">−10</button></div>
      <div class="asec">Reytingni o'zgartirish</div>
      <div class="arow"><input class="ain" id="admRating" type="number" value="${u.rating}"><button class="btn sm" data-act="admRating">Saqlash</button></div>
      <div class="asec">Bot orqali xabar yuborish</div>
      <textarea class="ain" id="admMsg" rows="3" placeholder="Xabar matni…">${esc(A.msg)}</textarea>
      <button class="btn sm tg" style="margin-top:8px" data-act="admMsg">Yuborish</button>
      <div class="asec">Bloklash</div>
      ${u.banned ? '<button class="btn green" data-act="adm" data-op="ban" data-on="0">Blokdan chiqarish</button>' : `<button class="btn" style="border-color:#E5484D;color:#FF7A7E" data-act="admBan">Bloklash (ban)</button>`}
      <div class="asec">To'lovlar</div>
      ${A.payments.length ? A.payments.map((p) => `<div class="arow2"><span>${new Date(p.at || p.created_at).toLocaleString()}</span><span>${esc(p.plan)}</span><b>${p.amount} ⭐</b></div>`).join('') : '<div class="muted" style="font-size:12px">To\'lov yo\'q</div>'}`;
  } else if (A.tab === 'users') {
    const r = A.users;
    const chip = (k, v, label) => `<button class="chip ${A[k] === v ? 'on' : ''}" data-act="admSet" data-k="${k}" data-v="${v}">${label}</button>`;
    body = `<div class="arow"><input class="ain" id="admQ" placeholder="Ism, @username yoki ID" value="${esc(A.q)}"><button class="btn sm gold" data-act="admSearch">Qidirish</button></div>
      <div class="chips" style="margin-top:8px">${chip('filter', 'all', 'Hammasi')}${chip('filter', 'vip', 'VIP')}${chip('filter', 'banned', 'Ban')}${chip('filter', 'left', '🚫 Chiqib ketgan')}${chip('filter', 'inactive', 'Nofaol')}${chip('filter', 'noplay', "O'ynamagan")}</div>
      <div class="chips" style="margin-top:6px">${chip('sort', 'new', 'Yangi')}${chip('sort', 'seen', 'Faol')}${chip('sort', 'rating', 'Reyting')}${chip('sort', 'games', "O'yinlar")}${chip('sort', 'diamonds', 'Olmos')}</div>
      ${!r ? '<div class="spinner" style="margin:30px auto"></div>' : `<div class="muted" style="font-size:12px;margin:10px 0 6px">Topildi: ${r.total}</div>
      <div class="col" style="gap:6px">${r.list.map((u) => `<button class="top-row" style="width:100%;text-align:left;color:inherit" data-act="admUser" data-id="${esc(u.id)}">
        ${avatar(u, 36)}<div class="grow"><div style="font-weight:800;font-size:14px">${u.online ? '<span style="color:var(--green)">●</span> ' : ''}${esc(u.name)} ${u.vip ? '<span class="badge-vip">VIP</span>' : ''}${u.banned ? ' <span class="badge-vip" style="background:#E5484D;color:#fff">BAN</span>' : ''}</div>
        <div class="muted" style="font-size:11px">${u.username ? '@' + esc(u.username) + ' · ' : ''}${u.games} o'yin · 💎${fmt(u.diamonds)} · ${ago(u.last_seen)}</div>
        ${['blocked', 'deleted'].includes(u.bot_state) ? `<div style="font-size:11px;color:#FF7A7E;font-weight:700">🚫 ${u.bot_state === 'deleted' ? "akkaunt o'chirilgan" : 'botni bloklagan'} · ${ago(u.bot_at)} · ro'yxatdan ${u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}</div>` : ''}</div><b>${u.rating}</b></button>`).join('')}</div>
      <div class="arow" style="margin-top:10px;justify-content:center">${A.offset > 0 ? '<button class="btn sm" data-act="admPage" data-d="-30">← Oldingi</button>' : ''}${A.offset + 30 < r.total ? '<button class="btn sm" data-act="admPage" data-d="30">Keyingi →</button>' : ''}</div>`}`;
  } else if (A.tab === 'games') {
    const G = A.games;
    const GL = { tycoon: ['🏙', 'Tycoon'], durak: ['🃏', 'Durak'], sea: ['⚓', 'Dengiz Jangi'], boom: ['💣', 'Portla!'], caravan: ['🐪', 'Ludo 2'], blast: ['🧱', 'Blok Master'], match: ['🐼', 'Animal Match'], g2048: ['🔢', '2048'], sudoku: ['🧩', 'Sudoku'] };
    const WL = { games: "O'yinlar ro'yxati", home: 'Tycoon menyusi', tycoonRoom: 'Tycoon xonasi (kutmoqda)', tycoonGame: "Tycoon o'yinida", sea: 'Dengiz Jangi', durak: 'Durak', boom: 'Portla!', caravan: 'Ludo 2', blast: 'Blok Master', match: 'Animal Match', g2048: '2048', sudoku: 'Sudoku', tasks: 'Bonuslar', shop: "Do'kon", top: 'Reyting', profile: 'Profil', settings: 'Sozlamalar', admin: 'Admin panel', guide: "Qo'llanma", archive: 'Arxiv' };
    const dur = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return m < 1 ? "<1 daq" : m < 60 ? `${m} daq` : `${Math.floor(m / 60)} soat ${m % 60} daq`; };
    const who = (p, extra = '') => p.bot ? `<span class="gpl bot">🤖 ${esc(p.name)}${extra}</span>` : `<button class="gpl" data-act="admUser" data-id="${esc(p.id)}">${p.online === false ? '○' : '<i style="color:var(--green);font-style:normal">●</i>'} ${esc(p.name)}${extra}</button>`;
    const modeTxt = (g, mode) => g === 'tycoon' ? esc(mapById(mode)?.name?.uz || mode || '') : g === 'durak' ? (mode === 'perevodnoy' ? '↻ Perevodnoy' : '⇄ Podkidnoy') : '';
    const st = { lobby: '<span class="gst wait">Kutmoqda</span>', playing: "<span class=\"gst on\">O'ynalmoqda</span>", paused: '<span class="gst wait">Pauza</span>', over: '<span class="gst">Tugadi</span>' };
    const filt = A.gFilter || '';
    if (!G) body = '<div class="spinner" style="margin:30px auto"></div>';
    else {
      const liveF = G.live.filter((r) => !filt || r.game === filt);
      const inGame = G.online.filter((u) => u.game).length;
      const cards = Object.entries(GL).map(([k, [e, n]]) => {
        const now = G.live.filter((r) => r.game === k).reduce((x, r) => x + r.players.filter((p) => !p.bot).length, 0);
        const td = G.today?.[k] || { games: 0, players: 0 };
        return `<button class="agcard ${filt === k ? 'on' : ''}" data-act="admGFilter" data-gf="${filt === k ? '' : k}"><div class="row" style="gap:6px"><span style="font-size:20px">${e}</span><b class="grow" style="font-size:12.5px;text-align:left">${n}</b>${now ? `<span class="gnow">${now}</span>` : ''}</div>
          <div class="muted" style="font-size:11px;text-align:left;margin-top:4px">Bugun: ${td.games} o'yin · ${td.players} kishi${G.queues?.[k] ? ` · navbatda ${G.queues[k]}` : ''}</div></button>`;
      }).join('');
      const liveHtml = liveF.length ? liveF.map((r) => {
        const [e, n] = GL[r.game] || ['🎮', r.game];
        const tags = [modeTxt(r.game, r.mode), r.code ? `#${esc(r.code)}` : '', r.quick ? 'tezkor' : '', r.group ? 'guruhda' : '', r.priv && !r.bot ? 'shaxsiy' : '', r.bot ? `bot${r.botLevel ? ' (' + esc(r.botLevel) + ')' : ''}` : '', r.stake ? `stavka ${r.stake}` : '', r.score != null ? `ochko ${fmt(r.score)}` : '', r.level ? `${r.level}-bosqich` : ''].filter(Boolean).join(' · ');
        const time = r.status === 'lobby' ? `${ago(r.createdAt)} ochilgan` : r.startedAt ? `${dur(G.now - r.startedAt)} davom etmoqda` : '';
        return `<div class="card gcardlive"><div class="row" style="gap:8px"><span style="font-size:22px">${e}</span><div class="grow"><b style="font-size:14px">${n}</b> ${st[r.status] || esc(r.status)}<div class="muted" style="font-size:11px">${tags}</div></div>
          ${r.game === 'tycoon' && r.code ? `<button class="btn sm" style="border-color:#E5484D;color:#FF7A7E" data-act="admEnd" data-code="${esc(r.code)}">To'xtatish</button>` : ''}</div>
          <div class="gpls">${r.players.map((p) => who(p, p.money != null ? ` · ${p.bankrupt ? 'bankrot' : fmt(p.money)}` : '')).join('')}</div>
          <div class="muted" style="font-size:11px">${time}</div></div>`;
      }).join('') : `<div class="muted" style="font-size:12px">Hozir ${filt ? GL[filt][1] + "da " : ''}o'yin yo'q</div>`;
      const onl = G.online.filter((u) => !filt || u.game === filt);
      const onlHtml = onl.length ? onl.map((u) => {
        const place = u.game ? `${GL[u.game][0]} ${GL[u.game][1]} o'ynayapti` : (WL[u.where?.s] || u.where?.s || '—');
        return `<button class="arow2 gonl" data-act="admUser" data-id="${esc(u.id)}"><span class="grow" style="text-align:left"><b style="color:var(--text)">${esc(u.name || u.id)}</b>${u.vip ? ' <span class="badge-vip">VIP</span>' : ''}<br><span class="muted" style="font-size:11px">${place}</span></span><span style="font-size:11px">${dur(G.now - u.since)} onlayn</span></button>`;
      }).join('') : '<div class="muted" style="font-size:12px">Hech kim yo\'q</div>';
      const histHtml = G.history.length ? G.history.map((h) => {
        const [e, n] = GL[h.game] || ['🎮', h.game];
        const ps = h.players.slice().sort((x, y) => (y.win ? 1 : 0) - (x.win ? 1 : 0) || (x.place || 99) - (y.place || 99));
        const info = h.info || {};
        const tags = [modeTxt(h.game, h.mode), h.private && !info.bot ? 'shaxsiy' : '', info.bot ? `bot (${esc(info.bot)})` : '', info.stake ? `stavka ${info.stake}` : '', h.game === 'match' ? (info.won ? 'hammasi o\'tildi ✅' : `${info.level || 0}/7 bosqich o'tildi`) : '', h.game === 'blast' && info.record ? '🏆 yangi rekord' : '', h.game === 'g2048' ? `${({ classic: '4×4', big: '5×5', small: '3×3' })[info.mode] || ''} · eng katta ${info.maxTile || 0}` : '', h.game === 'sudoku' ? `${({ easy: 'oson', medium: "o'rta", hard: 'qiyin', expert: 'ekspert' })[info.level] || ''}${info.won ? ' · yechildi ✅' : ''} · ${Math.floor((info.secs || 0) / 60)} daq · ${info.mistakes || 0} xato` : '', h.reason === 'draw' ? 'durang' : '', h.reason === 'admin' ? "admin to'xtatgan" : ''].filter(Boolean).join(' · ');
        const pl = ps.map((p) => who(p, `${p.win ? ' 🏆' : ''}${p.lose && h.game === 'durak' ? ' (durak)' : ''}${p.place && h.game !== 'durak' && h.game !== 'sea' && ps.length > 2 ? ` · ${p.place}-o'rin` : ''}${p.score != null && h.game !== 'tycoon' ? ` · ${fmt(p.score)}` : p.score && h.game === 'tycoon' ? ` · ${fmt(p.score)}` : ''}${p.resigned ? ' · chiqib ketgan' : ''}`)).join('');
        return `<div class="ghist"><div class="row" style="gap:8px"><span style="font-size:18px">${e}</span><b class="grow" style="font-size:13px">${n}${tags ? `<span class="muted" style="font-weight:600;font-size:11px"> · ${tags}</span>` : ''}</b><span class="muted" style="font-size:11px;text-align:right">${ago(h.ended_at)}<br>${dur(h.ended_at - (h.started_at || h.ended_at))}</span></div><div class="gpls">${pl}</div></div>`;
      }).join('') : '<div class="muted" style="font-size:12px">Hali o\'yin yo\'q</div>';
      body = `<div class="row" style="gap:8px;margin-bottom:10px"><div class="gsum"><b>${G.online.length}</b><span>onlayn</span></div><div class="gsum"><b>${inGame}</b><span>hozir o'yinda</span></div><div class="gsum"><b>${Object.values(G.today || {}).reduce((x, v) => x + v.games, 0)}</b><span>bugun o'yin</span></div></div>
        <div class="muted" style="font-size:11px;margin-bottom:6px">O'yinni bossangiz, pastdagi ro'yxatlar shu o'yin bo'yicha filtrlanadi. Har 10 soniyada o'zi yangilanadi.</div>
        <div class="ggrid">${cards}</div>
        <div class="asec">Hozir o'ynayapti (${liveF.length})</div>${liveHtml}
        <div class="asec">Onlayn foydalanuvchilar (${onl.length})</div><div class="col" style="gap:4px">${onlHtml}</div>
        <div class="asec">Tugagan o'yinlar${filt ? ' · ' + GL[filt][1] : ''}</div>${histHtml}
        <div class="arow" style="margin-top:10px;justify-content:center">${G.offset > 0 ? '<button class="btn sm" data-act="admGPage" data-d="-30">← Yangiroq</button>' : ''}${G.history.length === 30 ? '<button class="btn sm" data-act="admGPage" data-d="30">Eskiroq →</button>' : ''}</div>
        <button class="btn" style="margin-top:12px" data-act="admGRefresh">Yangilash</button>`;
    }
  } else if (A.tab === 'stars') {
    const X = A.stars;
    if (!X) body = '<div class="spinner" style="margin:30px auto"></div>';
    else {
      const sm = X.sum;
      const box = (l, v) => `<div class="gsum"><b>${fmt(v.stars)} ⭐</b><span>${l} · ${v.n} ta · ${v.buyers} kishi</span></div>`;
      const dt = (ts) => { const d = new Date(ts); return `${d.toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit' })} ${d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}`; };
      body = `<div class="ggrid" style="margin-bottom:10px">${box('Bugun', sm.today)}${box('7 kun', sm.d7)}${box('30 kun', sm.d30)}${box('Jami', sm.all)}</div>
        <div class="asec">Oxirgi to'lovlar</div>
        ${X.list.length ? X.list.map((p) => `<button class="arow2 gonl" data-act="admUser" data-id="${esc(p.user_id)}" style="margin-bottom:4px"><span class="grow" style="text-align:left"><b style="color:var(--text)">${esc(p.name || p.user_id)}</b>${p.username ? ` <span class="muted" style="font-size:11px">@${esc(p.username)}</span>` : ''}<br><span style="font-size:11.5px">${esc(p.title)}</span></span><span style="text-align:right"><b style="color:var(--gold);font-size:14px">${p.amount} ⭐</b><br><span style="font-size:10.5px">${dt(p.at)} · ${ago(p.at)}</span></span></button>`).join('') : '<div class="muted" style="font-size:12px">Hali to\'lov yo\'q</div>'}
        <div class="arow" style="margin-top:8px;justify-content:center">${X.offset > 0 ? '<button class="btn sm" data-act="admStarsPage" data-d="-40">← Yangiroq</button>' : ''}${X.list.length === 40 ? '<button class="btn sm" data-act="admStarsPage" data-d="40">Eskiroq →</button>' : ''}</div>
        <div class="asec">Eng ko'p to'laganlar</div>
        ${sm.top.length ? sm.top.map((u, i) => `<button class="arow2 gonl" data-act="admUser" data-id="${esc(u.user_id)}" style="margin-bottom:4px"><span class="grow" style="text-align:left"><b style="color:var(--text)">${i + 1}. ${esc(u.name || u.user_id)}</b><br><span style="font-size:11px">${u.n} ta to'lov · oxirgisi ${ago(u.last)}</span></span><b style="color:var(--gold)">${fmt(u.stars)} ⭐</b></button>`).join('') : '<div class="muted" style="font-size:12px">—</div>'}
        <div class="asec">Nima ko'p sotilgan</div>
        ${sm.plans.length ? sm.plans.map((x) => `<div class="arow2"><span class="grow">${esc(x.title)}</span><span>${x.n} ta</span><b style="color:var(--gold);min-width:70px;text-align:right">${fmt(x.stars)} ⭐</b></div>`).join('') : '<div class="muted" style="font-size:12px">—</div>'}
        <button class="btn" style="margin-top:12px" data-act="admStarsPage" data-d="0">Yangilash</button>`;
    }
  } else if (A.tab === 'img') {
    const mid = A.imgMap || 'uz';
    const map = mapById(mid);
    const st = A.imgStatus?.mapId === mid ? A.imgStatus.status : null;
    const cells = BOARD.map((c, i) => (c.kind === 'prop' ? i : -1)).filter((i) => i >= 0);
    body = `<div class="muted" style="font-size:13px">Rasm topilmasa yoki yoqmasa — o'zingiz telefondan yuklang. Rasm avtomatik kichraytiriladi. «Qayta» — o'z rasmini o'chirib, Wikipedia'dan qaytadan qidiradi.</div>
      <div class="chips" style="margin-top:10px;flex-wrap:wrap">${S.maps.map((m) => `<button class="chip ${m.id === mid ? 'on' : ''}" data-act="admImgMap" data-map-id="${m.id}">${esc(m.name.uz)}</button>`).join('')}</div>
      ${!st ? '<div class="spinner" style="margin:30px auto"></div>' : `<div class="imggrid">${cells.map((i) => `<div class="imgcell">
        <div class="imgbox" style="--gc:${GROUP_COLORS[BOARD[i].g]}"><img src="${imgUrl(mid, i, 's')}&a=${A.imgBust || 0}" alt="" onerror="this.style.display='none'"><span class="imgsrc ${st[i] || 'none'}">${st[i] === 'admin' ? 'sizniki' : st[i] === 'wiki' ? 'wiki' : "yo'q"}</span></div>
        <b>${esc(cellName(map, i))}</b>
        <div class="row" style="gap:4px"><label class="btn sm gold" style="flex:1;cursor:pointer">Yuklash<input type="file" accept="image/*" data-imgc="${i}" hidden></label><button class="btn sm" data-act="admImgReset" data-c="${i}">Qayta</button></div>
      </div>`).join('')}</div>`}
      <div class="muted" style="font-size:11px;margin-top:10px">Tekshirish: /api/img/debug?m=${mid}&c=15</div>`;
  } else if (A.tab === 'price') {
    const P = A.prices, packs = A.packs || [];
    const inp = (id, v) => `<input class="ain pin" id="${id}" type="number" min="1" max="100000" inputmode="numeric" value="${v}">`;
    body = !P ? '<div class="spinner" style="margin:30px auto"></div>' : `<div class="muted" style="font-size:13px">Narxlarni ⭐ Stars'da yozing va «Saqlash»ni bosing — hamma userlarda darhol yangilanadi (server qayta ishga tushmaydi). 1 dan 100 000 gacha.</div>
      <div class="asec">👑 VIP</div>
      <div class="prow"><span class="grow">VIP · 1 oy (obuna)</span>${inp('pr_m1', P.m1)}<b>⭐</b></div>
      <div class="prow"><span class="grow">VIP · 3 oy</span>${inp('pr_m3', P.m3)}<b>⭐</b></div>
      <div class="asec">💎 Olmos to'plamlari</div>
      <div class="muted" style="font-size:12px">Har biri uchun: nechta olmos → necha ⭐</div>
      ${packs.filter((p) => p.gem).map((p, i) => `<div class="prow"><span class="grow">${i + 1}-to'plam</span>${inp('gm_' + p.id, P.gems?.[p.id] ?? p.diamonds)}<b>💎 →</b>${inp('pr_' + p.id, p.stars)}<b>⭐</b></div>`).join('')}
      <div class="asec">✍️ User o'zi kiritadigan olmos</div>
      <div class="prow"><span class="grow">Minimum olmos</span>${inp('cu_min', P.custom?.min ?? 100)}<b>💎</b></div>
      <div class="prow"><span class="grow">Har 100 olmos narxi</span>${inp('cu_per100', P.custom?.per100 ?? 10)}<b>⭐</b></div>
      <div class="muted" style="font-size:12px">Masalan: 250 olmos = ${Math.ceil(250 * (P.custom?.per100 ?? 10) / 100)} ⭐ (yuqoriga yaxlitlanadi)</div>
      <div class="asec">🎁 O'yin to'plamlari</div>
      ${packs.filter((p) => !p.gem).map((p) => `<div class="prow"><span class="grow">${esc(p.title?.uz || p.id)}</span>${inp('pr_' + p.id, p.stars)}<b>⭐</b></div>`).join('')}
      <button class="btn gold" style="margin-top:14px" data-act="admSavePrices">Saqlash</button>
      <div class="muted" style="font-size:11px;margin-top:8px">Eslatma: 1 oylik VIP — Telegram obunasi. Narx o'zgarsa, yangi obuna bo'lganlarga yangi narx qo'llanadi; avval obuna bo'lganlar eski narxda davom etadi (Telegram qoidasi).</div>`;
  } else if (A.tab === 'ads') {
    const bot = S.links.bot || 'TycoonWorldBot';
    const pct = (a, b) => (b ? Math.round(((a || 0) / b) * 100) + '%' : '—');
    body = `<div class="muted" style="font-size:13px">Har bir reklama uchun alohida havola yarating va o'sha havolani reklamaga qo'ying. Kim qaysi havoladan kelganini, o'ynaganini, qaytganini va qancha ⭐ to'laganini shu yerda ko'rasiz.</div>
      <div class="arow" style="margin-top:10px"><input class="ain" id="adName" placeholder="Nomi, masalan: Kanal1 dekabr"><input class="ain" id="adCost" type="number" min="0" placeholder="Narxi ⭐" style="max-width:96px"><button class="btn sm gold" data-act="adCreate">Yaratish</button></div>
      ${!A.ads ? '<div class="spinner" style="margin:30px auto"></div>' : A.ads.map((a) => {
        const link = `https://t.me/${bot}?startapp=ad_${a.id}`;
        return `<div class="card adcard">
          <div class="row"><b class="grow">${esc(a.name)}</b><span class="muted" style="font-size:11px">${new Date(a.created).toLocaleDateString()}</span></div>
          <div class="adlink"><code>${esc(link)}</code><button class="btn sm" data-act="adCopy" data-link="${esc(link)}">Nusxa</button></div>
          <div class="astats adst">
            <div class="astat"><b>${a.opens || 0}</b><span>Ochdi</span></div>
            <div class="astat"><b>${a.users || 0}</b><span>Yangi user</span></div>
            <div class="astat"><b>${a.played || 0}</b><span>O'ynadi · ${pct(a.played, a.users)}</span></div>
            <div class="astat"><b>${a.returned || 0}</b><span>3 kundan keyin qaytdi · ${pct(a.returned, a.users)}</span></div>
            <div class="astat"><b>${a.buyers || 0}</b><span>VIP oldi</span></div>
            <div class="astat"><b style="color:var(--gold)">${a.stars || 0} ⭐</b><span>Tushum${a.cost ? ` · xarajat ${a.cost} ⭐` : ''}</span></div>
          </div>
          ${a.cost ? `<div class="muted" style="font-size:12px;margin-top:6px">1 yangi user narxi: ${a.users ? (a.cost / a.users).toFixed(1) + ' ⭐' : '—'} · ${(a.stars || 0) >= a.cost ? '<span style="color:var(--green)">o\'zini oqladi ✅</span>' : `qoplanishi ${pct(a.stars || 0, a.cost)}`}</div>` : ''}
          <button class="btn sm ghost" style="margin-top:8px;color:#FF7A7E" data-act="adDelete" data-ad="${esc(a.id)}">O'chirish</button></div>`;
      }).join('') || '<div class="muted" style="font-size:12px;margin-top:12px">Hali havola yo\'q</div>'}
      <button class="btn" style="margin-top:12px" data-act="adm" data-op="ads">Yangilash</button>`;
  } else if (A.tab === 'bc') {
    body = `<div class="muted" style="font-size:13px">Bot orqali barcha userlarga xabar yuboriladi (botni bloklaganlarga yetmaydi). Sekundiga ~20 ta yuboriladi.</div>
      <textarea class="ain" id="admBc" rows="6" style="margin-top:10px" placeholder="Masalan: 🎉 Yangi xaritalar qo'shildi! Kirib o'ynab ko'ring">${esc(A.bc)}</textarea>
      <button class="btn gold" style="margin-top:10px" data-act="admBc">Hammaga yuborish</button>
      ${A.bcResult ? `<div class="card" style="padding:12px;margin-top:10px;font-size:13px">${esc(A.bcResult)}</div>` : ''}`;
  }
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-nav="profile" aria-label="back">${ICON.back}</button><h1 class="h1 grow">Admin panel</h1></div>
    <div class="pad chips" style="margin-top:8px">${tabs.map(([k, l]) => `<button class="chip ${A.tab === k ? 'on' : ''}" data-act="admTab" data-tab="${k}">${l}</button>`).join('')}</div>
    <div class="pad" style="margin-top:12px">${body}</div>
    <div style="flex:1;min-height:20px"></div>
  </div>`;
}

// ---------------- render ----------------
// Admin → O'yinlar: ma'lumot so'rash va ochiq turganda har 10 soniyada yangilash
let admGT = null;
function admGames() {
  const A = S.admin;
  send({ t: 'admin', op: 'games', game: A.gFilter || '', offset: A.gOff || 0 });
  clearInterval(admGT);
  admGT = setInterval(() => {
    if (S.screen === 'admin' && S.admin?.tab === 'games' && !document.hidden) send({ t: 'admin', op: 'games', game: S.admin.gFilter || '', offset: S.admin.gOff || 0 });
    else if (S.screen !== 'admin' || S.admin?.tab !== 'games') { clearInterval(admGT); admGT = null; }
  }, 10000);
}
let lastWhere = '';
// Bir kadr ichida ketma-ket kelgan chizishlar birlashtiriladi (masalan, bir nechta xabar birdan kelsa):
// birinchisi darhol, qolganlari keyingi kadrda bir marta — telefon qotmaydi.
let renderQ = 0, renderAt = 0;
function render() {
  const now = performance.now();
  if (now - renderAt < 14) { if (!renderQ) renderQ = requestAnimationFrame(() => { renderQ = 0; render(); }); return; }
  renderAt = now;
  if (renderQ) { cancelAnimationFrame(renderQ); renderQ = 0; }
  renderNow();
}
function renderNow() {
  // admin panel uchun: hozir qaysi ekrandaman (faqat o'zgarganda yuboriladi)
  if (S.me) {
    const w = S.room ? (S.game ? 'tycoonGame' : 'tycoonRoom') : Sea.active() ? 'sea' : Dk.active() ? 'durak' : Bm.active() ? 'boom' : Cv.active() ? 'caravan' : g2Active()?.key || S.screen;
    if (w !== lastWhere) { lastWhere = w; send({ t: 'where', s: w }); }
  }
  if (S.groupAsk && S.me && !S.modal && !S.room && S.screen === 'games' && !Sea.active() && !Dk.active() && !Bm.active() && !Cv.active() && !g2Active()) { S.groupAsk = false; S.modal = { type: 'group' }; }
  let html;
  if (!S.me) {
    html = `<div class="screen" style="align-items:center;justify-content:center;gap:16px">${S.authFail ? '' : '<div class="spinner"></div>'}<div class="muted">${S.authFail ? '⚠️ Telegram login tekshiruvi o\'tmadi (auth). Botni qayta ochib ko\'ring.' : t('connecting')}</div>${S.connTries > 2 ? `<div class="muted" style="font-size:12px;opacity:.7">#${S.connTries} · ${S.connErr || ''}</div>` : ''}</div>`;
  } else if (S.guideInGame) html = guideView();
  else if (Sea.active() && !(S.room && S.game)) html = Sea.seaView() + Sea.rulesOverlay();
  else if (Dk.active() && !(S.room && S.game)) html = Dk.view();
  else if (Bm.active() && !(S.room && S.game)) html = Bm.view();
  else if (Cv.active() && !(S.room && S.game)) html = Cv.view();
  else if (g2Active() && !(S.room && S.game)) html = g2Active().mod.view();
  else if (S.room && S.room.status === 'lobby') html = roomView();
  else if (S.room && S.game && S.game.phase === 'over' && S.room.status === 'over') html = resultsView();
  else if (S.room && S.game) html = gameView();
  else {
    html = { home: homeView, map: mapView, shop: shopView, top: topView, profile: profileView, tasks: tasksView, admin: adminView, settings: settingsView, archive: archiveView, guide: guideView, games: Sea.gamesView, sea: Sea.seaView, durak: Dk.view, boom: Bm.view, caravan: Cv.view, ...Object.fromEntries(G2.map((g) => [g.key, g.mod.view])), blast: Bl.view, match: Mt.view, g2048: Tf.view, sudoku: Sd.view }[S.screen]?.() || homeView();
  }
  if (S.me) {
    const inGame = S.game && S.room && S.game.phase !== 'over';
    if (inGame && S.game.phase === 'buy' && isMyTurn() && !S.animating && S.sheet?.type !== 'assets') S.sheet = { type: 'buy' };
    const g = S.game, me = myIdx();
    const showAuction = inGame && g.phase === 'auction' && g.auction && S.auHide !== g.auction.cell && !S.animating && !g.players[me]?.bankrupt;
    const showTradeIn = inGame && g.trade && g.trade.to === me && S.tradeHide !== g.trade.id && S.sheet?.type !== 'trade';
    if (showAuction) html += auctionSheet();
    else if (showTradeIn) html += tradeInSheet();
    else if (S.sheet && inGame) {
      if (S.sheet.type === 'trade' && S.tb) html += tradeSheet(); else
      if (S.sheet.type === 'buy' && S.game.pending && !S.animating) html += buySheet();
      else if (S.sheet.type === 'assets') html += assetsSheet();
      else if (S.sheet.type === 'cell') html += cellSheet(S.sheet.idx);
      else if (S.sheet.type === 'react') html += reactSheet();
      else if (S.sheet.type === 'menu') html += menuSheet();
      else if (S.sheet.type === 'history') html += historySheet();
    } else if (S.sheet?.type === 'code') html += codeSheet();
    if (S.queue && !S.room) html += queueOverlay();
    if (S.modal && !(inGame && S.modal.type === 'daily')) html += modalHtml();
    if (S.langOpen && !inGame) html += langMenu();
    if (S.look) html += lookSheet();
  }
  // turnir: tomosha rejimi va tomoshabinlar soni
  const GAME_SCREENS = ['durak', 'sea', 'boom', 'caravan', ...G2_KEYS];
  const onGame = GAME_SCREENS.includes(S.screen) || !!S.room;
  if (S.spect) {
    html += `<div class="spectbar" data-k="spectbar"><span>👁 ${t('watching')}${S.spect.note ? ` · ${esc(S.spect.note)}` : ''}</span><b>👁 ${S.watchN?.n || 1}</b><button data-act="unwatch">✕ ${t('exitWatch')}</button></div><div class="spectblock" data-k="spectblock"></div>`;
  } else if (onGame && S.watchN?.n > 0) html += `<div class="watchpill" data-k="watchpill">👁 ${S.watchN.n}</div>`;
  if (!S.conn && S.everConnected) html += `<div class="conn">${t('reconnect')}</div>`;
  if (S.chat.open && !S.chat.code) chatClose();
  const scrollY = window.scrollY;
  // Ekranni qayta chizmaymiz — faqat o'zgargan joylar yangilanadi (morph.js)
  // Har bir yopiladigan oynaga tepada doim ko'rinadigan ✕ (pastdagi "Yopish"ni qidirib o'tirmaslik uchun)
  html = html.replace(/(<div[^>]*class="overlay[^"]*"[^>]*(?:data-overlay="(?:close|modal|look|auHide|tradeHide)"|data-[a-z]+="menuClose")[^>]*>\s*<div class="sheet[^"]*"[^>]*>)/g,
    '$1<button class="sheetx" data-act="sheetX" aria-label="close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>');
  morph($app, html);
  window.scrollY !== scrollY && window.scrollTo(0, scrollY);
  if (S.game && document.querySelector('.tokens')) {
    const layer = document.querySelector('.tokens');
    S.trails = S.trails.filter((x) => Date.now() - x.at < TRAIL_MS);
    if (!layer.dataset.init) { layer.dataset.init = '1'; for (const tr of S.trails) layer.appendChild(trailEl(tr)); }
    placeTokens();
    const ps = document.querySelector('.gpin-slot');
    if (ps && S.pin) drawPin(ps);
    const slot = document.querySelector('.banner-slot');
    if (slot) {
      if (S.banner && Date.now() < S.banner.until) { if (slot.dataset.id !== String(S.banner.id)) { slot.innerHTML = `<div class="banner ${S.banner.kind} still">${S.banner.html}</div>`; slot.dataset.id = String(S.banner.id); } }
      else if (slot.firstChild) { slot.innerHTML = ''; slot.dataset.id = ''; }
    }
    spawnFloats();
  }
  updateClocks();
  if (S.sheet?.type === 'code') document.getElementById('codeIn')?.focus();
  // Telegram orqaga tugmasi
  if (tg?.BackButton) {
    const showBack = !S.room && !Sea.active() && !Dk.active() && !Bm.active() && !Cv.active() && !g2Active() && S.screen !== 'games';
    showBack ? tg.BackButton.show() : tg.BackButton.hide();
  }
}

function updateClocks() {
  const g = S.game;
  if (!g || g.phase === 'over') return;
  const now = Date.now() + S.clockOff;
  const left = Math.max(0, g.deadline - now);
  const total = g.phase === 'end' ? 12000 : g.phase === 'auction' ? 9000 : 30000;
  const bar = document.getElementById('tbar');
  if (bar) bar.style.width = `${Math.min(100, (left / total) * 100)}%`;
  const tl = document.getElementById('tleft');
  if (tl) tl.textContent = t('secLeft', { n: Math.ceil(left / 1000) });
  if (g.auction) {
    const al = Math.max(0, g.auction.ends - now);
    const ab = document.getElementById('aubar'); if (ab) ab.style.width = `${Math.min(100, (al / 9000) * 100)}%`;
    const at = document.getElementById('aleft'); if (at) at.textContent = `⏱ ${Math.ceil(al / 1000)}`;
  }
  if (g.trade) {
    const tl2 = Math.max(0, g.trade.ends - now);
    const tb = document.getElementById('trbar'); if (tb) tb.style.width = `${Math.min(100, (tl2 / 25000) * 100)}%`;
    const tt = document.getElementById('trleft'); if (tt) tt.textContent = `${Math.ceil(tl2 / 1000)}s`;
  }
  // navbatim tugayotganda chiqillash (oxirgi 5 soniya)
  if (isMyTurn() && ['roll', 'buy'].includes(g.phase) && !g.trade && left <= 5000 && left > 0) {
    const sec = Math.ceil(left / 1000);
    if (S.lastTick !== sec) { S.lastTick = sec; sfx('tick'); }
  } else S.lastTick = null;
  const gc = document.getElementById('gclock');
  if (gc) {
    const s = Math.max(0, Math.floor((g.endsAt - now) / 1000));
    gc.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
}
setInterval(updateClocks, 250);

// ---------------- tugmalar ----------------
// Main Mini App yoqilgan: t.me/bot?startapp=KOD o'yinni to'g'ridan-to'g'ri ochadi va xonaga kiritadi
function shareLink(code) {
  const bot = S.links.bot || 'TycoonWorldBot';
  if (S.links.app) return `https://t.me/${bot}/${S.links.app}?startapp=${code}`;
  return code ? `https://t.me/${bot}?startapp=${code}` : `https://t.me/${bot}?startapp`;
}
// Telegram'ning o'z "ulashish" oynasi: tayyor rasm + "O'yinga qo'shilish" tugmali xabar.
// Ishlamasa (eski Telegram) — oddiy havola bilan ulashamiz.
function shareRich(kind, code, fallbackUrl, fallbackText) {
  const canRich = !!(tg?.shareMessage && tg.isVersionAtLeast?.('8.0') && tg.initData);
  if (!canRich) return openShare(fallbackUrl, fallbackText);
  clearTimeout(S.sharePending?.timer);
  S.sharePending = { fallbackUrl, fallbackText, timer: setTimeout(() => { const p = S.sharePending; S.sharePending = null; if (p) openShare(p.fallbackUrl, p.fallbackText); }, 4000) };
  send({ t: 'prepareShare', kind, code });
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
  const el = ev.target.closest(G2_SEL + '[data-lang],[data-sea],[data-dk],[data-bm],[data-cv],[data-bl],[data-mt],[data-tf],[data-sd],[data-act],[data-bid],[data-g],[data-nav],[data-go],[data-map],[data-cell],[data-react],[data-skin],[data-buyskin],[data-vip],[data-lang],[data-color],[data-kick],[data-overlay]');
  if (!el || !$app.contains(el)) return; // faqat ilova ichidagi tugmalar (html/body atributlari emas)
  // nusxa: ekran qayta chizilganda element atributlari o'zgarsa ham, bosilgan paytdagi qiymatlar saqlanadi
  const d = { ...el.dataset };
  if (d.act === 'sheetX') { const ov = el.closest('.overlay'); if (ov) ov.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
  if (d.sea) return Sea.click(d);
  if (d.dk) return Dk.click(d);
  if (d.bm) return Bm.click(d);
  if (d.cv) return Cv.click(d);
  for (const g of G2) if (d[g.attr]) return g.mod.click(d);
  if (d.bl) return Bl.click(d);
  if (d.mt) return Mt.click(d);
  if (d.tf) return Tf.click(d);
  if (d.sd) return Sd.click(d);
  if (d.overlay && ev.target === el) {
    if (d.overlay === 'close') { S.sheet = null; render(); }
    if (d.overlay === 'modal') { S.modal = null; render(); }
    if (d.overlay === 'look') { S.look = null; render(); }
    if (d.overlay === 'auHide') { S.auHide = S.game?.auction?.cell ?? null; render(); }
    if (d.overlay === 'tradeHide') { S.tradeHide = S.game?.trade?.id ?? null; render(); }
    return;
  }
  if (d.bid) { haptic(); return send({ t: 'act', a: 'bid', arg: Number(d.bid) }); }
  if (d.g === 'mortgage') {
    const c = BOARD[Number(d.cell)];
    return ask(t('mortgageQ', { n: Math.round(c.price / 2), r: Math.round(c.price * 0.55) }), () => send({ t: 'act', a: 'mortgage', cell: Number(d.cell) }));
  }
  if (d.g) {
    haptic();
    send({ t: 'act', a: d.g, cell: d.cell != null ? Number(d.cell) : undefined });
    if (d.g === 'buy' || d.g === 'skip') S.sheet = null;
    return;
  }
  if (d.nav) { S.screen = d.nav; S.sheet = null; if (d.nav === 'top') { S.top = null; send({ t: 'top', game: S.topGame || 'tycoon', by: S.topBy }); } return render(); }
  if (d.go) { S.screen = d.go; return render(); }
  if (d.map) {
    const m = mapById(d.map);
    if (m.vip && !S.me.vip) { S.modal = { type: 'vipLock', mapId: m.id }; return render(); }
    S.selMap = d.map; ls.set('tw_map', d.map);
    if (S.room && S.room.hostId === S.me.id) { send({ t: 'setMap', mapId: d.map }); S.screen = 'home'; }
    return render();
  }
  if (d.cell != null && !d.g) { S.sheet = { type: 'cell', idx: Number(d.cell) }; return render(); }
  if (d.react) {
    if (S.reactions.vip.includes(d.react) && !S.me.vip) return toast(t('vipNeed'), true);
    send({ t: 'react', e: d.react }); S.sheet = null; return render();
  }
  if (d.skin) return send({ t: 'setItem', kind: 'skin', id: d.skin });
  if (d.vip) return send({ t: 'buyVip', plan: d.vip });
  if (d.lang) { changeLang(d.lang); return; }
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
    case 'share': return shareRich('room', S.room.code, shareLink(S.room.code), t('shareText', { c: S.room.code }));
    case 'shareWin': return shareRich('win', String(d.place || ''), shareLink(''), t('shareWin', { p: d.place }));
    case 'rematch': return send({ t: 'rematch' });
    case 'assets': S.sheet = { type: 'assets' }; return render();
    case 'openBuy': S.sheet = { type: 'buy' }; return render();
    case 'react': S.sheet = { type: 'react' }; return render();
    case 'closeSheet': S.sheet = null; return render();
    case 'langOpen': S.langOpen = !S.langOpen; return render();
    case 'lookClose': S.look = null; return render();
    case 'lookOpen': return openLook(d.game);
    case 'setScene': {
      if (SCENE_TIER[d.id] === 'vip' && !S.me.vip) { S.look = null; S.modal = { type: 'vipAll', game: d.game }; return render(); }
      S.me = { ...S.me, scenes: { ...(S.me.scenes || {}), [d.game]: d.id } };
      haptic(); send({ t: 'setScene', game: d.game, id: d.id }); return render();
    }
    case 'setFace': {
      if ((d.id === 'frost' || d.id === 'royal') && !S.me.vip) { S.look = null; S.modal = { type: 'vipAll', game: 'durak' }; return render(); }
      S.me = { ...S.me, durak: { ...(S.me.durak || {}), face: d.id } };
      haptic(); send({ t: 'dkUse', kind: 'face', id: d.id }); return render();
    }
    case 'langClose': S.langOpen = false; return render();
    case 'setMinutes': haptic(); return send({ t: 'setMinutes', m: Number(d.m) });
    case 'offerBuy': {
      const g = S.game, c = Number(d.c), owner = g.props[c]?.owner;
      if (owner == null) return;
      S.tb = { to: owner, give: { money: Math.min(g.players[myIdx()].money, Math.ceil(BOARD[c].price * 1.2 / 50) * 50), cells: [] }, want: { money: 0, cells: [c] }, counter: false };
      S.sheet = { type: 'trade' }; return render();
    }
    case 'tradeOpen': {
      const g = S.game; if (!g) return;
      if (g.trade?.to === myIdx()) { S.tradeHide = null; S.sheet = null; return render(); }
      const others = g.players.map((p, i) => i).filter((i) => i !== myIdx() && !g.players[i].bankrupt);
      S.tb = { to: others.length === 1 ? others[0] : null, give: { money: 0, cells: [] }, want: { money: 0, cells: [] }, counter: false };
      S.sheet = { type: 'trade' }; return render();
    }
    case 'tbTo': S.tb.to = Number(d.p); return render();
    case 'tbCell': {
      const o = S.tb[d.side], c = Number(d.c);
      o.cells = o.cells.includes(c) ? o.cells.filter((x) => x !== c) : [...o.cells, c];
      haptic(); return render();
    }
    case 'tbMoney': {
      const o = S.tb[d.side], owner = d.side === 'give' ? myIdx() : S.tb.to;
      o.money = Math.max(0, Math.min(S.game.players[owner].money, o.money + Number(d.d)));
      return render();
    }
    case 'tbSend': {
      const tb = S.tb;
      if (tb.counter) send({ t: 'act', a: 'tradeCounter', arg: { give: tb.give, want: tb.want } });
      else send({ t: 'act', a: 'trade', arg: { to: tb.to, give: tb.give, want: tb.want } });
      haptic('medium'); S.sheet = null; return render();
    }
    case 'tradeShow': S.tradeHide = null; S.sheet = null; return render();
    case 'tradeAccept': haptic('medium'); return send({ t: 'act', a: 'tradeAccept' });
    case 'tradeReject': S.tradeHide = S.game?.trade?.id; send({ t: 'act', a: 'tradeReject' }); return render();
    case 'tradeCancel': return send({ t: 'act', a: 'tradeCancel' });
    case 'tradeCounter': {
      const tr = S.game?.trade; if (!tr) return;
      // qarshi taklif: tomonlar almashadi, oldingi taklif asos bo'ladi
      S.tb = { to: tr.from, give: { money: tr.want.money, cells: [...tr.want.cells] }, want: { money: tr.give.money, cells: [...tr.give.cells] }, counter: true };
      S.tradeHide = tr.id; S.sheet = { type: 'trade' }; return render();
    }
    case 'auHide': S.auHide = S.game?.auction?.cell ?? null; return render();
    case 'resign': return ask(t('resignQ'), () => send({ t: 'act', a: 'resign' }));
    // bonuslar
    case 'claimDaily': haptic(); return send({ t: 'claimDaily' });
    case 'spin': if (S.wheelSpin?.busy) return; haptic('medium'); S.wheelSpin = { ...(S.wheelSpin || { deg: 0 }), busy: true }; render(); return send({ t: 'spin' });
    case 'claimQuest': haptic(); return send({ t: 'claimQuest', id: d.q });
    case 'unwatch': send({ t: 'unwatch' }); S.spect = null; S.watchN = null; S.screen = 'games'; return render();
    case 'story': return Vi.story(d);
    case 'homeAdd': return Vi.homeAdd();
    case 'homeHide': return Vi.homeHide();
    case 'invite': {
      return shareRich('invite', '', shareLink(`ref_${S.me.id}`), t('inviteText'));
    }
    case 'topBy': S.topBy = d.by; S.top = null; send({ t: 'top', by: d.by }); return render();
    case 'topGame': S.topGame = d.tg; S.top = null; send({ t: 'top', game: d.tg, by: S.topBy }); return render();
    case 'board':
      if (!S.me.vip && d.board === 'premium') { S.modal = { type: 'vipAll', game: 'tycoon' }; return render(); }
      return send({ t: 'setItem', kind: 'theme', id: d.board === 'premium' ? 'gold' : 'classic' });
    case 'premiumPreview': S.modal = { type: 'vipAll', game: 'tycoon' }; return render();
    case 'vipAll': S.modal = { type: 'vipAll', game: d.game || 'tycoon' }; S.sheet = null; return render();
    case 'shopTab': S.shopTab = d.tab; return render();
    case 'shopSub': S.shopSub = d.tab; return render();
    case 'openDoc': { const u = location.origin + '/' + (d.doc === 'terms' ? 'terms' : 'privacy') + '#' + ({ ru: 'ru', uz: 'uz' }[getLang()] || 'en'); if (tg?.openLink) tg.openLink(u); else window.open(u, '_blank'); return; }
    case 'buyGems': {
      const cu = S.prices?.custom || { min: 100 };
      const n = Math.floor(Number(document.getElementById('gemN')?.value));
      if (!(n >= cu.min) || n > 100000) return toast(t('gemsLow', { n: cu.min }), true);
      S.gemN = n; haptic('medium');
      return send({ t: 'buyVip', plan: 'gc' + n });
    }
    case 'shopGo': S.shopTab = d.tab; S.screen = 'shop'; return render();
    case 'goVipTab': S.shopTab = 'vip'; S.screen = 'shop'; window.scrollTo(0, 0); return render();
    case 'buyItem': haptic(); return send({ t: 'buyItem', kind: d.kind, id: d.id, cur: d.cur });
    case 'setItem': haptic(); return send({ t: 'setItem', kind: d.kind, id: d.id });
    case 'equip': return send({ t: 'equip', id: d.id, on: d.on === '1' });
    case 'pref': {
      const v = d.key === 'haptics' || d.key === 'sound' ? d.val === '1' : d.val;
      if (d.key === 'sfx' && v === 'gold' && !S.me.vip) { S.modal = { type: 'vipAll', game: 'tycoon' }; return render(); }
      if (d.key === 'ui' && S.uiThemes.find((x) => x.id === v)?.vip && !S.me.vip) { S.modal = { type: 'vipAll', game: 'tycoon' }; return render(); }
      S.me = { ...S.me, [d.key]: v }; applyPrefs(); render();
      if (d.key === 'sound' && v) setTimeout(() => sfx('coinIn'), 50);
      if (d.key === 'sfx') setTimeout(() => sfx('buy'), 50);
      return send({ t: 'setPref', key: d.key, value: v });
    }
    case 'goVip':
      S.modal = null;
      if (S.room?.status === 'over') { send({ t: 'leave' }); S.room = null; S.game = null; }
      if (!S.room) S.screen = 'shop';
      return render();
    case 'closeModal': S.modal = null; return render();
    case 'welcomeAll': S.modal = null; S.screen = 'games'; return render();
    // bir bosishda o'yin: o'yin ekranini ochamiz va darhol bot bilan boshlaymiz
    case 'quickStart': {
      S.modal = null; haptic('medium');
      const g = d.game, g2 = G2.find((x) => x.key === g);
      if (g2 && S[g]) { S.screen = g; S[g].view = 'home'; }
      else if (g === 'durak') { S.screen = 'durak'; S.durak.view = 'home'; }
      else if (g === 'caravan') { S.screen = 'caravan'; S.caravan.view = 'home'; }
      else return render();
      renderNow();
      const sel = g2 ? `[data-${g2.attr}="bot"]` : g === 'durak' ? '[data-dk="bot"]' : '[data-cv="bot"]';
      setTimeout(() => document.querySelector(sel)?.click(), 30);
      return;
    }
    case 'groupGo': {
      haptic('medium'); ls.set('tw_group', '1'); S.modal = null; render();
      const link = `https://t.me/${S.links?.group || 'tycoon_world_official'}`;
      if (tg?.openTelegramLink) tg.openTelegramLink(link); else window.open(link, '_blank');
      return;
    }
    case 'chatOpen': haptic(); return S.chat.open ? chatClose() : chatOpen();
    case 'menuOpen': S.sheet = { type: 'menu' }; return render();
    case 'historyOpen': S.histList = null; S.sheet = { type: 'history' }; send({ t: 'history' }); chatClose(); return render();
    case 'archiveOpen': S.screen = 'archive'; S.archive = null; S.archiveDetail = null; send({ t: 'myGames' }); return render();
    case 'archiveGame': S.archiveDetail = { loading: true }; send({ t: 'gameDetail', id: Number(d.id) }); return render();
    case 'archiveBack': S.archiveDetail = null; return render();
    case 'goHome': S.screen = 'home'; return render();
    case 'guideOpen': S.sheet = null; S.guideFrom = S.room ? 'game' : 'home'; S.screen = 'guide'; if (S.room) { S.guideInGame = true; } return render();
    case 'guideBack':
      S.guideInGame = false; S.screen = 'home'; ls.set('tw_guide', '1');
      if (!S.room && !S.dailyShown && S.me.daily && !S.me.daily.claimed) { S.dailyShown = true; S.modal = { type: 'daily' }; }
      return render();
    // admin
    case 'openAdmin': S.screen = 'admin'; adm('stats'); return render();
    case 'admTab': {
      const A = S.admin; A.tab = d.tab;
      if (d.tab === 'stats') adm('stats');
      if (d.tab === 'users') { A.user = null; adm('users', { q: A.q, filter: A.filter, sort: A.sort, offset: A.offset }); }
      if (d.tab === 'games') { A.gOff = 0; admGames(); }
      if (d.tab === 'stars') adm('stars', { offset: 0 });
      if (d.tab === 'ads') adm('ads');
      if (d.tab === 'price') adm('prices');
      if (d.tab === 'img') { A.imgStatus = null; adm('images', { mapId: A.imgMap || 'uz' }); }
      return render();
    }
    case 'adm': {
      const A = S.admin;
      const extra = {};
      if (d.days != null) extra.days = Number(d.days);
      if (d.n != null) extra.n = Number(d.n);
      if (d.on != null) extra.on = d.on === '1';
      if (A.user && d.op !== 'stats' && d.op !== 'games') extra.id = A.user.id;
      return adm(d.op, extra);
    }
    case 'admSavePrices': {
      const v = (id) => Number(document.getElementById(id)?.value);
      const all = S.admin.packs || [];
      const packs = Object.fromEntries(all.map((p) => [p.id, v('pr_' + p.id)]));
      const gems = Object.fromEntries(all.filter((p) => p.gem).map((p) => [p.id, v('gm_' + p.id)]));
      const custom = { min: v('cu_min'), per100: v('cu_per100') };
      return ask('Yangi narxlar saqlansinmi? Darhol hamma userlarda o\'zgaradi.', () => adm('setPrices', { m1: v('pr_m1'), m3: v('pr_m3'), packs, gems, custom }));
    }
    case 'adCreate': {
      const name = (document.getElementById('adName')?.value || '').trim(); if (!name) return;
      return adm('adCreate', { name, cost: Number(document.getElementById('adCost')?.value) || 0 });
    }
    case 'adDelete': return ask("Havola o'chirilsinmi? (statistika userlarda qoladi)", () => adm('adDelete', { ad: d.ad }));
    case 'adCopy': {
      try { navigator.clipboard.writeText(d.link); toast('Nusxa olindi'); } catch { prompt('Havola:', d.link); }
      return;
    }
    case 'admImgMap': S.admin.imgMap = d.mapId; S.admin.imgStatus = null; adm('images', { mapId: d.mapId }); return render();
    case 'admImgReset': return ask('Bu rasmni o\'chirib, Wikipedia\'dan qayta qidirilsinmi?', () => adm('imgReset', { mapId: S.admin.imgMap || 'uz', c: Number(d.c) }));
    case 'admSearch': { const A = S.admin; A.q = document.getElementById('admQ')?.value || ''; A.offset = 0; A.users = null; adm('users', { q: A.q, filter: A.filter, sort: A.sort, offset: 0 }); return render(); }
    case 'admSet': { const A = S.admin; A[d.k] = d.v; if (d.tab) { A.tab = d.tab; A.user = null; } A.offset = 0; A.users = null; adm('users', { q: A.q, filter: A.filter, sort: A.sort, offset: 0 }); return render(); }
    case 'admPage': { const A = S.admin; A.offset = Math.max(0, A.offset + Number(d.d)); adm('users', { q: A.q, filter: A.filter, sort: A.sort, offset: A.offset }); return; }
    case 'admUser': S.admin.tab = 'users'; S.admin.user = null; S.admin.payments = []; adm('user', { id: d.id }); return render();
    case 'admBack': S.admin.user = null; adm('users', { q: S.admin.q, filter: S.admin.filter, sort: S.admin.sort, offset: S.admin.offset }); return render();
    case 'admRating': return adm('rating', { id: S.admin.user.id, value: Number(document.getElementById('admRating')?.value) });
    case 'admMsg': { const text = (document.getElementById('admMsg')?.value || '').trim(); if (!text) return; S.admin.msg = text; return adm('message', { id: S.admin.user.id, text }); }
    case 'admBan': return ask("Rostdan bloklaysizmi?", () => adm('ban', { id: S.admin.user.id, on: true }));
    case 'admEnd': return ask(`${d.code} xonasini to'xtatasizmi?`, () => adm('endGame', { code: d.code }));
    case 'admGFilter': { const A = S.admin; A.gFilter = d.gf || ''; A.gOff = 0; admGames(); return render(); }
    case 'admGPage': { const A = S.admin; A.gOff = Math.max(0, (A.gOff || 0) + Number(d.d)); admGames(); return; }
    case 'admGRefresh': admGames(); return;
    case 'admStarsPage': { const A = S.admin; const off = Number(d.d) === 0 ? (A.stars?.offset || 0) : Math.max(0, (A.stars?.offset || 0) + Number(d.d)); adm('stars', { offset: off }); return; }
    case 'admBc': {
      const text = (document.getElementById('admBc')?.value || '').trim();
      if (!text) return;
      S.admin.bc = text;
      return ask('Barcha userlarga yuborilsinmi?', () => { S.admin.bcResult = 'Yuborilmoqda…'; adm('broadcast', { text }); render(); });
    }
    default:
  }
});

// Xona egasi xaritani o'zgartirishi: xarita ekranini lobbining ustida ko'rsatamiz
function renderMapForRoom() {
  $app.innerHTML = mapView();
  $app.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); render(); }, { capture: true }));
}

// Admin: rasm yuklash — brauzerda kichraytirib, JPEG qilib yuboramiz
function resizeImage(file, width) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const w = Math.min(width, img.naturalWidth);
      const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.84));
    };
    img.onerror = reject;
    img.src = url;
  });
}
$app.addEventListener('change', async (e) => {
  const inp = e.target;
  if (!inp.matches?.('input[type=file][data-imgc]') || !inp.files?.[0]) return;
  try {
    toast('Yuklanmoqda…');
    const l = await resizeImage(inp.files[0], 500);
    const sm = await resizeImage(inp.files[0], 250);
    adm('imgUpload', { mapId: S.admin.imgMap || 'uz', c: Number(inp.dataset.imgc), l, s: sm });
  } catch { toast('Rasmni o\'qib bo\'lmadi', true); }
});
$app.addEventListener('input', (e) => {
  if (e.target.id === 'admQ') S.admin.q = e.target.value;
  if (e.target.id === 'admMsg') S.admin.msg = e.target.value;
  if (e.target.id === 'admBc') S.admin.bc = e.target.value;
  if (e.target.id === 'gemN') {
    const cu = S.prices?.custom || { per100: 10 };
    const n = Math.max(0, Math.floor(Number(e.target.value) || 0));
    S.gemN = n;
    const el = document.getElementById('gemStars');
    if (el) el.textContent = Math.max(1, Math.ceil((n * cu.per100) / 100));
  }
});
$app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'admQ') $app.querySelector('[data-act="admSearch"]')?.click(); });
$app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'codeIn') $app.querySelector('[data-act="joinCode"]')?.click(); });

// ---------------- ishga tushirish ----------------
(function init() {
  const ctx = { S, send, render, t, tRaw, esc, fmt, haptic, notify, toast, ask, sfx, ICON, diamondPill, avatar, getLang, shareRich, shareLink, pack, langBtn, syncChat, chatBtnHtml, sceneFx, openLook, gemsHtml, nav, storyBtn: Vi.storyBtn, launcherBanners: Vi.launcherBanners, liveChips: Vi.liveChips };
  Dk.init(ctx);
  Sea.init(ctx);
  Bm.init(ctx);
  Cv.init(ctx);
  for (const g of G2) g.mod.init(ctx);
  Bl.init(ctx);
  Mt.init(ctx);
  Tf.init(ctx);
  Sd.init(ctx);
  Vi.init(ctx);
  if (tg) {
    try {
      tg.ready(); tg.expand();
      tg.setHeaderColor?.('#0E1324'); tg.setBackgroundColor?.('#0E1324');
      tg.disableVerticalSwipes?.();
      // Telefonda ilova butun ekranga ochiladi; tepada Telegram tugmalari va soat, pastda iPhone chizig'i uchun joy qoldiriladi
      const mobile = ['ios', 'android'].includes(tg.platform);
      const applySafe = () => {
        const sa = tg.safeAreaInset || {}, ca = tg.contentSafeAreaInset || {};
        const top = (sa.top || 0) + (ca.top || 0);
        const bot = Math.max(sa.bottom || 0, ca.bottom || 0, tg.platform === 'ios' ? 18 : 0);
        const r = document.documentElement.style;
        r.setProperty('--safe-t', `${top}px`);
        r.setProperty('--safe-b', `max(env(safe-area-inset-bottom, 0px), ${bot}px)`);
      };
      applySafe();
      for (const ev of ['safeAreaChanged', 'contentSafeAreaChanged', 'fullscreenChanged', 'viewportChanged']) tg.onEvent?.(ev, applySafe);
      if (mobile && tg.isVersionAtLeast?.('8.0') && !tg.isFullscreen) { try { tg.requestFullscreen(); } catch { /* */ } }
      tg.BackButton?.onClick(() => { const b = Sea.backTarget() || Dk.backTarget() || Bm.backTarget() || Cv.backTarget() || G2.map((g) => g.mod.backTarget()).find(Boolean) || Bl.backTarget() || Mt.backTarget() || Tf.backTarget() || Sd.backTarget(); if (b) return b(); S.screen = 'games'; S.sheet = null; render(); });
    } catch { /* */ }
  }
  const qLang = new URLSearchParams(location.search).get('lang');
  if (qLang) ls.set('tw_lang', qLang);
  const firstLang = qLang || ls.get('tw_lang') || tg?.initDataUnsafe?.user?.language_code || navigator.language || 'uz';
  setLang(firstLang);
  loadLang(firstLang).then(() => { document.documentElement.lang = getLang(); render(); });
  const code = (tg?.initDataUnsafe?.start_param || new URLSearchParams(location.search).get('code') || '').toUpperCase();
  if (/^[A-Z0-9]{4}$/.test(code)) S.pendingCode = code;
  const sp = (tg?.initDataUnsafe?.start_param || new URLSearchParams(location.search).get('sea') || '').replace(/^sea_/i, '').toUpperCase();
  const dkp = (tg?.initDataUnsafe?.start_param || new URLSearchParams(location.search).get('dk') || '').replace(/^dk_/i, '').toUpperCase();
  if ((/^DK_/i.test(tg?.initDataUnsafe?.start_param || '') || new URLSearchParams(location.search).get('dk')) && /^[A-Z0-9]{4}$/.test(dkp)) { S.pendingDk = dkp; S.screen = 'durak'; }
  for (const [pre, key, scr] of [['bm', 'pendingBm', 'boom'], ['cv', 'pendingCv', 'caravan'], ...G2.map((g) => [g.prefix, 'pend_' + g.prefix, g.key])]) {
    const raw = tg?.initDataUnsafe?.start_param || '';
    const v = (new RegExp(`^${pre}_`, 'i').test(raw) ? raw.slice(3) : new URLSearchParams(location.search).get(pre) || '').toUpperCase();
    if (/^[A-Z0-9]{4}$/.test(v)) { S[key] = v; S.screen = scr; }
  }
  // guruhdagi /game ro'yxatidan bir kishilik o'yin: startapp=g_match
  const solo = (/^g_([a-z0-9]+)$/i.exec(tg?.initDataUnsafe?.start_param || new URLSearchParams(location.search).get('g') || '') || [])[1]?.toLowerCase();
  if (['match', 'blast', 'g2048', 'sudoku'].includes(solo)) { S.screen = solo; S.direct = true; }
  // kanal postlaridan: startapp=g_tycoon / g_durak / g_sea / g_boom / g_caravan — o'sha o'yin menyusi ochiladi
  else if (solo === 'tycoon') S.screen = 'home';
  else if (['durak', 'sea', 'boom', 'caravan', ...G2_KEYS].includes(solo)) { S.screen = solo; if (S[solo]) S[solo].view = 'home'; }
  if (/^SEA_/i.test(tg?.initDataUnsafe?.start_param || '') || new URLSearchParams(location.search).get('sea')) { if (/^[A-Z0-9]{4}$/.test(sp)) { S.pendingSea = sp; S.screen = 'sea'; } }
  render();
  connect();
})();
