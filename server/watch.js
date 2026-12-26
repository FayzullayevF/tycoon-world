// Turnir o'yinlarini tomosha qilish. O'yinda qatnashmagan odam o'yin havolasini ochsa, tomoshabin bo'lib kiradi:
// o'yin holatini ko'radi (birorta o'yinchining qo'li/kemalari ko'rsatilmaydi), harakat qila olmaydi.
// Tomoshabinlar soni o'yinchilarga ham, tomoshabinlarga ham ko'rinadi (watchN).
import { GAMES2 } from './games2.js';
const MSG = { durak: ['dkRoom', 'dkGame'], sea: ['seaRoom', 'seaGame'], boom: ['bmRoom', 'bmGame'], caravan: ['cvRoom', 'cvGame'], tycoon: ['room', 'game'], ...Object.fromEntries(GAMES2.map((g) => [g.key, [g.prefix + 'Room', g.prefix + 'Game']])) };

// o'yinchi 0 nuqtai nazaridan, lekin yashirin narsalarsiz
export function spectatorView(key, g) {
  const v = g.view(0);
  v.spectator = true;
  if (key === 'durak' || key === 'boom') { v.hand = []; v.peek = null; v.known = null; }
  if (key === 'caravan') { v.movable = []; v.canReroll = false; v.rerolls = 0; }
  if (key === 'sea') { v.myShips = []; }
  // yangi o'yinlar: tomoshabin hech narsa bosa olmaydi va yashirin ma'lumot ko'rmaydi
  for (const k of ['moves', 'movable', 'hand', 'playable', 'role', 'mates', 'checks', 'canRoll', 'canBear']) if (k in v) v[k] = Array.isArray(v[k]) ? [] : null;
  return v;
}

export class Watchers {
  constructor(hub) {
    this.hub = hub;
    this.by = new Map(); // xona kodi -> Set(id)
    this.of = new Map(); // id -> { key, code }
  }
  keyOf(H) { return H === this.hub ? 'tycoon' : ['durak', 'sea', 'boom', 'caravan', ...GAMES2.map((g) => g.key)].find((k) => this.hub[k] === H); }
  hubOf(key) { return key === 'tycoon' ? this.hub : this.hub[key]; }
  ids(code) { return [...(this.by.get(code) || [])].filter((id) => this.hub.clients.has(id)); }
  count(code) { return this.ids(code).length; }

  // hub'lar join() ichida chaqiradi: o'yinchi emas, turnir xonasi — tomoshabin
  add(H, r, id) {
    const key = this.keyOf(H);
    if (!key) return;
    this.remove(id, true);
    this.hub.exitGames?.(id);
    if (!this.by.has(r.code)) this.by.set(r.code, new Set());
    this.by.get(r.code).add(id);
    this.of.set(id, { key, code: r.code });
    this.hub.send(id, { t: 'spectate', on: true, game: key, code: r.code, note: r.group?.tour?.note || '' });
    this.sendRoomTo(key, r, [id]);
    this.counts(r);
  }
  remove(id, silent = false) {
    const w = this.of.get(id);
    if (!w) return;
    this.of.delete(id);
    const set = this.by.get(w.code);
    set?.delete(id);
    if (set && !set.size) this.by.delete(w.code);
    if (!silent) {
      this.hub.send(id, { t: MSG[w.key][0], room: null });
      this.hub.send(id, { t: 'spectate', on: false });
    }
    const H = this.hubOf(w.key);
    const r = H?.rooms.get(w.code);
    if (r) this.counts(r);
  }
  // xona holati tomoshabinlarga
  room(r, msg) { for (const id of this.ids(r.code)) this.hub.send(id, msg); }
  game(H, r, events = []) {
    const ids = this.ids(r.code);
    if (!ids.length || !r.game) return;
    const key = this.keyOf(H);
    let state, ev = events;
    if (key === 'tycoon') state = r.game.toPublic();
    else {
      state = spectatorView(key, r.game);
      if (key === 'sea') ev = events.map((e) => H.filterEvent(e, 0));
      else if (r.game.eventsFor) ev = r.game.eventsFor(0, events);
    }
    for (const id of ids) this.hub.send(id, { t: MSG[key][1], state, events: ev });
  }
  sendRoomTo(key, r, ids) {
    const H = this.hubOf(key);
    if (key === 'tycoon') {
      const pub = H.roomPublic(r);
      for (const id of ids) { this.hub.send(id, { t: 'room', room: pub }); if (r.game) this.hub.send(id, { t: 'game', state: r.game.toPublic(), events: [] }); }
      return;
    }
    const pub = H.roomPublic(r);
    for (const id of ids) this.hub.send(id, { t: MSG[key][0], room: pub });
    if (r.game) {
      const state = spectatorView(key, r.game);
      for (const id of ids) this.hub.send(id, { t: MSG[key][1], state, events: [] });
    }
  }
  // tomoshabinlar soni — o'yinchilarga va tomoshabinlarga
  counts(r) {
    const n = this.count(r.code);
    const to = new Set(this.ids(r.code));
    for (const p of r.players) if (!p.isBot) to.add(p.id);
    for (const id of to) if (this.hub.clients.has(id)) this.hub.send(id, { t: 'watchN', code: r.code, n });
  }
  onDisconnect(id) { this.remove(id, true); }
}
