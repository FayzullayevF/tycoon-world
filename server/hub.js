// Xonalar, tezkor o'yin navbati, botlar, mukofotlar — WebSocket orqali boshqariladi
import { Game } from './engine.js';
import { MAPS, publicMaps } from './maps.js';

export const PLAYER_COLORS = ['#E5484D', '#2BC48A', '#F5B942', '#4FB3E8', '#A06CF0', '#F08A24'];
export const SKINS = ['classic', 'car', 'star', 'crown', 'rocket', 'gem'];
export const SKIN_PRICE = 300; // olmos
const FREE_REACTIONS = ['👍', '😂', '😡', '😱'];
const VIP_REACTIONS = ['🍅', '💣', '🎉', '👑', '💸', '🔥'];
const BOT_NAMES = ['Bot Ali', 'Bot Zara', 'Bot Olim', 'Bot Max', 'Bot Lola'];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const QUICK_WAIT_MS = 8_000;   // boshqa odam kutish
const QUICK_BOTS_MS = 12_000;  // yolg'iz bo'lsa botlar bilan boshlash
const BOT_DELAY_MS = 1_300;

const RATING = { 2: [20, -15], 3: [25, 5, -15], 4: [25, 10, -10, -20] };
const DIAMONDS = [20, 10, 5, 5, 5, 5];

export class Hub {
  constructor({ store, payments, adminUsernames = [], adminIds = [], prices = { m1: 69, m3: 199 }, links = () => ({}) }) {
    this.store = store;
    this.prices = prices;
    this.links = links;
    this.payments = payments;
    this.admins = { usernames: adminUsernames.map((s) => s.toLowerCase()), ids: adminIds.map(String) };
    this.clients = new Map();   // userId -> { sockets:Set, user }
    this.rooms = new Map();     // code -> room
    this.userRoom = new Map();  // userId -> code
    this.queue = [];            // { id, mapId, at }
    this.timer = setInterval(() => this.loop(), 500);
  }

  stop() { clearInterval(this.timer); }

  // ---------- foydalanuvchi ----------
  isAdmin(u) {
    return (u.username && this.admins.usernames.includes(u.username.toLowerCase())) || this.admins.ids.includes(String(u.id));
  }
  isVip(u) { return this.isAdmin(u) || (u.vip_until || 0) > Date.now(); }

  me(u) {
    return {
      id: u.id, name: u.name, username: u.username, photo_url: u.photo_url, lang: u.lang,
      rating: u.rating, games: u.games, wins: u.wins, best_streak: u.best_streak, diamonds: u.diamonds,
      vip: this.isVip(u), vip_until: u.vip_until, admin: this.isAdmin(u), skin: u.skin, skins: u.skins, color: u.color,
    };
  }

  async connect(ws, authUser) {
    const user = await this.store.getOrCreate(authUser.id, authUser);
    let c = this.clients.get(user.id);
    if (!c) { c = { sockets: new Set(), user }; this.clients.set(user.id, c); }
    c.user = user;
    c.sockets.add(ws);
    ws.userId = user.id;
    await this.dailyBonus(user.id);
    this.send(user.id, { t: 'hello', maps: publicMaps(), skins: SKINS, skinPrice: SKIN_PRICE,
      reactions: { free: FREE_REACTIONS, vip: VIP_REACTIONS }, colors: PLAYER_COLORS, prices: this.prices, links: this.links() });
    this.sendMe(user.id);
    const code = this.userRoom.get(user.id);
    const room = code && this.rooms.get(code);
    if (room) {
      if (room.game) { const p = room.game.players.find((x) => x.id === user.id); if (p) p.connected = true; }
      this.sendRoom(room);
    } else this.userRoom.delete(user.id);
  }

  disconnect(ws) {
    const c = this.clients.get(ws.userId);
    if (!c) return;
    c.sockets.delete(ws);
    if (c.sockets.size) return;
    this.clients.delete(ws.userId);
    this.queue = this.queue.filter((q) => q.id !== ws.userId);
    const room = this.rooms.get(this.userRoom.get(ws.userId));
    if (!room) return;
    if (room.status === 'playing') {
      const p = room.game.players.find((x) => x.id === ws.userId);
      if (p) p.connected = false;
      this.broadcast(room);
    } else {
      this.leaveRoom(ws.userId);
    }
  }

  async dailyBonus(id) {
    const u = this.clients.get(id)?.user;
    if (!u || !this.isVip(u)) return;
    const today = new Date().toISOString().slice(0, 10);
    if (u.last_daily === today) return;
    await this.setUser(id, { last_daily: today, diamonds: u.diamonds + 30 });
  }

  async refreshUser(id) {
    const u = await this.store.get(id);
    const c = this.clients.get(String(id));
    if (c && u) { c.user = u; await this.dailyBonus(String(id)); this.sendMe(String(id)); }
  }

  async setUser(id, fields) {
    const u = await this.store.update(id, fields);
    const c = this.clients.get(String(id));
    if (c && u) c.user = u;
    return u;
  }

  send(id, msg) {
    const c = this.clients.get(String(id));
    if (!c) return;
    const s = JSON.stringify(msg);
    for (const ws of c.sockets) if (ws.readyState === 1) ws.send(s);
  }
  sendMe(id) { const u = this.clients.get(id)?.user; if (u) this.send(id, { t: 'me', me: this.me(u) }); }
  err(id, code) { this.send(id, { t: 'error', code }); }

  // ---------- xabarlar ----------
  async handle(id, msg) {
    const c = this.clients.get(id);
    if (!c || !msg || typeof msg.t !== 'string') return;
    const u = c.user;
    switch (msg.t) {
      case 'quick': return this.joinQueue(id, msg.mapId);
      case 'cancelQuick': this.queue = this.queue.filter((q) => q.id !== id); return this.send(id, { t: 'queue', on: false });
      case 'create': return this.createRoom(id, msg.mapId);
      case 'join': return this.joinRoom(id, String(msg.code || '').toUpperCase().trim());
      case 'leave': this.leaveRoom(id); return this.send(id, { t: 'room', room: null });
      case 'addBot': return this.addBot(id);
      case 'kick': return this.kick(id, msg.id);
      case 'setMap': return this.setMap(id, msg.mapId);
      case 'start': return this.startRoom(id);
      case 'rematch': return this.rematch(id);
      case 'act': return this.act(id, msg.a, msg.cell);
      case 'react': return this.react(id, msg.e);
      case 'top': return this.send(id, { t: 'top', list: (await this.store.top(50)).map((r) => ({ ...r, vip: (r.vip_until || 0) > Date.now() })) });
      case 'setLang': if (['uz', 'ru', 'en'].includes(msg.lang)) await this.setUser(id, { lang: msg.lang }); return this.sendMe(id);
      case 'setSkin': {
        if (!SKINS.includes(msg.skin)) return;
        if (msg.skin !== 'classic' && !this.isVip(u) && !u.skins.includes(msg.skin)) return this.err(id, 'need_vip');
        await this.setUser(id, { skin: msg.skin }); return this.sendMe(id);
      }
      case 'buySkin': {
        if (!SKINS.includes(msg.skin) || u.skins.includes(msg.skin)) return;
        if (u.diamonds < SKIN_PRICE) return this.err(id, 'no_diamonds');
        await this.setUser(id, { diamonds: u.diamonds - SKIN_PRICE, skins: [...u.skins, msg.skin], skin: msg.skin });
        return this.sendMe(id);
      }
      case 'setColor': {
        if (!this.isVip(u)) return this.err(id, 'need_vip');
        const col = msg.color == null ? null : Number(msg.color);
        if (col != null && !(col >= 0 && col < 4)) return;
        await this.setUser(id, { color: col }); return this.sendMe(id);
      }
      case 'buyVip': {
        if (!this.payments) return this.err(id, 'payments_off');
        try {
          const link = await this.payments.invoiceLink(id, msg.plan);
          return this.send(id, { t: 'invoice', link, plan: msg.plan });
        } catch (e) {
          console.error('[pay] invoice', e.message);
          return this.err(id, 'payments_off');
        }
      }
      case 'ping': return this.send(id, { t: 'pong' });
      default: return;
    }
  }

  // ---------- xonalar ----------
  newCode() {
    let code;
    do { code = Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join(''); }
    while (this.rooms.has(code));
    return code;
  }

  seat(u) { return { id: u.id, name: u.name, skin: u.skin, isBot: false, vip: this.isVip(u), color: u.color, rating: u.rating }; }

  canUseMap(u, mapId) { const m = MAPS[mapId]; return m && (!m.vip || this.isVip(u)); }

  createRoom(id, mapId, opts = {}) {
    const u = this.clients.get(id)?.user;
    if (!u) return;
    if (!this.canUseMap(u, mapId)) mapId = 'uz';
    this.leaveRoom(id);
    const room = { code: this.newCode(), hostId: id, mapId, players: [this.seat(u)], status: 'lobby', game: null,
      quick: !!opts.quick, max: this.isVip(u) ? 6 : 4, botAt: 0, reactAt: {} };
    this.rooms.set(room.code, room);
    this.userRoom.set(id, room.code);
    this.sendRoom(room);
    return room;
  }

  joinRoom(id, code) {
    const u = this.clients.get(id)?.user;
    const room = this.rooms.get(code);
    if (!u) return;
    if (!room) return this.err(id, 'room_not_found');
    if (room.players.some((p) => p.id === id)) return this.sendRoom(room);
    if (room.status !== 'lobby') return this.err(id, 'room_started');
    if (room.players.length >= room.max) return this.err(id, 'room_full');
    this.leaveRoom(id);
    room.players.push(this.seat(u));
    this.userRoom.set(id, code);
    this.sendRoom(room);
  }

  leaveRoom(id) {
    this.queue = this.queue.filter((q) => q.id !== id);
    const code = this.userRoom.get(id);
    this.userRoom.delete(id);
    const room = this.rooms.get(code);
    if (!room) return;
    if (room.status === 'playing') {
      const pi = room.game.idxOf(id);
      if (pi >= 0 && !room.game.players[pi].bankrupt) { room.game.actIdx(pi, 'resign'); }
      if (pi >= 0) room.game.players[pi].connected = false;
      this.afterChange(room);
    } else {
      room.players = room.players.filter((p) => p.id !== id);
    }
    const humans = (room.status === 'playing' ? room.game.players.filter((p) => !p.isBot && this.userRoom.get(p.id) === code)
      : room.players.filter((p) => !p.isBot));
    if (!humans.length) { this.rooms.delete(code); return; }
    if (room.hostId === id) room.hostId = humans[0].id;
    this.sendRoom(room);
  }

  addBot(id) {
    const room = this.rooms.get(this.userRoom.get(id));
    if (!room || room.hostId !== id || room.status !== 'lobby') return;
    if (room.players.length >= room.max) return this.err(id, 'room_full');
    this.pushBot(room);
    this.sendRoom(room);
  }

  pushBot(room) {
    const used = new Set(room.players.map((p) => p.name));
    const name = BOT_NAMES.find((n) => !used.has(n)) || 'Bot';
    room.players.push({ id: 'bot_' + Math.random().toString(36).slice(2, 8), name, skin: 'classic', isBot: true, vip: false, color: null, rating: 1000 });
  }

  kick(id, target) {
    const room = this.rooms.get(this.userRoom.get(id));
    if (!room || room.hostId !== id || room.status !== 'lobby' || target === id) return;
    const p = room.players.find((x) => x.id === target);
    if (!p) return;
    room.players = room.players.filter((x) => x.id !== target);
    if (!p.isBot) { this.userRoom.delete(target); this.send(target, { t: 'room', room: null }); this.err(target, 'kicked'); }
    this.sendRoom(room);
  }

  setMap(id, mapId) {
    const room = this.rooms.get(this.userRoom.get(id));
    const u = this.clients.get(id)?.user;
    if (!room || !u || room.hostId !== id || room.status !== 'lobby') return;
    if (!this.canUseMap(u, mapId)) return this.err(id, 'need_vip');
    room.mapId = mapId;
    this.sendRoom(room);
  }

  joinQueue(id, mapId) {
    const u = this.clients.get(id)?.user;
    if (!u) return;
    if (!this.canUseMap(u, mapId)) mapId = 'uz';
    this.leaveRoom(id);
    this.queue = this.queue.filter((q) => q.id !== id);
    this.queue.push({ id, mapId, at: Date.now() });
    this.send(id, { t: 'queue', on: true, mapId });
  }

  processQueue() {
    const now = Date.now();
    const byMap = {};
    for (const q of this.queue) (byMap[q.mapId] ||= []).push(q);
    for (const [mapId, list] of Object.entries(byMap)) {
      const oldest = now - list[0].at;
      let take = null, bots = 0;
      if (list.length >= 4 || (list.length >= 2 && oldest >= QUICK_WAIT_MS)) take = list.slice(0, 4);
      else if (list.length === 1 && oldest >= QUICK_BOTS_MS) { take = list; bots = 2; }
      if (!take) continue;
      const ids = take.map((q) => q.id);
      this.queue = this.queue.filter((q) => !ids.includes(q.id));
      const room = this.createRoom(ids[0], mapId, { quick: true });
      if (!room) continue;
      for (const pid of ids.slice(1)) {
        const u = this.clients.get(pid)?.user;
        if (u) { room.players.push(this.seat(u)); this.userRoom.set(pid, room.code); }
      }
      for (let i = 0; i < bots; i++) this.pushBot(room);
      for (const pid of ids) this.send(pid, { t: 'queue', on: false });
      this.begin(room);
    }
  }

  startRoom(id) {
    const room = this.rooms.get(this.userRoom.get(id));
    if (!room || room.hostId !== id || room.status !== 'lobby') return;
    if (room.players.length < 2) return this.err(id, 'need_players');
    this.begin(room);
  }

  begin(room) {
    // Ranglar: avval VIP o'yinchilarning sevimli rangi (qo'shilish tartibida), keyin qolganlar
    const taken = new Set();
    const colorOf = new Map();
    for (const p of room.players) {
      if (p.vip && p.color != null && !taken.has(p.color)) { taken.add(p.color); colorOf.set(p.id, p.color); }
    }
    let next = 0;
    for (const p of room.players) {
      if (colorOf.has(p.id)) continue;
      while (taken.has(next)) next++;
      taken.add(next); colorOf.set(p.id, next);
    }
    room.game = new Game({
      mapId: room.mapId,
      players: room.players.map((p) => ({ id: p.id, name: p.name, color: PLAYER_COLORS[colorOf.get(p.id)], skin: p.skin, isBot: p.isBot })),
    });
    room.status = 'playing';
    room.botAt = 0;
    room.rewarded = false;
    this.sendRoom(room);
  }

  rematch(id) {
    const room = this.rooms.get(this.userRoom.get(id));
    if (!room || room.status !== 'over') return;
    room.status = 'lobby';
    room.quick = false;
    room.game = null;
    room.players = room.players.filter((p) => p.isBot || this.userRoom.get(p.id) === room.code);
    if (!room.players.some((p) => p.id === room.hostId)) room.hostId = room.players.find((p) => !p.isBot)?.id;
    room.players = room.players.map((p) => {
      const u = !p.isBot && this.clients.get(p.id)?.user;
      return u ? this.seat(u) : p;
    });
    this.sendRoom(room);
  }

  // ---------- o'yin ----------
  act(id, a, cell) {
    const room = this.rooms.get(this.userRoom.get(id));
    if (!room || room.status !== 'playing') return;
    const r = room.game.act(id, a, cell == null ? undefined : Number(cell));
    if (r.err) this.err(id, r.err);
    this.afterChange(room);
  }

  react(id, e) {
    const room = this.rooms.get(this.userRoom.get(id));
    const u = this.clients.get(id)?.user;
    if (!room || !room.game || !u) return;
    const ok = FREE_REACTIONS.includes(e) || (VIP_REACTIONS.includes(e) && this.isVip(u));
    if (!ok) return this.err(id, 'need_vip');
    const now = Date.now();
    if ((room.reactAt[id] || 0) > now - 1500) return;
    room.reactAt[id] = now;
    const p = room.game.idxOf(id);
    for (const pl of room.game.players) if (!pl.isBot) this.send(pl.id, { t: 'react', p, e });
  }

  afterChange(room) {
    if (!room.game) return;
    const g = room.game;
    // Barcha odamlar bankrot bo'lsa, botlarning o'zaro o'yinini davom ettirmaymiz
    if (g.phase !== 'over' && !g.players.some((p) => !p.isBot && !p.bankrupt)) g.finish('humans');
    const events = room.game.drainEvents();
    this.broadcast(room, events);
    if (room.game.phase === 'over' && !room.rewarded) this.finishRoom(room);
  }

  broadcast(room, events = []) {
    const state = room.game.toPublic();
    const ids = room.game.players.filter((p) => !p.isBot).map((p) => p.id);
    for (const id of ids) if (this.userRoom.get(id) === room.code) this.send(id, { t: 'game', state, events });
  }

  async finishRoom(room) {
    room.rewarded = true;
    room.status = 'over';
    room.overAt = Date.now();
    const g = room.game;
    const n = g.players.length;
    const table = RATING[Math.min(n, 4)];
    const rewards = {};
    for (const r of g.result.ranking) {
      const p = g.players[r.p];
      if (p.isBot) continue;
      const dr = table[Math.min(r.place - 1, table.length - 1)];
      const dd = DIAMONDS[r.place - 1] ?? 5;
      rewards[p.id] = { rating: dr, diamonds: dd };
      try {
        const u = (await this.store.get(p.id)) || null;
        if (!u) continue;
        const win = r.place === 1;
        const streak = win ? u.streak + 1 : 0;
        await this.setUser(p.id, {
          rating: Math.max(0, u.rating + dr), games: u.games + 1, wins: u.wins + (win ? 1 : 0),
          streak, best_streak: Math.max(u.best_streak, streak), diamonds: u.diamonds + dd,
        });
        this.sendMe(p.id);
      } catch (e) { console.error('[reward]', e.message); }
    }
    g.result.rewards = rewards;
    this.sendRoom(room);
  }

  roomPublic(room) {
    return {
      code: room.code, hostId: room.hostId, mapId: room.mapId, status: room.status, quick: room.quick, max: room.max,
      players: room.players.map((p) => ({ id: p.id, name: p.name, isBot: p.isBot, vip: p.vip, rating: p.rating, skin: p.skin })),
    };
  }

  sendRoom(room) {
    const pub = this.roomPublic(room);
    const ids = new Set(room.players.filter((p) => !p.isBot).map((p) => p.id));
    if (room.game) room.game.players.forEach((p) => !p.isBot && ids.add(p.id));
    for (const id of ids) {
      if (this.userRoom.get(id) !== room.code) continue;
      this.send(id, { t: 'room', room: pub });
      if (room.game) this.send(id, { t: 'game', state: room.game.toPublic(), events: [] });
    }
  }

  loop() {
    try {
      this.processQueue();
      const now = Date.now();
      for (const room of this.rooms.values()) {
        if (room.status !== 'playing') continue;
        const g = room.game;
        let changed = g.tick();
        const cur = g.cur;
        if (g.phase !== 'over' && (cur.isBot || cur.auto)) {
          if (!room.botAt) room.botAt = now + (cur.auto && !cur.isBot ? 600 : BOT_DELAY_MS);
          else if (now >= room.botAt) { g.autoAct(g.turn); room.botAt = 0; changed = true; }
        } else room.botAt = 0;
        if (changed) this.afterChange(room);
        // Hamma odamlar chiqib ketgan bo'lsa xonani o'chiramiz
        if (!g.players.some((p) => !p.isBot && this.userRoom.get(p.id) === room.code)) this.rooms.delete(room.code);
      }
      // Tugagan, 30 daqiqa turgan xonalarni tozalash
      for (const [code, room] of this.rooms) {
        if (room.status === 'over' && room.overAt && Date.now() - room.overAt > 30 * 60_000) {
          for (const p of room.players) if (this.userRoom.get(p.id) === code) this.userRoom.delete(p.id);
          this.rooms.delete(code);
        }
      }
    } catch (e) {
      console.error('[loop]', e);
    }
  }

  stats() { return { online: this.clients.size, rooms: this.rooms.size, queue: this.queue.length }; }
}
