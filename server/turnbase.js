// Navbatli o'yinlar uchun umumiy asos (Nardi, Shashka, Shaxmat, Uno, Viktorina, Mafia).
// TableHub shu interfeysni kutadi: players, phase, winner, deadline, idxOf, resign, drain, eventsFor, view, waitingFor, botAct, tick.
export class TurnBase {
  constructor({ players, rnd = Math.random, now = Date.now }, extra = () => ({})) {
    this.rnd = rnd; this.now = now;
    this.players = players.map((p, i) => ({ id: p.id, name: p.name, isBot: !!p.isBot, vip: !!p.vip, level: p.level || 'normal', skin: p.skin || 'classic',
      out: false, place: 0, timeouts: 0, auto: false, connected: true, resigned: false, ...extra(p, i) }));
    this.phase = 'play';
    this.winner = null;
    this.events = []; this.seq = 0;
    this.deadline = this.now() + 30_000;
  }
  emit(e) { this.events.push({ ...e, n: ++this.seq }); }
  drain() { const e = this.events; this.events = []; return e; }
  idxOf(id) { return this.players.findIndex((p) => p.id === id); }
  alive() { return this.players.map((_, i) => i).filter((i) => !this.players[i].out); }
  nextAlive(i, dir = 1) { const n = this.players.length; for (let k = 1; k <= n; k++) { const j = (((i + dir * k) % n) + n) % n; if (!this.players[j].out) return j; } return i; }
  eventsFor(i, events) { return events; }
  // o'rinlar: g'olib 1, qolganlar score() bo'yicha, taslim bo'lganlar oxirida
  finish(winner, score = () => 0) {
    if (this.phase === 'over') return;
    this.phase = 'over';
    this.winner = winner;
    const idx = this.players.map((_, i) => i);
    const rest = idx.filter((i) => i !== winner && !this.players[i].resigned).sort((a, b) => score(b) - score(a));
    if (winner != null) this.players[winner].place = 1;
    rest.forEach((i, k) => { this.players[i].place = (winner != null ? 2 : 1) + k; });
    let last = this.players.length;
    for (const i of idx.filter((k) => this.players[k].resigned)) this.players[i].place = last--;
    this.emit({ k: 'over', winner });
  }
  // navbat vaqti tugasa: 2 marta — avto rejim (bot o'ynaydi)
  timeoutOf(pi) {
    const p = this.players[pi];
    if (!p || p.isBot || p.auto) return;
    p.timeouts++;
    if (p.timeouts >= (this.autoAfter || 2)) { p.auto = true; this.emit({ k: 'auto', p: pi }); }
  }
  pubPlayers(extra = () => ({})) {
    return this.players.map((p, i) => ({ id: p.id, name: p.name, isBot: p.isBot, vip: p.vip, skin: p.skin, out: p.out, place: p.place, auto: p.auto,
      connected: p.connected, resigned: p.resigned, ...extra(p, i) }));
  }
}
