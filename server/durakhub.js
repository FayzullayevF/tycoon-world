// Durak xonalari: bot bilan (2–4 kishi), tezkor (1 ga 1), do'stlar bilan (kod, 2–4). Olmos va VIP — umumiy profil.
import { DurakGame, DECKS, MAX_PLAYERS, MODES } from './durak.js';
import { pay, priceList } from './prices.js';
import { RATING_DELTA } from './seahub.js';

// Stavka — o'yin ichidagi tangalar (🪙). Tangani Stars bilan sotib olib BO'LMAYDI va olmosga almashtirib bo'lmaydi:
// faqat o'yin uchun ochko. Boshlanishiga 1000, kuniga bir marta bepul +500 (agar 300 dan kam bo'lsa).
export const STAKES = [0, 100, 500, 1000, 5000, 10000];
export const START_COINS = 1000;
const FREE_COINS = 500;
const coinsOf = (u) => { const c = (u.meta || {}).coins; return typeof c === 'number' ? c : START_COINS; };
const today = () => new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);
function cleanSettings(x = {}) {
  const deck = DECKS[Number(x.deck)] ? Number(x.deck) : 36;
  const n = Math.max(2, Math.min(MAX_PLAYERS[deck], Number(x.n) || 2));
  return { deck, n, mode: MODES.includes(x.mode) ? x.mode : 'podkidnoy', stake: STAKES.includes(Number(x.stake)) ? Number(x.stake) : 0, priv: !!x.priv };
}

const BOT_NAMES = ['Akmal', 'Dilnoza', 'Rustam', 'Malika', 'Sardor', 'Nodira', 'Javlon', 'Zarina'];
const QUICK_BOT_MS = 10_000;
const BOT_THINK_MS = Number(process.env.DK_BOT_MS || 1100);
const REWARD = { first: 12, safe: 4, durak: 1, bot: { easy: 3, normal: 5, hard: 8 } };

export const DK_BACKS = [
  { id: 'classic', price: 0 }, { id: 'red', price: 200 }, { id: 'green', price: 250 }, { id: 'ikat', price: 350 },
  { id: 'gold', price: 0, vip: true }, { id: 'neon', price: 0, vip: true }, { id: 'royal', price: 0, stars: true },
];
// Karta yuzi: standart, o'rta (hamma uchun), VIP (qishki oltin)
export const DK_FACES = [{ id: 'classic', price: 0, tier: 'std' }, { id: 'blue', price: 0, tier: 'std' }, { id: 'elegant', price: 0, tier: 'med' }, { id: 'four', price: 0, tier: 'med' }, { id: 'frost', price: 0, vip: true, tier: 'vip' }, { id: 'royal', price: 0, vip: true, tier: 'vip' }];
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
  let face = d.face || (vip ? 'frost' : 'classic');
  if (!owns(DK_FACES, [], vip, face)) face = 'classic';
  return { face, faces: d.faces || [], coins: coinsOf(u), freeToday: (u.meta || {}).coinsDay === today(), rating: d.rating ?? 1000, games: d.games || 0, wins: d.wins || 0, duraks: d.duraks || 0, botWins: d.botWins || 0, back, table, backs: d.backs || [], tables: d.tables || [] };
}

export class DurakHub {
  constructor(hub) { this.hub = hub; this.rooms = new Map(); this.userRoom = new Map(); this.queue = []; this.watchers = new Set(); this.tablesT = null; }

  // ---------- onlayn stollar ro'yxati ----------
  tables() {
    return [...this.rooms.values()].filter((r) => r.status === 'lobby' && !r.set.priv && r.players.length < r.max)
      .sort((a, b) => b.players.length - a.players.length || a.createdAt - b.createdAt).slice(0, 40)
      .map((r) => ({ code: r.code, set: r.set, max: r.max, players: r.players.map((p) => ({ name: p.name, photo_url: p.photo_url, vip: p.vip, isBot: p.isBot })) }));
  }
  tablesChanged() {
    if (this.tablesT) return;
    this.tablesT = setTimeout(() => {
      this.tablesT = null;
      const list = this.tables();
      for (const id of this.watchers) { if (this.hub.clients.has(id)) this.send(id, { t: 'dkTables', list }); else this.watchers.delete(id); }
    }, 700);
  }
  // Stavkaga yetadimi
  canPay(u, stake) { return !stake || coinsOf(u) >= stake; }
  // "O'ynash": mos ochiq stol topiladi, bo'lmasa yangisi ochiladi
  play(id, set) {
    const u = this.user(id);
    if (!this.canPay(u, set.stake)) return this.err(id, 'dk_coins');
    const match = [...this.rooms.values()].find((r) => r.status === 'lobby' && !r.set.priv && r.players.length < r.max
      && r.set.deck === set.deck && r.set.mode === set.mode && r.set.stake === set.stake && r.max === set.n && !r.players.some((p) => p.id === id));
    if (match) return this.join(id, match.code);
    this.create(id, { ...set, priv: false });
  }
  send(id, m) { this.hub.send(id, m); }
  err(id, c) { this.hub.err(id, c); }
  user(id) { return this.hub.clients.get(id)?.user; }
  roomOf(id) { return this.rooms.get(this.userRoom.get(id)); }

  newCode() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c;
    do { c = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (this.hub.codeTaken(c));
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
    return { code: r.code, hostId: r.hostId, status: r.status, quick: r.quick, bot: r.bot || null, max: r.max, set: r.set,
      players: r.players.map((p) => ({ id: p.id, name: p.name, vip: p.vip, isBot: p.isBot, rating: p.rating, photo_url: p.photo_url })) };
  }
  humansIn(r) { return r.players.filter((p) => !p.isBot && this.userRoom.get(p.id) === r.code); }
  sendRoom(r) { const pub = this.roomPublic(r); for (const p of this.humansIn(r)) this.send(p.id, { t: 'dkRoom', room: pub }); this.hub.watch.room(r, { t: 'dkRoom', room: pub }); }
  sendGame(r, events = []) {
    const g = r.game;
    g.players.forEach((p, i) => { if (!p.isBot && this.userRoom.get(p.id) === r.code) this.send(p.id, { t: 'dkGame', state: g.view(i), events }); });
    this.hub.watch.game(this, r, events);
  }

  async handle(id, msg) {
    const u = this.user(id);
    if (!u) return;
    switch (msg.t) {
      case 'dkBot': return this.startBot(id, ['easy', 'normal', 'hard'].includes(msg.level) ? msg.level : 'normal', cleanSettings(msg.set));
      case 'dkPlay': return this.play(id, cleanSettings(msg.set));
      case 'dkTables': this.watchers.add(id); return this.send(id, { t: 'dkTables', list: this.tables() });
      case 'dkUnwatch': this.watchers.delete(id); return;
      case 'dkFill': {
        const r = this.roomOf(id);
        if (!r || r.hostId !== id || r.status !== 'lobby') return;
        while (r.players.length < r.max) r.players.push(this.botSeat('normal', r.players.map((p) => p.name)));
        return this.begin(r);
      }
      case 'dkFreeCoins': {
        if (coinsOf(u) >= 300 || (u.meta || {}).coinsDay === today()) return;
        await this.hub.setUser(id, { meta: { ...(u.meta || {}), coins: coinsOf(u) + FREE_COINS, coinsDay: today() } });
        return this.hub.sendMe(id);
      }
      case 'dkQuick': return this.joinQueue(id);
      case 'dkCancel': this.queue = this.queue.filter((q) => q.id !== id); return this.send(id, { t: 'dkQueue', on: false });
      case 'dkCreate': return this.create(id, cleanSettings({ ...msg.set, priv: true }));
      case 'dkJoin': return this.join(id, String(msg.code || '').toUpperCase().trim());
      case 'dkLeave': this.leave(id); return this.send(id, { t: 'dkRoom', room: null });
      case 'dkAddBot': {
        const r = this.roomOf(id);
        if (!r || r.hostId !== id || r.status !== 'lobby' || r.players.length >= r.max) return;
        r.players.push(this.botSeat('normal', r.players.map((p) => p.name)));
        this.tablesChanged();
        if (r.players.length >= r.max) return this.begin(r);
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
      case 'dkThrow': case 'dkBeat': case 'dkTransfer': case 'dkTake': case 'dkPass': case 'dkResign': return this.act(id, msg);
      case 'dkBuy': return this.buy(id, String(msg.kind || ''), String(msg.id || ''), msg.cur === 'r' ? 'r' : 'g');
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
    this.hub.exitGames(id, this);
  }
  exit(id) {
    const was = this.userRoom.has(id) || this.queue.some((q) => q.id === id);
    this.queue = this.queue.filter((q) => q.id !== id);
    this.leave(id);
    if (was) { this.send(id, { t: 'dkRoom', room: null }); this.send(id, { t: 'dkQueue', on: false }); }
  }
  newRoom(hostId, extra = {}) {
    const r = { code: this.newCode(), hostId, players: [], status: 'lobby', game: null, quick: false, bot: null, max: 4, createdAt: Date.now(), reactAt: {}, botAt: 0, set: cleanSettings({}), ...extra };
    this.rooms.set(r.code, r);
    return r;
  }
  startBot(id, level, set) {
    const u = this.user(id);
    set = { ...set, stake: 0, priv: true }; // bot bilan — stavkasiz mashq
    this.enter(id);
    const r = this.newRoom(id, { bot: level, set, max: set.n });
    r.players.push(this.seat(u));
    while (r.players.length < set.n) r.players.push(this.botSeat(level, r.players.map((p) => p.name)));
    this.userRoom.set(id, r.code);
    this.begin(r);
  }
  create(id, set) {
    const u = this.user(id);
    if (!this.canPay(u, set.stake)) return this.err(id, 'dk_coins');
    this.enter(id);
    const r = this.newRoom(id, { set, max: set.n });
    r.players.push(this.seat(u));
    this.userRoom.set(id, r.code);
    this.sendRoom(r);
    this.tablesChanged();
  }
  join(id, code) {
    const r = this.rooms.get(code);
    const u = this.user(id);
    if (!r) return this.err(id, 'room_not_found');
    if (r.players.some((p) => p.id === id)) {
      if (this.userRoom.get(id) !== code) this.enter(id);
      this.userRoom.set(id, code);
      this.hub.group.opened(r, id);
      this.sendRoom(r);
      if (r.game) this.sendGame(r);
      return;
    }
    if (r.group?.tour) return this.hub.watch.add(this, r, id); // turnir o'yini: qatnashmaganlar tomosha qiladi
    if (r.status !== 'lobby') return this.err(id, 'room_started');
    if (r.players.length >= r.max) return this.err(id, 'room_full');
    if (!this.canPay(u, r.set.stake)) return this.err(id, 'dk_coins');
    this.enter(id);
    r.players.push(this.seat(u));
    this.userRoom.set(id, code);
    if (!r.players.some((p) => p.id === r.hostId)) r.hostId = id;
    this.tablesChanged();
    if (r.players.length >= r.max) return this.begin(r); // stol to'ldi — o'yin boshlanadi
    this.sendRoom(r);
  }
  leave(id) {
    const code = this.userRoom.get(id);
    const r = code && this.rooms.get(code);
    this.userRoom.delete(id);
    if (!r) return;
    if (r.status === 'playing' && r.game) {
      const pi = r.game.idxOf(id);
      // turnirda 3+ kishilik stol: chiqqan o'yinchi mag'lub (o'rniga avto), o'yin qolganlar uchun davom etadi
      if (pi >= 0 && r.group?.tour && r.game.players.length > 2 && r.game.phase !== 'over') { const p = r.game.players[pi]; p.tourOut = true; p.auto = true; p.connected = false; this.afterChange(r); return; }
      if (pi >= 0 && r.game.phase !== 'over') { r.game.resign(pi); this.afterChange(r); }
      return;
    }
    r.players = r.players.filter((p) => p.id !== id);
    this.tablesChanged();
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
      const r = this.newRoom(a.id, { quick: true, max: 2, set: cleanSettings({}) });
      for (const q of [a, b]) { r.players.push(this.seat(this.user(q.id))); this.userRoom.set(q.id, r.code); this.send(q.id, { t: 'dkQueue', on: false }); }
      this.begin(r);
    }
    const now = Date.now();
    for (const q of [...this.queue]) {
      if (now - q.at < QUICK_BOT_MS) continue;
      this.queue = this.queue.filter((x) => x !== q);
      const r = this.newRoom(q.id, { quick: true, bot: 'normal', max: 2, set: cleanSettings({}) });
      r.players.push(this.seat(this.user(q.id)), this.botSeat('normal'));
      this.userRoom.set(q.id, r.code);
      this.send(q.id, { t: 'dkQueue', on: false });
      this.begin(r);
    }
  }
  async begin(r) {
    // stavka: yetmaydigan odamlar chiqariladi, qolganlardan tanga yechiladi
    if (r.set.stake) {
      for (const p of r.players.filter((x) => !x.isBot)) {
        const u = this.user(p.id) || (await this.hub.store.get(p.id));
        if (!u || coinsOf(u) < r.set.stake) { r.players = r.players.filter((x) => x !== p); this.userRoom.delete(p.id); this.err(p.id, 'dk_coins'); this.send(p.id, { t: 'dkRoom', room: null }); }
      }
      if (r.players.filter((x) => !x.isBot).length === 0 || r.players.length < 2) { this.sendRoom(r); return; }
      for (const p of r.players.filter((x) => !x.isBot)) await this.addCoins(p.id, -r.set.stake);
    }
    r.status = 'playing';
    r.startedAt = Date.now();
    r.rewarded = false;
    r.again = null;
    r.game = new DurakGame({ deckSize: r.set.deck, mode: r.set.mode, players: r.players.map((p) => ({ id: p.id, name: p.name, isBot: p.isBot, vip: p.vip, skin: p.skin, level: p.level })) });
    this.tablesChanged();
    this.sendRoom(r);
    this.sendGame(r, r.game.drain());
  }
  async addCoins(id, n) {
    const u = this.user(id) || (await this.hub.store.get(id));
    if (!u) return;
    await this.hub.setUser(id, { meta: { ...(u.meta || {}), coins: Math.max(0, coinsOf(u) + n) } });
    this.hub.sendMe(id);
  }

  act(id, msg) {
    const r = this.roomOf(id);
    if (!r || !r.game) return;
    const g = r.game;
    const pi = g.idxOf(id);
    if (pi < 0) return;
    const p = g.players[pi];
    if (p.tourOut) return; // turnirda chiqib ketgan — endi harakat qila olmaydi
    if (msg.t !== 'dkResign') { p.timeouts = 0; p.auto = false; }
    let res;
    switch (msg.t) {
      case 'dkThrow': res = g.throwCard(pi, msg.c); break;
      case 'dkBeat': res = g.defend(pi, Number(msg.slot), msg.c); break;
      case 'dkTransfer': res = g.transfer(pi, msg.c); break;
      case 'dkTake': res = g.take(pi); break;
      case 'dkPass': res = g.pass(pi); break;
      case 'dkResign':
        if (r.group?.tour && g.players.length > 2) { p.tourOut = true; p.auto = true; this.userRoom.delete(id); this.send(id, { t: 'dkRoom', room: null }); this.afterChange(r); return; }
        res = g.resign(pi); break;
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
    this.hub.recordPlay('durak', r, g.players.map((p, i) => ({ id: p.id, name: p.name, bot: !!p.isBot, win: g.durak != null && i !== g.durak, lose: i === g.durak })), { mode: r.set?.mode, reason: g.durak == null ? 'draw' : null, info: { stake: r.set?.stake || 0, bot: r.bot || null } });
    // Stavka: durak o'z stavkasini yo'qotadi, u boshqalarga teng bo'linadi; qolganlarga o'z stavkasi qaytadi. Durangda — hammaga qaytadi.
    const stake = r.set?.stake || 0;
    const coinsDelta = {};
    if (stake) {
      const winners = g.players.map((_, i) => i).filter((i) => i !== g.durak);
      g.players.forEach((p, i) => {
        if (g.durak == null) coinsDelta[i] = stake;
        else if (i === g.durak) coinsDelta[i] = 0;
        else coinsDelta[i] = stake + Math.floor(stake / winners.length);
      });
    }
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
      // birinchi chiqqan — g'alaba, durak — mag'lubiyat, qolganlar — kichik plyus
      const rd = RATING_DELTA[vsBot ? (r.bot || 'normal') : 'human'];
      const dr = p.resigned ? rd[1] : first ? rd[0] : isDurak ? rd[1] : Math.round(rd[0] * 0.2);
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
      rewards[p.id] = { diamonds: dd, rating: dr, place: p.place, durak: isDurak, coins: stake ? coinsDelta[i] - stake : 0 };
      if (stake && coinsDelta[i]) await this.addCoins(p.id, coinsDelta[i]);
      await this.hub.giveBadges(p.id, null).catch(() => {});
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
  async buy(id, kind, itemId, cur) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const list = kind === 'back' ? DK_BACKS : kind === 'table' ? DK_TABLES : kind === 'face' ? DK_FACES : null;
    const it = list?.find((x) => x.id === itemId);
    if (!it) return;
    if (it.vip && vip) return; // VIP'da bor
    if (it.stars) return this.err(id, 'sea_stars');
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.durak || {}) };
    const key = kind === 'back' ? 'backs' : kind === 'face' ? 'faces' : 'tables';
    if (owns(list, d[key], vip, itemId)) return;
    const pr = pay(u, it, cur); if (pr.err) return this.err(id, pr.err);
    d[key] = [...(d[key] || []), itemId];
    d[kind] = itemId;
    meta.durak = d;
    await this.hub.setUser(id, { meta, ...pr.fields });
    this.send(id, { t: 'dkBought', id: itemId });
    this.hub.sendMe(id);
  }
  async use(id, kind, itemId) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const list = kind === 'back' ? DK_BACKS : kind === 'table' ? DK_TABLES : kind === 'face' ? DK_FACES : null;
    if (!list) return;
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta.durak || {}) };
    if (!owns(list, d[kind === 'back' ? 'backs' : kind === 'face' ? 'faces' : 'tables'], vip, itemId)) return this.err(id, list.find((x) => x.id === itemId)?.vip ? 'need_vip' : 'not_owned');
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
    this.watchers.delete(id);
    this.queue = this.queue.filter((q) => q.id !== id);
    const r = this.roomOf(id);
    if (!r) return;
    if (r.game) { const p = r.game.players.find((x) => x.id === id); if (p) p.connected = false; }
    if (r.status === 'lobby' && !(r.group && !r.group.done)) this.leave(id); // guruh o'yini: joyi saqlanadi
  }

  loop() {
    this.processQueue();
    const now = Date.now();
    for (const [code, r] of this.rooms) {
      if (r.group && !r.group.done && r.status === 'lobby') continue; // guruhdan ochilgan, odamlar hali kirmoqda (group.js kuzatadi)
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
      } else if (!this.humansIn(r).length) { this.rooms.delete(code); if (r.status === 'lobby') this.tablesChanged(); }
    }
  }
  liveCount() { return [...this.rooms.values()].filter((r) => r.status === 'playing').length; }
}

// yangi narxlar: standart pullik — o'yin olmosi yoki haqiqiy olmos, VIP — haqiqiy olmos
for (const l of [DK_BACKS, DK_TABLES]) priceList(l);
