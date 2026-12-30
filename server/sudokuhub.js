// Sudoku — bitta o'yinchilik. Jumboq va yechim faqat serverda; klient raqam qo'yadi, server tekshiradi.
import { SudokuGame, LEVELS } from '../public/js/sudokucore.js';
import { pay, priceList } from './prices.js';
import { ownsItem } from './tablehub.js';

export const SD_SKINS = [
  { id: 'classic', price: 0, tier: 'std' }, { id: 'paper', price: 0, tier: 'std' },
  { id: 'mint', price: 150, tier: 'med' }, { id: 'ocean', price: 200, tier: 'med' }, { id: 'night', price: 250, tier: 'med' },
  { id: 'gold', price: 0, vip: true, tier: 'vip' }, { id: 'sakura', price: 0, vip: true, tier: 'vip' },
  { id: 'royal', price: 0, stars: true, tier: 'stars' },
];
export const SD_BOOSTS = [{ id: 'hint5', key: 'hint', n: 5, price: 60 }, { id: 'life3', key: 'life', n: 3, price: 90 }];
export const SD_DIAMONDS = { easy: 3, medium: 5, hard: 8, expert: 12 };
const IDLE_MS = 3 * 24 * 3600_000;

// O'yinchi ilovani yopib ketsa (onlayn emas), o'yin shuncha vaqtdan keyin avtomatik yakunlanadi va xotiradan o'chadi
const OFF_MS = Number(process.env.SOLO_OFFLINE_MS || 10 * 60_000);

export function sdProfile(u, vip) {
  const d = (u.meta || {}).sudoku || {};
  let skin = d.skin || (vip ? 'gold' : 'classic');
  if (!ownsItem(SD_SKINS, d.skins, vip, skin)) skin = 'classic';
  return {
    points: d.points || 0, rating: d.points || 0, games: d.games || 0, wins: d.wins || 0, solved: { ...(d.solved || {}) },
    bestTime: { ...(d.bestTime || {}) }, streak: d.streak || 0, skin, skins: d.skins || [], inv: { ...(d.inv || {}) },
  };
}
export const sdDiamonds = (level, won, vip) => (won ? Math.round((SD_DIAMONDS[level] || 3) * (vip ? 1.5 : 1)) : 0);

export class SudokuHub {
  constructor(hub) { this.hub = hub; this.games = new Map(); this.rooms = new Map(); this.userRoom = new Map(); }
  send(id, m) { this.hub.send(id, m); }
  err(id, c) { this.hub.err(id, c); }
  user(id) { return this.hub.clients.get(id)?.user; }
  roomOf() { return null; }
  exit(id) { this.games.get(id)?.game.pause(); }
  sendState(id, res = null, seq = null) {
    const s = this.games.get(id);
    this.send(id, { t: 'sdState', state: s ? { ...s.game.view(), gid: s.gid } : null, res, seq });
  }
  async fromInv(id, key) {
    const u = this.user(id);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.sudoku || {}) };
    if (!((d.inv || {})[key] > 0)) return false;
    d.inv = { ...d.inv, [key]: d.inv[key] - 1 };
    meta.sudoku = d;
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
      case 'sdStart': return this.start(id, String(msg.level || 'easy'));
      case 'sdResume': if (s) { s.game.resume(); s.at = Date.now(); } return this.sendState(id);
      case 'sdPause': if (s) s.game.pause(); return this.sendState(id);
      case 'sdPlace': {
        if (!s) return this.sendState(id, null, seq);
        const res = s.game.place(Number(msg.i), Number(msg.v));
        s.at = Date.now();
        this.sendState(id, res, seq);
        if (s.game.phase === 'won') return this.finish(id);
        return;
      }
      case 'sdErase': {
        if (!s) return this.sendState(id, null, seq);
        const res = s.game.erase(Number(msg.i));
        return this.sendState(id, res.err ? null : res, seq);
      }
      case 'sdHint': {
        if (!s) return this.sendState(id, null, seq);
        if (s.game.hints <= 0 && (await this.fromInv(id, 'hint'))) s.game.hints++;
        const res = s.game.hint(Number(msg.i));
        if (res.err) this.err(id, res.err);
        this.sendState(id, res.err ? null : res, seq);
        if (s.game.phase === 'won') return this.finish(id);
        return;
      }
      case 'sdLife': { // xatolar tugaganda zaxiradagi "imkon" bilan davom etish
        if (!s || s.rewarded || s.game.phase !== 'over') return this.sendState(id, null, seq);
        if (!(await this.fromInv(id, 'life'))) return this.err(id, 'sd_no_life');
        s.game.addLife();
        return this.sendState(id, { life: true }, seq);
      }
      case 'sdEnd': {
        if (!s || s.rewarded) return;
        s.game.end();
        this.sendState(id);
        return this.finish(id);
      }
      case 'sdBuy': return this.buy(id, String(msg.kind || ''), String(msg.id || ''), msg.cur === 'r' ? 'r' : 'g');
      case 'sdUse': return this.use(id, String(msg.kind || ''), String(msg.id || ''));
      default: return;
    }
  }

  async start(id, level) {
    const u = this.user(id);
    if (!LEVELS.includes(level)) level = 'easy';
    const prev = this.games.get(id);
    if (prev && !prev.rewarded && prev.game.phase !== 'won') { prev.game.end(); await this.finish(id, true); }
    const vip = this.hub.isVip(u);
    // VIP: +2 maslahat va 1 ta qo'shimcha xato imkoni
    const game = new SudokuGame({ level, seed: (Math.random() * 2 ** 32) >>> 0, hints: 3 + (vip ? 2 : 0), lives: 3 + (vip ? 1 : 0) });
    this.games.set(id, { game, at: Date.now(), gid: Date.now().toString(36), level });
    this.hub.exitGames(id, this);
    this.sendState(id);
  }

  async finish(id, silent = false) {
    const s = this.games.get(id);
    if (!s || s.rewarded) return;
    const g = s.game;
    // xatolar tugagan, lekin zaxirada "imkon" bor — o'yinchi o'zi hal qiladi (davom etish yoki tugatish)
    s.rewarded = true;
    const u = await this.hub.store.get(id);
    if (!u) return;
    const won = g.phase === 'won';
    const score = g.score();
    const secs = Math.round(g.elapsed / 1000);
    this.hub.recordPlay('sudoku', { startedAt: s.at }, [{ id, name: u.name, score, win: won }], { mode: g.level, info: { level: g.level, won, secs, mistakes: g.mistakes, hints: g.hintsUsed } });
    const vip = this.hub.isVip(u);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.sudoku || {}) };
    d.games = (d.games || 0) + 1;
    let record = false;
    if (won) {
      d.wins = (d.wins || 0) + 1;
      d.solved = { ...(d.solved || {}), [g.level]: ((d.solved || {})[g.level] || 0) + 1 };
      const bt = (d.bestTime || {})[g.level];
      if (!bt || secs < bt) { record = true; d.bestTime = { ...(d.bestTime || {}), [g.level]: secs }; }
      d.streak = (d.streak || 0) + 1;
      d.points = (d.points || 0) + score;
    } else d.streak = 0;
    d.rating = d.points || 0;
    meta.sudoku = d;
    await this.hub.setUser(id, { meta });
    await this.hub.giveBadges(id, null).catch(() => {});
    const dd = sdDiamonds(g.level, won, vip);
    if (dd) await this.hub.addDiamonds(id, dd);
    this.hub.sendMe(id);
    if (!silent) this.send(id, { t: 'sdOver', rewards: { won, score, points: d.points || 0, diamonds: dd, secs, level: g.level, mistakes: g.mistakes, record: won && record, bestTime: (d.bestTime || {})[g.level] || null } });
  }

  async buy(id, kind, itemId, cur) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.sudoku || {}) };
    if (kind === 'boost') {
      const b = SD_BOOSTS.find((x) => x.id === itemId);
      if (!b) return;
      if (u.diamonds < b.price) return this.err(id, 'no_diamonds');
      d.inv = { ...(d.inv || {}), [b.key]: ((d.inv || {})[b.key] || 0) + b.n };
      meta.sudoku = d;
      await this.hub.setUser(id, { meta, diamonds: u.diamonds - b.price });
      this.send(id, { t: 'sdBought', id: itemId });
      return this.hub.sendMe(id);
    }
    const it = kind === 'skin' ? SD_SKINS.find((x) => x.id === itemId) : null;
    if (!it) return;
    if (it.vip && vip) return; // VIP'da bor
    if (it.stars) return this.err(id, 'sea_stars');
    if (ownsItem(SD_SKINS, d.skins, vip, itemId)) return;
    const pr = pay(u, it, cur); if (pr.err) return this.err(id, pr.err);
    d.skins = [...(d.skins || []), itemId];
    d.skin = itemId;
    meta.sudoku = d;
    await this.hub.setUser(id, { meta, ...pr.fields });
    this.send(id, { t: 'sdBought', id: itemId });
    this.hub.sendMe(id);
  }
  async use(id, kind, itemId) {
    const u = this.user(id);
    if (!u || kind !== 'skin') return;
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.sudoku || {}) };
    if (!ownsItem(SD_SKINS, d.skins, this.hub.isVip(u), itemId)) return this.err(id, SD_SKINS.find((x) => x.id === itemId)?.vip ? 'need_vip' : 'not_owned');
    d.skin = itemId;
    meta.sudoku = d;
    await this.hub.setUser(id, { meta });
    this.hub.sendMe(id);
  }

  onConnect(id) { const s = this.games.get(id); if (s) { s.offAt = null; this.sendState(id); } }
  onDisconnect(id) { const s = this.games.get(id); if (s) { s.offAt = Date.now(); s.game.pause(); } }
  loop() {
    const now = Date.now();
    for (const [id, s] of this.games) {
      if (now - s.at > IDLE_MS || (s.offAt && now - s.offAt > OFF_MS)) { if (!s.rewarded) { s.game.end(); this.finish(id, true).catch(() => {}); } this.games.delete(id); }
    }
  }
  liveCount() { return [...this.games.values()].filter((s) => !s.rewarded && s.game.phase === 'play').length; }
}

// yangi narxlar: standart pullik — o'yin olmosi yoki haqiqiy olmos, VIP — haqiqiy olmos
for (const l of [SD_SKINS]) priceList(l);
