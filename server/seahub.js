// Dengiz Jangi+ xonalari: bot bilan, tezkor (onlayn), do'st bilan (kod orqali). Olmos va VIP — umumiy profil.
import { SeaGame, SEA_SKINS, SEA_ITEMS, POWERS, PLACE_MS } from './sea.js';
import { pay } from './prices.js';

const BOT_NAMES = ['Kapitan Jek', 'Admiral Nur', 'Dengizchi Bek', 'Kapitan Olim', 'Bosun Ray', 'Kapitan Zara'];
const QUICK_BOT_MS = 10_000;  // tezkor o'yinda raqib topilmasa bot qo'shiladi
const BOT_THINK_MS = Number(process.env.SEA_BOT_MS || 900); // testlarda tezlashtiriladi
const REWARD = { humanWin: 15, humanLose: 3, botWin: { easy: 4, normal: 6, hard: 10 }, botLose: 1 };
// Reyting: odamga qarshi g'alaba +100 / mag'lubiyat −50; botga qarshi daraja bo'yicha
export const RATING_DELTA = { human: [100, -50], hard: [100, -50], normal: [50, -25], easy: [20, -10] };

export function seaProfile(u, vip) {
  const s = (u.meta || {}).sea || {};
  const skins = s.skins || [];
  let skin = s.skin || (vip ? 'gold' : 'classic');
  if (!seaOwns(skins, vip, skin)) skin = 'classic';
  return {
    rating: s.rating ?? 1000, games: s.games || 0, wins: s.wins || 0, streak: s.streak || 0, botWins: s.botWins || 0,
    skin, skins, inv: { bomb: 0, radar: 0, torpedo: 0, ...(s.inv || {}) },
  };
}
const seaOwns = (skins, vip, id) => {
  const it = SEA_SKINS.find((x) => x.id === id);
  if (!it) return false;
  if (it.price === 0 && !it.vip && !it.stars) return true;
  if (it.vip && vip) return true;
  return skins.includes(id);
};

export class SeaHub {
  constructor(hub) {
    this.hub = hub;
    this.rooms = new Map();
    this.userRoom = new Map();
    this.queue = [];
  }

  send(id, m) { this.hub.send(id, m); }
  err(id, c) { this.hub.err(id, c); }
  user(id) { return this.hub.clients.get(id)?.user; }

  newCode() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c;
    do { c = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (this.hub.codeTaken(c));
    return c;
  }

  seat(u) {
    const vip = this.hub.isVip(u);
    const pr = seaProfile(u, vip);
    return { id: u.id, name: u.name, vip, skin: pr.skin, rating: pr.rating, photo_url: u.photo_url, isBot: false };
  }
  botSeat(level = 'normal') {
    return { id: 'seabot_' + Math.random().toString(36).slice(2, 8), name: BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)], isBot: true, vip: false,
      skin: ['classic', 'pirate', 'arctic'][Math.floor(Math.random() * 3)], rating: 1000, level };
  }

  roomPublic(r) {
    return { code: r.code, hostId: r.hostId, status: r.status, quick: r.quick, bot: r.bot || null,
      players: r.players.map((p) => ({ id: p.id, name: p.name, vip: p.vip, isBot: p.isBot, rating: p.rating, photo_url: p.photo_url, skin: p.skin })) };
  }
  sendRoom(r) {
    const pub = this.roomPublic(r);
    for (const p of r.players) if (!p.isBot && this.userRoom.get(p.id) === r.code) this.send(p.id, { t: 'seaRoom', room: pub });
    this.hub.watch.room(r, { t: 'seaRoom', room: pub });
  }
  sendGame(r, events = []) {
    const g = r.game;
    g.players.forEach((p, i) => {
      if (!p.isBot && this.userRoom.get(p.id) === r.code) this.send(p.id, { t: 'seaGame', state: g.view(i), events: events.map((e) => this.filterEvent(e, i)) });
    });
    this.hub.watch.game(this, r, events);
  }
  // Raqib radari nimani topganini ko'rsatmaymiz
  filterEvent(e, i) { return e.k === 'radar' && e.p !== i ? { k: 'radar', p: e.p, x: e.x, y: e.y, n: e.n } : e; }

  // ---------- xabarlar ----------
  async handle(id, msg) {
    const u = this.user(id);
    if (!u) return;
    switch (msg.t) {
      case 'seaBot': return this.startBot(id, ['easy', 'normal', 'hard'].includes(msg.level) ? msg.level : 'normal');
      case 'seaQuick': return this.joinQueue(id);
      case 'seaCancel': this.queue = this.queue.filter((q) => q.id !== id); return this.send(id, { t: 'seaQueue', on: false });
      case 'seaCreate': return this.create(id);
      case 'seaJoin': return this.join(id, String(msg.code || '').toUpperCase().trim());
      case 'seaLeave': this.leave(id); return this.send(id, { t: 'seaRoom', room: null });
      case 'seaStart': {
        const r = this.roomOf(id);
        if (!r || r.hostId !== id || r.status !== 'lobby' || r.players.length !== 2) return;
        return this.begin(r);
      }
      case 'seaAddBot': {
        const r = this.roomOf(id);
        if (!r || r.hostId !== id || r.status !== 'lobby' || r.players.length >= 2) return;
        r.players.push(this.botSeat('normal'));
        return this.begin(r);
      }
      case 'seaRematch': return this.rematch(id);
      case 'seaFleet': case 'seaShuffle': case 'seaReady': case 'seaFire': case 'seaPower': case 'seaResign':
        return this.act(id, msg);
      case 'seaBuy': return this.buy(id, String(msg.id || ''), msg.cur === 'r' ? 'r' : 'g');
      case 'seaSkin': return this.setSkin(id, String(msg.id || ''));
      case 'seaReact': {
        const r = this.roomOf(id);
        if (!r || !r.game) return;
        const e = String(msg.e || '').slice(0, 8);
        if (!['👍', '😂', '😮', '😡', '🔥', '🏴‍☠️', '⚓', '💥'].includes(e)) return;
        const now = Date.now();
        if (now - (r.reactAt[id] || 0) < 1500) return;
        r.reactAt[id] = now;
        const p = r.game.idxOf(id);
        for (const pl of r.game.players) if (!pl.isBot) this.send(pl.id, { t: 'seaReact', p, e });
        return;
      }
      default: return;
    }
  }

  roomOf(id) { return this.rooms.get(this.userRoom.get(id)); }

  // O'yinchi bir vaqtda faqat bitta joyda: Tycoon xonasidan ham chiqaramiz
  enter(id) {
    this.leave(id);
    this.queue = this.queue.filter((q) => q.id !== id);
    this.hub.exitGames(id, this);
  }

  // Tycoon o'yiniga o'tilganda dengiz xonasi/navbatidan chiqarish
  exit(id) {
    const was = this.userRoom.has(id) || this.queue.some((q) => q.id === id);
    this.queue = this.queue.filter((q) => q.id !== id);
    this.leave(id);
    if (was) { this.send(id, { t: 'seaRoom', room: null }); this.send(id, { t: 'seaQueue', on: false }); }
  }

  newRoom(hostId, extra = {}) {
    const r = { code: this.newCode(), hostId, players: [], status: 'lobby', game: null, quick: false, bot: null, createdAt: Date.now(), reactAt: {}, botAt: 0, ...extra };
    this.rooms.set(r.code, r);
    return r;
  }

  startBot(id, level) {
    const u = this.user(id);
    this.enter(id);
    const r = this.newRoom(id, { bot: level });
    r.players.push(this.seat(u), this.botSeat(level));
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
    if (r.players.length >= 2) return this.err(id, 'room_full');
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
    this.send(id, { t: 'seaQueue', on: true });
    this.processQueue();
  }

  processQueue() {
    this.queue = this.queue.filter((q) => this.hub.clients.has(q.id));
    while (this.queue.length >= 2) {
      const [a, b] = this.queue.splice(0, 2);
      const r = this.newRoom(a.id, { quick: true });
      for (const q of [a, b]) { r.players.push(this.seat(this.user(q.id))); this.userRoom.set(q.id, r.code); this.send(q.id, { t: 'seaQueue', on: false }); }
      this.begin(r);
    }
    const now = Date.now();
    for (const q of [...this.queue]) {
      if (now - q.at < QUICK_BOT_MS) continue;
      this.queue = this.queue.filter((x) => x !== q);
      const r = this.newRoom(q.id, { quick: true, bot: 'normal', hiddenBot: true });
      r.players.push(this.seat(this.user(q.id)), this.botSeat('normal'));
      this.userRoom.set(q.id, r.code);
      this.send(q.id, { t: 'seaQueue', on: false });
      this.begin(r);
    }
  }

  begin(r) {
    r.status = 'playing';
    r.startedAt = Date.now();
    r.rewarded = false;
    r.game = new SeaGame({
      players: r.players.map((p) => {
        const u = !p.isBot && this.user(p.id);
        const vip = p.vip;
        let powers = { bomb: 0, radar: 1, torpedo: 0 };   // har kimga 1 ta bepul radar
        if (vip) powers.bomb += 1;                         // VIP: +1 bepul bomba
        const paid = {};
        if (u) {
          const inv = seaProfile(u, vip).inv;
          for (const k of POWERS) { const add = Math.min(2, inv[k] || 0); powers[k] += add; paid[k] = add; }
        } else powers = { bomb: 1, radar: 1, torpedo: 1 };
        return { id: p.id, name: p.name, isBot: p.isBot, vip, skin: p.skin, level: p.level, powers, paid };
      }),
      placeMs: PLACE_MS,
    });
    this.sendRoom(r);
    this.sendGame(r, r.game.drain());
  }

  async act(id, msg) {
    const r = this.roomOf(id);
    if (!r || !r.game) return;
    const g = r.game;
    const pi = g.idxOf(id);
    if (pi < 0) return;
    const p = g.players[pi];
    if (msg.t !== 'seaResign') { p.timeouts = 0; if (p.auto) { p.auto = false; } }
    let res;
    switch (msg.t) {
      case 'seaFleet': res = g.setFleet(pi, msg.ships); break;
      case 'seaShuffle': res = g.shuffle(pi); break;
      case 'seaReady': res = g.ready(pi, msg.ships); break;
      case 'seaFire': res = g.fire(pi, msg.x, msg.y); break;
      case 'seaPower': {
        const before = g.players[pi].powers[msg.p];
        res = g.power(pi, msg.p, msg.x, msg.y);
        if (res.ok && before != null) await this.consumePower(id, r, pi, msg.p);
        break;
      }
      case 'seaResign': res = g.resign(pi); break;
      default: return;
    }
    if (res?.err) this.err(id, res.err);
    this.afterChange(r);
  }

  // Bepul kuchlar avval ishlatiladi; keyin inventardan (do'kondan olingan) ayiriladi
  async consumePower(id, r, pi, type) {
    const g = r.game;
    const P = g.players[pi];
    const paidLeft = P.paid[type] || 0;
    if (!paidLeft) return;
    // qolgan kuchlar soni to'langanlar sonidan kam bo'lsa — to'langanidan biri sarflangan
    if (P.powers[type] < paidLeft) {
      P.paid[type] = paidLeft - 1;
      const u = this.user(id);
      if (!u) return;
      const meta = { ...(u.meta || {}) };
      const sea = { ...(meta.sea || {}) };
      sea.inv = { ...(sea.inv || {}) };
      sea.inv[type] = Math.max(0, (sea.inv[type] || 0) - 1);
      meta.sea = sea;
      await this.hub.setUser(id, { meta });
      this.hub.sendMe(id);
    }
  }

  afterChange(r) {
    const g = r.game;
    if (!g) return;
    const ev = g.drain();
    if (ev.length || true) this.sendGame(r, ev);
    if (g.phase === 'over' && !r.rewarded) this.finish(r).catch((e) => console.error('[sea finish]', e));
  }

  async finish(r) {
    r.rewarded = true;
    r.status = 'over';
    r.overAt = Date.now();
    const g = r.game;
    const vsBot = g.players.some((p) => p.isBot);
    const rewards = {};
    this.hub.recordPlay('sea', r, g.players.map((p, i) => ({ id: p.id, name: p.name, bot: !!p.isBot, win: g.winner === i, lose: g.winner != null && g.winner !== i })), { info: { bot: r.bot || null } });
    for (let i = 0; i < 2; i++) {
      const p = g.players[i];
      if (p.isBot) continue;
      const win = g.winner === i;
      const u = await this.hub.store.get(p.id);
      if (!u) continue;
      const vip = this.hub.isVip(u);
      let dd = vsBot ? (win ? REWARD.botWin[r.bot || 'normal'] : REWARD.botLose) : (win ? REWARD.humanWin : REWARD.humanLose);
      if (vip) dd = Math.round(dd * 1.5);
      // resign bilan erta tugagan o'yinda yutqazgan hech narsa olmaydi
      if (!win && g.reason === 'resign') dd = 0;
      const rd = RATING_DELTA[vsBot ? (r.bot || 'normal') : 'human'];
      const dr = win ? rd[0] : rd[1];
      const meta = { ...(u.meta || {}) };
      const sea = { ...(meta.sea || {}) };
      sea.games = (sea.games || 0) + 1;
      if (win) sea.wins = (sea.wins || 0) + 1;
      if (win && vsBot) sea.botWins = (sea.botWins || 0) + 1;
      sea.streak = win ? (sea.streak || 0) + 1 : 0;
      sea.rating = Math.max(0, (sea.rating ?? 1000) + dr);
      meta.sea = sea;
      await this.hub.setUser(p.id, { meta });
      await this.hub.giveBadges(p.id, null).catch(() => {});
      if (dd) await this.hub.addDiamonds(p.id, dd);
      rewards[p.id] = { diamonds: dd, rating: dr, win };
      this.hub.sendMe(p.id);
    }
    for (const p of g.players) if (!p.isBot) this.send(p.id, { t: 'seaRewards', rewards: rewards[p.id] || null, code: r.code });
    this.sendRoom(r);
  }

  rematch(id) {
    const r = this.roomOf(id);
    if (!r || r.status !== 'over') return;
    // botli o'yin — darhol qayta; odamlar bilan — ikkalasi ham "Qayta" bossa
    if (r.players.some((p) => p.isBot)) {
      const bot = r.players.find((p) => p.isBot);
      r.players = [this.seat(this.user(id)), bot];
      return this.begin(r);
    }
    r.again = r.again || new Set();
    r.again.add(id);
    const humans = r.players.filter((p) => !p.isBot && this.userRoom.get(p.id) === r.code);
    for (const p of humans) this.send(p.id, { t: 'seaAgain', ids: [...r.again] });
    if (humans.length === 2 && humans.every((p) => r.again.has(p.id))) {
      r.again = null;
      r.players = humans.map((p) => this.seat(this.user(p.id)));
      this.begin(r);
    }
  }

  // ---------- do'kon ----------
  async buy(id, itemId, cur) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const meta = { ...(u.meta || {}) };
    const sea = { ...(meta.sea || {}) };
    const skin = SEA_SKINS.find((s) => s.id === itemId);
    const item = SEA_ITEMS.find((s) => s.id === itemId);
    if (skin) {
      if (skin.vip && vip) return;
      if (skin.stars) return this.err(id, 'sea_stars');
      if (seaOwns(sea.skins || [], vip, itemId)) return;
      const pr = pay(u, skin, cur); if (pr.err) return this.err(id, pr.err);
      sea.skins = [...(sea.skins || []), itemId];
      sea.skin = itemId;
      meta.sea = sea;
      await this.hub.setUser(id, { meta, ...pr.fields });
    } else if (item) {
      if (u.diamonds < item.price) return this.err(id, 'no_diamonds');
      const key = item.power || item.id;
      sea.inv = { ...(sea.inv || {}) };
      sea.inv[key] = (sea.inv[key] || 0) + item.n;
      meta.sea = sea;
      await this.hub.setUser(id, { meta, diamonds: u.diamonds - item.price });
    } else return;
    this.send(id, { t: 'seaBought', id: itemId });
    this.hub.sendMe(id);
  }

  async setSkin(id, skinId) {
    const u = this.user(id);
    if (!u) return;
    const vip = this.hub.isVip(u);
    const meta = { ...(u.meta || {}) };
    const sea = { ...(meta.sea || {}) };
    if (!seaOwns(sea.skins || [], vip, skinId)) return this.err(id, SEA_SKINS.find((s) => s.id === skinId)?.vip ? 'need_vip' : 'no_diamonds');
    sea.skin = skinId;
    meta.sea = sea;
    await this.hub.setUser(id, { meta });
    this.hub.sendMe(id);
  }

  // ---------- ulanish ----------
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
        if (g.phase === 'battle') {
          const cur = g.players[g.turn];
          if (cur.isBot || cur.auto) {
            if (!r.botAt) r.botAt = now + (cur.isBot ? BOT_THINK_MS + Math.random() * BOT_THINK_MS * 0.8 : Math.min(500, BOT_THINK_MS));
            else if (now >= r.botAt) { g.botMove(g.turn); r.botAt = 0; changed = true; }
          } else r.botAt = 0;
        }
        if (changed) this.afterChange(r);
        if (!g.players.some((p) => !p.isBot && this.userRoom.get(p.id) === code) && g.phase !== 'over') { g.finish(1 - g.players.findIndex((p) => !p.isBot), 'left'); this.afterChange(r); }
      }
      if (r.status === 'over' && now - (r.overAt || now) > 20 * 60_000) {
        for (const p of r.players) if (this.userRoom.get(p.id) === code) this.userRoom.delete(p.id);
        this.rooms.delete(code);
      } else if (r.status === 'lobby' && now - r.createdAt > 2 * 3600_000) {
        for (const p of r.players) if (this.userRoom.get(p.id) === code) { this.userRoom.delete(p.id); this.send(p.id, { t: 'seaRoom', room: null }); }
        this.rooms.delete(code);
      } else if (!r.players.some((p) => !p.isBot && this.userRoom.get(p.id) === code)) this.rooms.delete(code);
    }
  }

  liveCount() { return [...this.rooms.values()].filter((r) => r.status === 'playing').length; }
}
