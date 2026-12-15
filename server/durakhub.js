// Durak xonalari: bot bilan (2–4 kishi), tezkor (1 ga 1), do'stlar bilan (kod, 2–4). Olmos va VIP — umumiy profil.
import { DurakGame } from './durak.js';

const BOT_NAMES = ['Akmal', 'Dilnoza', 'Rustam', 'Malika', 'Sardor', 'Nodira', 'Javlon', 'Zarina'];
const QUICK_BOT_MS = 10_000;
const BOT_THINK_MS = Number(process.env.DK_BOT_MS || 1100);
const REWARD = { first: 12, safe: 4, durak: 1, bot: { easy: 3, normal: 5, hard: 8 } };

export const DK_BACKS = [
  { id: 'classic', price: 0 }, { id: 'red', price: 200 }, { id: 'green', price: 250 }, { id: 'ikat', price: 350 },
  { id: 'gold', price: 0, vip: true }, { id: 'neon', price: 0, vip: true }, { id: 'royal', price: 0, stars: true },
];
export const DK_TABLES = [
  { id: 'green', price: 0 }, { id: 'blue', price: 150 }, { id: 'wine', price: 200 }, { id: 'night', price: 0, vip: true }, { id: 'royal', price: 0, stars: true },
];

const owns = (list, owned, vip, id) => {
  const it = list.find((x) => x.id === id);
  if (!it) return false;
  if (!it.price && !it.vip && !it.stars) return true;
  if (it.vip && vip) return true;
  return (owned || []).includes(id);
};
export function durakProfile(u, vip) {
  const d = (u.meta || {}).durak || {};
  let back = d.back || (vip ? 'gold' : 'classic');
  if (!owns(DK_BACKS, d.backs, vip, back)) back = 'classic';
  let table = d.table || (vip ? 'night' : 'green');
  if (!owns(DK_TABLES, d.tables, vip, table)) table = 'green';
  return { rating: d.rating ?? 1000, games: d.games || 0, wins: d.wins || 0, duraks: d.duraks || 0, botWins: d.botWins || 0, back, table, backs: d.backs || [], tables: d.tables || [] };
}

export class DurakHub {
  constructor(hub) { this.hub = hub; this.rooms = new Map(); this.userRoom = new Map(); this.queue = []; }
  send(id, m) { this.hub.send(id, m); }
  err(id, c) { this.hub.err(id, c); }
  user(id) { return this.hub.clients.get(id)?.user; }
  roomOf(id) { return this.rooms.get(this.userRoom.get(id)); }

  newCode() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c;
    do { c = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (this.rooms.has(c) || this.hub.rooms.has(c) || this.hub.sea.rooms.has(c));
    return c;
  }
  seat(u) {
    const vip = this.hub.isVip(u);
    const pr = durakProfile(u, vip);
    return { id: u.id, name: u.name, vip, skin: pr.back, rating: pr.rating, photo_url: u.photo_url, isBot: false };
  }
  botSeat(level = 'normal', taken = []) {
    const free = BOT_NAMES.filter((n) => !taken.includes(n));
    const name = free[Math.floor(Math.random() * free.length)] || 'Bot';
    return { id: 'dkbot_' + Math.random().toString(36).slice(2, 8), name, isBot: true, vip: false, skin: ['classic', 'red', 'green'][Math.floor(Math.random() * 3)], rating: 1000, level };
  }

  roomPublic(r) {
    return { code: r.code, hostId: r.hostId, status: r.status, quick: r.quick, bot: r.bot || null, max: r.max,
      players: r.players.map((p) => ({ id: p.id, name: p.name, vip: p.vip, isBot: p.isBot, rating: p.rating, photo_url: p.photo_url })) };
  }
  humansIn(r) { return r.players.filter((p) => !p.isBot && this.userRoom.get(p.id) === r.code); }
  sendRoom(r) { const pub = this.roomPublic(r); for (const p of this.humansIn(r)) this.send(p.id, { t: 'dkRoom', room: pub }); }
  sendGame(r, events = []) {
    const g = r.game;
    g.players.forEach((p, i) => { if (!p.isBot && this.userRoom.get(p.id) === r.code) this.send(p.id, { t: 'dkGame', state: g.view(i), events }); });
  }

  async handle(id, msg) {
    const u = this.user(id);
    if (!u) return;
    switch (msg.t) {
      case 'dkBot': return this.startBot(id, ['easy', 'normal', 'hard'].includes(msg.level) ? msg.level : 'normal', Math.max(2, Math.min(4, Number(msg.n) || 2)));
      case 'dkQuick': return this.joinQueue(id);
      case 'dkCancel': this.queue = this.queue.filter((q) => q.id !== id); return this.send(id, { t: 'dkQueue', on: false });
      case 'dkCreate': return this.create(id);
      case 'dkJoin': return this.join(id, String(msg.code || '').toUpperCase().trim());
      case 'dkLeave': this.leave(id); return this.send(id, { t: 'dkRoom', room: null });
      case 'dkAddBot': {
        const r = this.roomOf(id);
        if (!r || r.hostId !== id || r.status !== 'lobby' || r.players.length >= r.max) return;
        r.players.push(this.botSeat('normal', r.players.map((p) => p.name)));
        return this.sendRoom(r);
      }
      case 'dkKick': {
        const r = this.roomOf(id);
        if (!r || r.hostId !== id || r.status !== 'lobby') return;
        const t = r.players.find((p) => p.id === msg.id);
        if (!t || t.id === id) return;
        r.players = r.players.filter((p) => p !== t);
        if (!t.isBot) { this.userRoom.delete(t.id); this.send(t.id, { t: 'dkRoom', room: null }); }
        return this.sendRoom(r);
      }
      case 'dkStart': {
        const r = this.roomOf(id);
        if (!r || r.hostId !== id || r.status !== 'lobby' || r.players.length < 2) return;
        return this.begin(r);
      }
      case 'dkRematch': return this.rematch(id);
      case 'dkThrow': case 'dkBeat': case 'dkTake': case 'dkPass': case 'dkResign': return this.act(id, msg);
      case 'dkBuy': return this.buy(id, String(msg.kind || ''), String(msg.id || ''));
      case 'dkUse': return this.use(id, String(msg.kind || ''), String(msg.id || ''));
      case 'dkReact': {
        const r = this.roomOf(id);
        if (!r || !r.game) return;
        const e = String(msg.e || '');
        if (!['👍', '😂', '😮', '😡', '🔥', '🃏'].includes(e)) return;
        const now = Date.now();
        if (now - (r.reactAt[id] || 0) < 1500) return;
        r.reactAt[id] = now;
        const p = r.game.idxOf(id);
        for (const pl of r.game.players) if (!pl.isBot) this.send(pl.id, { t: 'dkReact', p, e });
        return;
      }
      default: return;
    }
  }

  // bir vaqtda faqat bitta o'yinda
  enter(id) {
    this.leave(id);
    this.queue = this.queue.filter((q) => q.id !== id);
    this.hub.sea.exit(id);
    if (this.hub.userRoom.has(id)) { this.hub.leaveRoom(id); this.send(id, { t: 'room', room: null }); }
  }
  exit(id) {
    const was = this.userRoom.has(id) || this.queue.some((q) => q.id === id);
    this.queue = this.queue.filter((q) => q.id !== id);
    this.leave(id);
    if (was) { this.send(id, { t: 'dkRoom', room: null }); this.send(id, { t: 'dkQueue', on: false }); }
  }
  newRoom(hostId, extra = {}) {
    const r = { code: this.newCode(), hostId, players: [], status: 'lobby', game: null, quick: false, bot: null, max: 4, createdAt: Date.now(), reactAt: {}, botAt: 0, ...extra };
    this.rooms.set(r.code, r);
    return r;
  }
  startBot(id, level, n) {
    const u = this.user(id);
    this.enter(id);
    const r = this.newRoom(id, { bot: level });
    r.players.push(this.seat(u));
    while (r.players.length < n) r.players.push(this.botSeat(level, r.players.map((p) => p.name)));
    this.userRoom.set(id, r.code);
    this.begin(r);
  }
  create(id) {
    const u = this.user(id);
    this.enter(id);
    const r = this.newRoom(id);
    r.players.push(this.seat(u));
    this.userRoom.set(id, r.code);
    this.sendRoom(r);
  }
  join(id, code) {
    const r = this.rooms.get(code);
    const u = this.user(id);
    if (!r) return this.err(id, 'room_not_found');
    if (r.players.some((p) => p.id === id)) { this.userRoom.set(id, code); this.sendRoom(r); if (r.game) this.sendGame(r); return; }
    if (r.status !== 'lobby') return this.err(id, 'room_started');
    if (r.players.length >= r.max) return this.err(id, 'room_full');
    this.enter(id);
    r.players.push(this.seat(u));
    this.userRoom.set(id, code);
    if (!r.players.some((p) => p.id === r.hostId)) r.hostId = id;
    this.sendRoom(r);
  }
  leave(id) {
    const code = this.userRoom.get(id);
    const r = code && this.rooms.get(code);
    this.userRoom.delete(id);
    if (!r) return;
    if (r.status === 'playing' && r.game) {
      const pi = r.game.idxOf(id);
      if (pi >= 0 && r.game.phase !== 'over') { r.game.resign(pi); this.afterChange(r); }
      return;
    }
    r.players = r.players.filter((p) => p.id !== id);
    if (!r.players.some((p) => !p.isBot)) { this.rooms.delete(code); return; }
    if (r.hostId === id) r.hostId = r.players.find((p) => !p.isBot)?.id;
    this.sendRoom(r);
  }
  joinQueue(id) {
    if (this.queue.some((q) => q.id === id)) return;
    this.enter(id);
    this.queue.push({ id, at: Date.now() });
    this.send(id, { t: 'dkQueue', on: true });
    this.processQueue();
  }
  processQueue() {
    this.queue = this.queue.filter((q) => this.hub.clients.has(q.id));
    while (this.queue.length >= 2) {
      const [a, b] = this.queue.splice(0, 2);
      const r = this.newRoom(a.id, { quick: true, max: 2 });
      for (const q of [a, b]) { r.players.push(this.seat(this.user(q.id))); this.userRoom.set(q.id, r.code); this.send(q.id, { t: 'dkQueue', on: false }); }
      this.begin(r);
    }
    const now = Date.now();
    for (const q of [...this.queue]) {
      if (now - q.at < QUICK_BOT_MS) continue;
      this.queue = this.queue.filter((x) => x !== q);
      const r = this.newRoom(q.id, { quick: true, bot: 'normal', max: 2 });
      r.players.push(this.seat(this.user(q.id)), this.botSeat('normal'));
      this.userRoom.set(q.id, r.code);
      this.send(q.id, { t: 'dkQueue', on: false });
      this.begin(r);
    }
  }
  begin(r) {
    r.status = 'playing';
    r.rewarded = false;
    r.again = null;
    r.game = new DurakGame({ players: r.players.map((p) => ({ id: p.id, name: p.name, isBot: p.isBot, vip: p.vip, skin: p.skin, level: p.level })) });
    this.sendRoom(r);
    this.sendGame(r, r.game.drain());
  }

  act(id, msg) {
    const r = this.roomOf(id);
    if (!r || !r.game) return;
    const g = r.game;
    const pi = g.idxOf(id);
    if (pi < 0) return;
    const p = g.players[pi];
    if (msg.t !== 'dkResign') { p.timeouts = 0; p.auto = false; }
    let res;
    switch (msg.t) {
      case 'dkThrow': res = g.throwCard(pi, msg.c); break;
      case 'dkBeat': res = g.defend(pi, Number(msg.slot), msg.c); break;
      case 'dkTake': res = g.take(pi); break;
      case 'dkPass': res = g.pass(pi); break;
      case 'dkResign': res = g.resign(pi); break;
      default: return;
    }
    if (res?.err) this.err(id, res.err);
    this.afterChange(r);
  }
  afterChange(r) {
    const g = r.game;
    if (!g) return;
    this.sendGame(r, g.drain());
    if (g.phase === 'over' && !r.rewarded) this.finish(r).catch((e) => console.error('[durak finish]', e));
  }

  async finish(r) {
    r.rewarded = true;
    r.status = 'over';
    r.overAt = Date.now();
    const g = r.game;
    const vsBot = g.players.some((p) => p.isBot);
    const rewards = {};
    for (let i = 0; i < g.players.length; i++) {
      const p = g.players[i];
      if (p.isBot) continue;
      const u = await this.hub.store.get(p.id);
      if (!u) continue;
      const vip = this.hub.isVip(u);
      const isDurak = g.durak === i;
      const first = p.place === 1 && !isDurak;
      let dd = vsBot ? (first ? REWARD.bot[r.bot || 'normal'] : isDurak ? REWARD.durak : 2) : (first ? REWARD.first : isDurak ? REWARD.durak : REWARD.safe);
      if (vip) dd = Math.round(dd * 1.5);
      if (p.resigned) dd = 0;
      const dr = vsBot ? 0 : first ? 15 : isDurak ? -12 : 3;
      const meta = { ...(u.meta || {}) };
      const d = { ...(meta.durak || {}) };
      d.games = (d.games || 0) + 1;
      if (first) d.wins = (d.wins || 0) + 1;
      if (first && vsBot) d.botWins = (d.botWins || 0) + 1;
      if (isDurak) d.duraks = (d.duraks || 0) + 1;
      d.rating = Math.max(0, (d.rating ?? 1000) + dr);
      meta.durak = d;
      await this.hub.setUser(p.id, { meta });
      if (dd) await this.hub.addDiamonds(p.id, dd);
      rewards[p.id] = { diamonds: dd, rating: dr, place: p.place, durak: isDurak };
      this.hub.sendMe(p.id);
    }
    for (const p of g.players) if (!p.isBot) this.send(p.id, { t: 'dkRewards', rewards: rewards[p.id] || null });
    this.sendRoom(r);
  }

  rematch(id) {
    const r = this.roomOf(id);
    if (!r || r.status !== 'over') return;
    const humans = this.humansIn(r);
    if (humans.length === 1) {
      r.players = r.players.filter((p) => p.isBot || p.id === id).map((p) => (p.isBot ? p : this.seat(this.user(id))));
      return this.begin(r);
    }
    r.again = r.again || new Set();
    r.again.add(id);
    for (const p of humans) this.send(p.id, { t: 'dkAgain', ids: [...r.again] });
    if (humans.every((p) => r.again.has(p.id))) {
      r.players = r.players.filter((p) => p.isBot || humans.some((h) => h.id === p.id)).map((p) => (p.isBot ? p : this.seat(this.user(p.id))));
      this.begin(r);
    }
  }

  // ---------- do'kon ----------
  async buy(id, kind, itemId) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const list = kind === 'back' ? DK_BACKS : kind === 'table' ? DK_TABLES : null;
    const it = list?.find((x) => x.id === itemId);
    if (!it) return;
    if (it.vip) return this.err(id, 'need_vip');
    if (it.stars) return this.err(id, 'sea_stars');
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.durak || {}) };
    const key = kind === 'back' ? 'backs' : 'tables';
    if (owns(list, d[key], vip, itemId)) return;
    if (u.diamonds < it.price) return this.err(id, 'no_diamonds');
    d[key] = [...(d[key] || []), itemId];
    d[kind] = itemId;
    meta.durak = d;
    await this.hub.setUser(id, { meta, diamonds: u.diamonds - it.price });
    this.send(id, { t: 'dkBought', id: itemId });
    this.hub.sendMe(id);
  }
  async use(id, kind, itemId) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const list = kind === 'back' ? DK_BACKS : kind === 'table' ? DK_TABLES : null;
    if (!list) return;
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.durak || {}) };
    if (!owns(list, d[kind === 'back' ? 'backs' : 'tables'], vip, itemId)) return this.err(id, list.find((x) => x.id === itemId)?.vip ? 'need_vip' : 'not_owned');
    d[kind] = itemId;
    meta.durak = d;
    await this.hub.setUser(id, { meta });
    this.hub.sendMe(id);
  }

  onConnect(id) {
    const r = this.roomOf(id);
    if (!r) { this.userRoom.delete(id); return; }
    if (r.game) { const p = r.game.players.find((x) => x.id === id); if (p) p.connected = true; }
    this.sendRoom(r);
    if (r.game) this.sendGame(r);
  }
  onDisconnect(id) {
    this.queue = this.queue.filter((q) => q.id !== id);
    const r = this.roomOf(id);
    if (!r) return;
    if (r.game) { const p = r.game.players.find((x) => x.id === id); if (p) p.connected = false; }
    if (r.status === 'lobby') this.leave(id);
  }

  loop() {
    this.processQueue();
    const now = Date.now();
    for (const [code, r] of this.rooms) {
      if (r.status === 'playing' && r.game) {
        const g = r.game;
        let changed = g.tick();
        if (g.phase !== 'over') {
          // bot yoki avto rejimdagi o'yinchilar navbatini bajaradi (bir vaqtda bittasi)
          const want = g.waitingFor().filter((i) => g.players[i].isBot || g.players[i].auto);
          if (want.length) {
            if (!r.botAt) r.botAt = now + BOT_THINK_MS * (0.6 + Math.random() * 0.8);
            else if (now >= r.botAt) {
              for (const i of want) if (g.botAct(i)) break;
              r.botAt = 0; changed = true;
            }
          } else r.botAt = 0;
        }
        if (changed) this.afterChange(r);
        if (!this.humansIn(r).length && g.phase !== 'over') { g.finish(g.players.findIndex((p) => !p.isBot)); this.afterChange(r); }
      }
      if (r.status === 'over' && now - (r.overAt || now) > 20 * 60_000) {
        for (const p of r.players) if (this.userRoom.get(p.id) === code) this.userRoom.delete(p.id);
        this.rooms.delete(code);
      } else if (r.status === 'lobby' && now - r.createdAt > 2 * 3600_000) {
        for (const p of r.players) if (this.userRoom.get(p.id) === code) { this.userRoom.delete(p.id); this.send(p.id, { t: 'dkRoom', room: null }); }
        this.rooms.delete(code);
      } else if (!this.humansIn(r).length) this.rooms.delete(code);
    }
  }
  liveCount() { return [...this.rooms.values()].filter((r) => r.status === 'playing').length; }
}
