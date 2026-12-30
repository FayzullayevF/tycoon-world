// Blok Master — bitta o'yinchilik o'yin. Server har bir yurishni tekshiradi (shakllarni server beradi), natija reytingga yoziladi.
import { BlastGame, RESCUES } from '../public/js/blastcore.js';
import { pay, priceList } from './prices.js';
import { ownsItem } from './tablehub.js';

export const BL_SKINS = [
  { id: 'classic', price: 0, tier: 'std' }, { id: 'wood', price: 0, tier: 'std' },
  { id: 'candy', price: 150, tier: 'med' }, { id: 'neon', price: 250, tier: 'med' },
  { id: 'gold', price: 0, vip: true, tier: 'vip' }, { id: 'ice', price: 0, vip: true, tier: 'vip' },
  { id: 'gem', price: 0, stars: true, tier: 'stars' },
];
export const BL_BOOSTS = [{ id: 'res3', key: 'rescue', n: 3, price: 90 }, { id: 'res10', key: 'rescue', n: 10, price: 250 }];
const IDLE_MS = 24 * 3600_000;

// O'yinchi ilovani yopib ketsa (onlayn emas), o'yin shuncha vaqtdan keyin avtomatik yakunlanadi va xotiradan o'chadi
const OFF_MS = Number(process.env.SOLO_OFFLINE_MS || 10 * 60_000);

export function blastProfile(u, vip) {
  const d = (u.meta || {}).blast || {};
  let skin = d.skin || (vip ? 'gold' : 'classic');
  if (!ownsItem(BL_SKINS, d.skins, vip, skin)) skin = 'classic';
  return { best: d.best || 0, rating: d.best || 0, games: d.games || 0, lines: d.lines || 0, skin, skins: d.skins || [], inv: { ...(d.inv || {}) } };
}
// ochkoga qarab olmos: har 500 ochko — 1 💎 (bir o'yinda ko'pi bilan 20), VIP ×1.5
export const blastDiamonds = (score, vip) => Math.round(Math.min(20, Math.floor(score / 500)) * (vip ? 1.5 : 1));

export class BlastHub {
  constructor(hub) { this.hub = hub; this.games = new Map(); this.rooms = new Map(); this.userRoom = new Map(); }
  send(id, m) { this.hub.send(id, m); }
  err(id, c) { this.hub.err(id, c); }
  user(id) { return this.hub.clients.get(id)?.user; }
  roomOf() { return null; }
  exit() { /* yakka o'yin: boshqa o'yinga o'tganda saqlanib turadi */ }
  sendState(id, res = null) {
    const s = this.games.get(id);
    this.send(id, { t: 'blState', state: s ? { ...s.game.view(), best: s.best, startRescues: s.startRescues } : null, res });
  }

  async handle(id, msg) {
    const u = this.user(id);
    if (!u) return;
    switch (msg.t) {
      case 'blStart': return this.start(id);
      case 'blResume': return this.sendState(id);
      case 'blPlace': {
        const s = this.games.get(id);
        if (!s) return this.sendState(id);
        const res = s.game.place(Number(msg.i), msg.r, msg.c);
        s.at = Date.now();
        if (res.err) { this.err(id, res.err); return this.sendState(id); }
        // joy qolmadi va qutqaruv ham yo'q — o'yin tugaydi
        if (s.game.phase === 'stuck' && s.game.rescues <= 0) s.game.end();
        this.sendState(id, { ...res, i: Number(msg.i), r: Number(msg.r), c: Number(msg.c) });
        if (s.game.phase === 'over') await this.finish(id);
        return;
      }
      case 'blRescue': {
        const s = this.games.get(id);
        if (!s) return;
        const res = s.game.rescue();
        if (res.err) this.err(id, res.err);
        return this.sendState(id, { rescued: !!res.ok });
      }
      case 'blEnd': {
        const s = this.games.get(id);
        if (!s || s.game.phase === 'over') return;
        s.game.end();
        return this.finish(id);
      }
      case 'blBuy': return this.buy(id, String(msg.kind || ''), String(msg.id || ''), msg.cur === 'r' ? 'r' : 'g');
      case 'blUse': return this.use(id, String(msg.id || ''));
      default: return;
    }
  }

  async start(id) {
    const u = this.user(id);
    const prev = this.games.get(id);
    if (prev && prev.game.phase !== 'over' && prev.game.moves > 0) { prev.game.end(); await this.finish(id, true); }
    const vip = this.hub.isVip(u);
    // qutqaruvlar: 3 ta + VIP'ga 1 ta + zaxiradan 1 ta (yechiladi)
    let extra = vip ? 1 : 0;
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.blast || {}) };
    if ((d.inv?.rescue || 0) > 0) {
      d.inv = { ...d.inv, rescue: d.inv.rescue - 1 };
      meta.blast = d;
      await this.hub.setUser(id, { meta });
      extra++;
      this.hub.sendMe(id);
    }
    const game = new BlastGame({ rescues: RESCUES + extra });
    this.games.set(id, { game, at: Date.now(), best: d.best || 0, startRescues: RESCUES + extra });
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
    const vip = this.hub.isVip(u);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.blast || {}) };
    const record = g.score > (d.best || 0);
    this.hub.recordPlay('blast', { startedAt: s.at }, [{ id, name: u.name, score: g.score, win: record }], { info: { score: g.score, record, best: Math.max(d.best || 0, g.score) } });
    d.games = (d.games || 0) + 1;
    d.lines = (d.lines || 0) + g.lines;
    d.best = Math.max(d.best || 0, g.score);
    d.rating = d.best;
    meta.blast = d;
    await this.hub.setUser(id, { meta });
    await this.hub.giveBadges(id, null).catch(() => {});
    const dd = blastDiamonds(g.score, vip);
    if (dd) await this.hub.addDiamonds(id, dd);
    this.hub.sendMe(id);
    if (!silent) this.send(id, { t: 'blOver', rewards: { score: g.score, best: d.best, record, diamonds: dd, lines: g.lines } });
  }

  async buy(id, kind, itemId, cur) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.blast || {}) };
    if (kind === 'boost') {
      const b = BL_BOOSTS.find((x) => x.id === itemId);
      if (!b) return;
      if (u.diamonds < b.price) return this.err(id, 'no_diamonds');
      d.inv = { ...(d.inv || {}), rescue: ((d.inv || {}).rescue || 0) + b.n };
      meta.blast = d;
      await this.hub.setUser(id, { meta, diamonds: u.diamonds - b.price });
      this.send(id, { t: 'blBought', id: itemId });
      return this.hub.sendMe(id);
    }
    const it = BL_SKINS.find((x) => x.id === itemId);
    if (!it) return;
    if (it.vip && vip) return; // VIP'da bor
    if (it.stars) return this.err(id, 'sea_stars');
    if (ownsItem(BL_SKINS, d.skins, vip, itemId)) return;
    const pr = pay(u, it, cur); if (pr.err) return this.err(id, pr.err);
    d.skins = [...(d.skins || []), itemId];
    d.skin = itemId;
    meta.blast = d;
    await this.hub.setUser(id, { meta, ...pr.fields });
    this.send(id, { t: 'blBought', id: itemId });
    this.hub.sendMe(id);
  }
  async use(id, itemId) {
    const u = this.user(id);
    if (!u) return;
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.blast || {}) };
    if (!ownsItem(BL_SKINS, d.skins, this.hub.isVip(u), itemId)) return this.err(id, BL_SKINS.find((x) => x.id === itemId)?.vip ? 'need_vip' : 'not_owned');
    d.skin = itemId;
    meta.blast = d;
    await this.hub.setUser(id, { meta });
    this.hub.sendMe(id);
  }

  onConnect(id) { const s = this.games.get(id); if (s) { s.offAt = null; this.sendState(id); } }
  onDisconnect(id) { const s = this.games.get(id); if (s) s.offAt = Date.now(); }
  loop() {
    const now = Date.now();
    for (const [id, s] of this.games) {
      if (now - s.at > IDLE_MS || (s.offAt && now - s.offAt > OFF_MS)) { if (s.game.phase !== 'over' && s.game.moves) { s.game.end(); this.finish(id, true).catch(() => {}); } this.games.delete(id); }
    }
  }
  liveCount() { return [...this.games.values()].filter((s) => s.game.phase !== 'over').length; }
}

// yangi narxlar: standart pullik — o'yin olmosi yoki haqiqiy olmos, VIP — haqiqiy olmos
for (const l of [BL_SKINS]) priceList(l);
