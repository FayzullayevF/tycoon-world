// Ludo 2 (Karvon) — 2–4 o'yinchi, har birida 4 ta tuya. Zar tashlanadi, tuyalar sahro yo'li bo'ylab yuradi va karvonsaroyga kiradi.
// Yo'l — 11×11 maydon chetidagi 40 katak. Har bir o'yinchining tuyasi o'z boshlanish katagidan chiqadi,
// 38 qadam yurib, o'z yo'lagiga (4 katak) burilad va markazdagi karvonsaroyga (43-qadam) aniq son bilan kiradi.
// Qoidalar: tuyani chiqarish uchun 6 kerak; 6 tushsa yana tashlanadi; raqib tuyasi ustiga tushsangiz — u bazaga qaytadi
// (vohalar va boshlanish kataklari xavfsiz) va yana tashlaysiz. Hamma tuyasini birinchi kiritgan — g'olib.

export const TRACK = 40;
export const LANE = 4;
export const HOME = TRACK - 2 + LANE + 1; // 43 — karvonsaroy
export const CAMELS = 4;
export const AUTO_MS = Number(process.env.CV_AUTO_MS || 900); // yagona variant bo'lsa — shuncha vaqtdan keyin o'zi yuradi
export const ROLL_MS = 15_000;
export const MOVE_MS = 20_000;
// o'tirish joylari: 2 kishi — qarama-qarshi, 3 — 0,1,2, 4 — hammasi
export const SEATS = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
export const startOf = (seat) => seat * 10 + 7;
export const OASES = [2, 12, 22, 32];
export const SAFE = new Set([...OASES, 7, 17, 27, 37]);

export class CaravanGame {
  /** players: [{id,name,isBot,vip,level,skin, rerolls}] */
  constructor({ players, rnd = Math.random, now = Date.now }) {
    this.rnd = rnd; this.now = now;
    const seats = SEATS[players.length] || SEATS[4];
    this.players = players.map((p, i) => ({ id: p.id, name: p.name, isBot: !!p.isBot, vip: !!p.vip, level: p.level || 'normal', skin: p.skin || 'classic', die: p.die || 'classic',
      seat: seats[i], camels: Array(CAMELS).fill(-1), rerolls: p.rerolls || 0, out: false, place: 0, timeouts: 0, auto: false, connected: true, home: 0 }));
    this.cur = Math.floor(rnd() * this.players.length);
    this.phase = 'roll'; // roll | move | over
    this.die = null;
    this.sixes = 0;
    this.lastRoll = null;
    this.winner = null;
    this.events = []; this.seq = 0;
    this.deadline = this.now() + ROLL_MS;
  }

  emit(e) { this.events.push({ ...e, n: ++this.seq }); }
  drain() { const e = this.events; this.events = []; return e; }
  idxOf(id) { return this.players.findIndex((p) => p.id === id); }
  alive() { return this.players.map((_, i) => i).filter((i) => !this.players[i].out); }
  nextAlive(i) { const n = this.players.length; for (let k = 1; k <= n; k++) { const j = (i + k) % n; if (!this.players[j].out) return j; } return i; }
  // tuyaning yo'ldagi mutlaq katagi (yo'lakda va bazada — null)
  abs(p, pos) { return pos >= 0 && pos <= TRACK - 2 ? (startOf(p.seat) + pos) % TRACK : null; }

  // shu zar bilan qaysi tuyalar yura oladi
  movable(pi, die = this.die) {
    const p = this.players[pi];
    const out = [];
    p.camels.forEach((pos, ci) => {
      if (pos >= HOME) return;
      if (pos < 0) { if (die === 6) out.push(ci); return; }
      if (pos + die > HOME) return;
      out.push(ci); // o'z tuyalari bir katakda tura oladi (haqiqiy Ludo kabi) — 6 tushsa bazadan istalgancha chiqariladi
    });
    return out;
  }

  roll(pi, forced) {
    if (this.phase !== 'roll' || pi !== this.cur) return { err: 'not_your_turn' };
    const d = forced || 1 + Math.floor(this.rnd() * 6);
    this.die = d;
    this.lastRoll = { p: pi, d };
    this.emit({ k: 'roll', p: pi, d });
    if (d === 6) this.sixes++; else this.sixes = 0;
    if (this.sixes >= 3) { this.emit({ k: 'three6', p: pi }); this.sixes = 0; return this.next(), { ok: true }; }
    const mv = this.movable(pi);
    if (!mv.length) {
      this.emit({ k: 'nomove', p: pi });
      // harakat yo'q — 6 bo'lsa ham navbat o'tadi
      this.sixes = 0;
      this.next();
      return { ok: true };
    }
    this.phase = 'move';
    this.deadline = this.now() + MOVE_MS;
    this.autoPick = null;
    // tanlov yo'q: yagona tuya yoki hamma variant bir xil (masalan, bazadagi tuyalardan birini chiqarish) — o'zi yuradi
    const p = this.players[pi];
    if (!p.isBot && new Set(mv.map((ci) => p.camels[ci])).size === 1) { this.autoPick = mv[0]; this.deadline = this.now() + AUTO_MS; }
    return { ok: true };
  }

  // qo'shimcha zar (do'kondan / VIP): oxirgi tashlangan zarni bekor qilib, qaytadan tashlash
  reroll(pi) {
    const p = this.players[pi];
    if (pi !== this.cur || this.phase !== 'move' || p.rerolls <= 0 || this.usedReroll) return { err: 'cv_no_reroll' };
    p.rerolls--;
    this.usedReroll = true;
    this.autoPick = null;
    if (this.die === 6) this.sixes = Math.max(0, this.sixes - 1);
    this.phase = 'roll';
    this.emit({ k: 'reroll', p: pi });
    return this.roll(pi);
  }

  move(pi, ci) {
    if (this.phase !== 'move' || pi !== this.cur) return { err: 'not_your_turn' };
    ci = Number(ci);
    if (!this.movable(pi).includes(ci)) return { err: 'cv_cant_move' };
    this.autoPick = null;
    const p = this.players[pi];
    const from = p.camels[ci];
    const to = from < 0 ? 0 : from + this.die;
    p.camels[ci] = to;
    let captured = null;
    const a = this.abs(p, to);
    if (a != null && !SAFE.has(a)) {
      this.players.forEach((o, oi) => {
        if (oi === pi || o.out) return;
        o.camels.forEach((q, k) => { if (this.abs(o, q) === a) { o.camels[k] = -1; captured = { p: oi, c: k }; } });
      });
    }
    this.emit({ k: 'move', p: pi, c: ci, from, to, cap: captured });
    let extra = this.die === 6;
    if (captured) { extra = true; this.emit({ k: 'capture', p: pi, victim: captured.p }); }
    if (to >= HOME) {
      p.home = p.camels.filter((q) => q >= HOME).length;
      this.emit({ k: 'home', p: pi, n: p.home });
      if (p.home >= CAMELS) return this.finish(pi), { ok: true };
      extra = true; // karvonsaroyga kirgan tuya — yana bir tashlash
    }
    if (extra) { this.phase = 'roll'; this.die = null; this.usedReroll = false; this.deadline = this.now() + ROLL_MS; this.emit({ k: 'again', p: pi }); }
    else this.next();
    return { ok: true };
  }

  next() {
    this.autoPick = null;
    this.sixes = 0;
    this.die = null;
    this.usedReroll = false;
    this.cur = this.nextAlive(this.cur);
    this.phase = 'roll';
    this.deadline = this.now() + ROLL_MS;
    this.emit({ k: 'turn', p: this.cur });
  }

  progress(p) { return p.camels.reduce((s, q) => s + (q < 0 ? 0 : q + 1), 0); }
  finish(winner) {
    this.phase = 'over';
    this.winner = winner;
    // qolganlar: karvonsaroyga kirgan tuyalar soni, keyin yurgan masofa bo'yicha
    const rest = this.players.map((_, i) => i).filter((i) => i !== winner && !this.players[i].resigned)
      .sort((a, b) => this.players[b].home - this.players[a].home || this.progress(this.players[b]) - this.progress(this.players[a]));
    if (winner != null) this.players[winner].place = 1;
    rest.forEach((i, k) => { this.players[i].place = (winner != null ? 2 : 1) + k; });
    let last = this.players.length;
    for (const i of this.players.map((_, k) => k).filter((k) => this.players[k].resigned)) this.players[i].place = last--;
    this.emit({ k: 'over', winner });
  }
  resign(pi) {
    const p = this.players[pi];
    if (!p || p.out || this.phase === 'over') return { err: 'bad' };
    p.resigned = true; p.out = true;
    p.camels = p.camels.map(() => -1);
    this.emit({ k: 'resign', p: pi });
    const left = this.alive();
    if (left.length <= 1) { this.finish(left[0] ?? null); return { ok: true }; }
    if (this.cur === pi) this.next();
    return { ok: true };
  }

  waitingFor() { return this.phase === 'over' ? [] : [this.cur]; }

  tick() {
    if (this.phase === 'over' || this.now() < this.deadline) return false;
    if (this.phase === 'move' && this.autoPick != null) { this.move(this.cur, this.autoPick); return true; }
    const p = this.players[this.cur];
    if (!p.isBot && !p.auto) { p.timeouts++; if (p.timeouts >= (this.autoAfter || 2)) { p.auto = true; this.emit({ k: 'auto', p: this.cur }); } }
    if (this.phase === 'roll') this.roll(this.cur);
    else this.move(this.cur, this.bestMove(this.cur, 'normal'));
    return true;
  }

  // bot uchun eng yaxshi yurish
  bestMove(pi, lvl) {
    const mv = this.movable(pi);
    if (!mv.length) return null;
    if (lvl === 'easy') return mv[Math.floor(this.rnd() * mv.length)];
    const p = this.players[pi];
    const danger = (absCell) => {
      if (absCell == null || SAFE.has(absCell)) return 0;
      let d = 0;
      this.players.forEach((o, oi) => {
        if (oi === pi || o.out) return;
        o.camels.forEach((q) => { const oa = this.abs(o, q); if (oa == null) return; const dist = (absCell - oa + TRACK) % TRACK; if (dist >= 1 && dist <= 6) d++; });
      });
      return d;
    };
    let best = mv[0], bestScore = -1e9;
    for (const ci of mv) {
      const from = p.camels[ci];
      const to = from < 0 ? 0 : from + this.die;
      const a = this.abs(p, to);
      let score = 0;
      if (to >= HOME) score += 100;
      if (from < 0) score += 60;
      if (a != null && !SAFE.has(a)) this.players.forEach((o, oi) => { if (oi !== pi && !o.out && o.camels.some((q) => this.abs(o, q) === a)) score += 80 + (lvl === 'hard' ? 20 : 0); });
      if (a != null && SAFE.has(a)) score += 15;
      if (to > TRACK - 2 && to < HOME) score += 30; // o'z yo'lagiga kirdi — xavfsiz
      if (lvl === 'hard') {
        score -= danger(a) * 30;
        score += danger(this.abs(p, from)) * 10; // xavfdan qochish
      }
      score += to * 0.5;
      if (score > bestScore) { bestScore = score; best = ci; }
    }
    return best;
  }
  botAct(pi) {
    if (pi !== this.cur || this.phase === 'over') return false;
    const p = this.players[pi];
    const lvl = p.auto ? 'normal' : p.level;
    if (this.phase === 'roll') return !!this.roll(pi).ok;
    return !!this.move(pi, this.bestMove(pi, lvl)).ok;
  }

  view(i) {
    const me = this.players[i];
    return {
      me: i, phase: this.phase, cur: this.cur, die: this.die, lastRoll: this.lastRoll, winner: this.winner,
      movable: me && this.phase === 'move' && this.cur === i ? this.movable(i) : [], autoMove: this.phase === 'move' && this.autoPick != null,
      rerolls: me ? me.rerolls : 0, canReroll: !!me && this.phase === 'move' && this.cur === i && me.rerolls > 0 && !this.usedReroll,
      deadline: this.deadline, serverNow: this.now(), waiting: this.waitingFor(),
      players: this.players.map((p) => ({ id: p.id, name: p.name, isBot: p.isBot, vip: p.vip, skin: p.skin, die: p.die, seat: p.seat, camels: p.camels, home: p.home, out: p.out, place: p.place,
        auto: p.auto, connected: p.connected, resigned: !!p.resigned })),
    };
  }
  eventsFor(i, events) { return events; }
}
