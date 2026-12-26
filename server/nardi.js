// Nardi (uzun nardi) — 2 o'yinchi, har birida 15 tosh.
// Har o'yinchi o'z yo'lida 0..23 pozitsiyalar bo'ylab yuradi: 0 — "bosh", 18..23 — uy. Ikkalasi bir yo'nalishda.
// O'yinchi 1 ning pozitsiyasi q taxtada (q + 12) % 24 katakka to'g'ri keladi.
// Qoidalar: urish yo'q; raqib turgan katakka tushib bo'lmaydi; boshdan bir yurishda faqat bitta tosh (birinchi yurishda 6-6, 4-4, 3-3 — ikkita);
// ikkala zarni ham ishlatish shart (iloji bo'lsa), bittasi bo'lsa — kattasi; juft zar — 4 yurish;
// ketma-ket 6 ta to'siq qurib bo'lmaydi, agar raqibning birorta toshi undan oldinda bo'lmasa;
// hamma tosh uyda bo'lgach chiqariladi. Birinchi bo'lib 15 tasini chiqargan yutadi (raqib bittasini ham chiqarmagan bo'lsa — "mars").
import { TurnBase } from './turnbase.js';

export const ROLL_MS = 15_000;
export const MOVE_MS = 35_000;
const N = 24, HOME0 = 18, CHK = 15;
const toAbs = (pi, pos) => (pi === 0 ? pos : (pos + 12) % N);

export class NardiGame extends TurnBase {
  constructor(opts) {
    super(opts, (p) => ({ dice: p.dice || 'classic', pos: Object.assign(Array(N).fill(0), { 0: CHK }), off: 0 }));
    this.cur = Math.floor(this.rnd() * 2);
    this.phase = 'roll';      // roll | move | over
    this.dice = [];           // tashlangan zar(lar) qiymati
    this.left = [];           // hali ishlatilmagan zarlar
    this.firstTurn = [true, true];
    this.headUsed = 0;
    this.turnMoves = [];
    this.lastRoll = null;
    this.deadline = this.now() + ROLL_MS;
  }

  // ---- taxta holati ----
  ownerAt(abs) {
    for (let pi = 0; pi < 2; pi++) { const pos = pi === 0 ? abs : (abs + 12) % N; if (this.players[pi].pos[pos] > 0) return pi; }
    return -1;
  }
  allHome(pi, pos = this.players[pi].pos) { for (let i = 0; i < HOME0; i++) if (pos[i] > 0) return false; return true; }

  // bitta tosh uchun yurish mumkinmi (zar d bilan, from pozitsiyadan)
  canStep(pi, from, d, st) {
    const P = st.pos;
    if (P[from] <= 0) return null;
    if (from === 0 && st.headUsed >= st.headMax) return null;
    const to = from + d;
    if (to < N) {
      const opp = 1 - pi;
      const oppPos = (toAbs(pi, to) - (opp === 0 ? 0 : 12) + N) % N;
      if (this.players[opp].pos[oppPos] > 0) return null;
      // 6 ta ketma-ket to'siq tekshiruvi
      const np = P.slice(); np[from]--; np[to]++;
      if (this.blocksAll(pi, np)) return null;
      return { from, to, d };
    }
    // chiqarish
    if (!this.allHome(pi, P)) return null;
    if (to === N) return { from, to: 'off', d };
    for (let i = HOME0; i < from; i++) if (P[i] > 0) return null; // orqada tosh bor — katta zar bilan chiqarib bo'lmaydi
    return { from, to: 'off', d };
  }
  // np holatda o'yinchi pi raqibning hamma toshlarini ushlab qoladigan 6 ta to'siq qurganmi
  blocksAll(pi, np) {
    const opp = 1 - pi;
    const oppP = this.players[opp].pos;
    let run = 0;
    for (let i = 0; i < N; i++) {
      run = np[i] > 0 ? run + 1 : 0;
      if (run >= 6) {
        // to'siq oxiri (pi yo'lida) i → raqib yo'lida
        const endOpp = (toAbs(pi, i) - (opp === 0 ? 0 : 12) + N) % N;
        let ahead = false;
        for (let q = endOpp + 1; q < N; q++) if (oppP[q] > 0) { ahead = true; break; }
        if (!ahead && oppP.some((c, q) => c > 0 && q <= endOpp)) return true;
      }
    }
    return false;
  }
  stateOf(pi) {
    const p = this.players[pi];
    const dbl = this.dice.length === 2 && this.dice[0] === this.dice[1];
    const headMax = this.firstTurn[pi] && dbl && [6, 4, 3].includes(this.dice[0]) ? 2 : 1;
    return { pos: p.pos.slice(), off: p.off, left: this.left.slice(), headUsed: this.headUsed, headMax };
  }
  apply(st, m) {
    const s = { pos: st.pos.slice(), off: st.off, left: st.left.slice(), headUsed: st.headUsed, headMax: st.headMax };
    s.pos[m.from]--;
    if (m.to === 'off') s.off++; else s.pos[m.to]++;
    if (m.from === 0) s.headUsed++;
    s.left.splice(s.left.indexOf(m.d), 1);
    return s;
  }
  stepsOf(pi, st) {
    const out = [];
    const seen = new Set();
    for (const d of new Set(st.left)) {
      for (let from = 0; from < N; from++) {
        const m = this.canStep(pi, from, d, st);
        if (m) { const k = `${m.from}-${m.to}-${d}`; if (!seen.has(k)) { seen.add(k); out.push(m); } }
      }
    }
    return out;
  }
  // eng ko'p zar ishlatiladigan ketma-ketlik uzunligi (va bitta zar bo'lsa — eng kattasi)
  maxUse(pi, st, depth = 0) {
    if (!st.left.length) return { n: 0, big: 0 };
    let best = { n: 0, big: 0 };
    for (const m of this.stepsOf(pi, st)) {
      const r = this.maxUse(pi, this.apply(st, m), depth + 1);
      const cand = { n: r.n + 1, big: Math.max(m.d, r.big) };
      if (cand.n > best.n || (cand.n === best.n && cand.big > best.big)) best = cand;
      if (best.n === st.left.length) break;
    }
    return best;
  }
  // qonuniy keyingi yurishlar: eng uzun ketma-ketlikning birinchi qadamlari
  legal(pi = this.cur) {
    if (this.phase !== 'move' || pi !== this.cur) return [];
    const st = this.stateOf(pi);
    const all = this.stepsOf(pi, st);
    if (!all.length) return [];
    const target = this.maxUse(pi, st);
    const ok = all.filter((m) => {
      const r = this.maxUse(pi, this.apply(st, m));
      return r.n + 1 === target.n && (target.n > 1 || m.d === target.big || st.left.length === 1);
    });
    return ok.length ? ok : all;
  }

  // ---- harakatlar ----
  roll(pi, forced) {
    if (this.phase !== 'roll' || pi !== this.cur) return { err: 'not_your_turn' };
    const a = forced?.[0] || 1 + Math.floor(this.rnd() * 6), b = forced?.[1] || 1 + Math.floor(this.rnd() * 6);
    this.dice = [a, b];
    this.left = a === b ? [a, a, a, a] : [a, b];
    this.headUsed = 0;
    this.turnMoves = [];
    this.lastRoll = { p: pi, d: [a, b] };
    this.phase = 'move';
    this.emit({ k: 'roll', p: pi, d: [a, b] });
    if (!this.legal(pi).length) { this.emit({ k: 'nomove', p: pi }); this.endTurn(); return { ok: true }; }
    this.deadline = this.now() + MOVE_MS;
    return { ok: true };
  }
  move(pi, from, to, d) {
    if (this.phase !== 'move' || pi !== this.cur) return { err: 'not_your_turn' };
    const L = this.legal(pi);
    const m = L.find((x) => x.from === Number(from) && String(x.to) === String(to) && (d == null || x.d === Number(d)))
      || L.find((x) => x.from === Number(from) && String(x.to) === String(to));
    if (!m) return { err: 'nd_bad_move' };
    const p = this.players[pi];
    p.pos[m.from]--;
    if (m.to === 'off') p.off++; else p.pos[m.to]++;
    if (m.from === 0) this.headUsed++;
    this.left.splice(this.left.indexOf(m.d), 1);
    this.turnMoves.push(m);
    this.emit({ k: 'move', p: pi, from: m.from, to: m.to, d: m.d, af: toAbs(pi, m.from), at: m.to === 'off' ? 'off' : toAbs(pi, m.to) });
    if (p.off >= CHK) {
      const mars = this.players[1 - pi].off === 0;
      this.emit({ k: 'win', p: pi, mars });
      this.finish(pi, (i) => this.players[i].off);
      return { ok: true };
    }
    if (!this.left.length || !this.legal(pi).length) this.endTurn();
    else this.deadline = this.now() + MOVE_MS;
    return { ok: true };
  }
  endTurn() {
    this.firstTurn[this.cur] = false;
    this.cur = 1 - this.cur;
    this.phase = 'roll';
    this.left = [];
    this.deadline = this.now() + ROLL_MS;
  }
  resign(pi) {
    const p = this.players[pi];
    if (!p || p.out || this.phase === 'over') return { err: 'bad' };
    p.resigned = true; p.out = true;
    this.emit({ k: 'resign', p: pi });
    this.finish(1 - pi, (i) => this.players[i].off);
    return { ok: true };
  }
  waitingFor() { return this.phase === 'over' ? [] : [this.cur]; }

  // ---- bot ----
  score(pi, st) {
    // o'yinchi nuqtai nazaridan holat bahosi
    let s = st.off * 40;
    st.pos.forEach((c, i) => { if (c) s += c * i * 1.2 + (i >= HOME0 ? c * 4 : 0); });
    // bosh tez bo'shasin, to'siqlar (2+ tosh emas, band katak) foydali
    const blocks = st.pos.filter((c) => c > 0).length;
    s += blocks * 3;
    // raqib yo'lidagi ketma-ket to'siqlar
    let run = 0, bestRun = 0;
    for (let i = 0; i < N; i++) { run = st.pos[i] > 0 ? run + 1 : 0; bestRun = Math.max(bestRun, run); }
    s += bestRun * bestRun * 2;
    return s;
  }
  bestSeq(pi, lvl) {
    const st0 = this.stateOf(pi);
    let best = null, bestS = -1e9, count = 0;
    const rec = (st, seq) => {
      if (count > 6000) return;
      const L = seq.length ? this.stepsOf(pi, st) : this.legal(pi);
      if (!L.length || !st.left.length) {
        count++;
        const sc = this.score(pi, st) + (lvl === 'easy' ? this.rnd() * 60 : lvl === 'normal' ? this.rnd() * 8 : 0);
        if (sc > bestS) { bestS = sc; best = seq; }
        return;
      }
      for (const m of L) rec(this.apply(st, m), [...seq, m]);
    };
    rec(st0, []);
    return best || [];
  }
  botAct(pi) {
    if (pi !== this.cur || this.phase === 'over') return false;
    if (this.phase === 'roll') return !!this.roll(pi).ok;
    const p = this.players[pi];
    const seq = this.bestSeq(pi, p.auto ? 'normal' : p.level);
    const L = this.legal(pi);
    const m = seq.find((x) => L.some((y) => y.from === x.from && String(y.to) === String(x.to) && y.d === x.d)) || L[0];
    if (!m) { this.endTurn(); return true; }
    return !!this.move(pi, m.from, m.to, m.d).ok;
  }
  tick() {
    if (this.phase === 'over' || this.now() < this.deadline) return false;
    this.timeoutOf(this.cur);
    // vaqt tugadi: qolgan yurishlarni bot o'ynaydi
    const pi = this.cur;
    if (this.phase === 'roll') { this.roll(pi); return true; }
    for (let k = 0; k < 4 && this.phase === 'move' && this.cur === pi; k++) this.botAct(pi);
    return true;
  }

  view(i) {
    const me = this.players[i];
    // taxta: mutlaq katak → [egasi, soni]
    const board = Array.from({ length: N }, (_, a) => { const o = this.ownerAt(a); return o < 0 ? null : [o, this.players[o].pos[o === 0 ? a : (a + 12) % N]]; });
    return {
      me: i, phase: this.phase, cur: this.cur, dice: this.dice, left: this.left, lastRoll: this.lastRoll, winner: this.winner,
      board, moves: me && this.cur === i && this.phase === 'move' ? this.legal(i).map((m) => ({ from: m.from, to: m.to, d: m.d, af: toAbs(i, m.from), at: m.to === 'off' ? 'off' : toAbs(i, m.to) })) : [],
      deadline: this.deadline, serverNow: this.now(), waiting: this.waitingFor(),
      players: this.pubPlayers((p) => ({ dice: p.dice, off: p.off, home: p.pos.slice(HOME0).reduce((a, b) => a + b, 0) })),
    };
  }
}
