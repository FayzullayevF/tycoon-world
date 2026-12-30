// 2048 — bitta o'yinchilik. Server har bir yurishni o'zi hisoblaydi (urug'li tasodif), klient esa darhol ko'rsatadi.
import { Game2048, SIZES } from '../public/js/g2048core.js';
import { pay, priceList } from './prices.js';
import { ownsItem } from './tablehub.js';

export const TF_SKINS = [
  { id: 'classic', price: 0, tier: 'std' }, { id: 'ocean', price: 0, tier: 'std' },
  { id: 'candy', price: 150, tier: 'med' }, { id: 'forest', price: 200, tier: 'med' }, { id: 'neon', price: 250, tier: 'med' },
  { id: 'gold', price: 0, vip: true, tier: 'vip' }, { id: 'galaxy', price: 0, vip: true, tier: 'vip' },
  { id: 'royal', price: 0, stars: true, tier: 'stars' },
];
export const TF_BOOSTS = [{ id: 'undo5', key: 'undo', n: 5, price: 60 }, { id: 'ham3', key: 'hammer', n: 3, price: 80 }];
const IDLE_MS = 3 * 24 * 3600_000;

// O'yinchi ilovani yopib ketsa (onlayn emas), o'yin shuncha vaqtdan keyin avtomatik yakunlanadi va xotiradan o'chadi
const OFF_MS = Number(process.env.SOLO_OFFLINE_MS || 10 * 60_000);

export function tfProfile(u, vip) {
  const d = (u.meta || {}).g2048 || {};
  let skin = d.skin || (vip ? 'gold' : 'classic');
  if (!ownsItem(TF_SKINS, d.skins, vip, skin)) skin = 'classic';
  return { best: d.best || 0, rating: d.best || 0, games: d.games || 0, wins: d.wins || 0, maxTile: d.maxTile || 0, best5: d.best5 || 0, skin, skins: d.skins || [], inv: { ...(d.inv || {}) } };
}
// mukofot: har 1000 ochko — 1 💎 (ko'pi bilan 15), 2048 ga yetsa +5, VIP ×1.5
export const tfDiamonds = (score, won, vip) => Math.round((Math.min(15, Math.floor(score / 1000)) + (won ? 5 : 0)) * (vip ? 1.5 : 1));

export class G2048Hub {
  constructor(hub) { this.hub = hub; this.games = new Map(); this.rooms = new Map(); this.userRoom = new Map(); }
  send(id, m) { this.hub.send(id, m); }
  err(id, c) { this.hub.err(id, c); }
  user(id) { return this.hub.clients.get(id)?.user; }
  roomOf() { return null; }
  exit() { /* yakka o'yin: saqlanib turadi */ }
  sendState(id, res = null, seq = null) {
    const s = this.games.get(id);
    this.send(id, { t: 'tfState', state: s ? { ...s.game.view(), best: s.best, mode: s.mode } : null, res, seq });
  }
  async fromInv(id, key) {
    const u = this.user(id);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.g2048 || {}) };
    if (!((d.inv || {})[key] > 0)) return false;
    d.inv = { ...d.inv, [key]: d.inv[key] - 1 };
    meta.g2048 = d;
    await this.hub.setUser(id, { meta });
    this.hub.sendMe(id);
    return true;
  }

  async handle(id, msg) {
    const u = this.user(id);
    if (!u) return;
    const s = this.games.get(id);
    const seq = Number.isInteger(msg.seq) ? msg.seq : null;
    switch (msg.t) {
      case 'tfStart': return this.start(id, String(msg.mode || 'classic'));
      case 'tfResume': return this.sendState(id);
      case 'tfMove': {
        if (!s) return this.sendState(id, null, seq);
        const res = s.game.move(String(msg.dir));
        s.at = Date.now();
        if (res.err) return this.sendState(id, { err: res.err }, seq);
        this.sendState(id, res, seq);
        // yurish qolmadi: ortga qaytarish yoki bolg'a (o'yindagi yoki zaxiradagi) qolmagan bo'lsa — o'yin tugaydi
        const inv = ((u.meta || {}).g2048 || {}).inv || {};
        if (s.game.phase === 'over' && s.game.undos + (inv.undo || 0) <= 0 && s.game.hammers + (inv.hammer || 0) <= 0) await this.finish(id);
        return;
      }
      case 'tfUndo': {
        if (!s) return this.sendState(id, null, seq);
        if (s.game.undos <= 0 && (await this.fromInv(id, 'undo'))) s.game.undos++;
        const res = s.game.undo();
        if (res.err) this.err(id, res.err);
        return this.sendState(id, res.ok ? { undo: true } : { err: res.err }, seq);
      }
      case 'tfHammer': {
        if (!s) return this.sendState(id, null, seq);
        if (s.game.hammers <= 0 && (await this.fromInv(id, 'hammer'))) s.game.hammers++;
        const res = s.game.hammer(Number(msg.i));
        if (res.err) this.err(id, res.err);
        return this.sendState(id, res.ok ? { hammer: Number(msg.i) } : { err: res.err }, seq);
      }
      case 'tfEnd': {
        if (!s || s.rewarded) return;
        s.game.end();
        this.sendState(id);
        return this.finish(id);
      }
      case 'tfBuy': return this.buy(id, String(msg.kind || ''), String(msg.id || ''), msg.cur === 'r' ? 'r' : 'g');
      case 'tfUse': return this.use(id, String(msg.kind || ''), String(msg.id || ''));
      default: return;
    }
  }

  async start(id, mode) {
    const u = this.user(id);
    if (!SIZES[mode]) mode = 'classic';
    const prev = this.games.get(id);
    if (prev && !prev.rewarded && prev.game.moves > 0) { prev.game.end(); await this.finish(id, true); }
    const vip = this.hub.isVip(u);
    const d = (u.meta || {}).g2048 || {};
    // VIP: +2 ortga qaytarish, +1 bolg'a
    const game = new Game2048({ size: SIZES[mode], seed: (Math.random() * 2 ** 32) >>> 0, undos: 3 + (vip ? 2 : 0), hammers: 1 + (vip ? 1 : 0) });
    this.games.set(id, { game, at: Date.now(), best: d.best || 0, mode });
    this.hub.exitGames(id, this);
    this.sendState(id);
  }

  async finish(id, silent = false) {
    const s = this.games.get(id);
    if (!s || s.rewarded) return;
    s.rewarded = true;
    const u = await this.hub.store.get(id);
    if (!u) return;
    const g = s.game;
    this.hub.recordPlay('g2048', { startedAt: s.at }, [{ id, name: u.name, score: g.score, win: g.won }], { mode: s.mode, info: { score: g.score, maxTile: g.maxTile, moves: g.moves, mode: s.mode } });
    const vip = this.hub.isVip(u);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.g2048 || {}) };
    // reyting faqat klassik 4×4 rekordi; boshqa o'lchamlar alohida saqlanadi
    const record = s.mode === 'classic' && g.score > (d.best || 0);
    d.games = (d.games || 0) + 1;
    if (g.won) d.wins = (d.wins || 0) + 1;
    d.maxTile = Math.max(d.maxTile || 0, g.maxTile);
    if (s.mode === 'classic') d.best = Math.max(d.best || 0, g.score);
    if (s.mode === 'big') d.best5 = Math.max(d.best5 || 0, g.score);
    d.rating = d.best || 0;
    meta.g2048 = d;
    await this.hub.setUser(id, { meta });
    await this.hub.giveBadges(id, null).catch(() => {});
    const dd = tfDiamonds(s.mode === 'small' ? Math.floor(g.score / 2) : g.score, g.won, vip);
    if (dd) await this.hub.addDiamonds(id, dd);
    this.hub.sendMe(id);
    if (!silent) this.send(id, { t: 'tfOver', rewards: { score: g.score, best: s.mode === 'big' ? d.best5 : d.best || 0, record, diamonds: dd, maxTile: g.maxTile, won: g.won, moves: g.moves, mode: s.mode } });
  }

  async buy(id, kind, itemId, cur) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.g2048 || {}) };
    if (kind === 'boost') {
      const b = TF_BOOSTS.find((x) => x.id === itemId);
      if (!b) return;
      if (u.diamonds < b.price) return this.err(id, 'no_diamonds');
      d.inv = { ...(d.inv || {}), [b.key]: ((d.inv || {})[b.key] || 0) + b.n };
      meta.g2048 = d;
      await this.hub.setUser(id, { meta, diamonds: u.diamonds - b.price });
      this.send(id, { t: 'tfBought', id: itemId });
      return this.hub.sendMe(id);
    }
    const it = kind === 'skin' ? TF_SKINS.find((x) => x.id === itemId) : null;
    if (!it) return;
    if (it.vip && vip) return; // VIP'da bor
    if (it.stars) return this.err(id, 'sea_stars');
    if (ownsItem(TF_SKINS, d.skins, vip, itemId)) return;
    const pr = pay(u, it, cur); if (pr.err) return this.err(id, pr.err);
    d.skins = [...(d.skins || []), itemId];
    d.skin = itemId;
    meta.g2048 = d;
    await this.hub.setUser(id, { meta, ...pr.fields });
    this.send(id, { t: 'tfBought', id: itemId });
    this.hub.sendMe(id);
  }
  async use(id, kind, itemId) {
    const u = this.user(id);
    if (!u || kind !== 'skin') return;
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.g2048 || {}) };
    if (!ownsItem(TF_SKINS, d.skins, this.hub.isVip(u), itemId)) return this.err(id, TF_SKINS.find((x) => x.id === itemId)?.vip ? 'need_vip' : 'not_owned');
    d.skin = itemId;
    meta.g2048 = d;
    await this.hub.setUser(id, { meta });
    this.hub.sendMe(id);
  }

  onConnect(id) { const s = this.games.get(id); if (s) { s.offAt = null; this.sendState(id); } }
  onDisconnect(id) { const s = this.games.get(id); if (s) s.offAt = Date.now(); }
  loop() {
    const now = Date.now();
    for (const [id, s] of this.games) {
      if (now - s.at > IDLE_MS || (s.offAt && now - s.offAt > OFF_MS)) { if (!s.rewarded && s.game.moves) { s.game.end(); this.finish(id, true).catch(() => {}); } this.games.delete(id); }
    }
  }
  liveCount() { return [...this.games.values()].filter((s) => !s.rewarded && s.game.phase === 'play').length; }
}

// yangi narxlar: standart pullik — o'yin olmosi yoki haqiqiy olmos, VIP — haqiqiy olmos
for (const l of [TF_SKINS]) priceList(l);
