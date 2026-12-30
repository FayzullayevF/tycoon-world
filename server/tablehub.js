// Navbatli stol o'yinlari uchun umumiy xona tizimi (Portla!, Karvon):
// bot bilan (3 daraja), tezkor o'yin (1 ga 1), onlayn stollar, do'stlar bilan (kod), stavka (🪙), reyting, olmos, do'kon.
// Har bir o'yin o'z dvigateli (Game klassi) va sozlamasi (cfg) bilan ulanadi. Xabarlar prefiksi: cfg.prefix (masalan "bm").
import { RATING_DELTA } from './seahub.js';
import { pay, priceList } from './prices.js';
import { STAKES, START_COINS } from './durakhub.js';

const FREE_COINS = 500;
const coinsOf = (u) => { const c = (u.meta || {}).coins; return typeof c === 'number' ? c : START_COINS; };
const BOT_NAMES = ['Akmal', 'Dilnoza', 'Rustam', 'Malika', 'Sardor', 'Nodira', 'Javlon', 'Zarina', 'Bekzod', 'Laylo'];
const QUICK_BOT_MS = 10_000;
const REWARD = { first: 12, second: 5, other: 2, bot: { easy: 3, normal: 5, hard: 8 } };
const REACTIONS = ['👍', '😂', '😮', '😡', '🔥', '💣', '🐪'];

// Kosmetika egaligi: bepul, VIP (faol VIP'da) yoki sotib olingan
export function ownsItem(list, owned, vip, id) {
  const it = list.find((x) => x.id === id);
  if (!it) return false;
  if (!it.price && !it.vip && !it.stars) return true;
  if (it.vip && vip) return true;
  return (owned || []).includes(id);
}

// Profil: reyting, statistika, tanlangan kosmetika, zaxira (bir martalik kuchaytirgichlar)
export function partyProfile(cfg, u, vip) {
  const d = (u.meta || {})[cfg.key] || {};
  const day = new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);
  const out = { rating: d.rating ?? 1000, games: d.games || 0, wins: d.wins || 0, botWins: d.botWins || 0, coins: coinsOf(u), freeToday: (u.meta || {}).coinsDay === day, inv: { ...(d.inv || {}) } };
  for (const k of cfg.kinds) {
    let sel = d[k.kind] || (vip ? k.vipDefault : 'classic');
    if (!ownsItem(k.list, d[k.plural], vip, sel)) sel = 'classic';
    out[k.kind] = sel;
    out[k.plural] = d[k.plural] || [];
  }
  return out;
}

export class TableHub {
  constructor(hub, cfg) {
    this.hub = hub; this.cfg = cfg; this.P = cfg.prefix;
    this.rooms = new Map(); this.userRoom = new Map(); this.queue = []; this.watchers = new Set(); this.tablesT = null;
    this.botMs = Number(process.env[cfg.botEnv] || cfg.botMs || 1000);
  }
  m(t) { return this.P + t; }
  send(id, msg) { this.hub.send(id, msg); }
  err(id, c) { this.hub.err(id, c); }
  user(id) { return this.hub.clients.get(id)?.user; }
  roomOf(id) { return this.rooms.get(this.userRoom.get(id)); }
  clean(x = {}) {
    const n = Math.max(this.cfg.minN, Math.min(this.cfg.maxN, Number(x.n) || 2));
    return { n, stake: STAKES.includes(Number(x.stake)) ? Number(x.stake) : 0, priv: !!x.priv };
  }

  // ---------- onlayn stollar ----------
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
      for (const id of this.watchers) { if (this.hub.clients.has(id)) this.send(id, { t: this.m('Tables'), list }); else this.watchers.delete(id); }
    }, 700);
  }
  canPay(u, stake) { return !stake || coinsOf(u) >= stake; }
  play(id, set) {
    const u = this.user(id);
    if (!this.canPay(u, set.stake)) return this.err(id, 'dk_coins');
    const match = [...this.rooms.values()].find((r) => r.status === 'lobby' && !r.set.priv && r.players.length < r.max
      && r.set.stake === set.stake && r.max === set.n && !r.players.some((p) => p.id === id));
    if (match) return this.join(id, match.code);
    this.create(id, { ...set, priv: false });
  }

  newCode() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c;
    do { c = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (this.hub.codeTaken(c));
    return c;
  }
  seat(u) {
    const vip = this.hub.isVip(u);
    const pr = partyProfile(this.cfg, u, vip);
    return { id: u.id, name: u.name, vip, skin: pr[this.cfg.kinds[0].kind], rating: pr.rating, photo_url: u.photo_url, isBot: false };
  }
  botSeat(level = 'normal', taken = []) {
    const free = BOT_NAMES.filter((n) => !taken.includes(n));
    const name = free[Math.floor(Math.random() * free.length)] || 'Bot';
    const skins = this.cfg.kinds[0].list.filter((x) => !x.vip && !x.stars).map((x) => x.id);
    return { id: this.P + 'bot_' + Math.random().toString(36).slice(2, 8), name, isBot: true, vip: false, skin: skins[Math.floor(Math.random() * skins.length)] || 'classic', rating: 1000, level };
  }
  roomPublic(r) {
    return { code: r.code, hostId: r.hostId, status: r.status, quick: r.quick, bot: r.bot || null, max: r.max, set: r.set,
      players: r.players.map((p) => ({ id: p.id, name: p.name, vip: p.vip, isBot: p.isBot, rating: p.rating, photo_url: p.photo_url, skin: p.skin })) };
  }
  humansIn(r) { return r.players.filter((p) => !p.isBot && this.userRoom.get(p.id) === r.code); }
  sendRoom(r) { const pub = this.roomPublic(r); for (const p of this.humansIn(r)) this.send(p.id, { t: this.m('Room'), room: pub }); this.hub.watch.room(r, { t: this.m('Room'), room: pub }); }
  sendGame(r, events = []) {
    const g = r.game;
    g.players.forEach((p, i) => { if (!p.isBot && this.userRoom.get(p.id) === r.code) this.send(p.id, { t: this.m('Game'), state: g.view(i), events: g.eventsFor(i, events) }); });
    this.hub.watch.game(this, r, events);
  }

  async handle(id, msg) {
    const u = this.user(id);
    if (!u) return;
    const t = msg.t.slice(this.P.length);
    switch (t) {
      case 'Bot': return this.startBot(id, ['easy', 'normal', 'hard'].includes(msg.level) ? msg.level : 'normal', this.clean(msg.set));
      case 'Play': return this.play(id, this.clean(msg.set));
      case 'Tables': this.watchers.add(id); return this.send(id, { t: this.m('Tables'), list: this.tables() });
      case 'Unwatch': this.watchers.delete(id); return;
      case 'Quick': return this.joinQueue(id);
      case 'Cancel': this.queue = this.queue.filter((q) => q.id !== id); return this.send(id, { t: this.m('Queue'), on: false });
      case 'Create': return this.create(id, this.clean({ ...msg.set, priv: true }));
      case 'Join': return this.join(id, String(msg.code || '').toUpperCase().trim());
      case 'Leave': this.leave(id); return this.send(id, { t: this.m('Room'), room: null });
      case 'FreeCoins': {
        const day = new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);
        if (coinsOf(u) >= 300 || (u.meta || {}).coinsDay === day) return;
        await this.hub.setUser(id, { meta: { ...(u.meta || {}), coins: coinsOf(u) + FREE_COINS, coinsDay: day } });
        return this.hub.sendMe(id);
      }
      case 'AddBot': case 'Fill': {
        const r = this.roomOf(id);
        if (!r || r.hostId !== id || r.status !== 'lobby' || r.players.length >= r.max) return;
        do r.players.push(this.botSeat('normal', r.players.map((p) => p.name))); while (t === 'Fill' && r.players.length < r.max);
        this.tablesChanged();
        if (r.players.length >= r.max) return this.begin(r);
        return this.sendRoom(r);
      }
      case 'Kick': {
        const r = this.roomOf(id);
        if (!r || r.hostId !== id || r.status !== 'lobby') return;
        const k = r.players.find((p) => p.id === msg.id);
        if (!k || k.id === id) return;
        r.players = r.players.filter((p) => p !== k);
        if (!k.isBot) { this.userRoom.delete(k.id); this.send(k.id, { t: this.m('Room'), room: null }); }
        this.tablesChanged();
        return this.sendRoom(r);
      }
      case 'Start': {
        const r = this.roomOf(id);
        if (!r || r.hostId !== id || r.status !== 'lobby' || r.players.length < 2) return;
        return this.begin(r);
      }
      case 'Rematch': return this.rematch(id);
      case 'Act': case 'Resign': return this.act(id, msg, t === 'Resign');
      // klient holati eskirgan bo'lsa (masalan, noto'g'ri yurish rad etildi) — haqiqiy holatni qayta yuboramiz
      case 'Sync': {
        const r = this.roomOf(id);
        if (!r) return this.send(id, { t: this.m('Room'), room: null });
        this.send(id, { t: this.m('Room'), room: this.roomPublic(r) });
        if (r.game) { const i = r.game.idxOf(id); if (i >= 0) this.send(id, { t: this.m('Game'), state: r.game.view(i), events: [] }); }
        return;
      }
      case 'Buy': return this.buy(id, String(msg.kind || ''), String(msg.id || ''), msg.cur === 'r' ? 'r' : 'g');
      case 'Use': return this.use(id, String(msg.kind || ''), String(msg.id || ''));
      case 'React': {
        const r = this.roomOf(id);
        if (!r || !r.game) return;
        const e = String(msg.e || '');
        if (!REACTIONS.includes(e)) return;
        const now = Date.now();
        if (now - (r.reactAt[id] || 0) < 1500) return;
        r.reactAt[id] = now;
        const p = r.game.idxOf(id);
        for (const pl of r.game.players) if (!pl.isBot) this.send(pl.id, { t: this.m('React'), p, e });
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
    if (was) { this.send(id, { t: this.m('Room'), room: null }); this.send(id, { t: this.m('Queue'), on: false }); }
  }
  newRoom(hostId, extra = {}) {
    const r = { code: this.newCode(), hostId, players: [], status: 'lobby', game: null, quick: false, bot: null, max: 2, createdAt: Date.now(), reactAt: {}, botAt: 0, set: this.clean({}), ...extra };
    this.rooms.set(r.code, r);
    return r;
  }
  startBot(id, level, set) {
    const u = this.user(id);
    set = { ...set, stake: 0, priv: true };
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
    if (r.players.length >= r.max) return this.begin(r);
    this.sendRoom(r);
  }
  leave(id) {
    const code = this.userRoom.get(id);
    const r = code && this.rooms.get(code);
    this.userRoom.delete(id);
    if (!r) return;
    if (r.status === 'playing' && r.game) {
      const pi = r.game.idxOf(id);
      if (pi >= 0 && r.game.phase !== 'over' && !r.game.players[pi].out) { r.game.resign(pi); this.afterChange(r); }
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
    this.send(id, { t: this.m('Queue'), on: true });
    this.processQueue();
  }
  processQueue() {
    this.queue = this.queue.filter((q) => this.hub.clients.has(q.id));
    while (this.queue.length >= 2) {
      const [a, b] = this.queue.splice(0, 2);
      const r = this.newRoom(a.id, { quick: true, max: 2, set: this.clean({}) });
      for (const q of [a, b]) { r.players.push(this.seat(this.user(q.id))); this.userRoom.set(q.id, r.code); this.send(q.id, { t: this.m('Queue'), on: false }); }
      this.begin(r);
    }
    const now = Date.now();
    for (const q of [...this.queue]) {
      if (now - q.at < QUICK_BOT_MS) continue;
      this.queue = this.queue.filter((x) => x !== q);
      const r = this.newRoom(q.id, { quick: true, bot: 'normal', max: 2, set: this.clean({}) });
      r.players.push(this.seat(this.user(q.id)), this.botSeat('normal'));
      this.userRoom.set(q.id, r.code);
      this.send(q.id, { t: this.m('Queue'), on: false });
      this.begin(r);
    }
  }

  async begin(r) {
    if (r.starting) return; // ikki marta bosilsa — ikkinchi o'yin ochilmaydi
    r.starting = true;
    try { await this.beginNow(r); } finally { r.starting = false; }
  }
  async beginNow(r) {
    if (r.set.stake) {
      for (const p of r.players.filter((x) => !x.isBot)) {
        const u = this.user(p.id) || (await this.hub.store.get(p.id));
        if (!u || coinsOf(u) < r.set.stake) { r.players = r.players.filter((x) => x !== p); this.userRoom.delete(p.id); this.err(p.id, 'dk_coins'); this.send(p.id, { t: this.m('Room'), room: null }); }
      }
      if (r.players.filter((x) => !x.isBot).length === 0 || r.players.length < 2) { this.sendRoom(r); return; }
      for (const p of r.players.filter((x) => !x.isBot)) await this.addCoins(p.id, -r.set.stake);
    }
    // bir martalik kuchaytirgichlar (do'kondan) va VIP imtiyozi — o'yin boshida qo'llanadi
    const seats = [];
    for (const p of r.players) {
      const seat = { id: p.id, name: p.name, isBot: p.isBot, vip: p.vip, skin: p.skin, level: p.level };
      if (!p.isBot) {
        const u = this.user(p.id) || (await this.hub.store.get(p.id));
        if (u) Object.assign(seat, await this.cfg.boosts(this, u, this.hub.isVip(u)));
      }
      seats.push(seat);
    }
    r.status = 'playing';
    r.startedAt = Date.now();
    r.rewarded = false;
    r.again = null;
    r.game = new this.cfg.Game({ players: seats });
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
  // bir martalik narsani zaxiradan yechish
  async consume(u, key, n = 1) {
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta[this.cfg.key] || {}) };
    const inv = { ...(d.inv || {}) };
    if ((inv[key] || 0) < n) return false;
    inv[key] -= n;
    d.inv = inv; meta[this.cfg.key] = d;
    await this.hub.setUser(u.id, { meta });
    this.hub.sendMe(u.id);
    return true;
  }

  act(id, msg, resign) {
    const r = this.roomOf(id);
    if (!r || !r.game) return;
    const g = r.game;
    const pi = g.idxOf(id);
    if (pi < 0) return;
    const p = g.players[pi];
    let res;
    if (resign) res = g.resign(pi);
    else {
      p.timeouts = 0; p.auto = false;
      res = this.cfg.act(g, pi, msg);
    }
    if (res?.err) {
      this.err(id, res.err);
      if (/bad/.test(res.err)) console.log(`[${this.cfg.key}] rad etildi ${id} ${res.err} room=${r.code} cur=${g.cur} pi=${pi} msg=${JSON.stringify(msg).slice(0, 160)}`);
    }
    this.afterChange(r);
  }
  afterChange(r) {
    const g = r.game;
    if (!g) return;
    // hamma odamlar chiqib ketgan (portlagan/taslim) — qolgan botlar o'yinni darhol o'ynab tugatadi
    if (g.phase !== 'over' && g.players.every((p) => p.isBot || p.out)) {
      for (let k = 0; k < 50000 && g.phase !== 'over'; k++) { const i = g.waitingFor()[0]; if (i == null || !g.botAct(i)) { g.deadline = 0; g.tick(); } }
    }
    this.sendGame(r, g.drain());
    if (g.phase === 'over' && !r.rewarded) this.finish(r).catch((e) => console.error(`[${this.cfg.key} finish]`, e));
  }

  async finish(r) {
    r.rewarded = true;
    r.status = 'over';
    r.overAt = Date.now();
    const g = r.game;
    const n = g.players.length;
    const vsBot = g.players.some((p) => p.isBot);
    const rewards = {};
    this.hub.recordPlay(this.cfg.key, r, g.players.map((p) => ({ id: p.id, name: p.name, bot: !!p.isBot, place: p.place, win: p.place === 1 && !p.resigned, resigned: !!p.resigned })), { info: { stake: r.set?.stake || 0, bot: r.bot || null } });
    // stavka: g'olib hammaning stavkasini oladi (yutqazganlar o'z stavkasini yo'qotadi). Durang — hammaga qaytadi.
    const stake = r.set?.stake || 0;
    for (let i = 0; i < n; i++) {
      const p = g.players[i];
      if (p.isBot) continue;
      const u = await this.hub.store.get(p.id);
      if (!u) continue;
      const vip = this.hub.isVip(u);
      const win = p.place === 1 && !p.resigned;
      let dd = vsBot ? (win ? REWARD.bot[r.bot || 'normal'] : 1) : (win ? REWARD.first : p.place === 2 ? REWARD.second : REWARD.other);
      if (vip) dd = Math.round(dd * 1.5);
      if (p.resigned) dd = 0;
      // reyting: g'alaba +, mag'lubiyat −; 3+ kishilik o'yinda 2-o'rin 0
      const rd = RATING_DELTA[vsBot ? (r.bot || 'normal') : 'human'];
      const dr = win ? rd[0] : p.place === 2 && n >= 3 && !p.resigned ? 0 : rd[1];
      const meta = { ...(u.meta || {}) };
      const d = { ...(meta[this.cfg.key] || {}) };
      d.games = (d.games || 0) + 1;
      if (win) d.wins = (d.wins || 0) + 1;
      if (win && vsBot) d.botWins = (d.botWins || 0) + 1;
      d.rating = Math.max(0, (d.rating ?? 1000) + dr);
      meta[this.cfg.key] = d;
      await this.hub.setUser(p.id, { meta });
      if (dd) await this.hub.addDiamonds(p.id, dd);
      const coins = stake ? (g.winner == null ? 0 : win ? stake * (n - 1) : -stake) : 0;
      if (stake && coins + stake > 0) await this.addCoins(p.id, coins + stake);
      rewards[p.id] = { diamonds: dd, rating: dr, place: p.place, win, coins };
      await this.hub.giveBadges(p.id, null).catch(() => {});
      this.hub.sendMe(p.id);
    }
    for (const p of g.players) if (!p.isBot) this.send(p.id, { t: this.m('Rewards'), rewards: rewards[p.id] || null });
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
    for (const p of humans) this.send(p.id, { t: this.m('Again'), ids: [...r.again] });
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
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta[this.cfg.key] || {}) };
    // bir martalik kuchaytirgichlar to'plami
    const boost = this.cfg.boostItems.find((x) => x.id === itemId && kind === 'boost');
    if (boost) {
      if (u.diamonds < boost.price) return this.err(id, 'no_diamonds');
      d.inv = { ...(d.inv || {}), [boost.key]: ((d.inv || {})[boost.key] || 0) + boost.n };
      meta[this.cfg.key] = d;
      await this.hub.setUser(id, { meta, diamonds: u.diamonds - boost.price });
      this.send(id, { t: this.m('Bought'), id: itemId });
      return this.hub.sendMe(id);
    }
    const k = this.cfg.kinds.find((x) => x.kind === kind);
    const it = k?.list.find((x) => x.id === itemId);
    if (!it) return;
    if (it.vip && vip) return; // VIP'da bor
    if (it.stars) return this.err(id, 'sea_stars');
    if (ownsItem(k.list, d[k.plural], vip, itemId)) return;
    const pr = pay(u, it, cur); if (pr.err) return this.err(id, pr.err);
    d[k.plural] = [...(d[k.plural] || []), itemId];
    d[kind] = itemId;
    meta[this.cfg.key] = d;
    await this.hub.setUser(id, { meta, ...pr.fields });
    this.send(id, { t: this.m('Bought'), id: itemId });
    this.hub.sendMe(id);
  }
  async use(id, kind, itemId) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const k = this.cfg.kinds.find((x) => x.kind === kind);
    if (!k) return;
    const meta = { ...(u.meta || {}) };
    const d = { ...(meta[this.cfg.key] || {}) };
    if (!ownsItem(k.list, d[k.plural], vip, itemId)) return this.err(id, k.list.find((x) => x.id === itemId)?.vip ? 'need_vip' : 'not_owned');
    d[kind] = itemId;
    meta[this.cfg.key] = d;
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
          const want = g.waitingFor().filter((i) => g.players[i].isBot || g.players[i].auto);
          if (want.length) {
            if (!r.botAt) r.botAt = now + this.botMs * (0.6 + Math.random() * 0.8);
            else if (now >= r.botAt) { for (const i of want) if (g.botAct(i)) break; r.botAt = 0; changed = true; }
          } else r.botAt = 0;
        }
        if (changed) this.afterChange(r);
        if (!this.humansIn(r).length && g.phase !== 'over') {
          for (const p of g.players) if (!p.isBot && !p.out) g.resign(g.idxOf(p.id));
          this.afterChange(r);
        }
      }
      if (r.status === 'over' && now - (r.overAt || now) > 20 * 60_000) {
        for (const p of r.players) if (this.userRoom.get(p.id) === code) this.userRoom.delete(p.id);
        this.rooms.delete(code);
      } else if (r.status === 'lobby' && now - r.createdAt > 2 * 3600_000) {
        for (const p of r.players) if (this.userRoom.get(p.id) === code) { this.userRoom.delete(p.id); this.send(p.id, { t: this.m('Room'), room: null }); }
        this.rooms.delete(code);
      } else if (!this.humansIn(r).length && r.status !== 'playing') { this.rooms.delete(code); if (r.status === 'lobby') this.tablesChanged(); }
    }
  }
  liveCount() { return [...this.rooms.values()].filter((r) => r.status === 'playing').length; }
}
