// Animal Match — bitta o'yinchilik. Server maydonni beradi, har bir juftlik yo'lini tekshiradi, vaqtni yuritadi.
import { MatchGame, LEVELS } from '../public/js/matchcore.js';
import { pay, priceList } from './prices.js';
import { ownsItem } from './tablehub.js';

export const MT_SKINS = [
  { id: 'pink', price: 0, tier: 'std' }, { id: 'mint', price: 0, tier: 'std' },
  { id: 'wood', price: 150, tier: 'med' }, { id: 'night', price: 250, tier: 'med' },
  { id: 'gold', price: 0, vip: true, tier: 'vip' }, { id: 'frost', price: 0, vip: true, tier: 'vip' },
  { id: 'royal', price: 0, stars: true, tier: 'stars' },
];
export const MT_SETS = [
  { id: 'animals', price: 0, tier: 'std' }, { id: 'food', price: 0, tier: 'std' },
  { id: 'sea', price: 200, tier: 'med' }, { id: 'garden', price: 250, tier: 'med' },
  { id: 'fantasy', price: 0, vip: true, tier: 'vip' }, { id: 'xmas', price: 0, vip: true, tier: 'vip' },
];
export const MT_BOOSTS = [{ id: 'hint5', key: 'hint', n: 5, price: 60 }, { id: 'shuf3', key: 'shuffle', n: 3, price: 80 }];
const IDLE_MS = 24 * 3600_000;

// O'yinchi ilovani yopib ketsa (onlayn emas), o'yin shuncha vaqtdan keyin avtomatik yakunlanadi va xotiradan o'chadi
const OFF_MS = Number(process.env.SOLO_OFFLINE_MS || 10 * 60_000);

export function matchProfile(u, vip) {
  const d = (u.meta || {}).match || {};
  let skin = d.skin || (vip ? 'gold' : 'pink');
  if (!ownsItem(MT_SKINS, d.skins, vip, skin)) skin = 'pink';
  let set = d.set || 'animals';
  if (!ownsItem(MT_SETS, d.sets, vip, set)) set = 'animals';
  return { best: d.best || 0, rating: d.best || 0, games: d.games || 0, wins: d.wins || 0, maxLevel: d.maxLevel || 0, skin, skins: d.skins || [], set, sets: d.sets || [], inv: { ...(d.inv || {}) } };
}
// mukofot: o'tilgan har bosqich — 2 💎, hammasini o'tsa +5 (ko'pi bilan 20), VIP ×1.5
export const matchDiamonds = (levelsDone, won, vip) => Math.round(Math.min(20, levelsDone * 2 + (won ? 5 : 0)) * (vip ? 1.5 : 1));

export class MatchHub {
  constructor(hub) { this.hub = hub; this.games = new Map(); this.rooms = new Map(); this.userRoom = new Map(); }
  send(id, m) { this.hub.send(id, m); }
  err(id, c) { this.hub.err(id, c); }
  user(id) { return this.hub.clients.get(id)?.user; }
  roomOf() { return null; }
  exit(id) { this.games.get(id)?.game.pause(); }
  sendState(id, res = null, seq = null) {
    const s = this.games.get(id);
    this.send(id, { t: 'mtState', state: s ? { ...s.game.view(), best: s.best } : null, res, seq });
  }
  // zaxiradan bittasini o'yinga o'tkazish (maslahat/aralashtirish tugaganda)
  async fromInv(id, key) {
    const u = this.user(id);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.match || {}) };
    if (!((d.inv || {})[key] > 0)) return false;
    d.inv = { ...d.inv, [key]: d.inv[key] - 1 };
    meta.match = d;
    await this.hub.setUser(id, { meta });
    this.hub.sendMe(id);
    return true;
  }

  async handle(id, msg) {
    const u = this.user(id);
    if (!u) return;
    const s = this.games.get(id);
    switch (msg.t) {
      case 'mtStart': return this.start(id);
      case 'mtResume': if (s) { s.game.resume(); s.at = Date.now(); } return this.sendState(id);
      case 'mtPause': if (s) s.game.pause(); return this.sendState(id);
      case 'mtPick': {
        const seq = Number.isInteger(msg.seq) ? msg.seq : null;
        if (!s) return this.sendState(id, null, seq);
        const a = [Number(msg.a?.[0]), Number(msg.a?.[1])], b = [Number(msg.b?.[0]), Number(msg.b?.[1])];
        const res = s.game.pick(a, b);
        s.at = Date.now();
        if (res.err) this.err(id, res.err);
        this.sendState(id, res.ok ? { ...res, a, b, auto: !!res.shuffled } : { err: res.err }, seq);
        if (s.game.phase === 'over' || s.game.phase === 'won') await this.finish(id);
        return;
      }
      case 'mtHint': {
        if (!s) return;
        if (s.game.hints <= 0 && (await this.fromInv(id, 'hint'))) s.game.hints++;
        const res = s.game.hint();
        if (res.err) this.err(id, res.err);
        return this.sendState(id, res.ok ? { hint: [res.a, res.b] } : null);
      }
      case 'mtShuffle': {
        if (!s) return;
        if (s.game.shuffles <= 0 && (await this.fromInv(id, 'shuffle'))) s.game.shuffles++;
        const res = s.game.useShuffle();
        if (res.err) this.err(id, res.err);
        return this.sendState(id, res.ok ? { shuffled: true } : null);
      }
      case 'mtEnd': {
        if (!s || s.game.phase === 'over' || s.game.phase === 'won') return;
        s.game.end();
        this.sendState(id);
        return this.finish(id);
      }
      case 'mtBuy': return this.buy(id, String(msg.kind || ''), String(msg.id || ''), msg.cur === 'r' ? 'r' : 'g');
      case 'mtUse': return this.use(id, String(msg.kind || ''), String(msg.id || ''));
      default: return;
    }
  }

  async start(id) {
    const u = this.user(id);
    const prev = this.games.get(id);
    if (prev && !prev.rewarded && prev.game.pairs > 0) { prev.game.end(); await this.finish(id, true); }
    const vip = this.hub.isVip(u);
    const d = (u.meta || {}).match || {};
    // VIP: +2 maslahat, +1 aralashtirish, har bosqichga +20 soniya
    const game = new MatchGame({ hints: 3 + (vip ? 2 : 0), shuffles: 3 + (vip ? 1 : 0), extraTime: vip ? 20 : 0 });
    this.games.set(id, { game, at: Date.now(), best: d.best || 0 });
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
    const won = g.phase === 'won';
    const levelsDone = won ? LEVELS.length : g.level;
    this.hub.recordPlay('match', { startedAt: s.at }, [{ id, name: u.name, score: g.score, win: won }], { info: { score: g.score, level: levelsDone, won } });
    const vip = this.hub.isVip(u);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.match || {}) };
    const record = g.score > (d.best || 0);
    d.games = (d.games || 0) + 1;
    if (won) d.wins = (d.wins || 0) + 1;
    d.maxLevel = Math.max(d.maxLevel || 0, levelsDone);
    d.best = Math.max(d.best || 0, g.score);
    d.rating = d.best;
    meta.match = d;
    await this.hub.setUser(id, { meta });
    await this.hub.giveBadges(id, null).catch(() => {});
    const dd = matchDiamonds(levelsDone, won, vip);
    if (dd) await this.hub.addDiamonds(id, dd);
    this.hub.sendMe(id);
    if (!silent) this.send(id, { t: 'mtOver', rewards: { score: g.score, best: d.best, record, diamonds: dd, level: g.level + 1, won, pairs: g.pairs } });
  }

  async buy(id, kind, itemId, cur) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.match || {}) };
    if (kind === 'boost') {
      const b = MT_BOOSTS.find((x) => x.id === itemId);
      if (!b) return;
      if (u.diamonds < b.price) return this.err(id, 'no_diamonds');
      d.inv = { ...(d.inv || {}), [b.key]: ((d.inv || {})[b.key] || 0) + b.n };
      meta.match = d;
      await this.hub.setUser(id, { meta, diamonds: u.diamonds - b.price });
      this.send(id, { t: 'mtBought', id: itemId });
      return this.hub.sendMe(id);
    }
    const list = kind === 'skin' ? MT_SKINS : kind === 'set' ? MT_SETS : null;
    const it = list?.find((x) => x.id === itemId);
    if (!it) return;
    if (it.vip && vip) return; // VIP'da bor
    if (it.stars) return this.err(id, 'sea_stars');
    const plural = kind + 's';
    if (ownsItem(list, d[plural], vip, itemId)) return;
    const pr = pay(u, it, cur); if (pr.err) return this.err(id, pr.err);
    d[plural] = [...(d[plural] || []), itemId];
    d[kind] = itemId;
    meta.match = d;
    await this.hub.setUser(id, { meta, ...pr.fields });
    this.send(id, { t: 'mtBought', id: itemId });
    this.hub.sendMe(id);
  }
  async use(id, kind, itemId) {
    const u = this.user(id);
    if (!u) return;
    const list = kind === 'skin' ? MT_SKINS : kind === 'set' ? MT_SETS : null;
    if (!list) return;
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.match || {}) };
    if (!ownsItem(list, d[kind + 's'], this.hub.isVip(u), itemId)) return this.err(id, list.find((x) => x.id === itemId)?.vip ? 'need_vip' : 'not_owned');
    d[kind] = itemId;
    meta.match = d;
    await this.hub.setUser(id, { meta });
    this.hub.sendMe(id);
  }

  onConnect(id) { const s = this.games.get(id); if (s) { s.offAt = null; this.sendState(id); } }
  onDisconnect(id) { const s = this.games.get(id); if (s) { s.offAt = Date.now(); s.game.pause(); } }
  loop() {
    const now = Date.now();
    for (const [id, s] of this.games) {
      if (!s.rewarded && s.game.tick()) { this.sendState(id); this.finish(id).catch(() => {}); }
      if (now - s.at > IDLE_MS || (s.offAt && now - s.offAt > OFF_MS)) { if (!s.rewarded && s.game.pairs) { s.game.end(); this.finish(id, true).catch(() => {}); } this.games.delete(id); }
    }
  }
  liveCount() { return [...this.games.values()].filter((s) => s.game.phase === 'play').length; }
}

// yangi narxlar: standart pullik — o'yin olmosi yoki haqiqiy olmos, VIP — haqiqiy olmos
for (const l of [MT_SKINS, MT_SETS]) priceList(l);
