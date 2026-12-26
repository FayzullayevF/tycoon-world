// Shashka (rus shashkasi) — 8×8, har birida 12 ta dona, faqat qora kataklarda.
// Oddiy dona oldinga 1 katak yuradi; urish majburiy, oldinga ham orqaga ham; ketma-ket urish davom etadi.
// Oxirgi qatorga yetgan dona "damka" bo'ladi (urish paytida ham — va shu zahoti damka bo'lib davom etadi).
// Damka diagonal bo'ylab istalgancha yuradi va uzoqdan uradi. Bir urishda bir donani ikki marta urib bo'lmaydi.
// Yutish: raqibning donasi qolmasa yoki yura olmasa. Durang: 30 yurish davomida urish ham, oddiy dona yurishi ham bo'lmasa.
import { TurnBase } from './turnbase.js';

export const MOVE_MS = 40_000;
const DRAW_PLIES = 60;
const D4 = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const inB = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

export class CheckersGame extends TurnBase {
  constructor(opts) {
    super(opts, () => ({}));
    // board[r][c]: 0 bo'sh, {p:0|1, k:bool}; o'yinchi 0 (oq) pastda (r 5..7), yuqoriga yuradi
    this.board = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => ((r + c) % 2 === 1 ? (r <= 2 ? { p: 1, k: false } : r >= 5 ? { p: 0, k: false } : 0) : 0)));
    this.cur = 0;              // oq boshlaydi
    this.chain = null;         // ketma-ket urish: {r,c, caps:Set}
    this.quiet = 0;            // urishsiz/damka yurishlari
    this.lastMove = null;
    this.deadline = this.now() + MOVE_MS;
  }
  dir(p) { return p === 0 ? -1 : 1; }
  // dona uchun urishlar: [{from,to,cap}]
  capsFrom(r, c, piece, taken = new Set()) {
    const out = [];
    for (const [dr, dc] of D4) {
      if (piece.k) {
        let rr = r + dr, cc = c + dc;
        while (inB(rr, cc) && !this.board[rr][cc]) { rr += dr; cc += dc; }
        if (!inB(rr, cc)) continue;
        const t = this.board[rr][cc];
        if (!t || t.p === piece.p || taken.has(rr * 8 + cc)) continue;
        let lr = rr + dr, lc = cc + dc;
        while (inB(lr, lc) && !this.board[lr][lc]) { out.push({ from: [r, c], to: [lr, lc], cap: [rr, cc] }); lr += dr; lc += dc; }
      } else {
        const rr = r + dr, cc = c + dc, lr = r + 2 * dr, lc = c + 2 * dc;
        if (!inB(lr, lc)) continue;
        const t = this.board[rr][cc];
        if (t && t.p !== piece.p && !taken.has(rr * 8 + cc) && !this.board[lr][lc]) out.push({ from: [r, c], to: [lr, lc], cap: [rr, cc] });
      }
    }
    return out;
  }
  stepsFrom(r, c, piece) {
    const out = [];
    for (const [dr, dc] of D4) {
      if (piece.k) {
        let rr = r + dr, cc = c + dc;
        while (inB(rr, cc) && !this.board[rr][cc]) { out.push({ from: [r, c], to: [rr, cc], cap: null }); rr += dr; cc += dc; }
      } else if (dr === this.dir(piece.p)) {
        const rr = r + dr, cc = c + dc;
        if (inB(rr, cc) && !this.board[rr][cc]) out.push({ from: [r, c], to: [rr, cc], cap: null });
      }
    }
    return out;
  }
  legal(pi = this.cur) {
    if (this.phase !== 'play' || pi !== this.cur) return [];
    if (this.chain) {
      const pc = this.board[this.chain.r][this.chain.c];
      return this.capsFrom(this.chain.r, this.chain.c, pc, this.chain.caps);
    }
    let caps = [], steps = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const pc = this.board[r][c];
      if (!pc || pc.p !== pi) continue;
      caps = caps.concat(this.capsFrom(r, c, pc));
      if (!caps.length) steps = steps.concat(this.stepsFrom(r, c, pc));
    }
    return caps.length ? caps : steps;
  }
  move(pi, from, to) {
    if (this.phase !== 'play' || pi !== this.cur) return { err: 'not_your_turn' };
    const m = this.legal(pi).find((x) => x.from[0] === Number(from?.[0]) && x.from[1] === Number(from?.[1]) && x.to[0] === Number(to?.[0]) && x.to[1] === Number(to?.[1]));
    if (!m) return { err: 'ck_bad_move' };
    const pc = this.board[m.from[0]][m.from[1]];
    this.board[m.from[0]][m.from[1]] = 0;
    this.board[m.to[0]][m.to[1]] = pc;
    let crowned = false;
    if (!pc.k && m.to[0] === (pc.p === 0 ? 0 : 7)) { pc.k = true; crowned = true; }
    this.lastMove = { from: m.from, to: m.to, p: pi };
    if (m.cap) {
      const caps = this.chain ? this.chain.caps : new Set();
      caps.add(m.cap[0] * 8 + m.cap[1]);
      this.emit({ k: 'cap', p: pi, from: m.from, to: m.to, cap: m.cap, crowned });
      const more = this.capsFrom(m.to[0], m.to[1], pc, caps);
      if (more.length) { this.chain = { r: m.to[0], c: m.to[1], caps }; this.deadline = this.now() + MOVE_MS; return { ok: true, more: true }; }
      // urish tugadi — urilgan donalar olib tashlanadi
      for (const k of caps) this.board[Math.floor(k / 8)][k % 8] = 0;
      this.chain = null;
      this.quiet = 0;
    } else {
      this.emit({ k: 'move', p: pi, from: m.from, to: m.to, crowned });
      this.quiet = pc.k && !crowned ? this.quiet + 1 : 0;
    }
    this.endTurn();
    return { ok: true };
  }
  count(p) { let n = 0; for (const row of this.board) for (const x of row) if (x && x.p === p) n++; return n; }
  endTurn() {
    this.cur = 1 - this.cur;
    if (!this.count(this.cur) || !this.legal(this.cur).length) { this.finish(1 - this.cur, (i) => this.count(i)); return; }
    if (this.quiet >= DRAW_PLIES) { this.emit({ k: 'draw' }); this.finish(null, (i) => this.count(i)); return; }
    this.deadline = this.now() + MOVE_MS;
  }
  resign(pi) {
    const p = this.players[pi];
    if (!p || p.out || this.phase === 'over') return { err: 'bad' };
    p.resigned = true; p.out = true;
    this.emit({ k: 'resign', p: pi });
    this.finish(1 - pi, (i) => this.count(i));
    return { ok: true };
  }
  waitingFor() { return this.phase === 'over' ? [] : [this.cur]; }

  // ---- bot: kichik minimaks (urish zanjirlari to'liq hisoblanadi) ----
  snapshot() { return { b: this.board.map((r) => r.map((x) => (x ? { ...x } : 0))), chain: this.chain && { ...this.chain, caps: new Set(this.chain.caps) }, cur: this.cur, quiet: this.quiet, phase: this.phase }; }
  restore(s) { this.board = s.b; this.chain = s.chain; this.cur = s.cur; this.quiet = s.quiet; this.phase = s.phase; }
  // to'liq yurish (zanjir bilan) ro'yxati: har biri qadamlar massivi
  fullMoves(pi) {
    const res = [];
    const rec = (path) => {
      const L = this.legal(pi);
      if (!L.length || this.cur !== pi || (path.length && !this.chain)) { res.push(path); return; }
      for (const m of L) {
        const s = this.snapshot(), ev = this.events.length, ph = this.phase, w = this.winner, pl = this.players.map((p) => p.place);
        const r = this.move(pi, m.from, m.to);
        if (r.more) rec([...path, m]); else res.push([...path, m]);
        this.restore(s); this.events.length = ev; this.phase = ph; this.winner = w; this.players.forEach((p, i) => { p.place = pl[i]; });
      }
    };
    rec([]);
    return res;
  }
  evalFor(pi) {
    let s = 0;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const x = this.board[r][c];
      if (!x) continue;
      const adv = x.p === 0 ? 7 - r : r;
      const v = x.k ? 32 : 10 + adv * 0.6 + (c >= 2 && c <= 5 ? 0.6 : 0) + ((x.p === 0 && r === 7) || (x.p === 1 && r === 0) ? 1 : 0);
      s += x.p === pi ? v : -v;
    }
    return s;
  }
  search(pi, depth, alpha, beta) {
    if (depth === 0 || this.phase === 'over') return this.phase === 'over' ? (this.winner === pi ? 1000 : this.winner == null ? 0 : -1000) : this.evalFor(pi);
    const me = this.cur;
    const moves = this.fullMoves(me);
    let best = me === pi ? -1e9 : 1e9;
    for (const seq of moves) {
      const s = this.snapshot(), ev = this.events.length, ph = this.phase, w = this.winner, pl = this.players.map((p) => p.place);
      for (const m of seq) this.move(me, m.from, m.to);
      const v = this.search(pi, depth - 1, alpha, beta);
      this.restore(s); this.events.length = ev; this.phase = ph; this.winner = w; this.players.forEach((p, i) => { p.place = pl[i]; });
      if (me === pi) { best = Math.max(best, v); alpha = Math.max(alpha, v); } else { best = Math.min(best, v); beta = Math.min(beta, v); }
      if (beta <= alpha) break;
    }
    return best;
  }
  botAct(pi) {
    if (pi !== this.cur || this.phase === 'over') return false;
    const p = this.players[pi];
    const lvl = p.auto ? 'normal' : p.level;
    const L = this.legal(pi);
    if (!L.length) return false;
    let pick = L[Math.floor(this.rnd() * L.length)];
    if (lvl !== 'easy' || this.rnd() < 0.4) {
      const depth = lvl === 'hard' ? 4 : 2;
      const moves = this.fullMoves(pi);
      let bestV = -1e9, best = [];
      const deadline = this.deadline; const t0 = this.now;
      for (const seq of moves) {
        const s = this.snapshot(), ev = this.events.length, ph = this.phase, w = this.winner, pl = this.players.map((q) => q.place);
        for (const m of seq) this.move(pi, m.from, m.to);
        const v = this.search(pi, depth - 1, -1e9, 1e9) + this.rnd() * 0.5;
        this.restore(s); this.events.length = ev; this.phase = ph; this.winner = w; this.players.forEach((q, i) => { q.place = pl[i]; });
        if (v > bestV) { bestV = v; best = seq; }
      }
      this.deadline = deadline; void t0;
      if (best.length) pick = best[0];
    }
    return !!this.move(pi, pick.from, pick.to).ok;
  }
  tick() {
    if (this.phase === 'over' || this.now() < this.deadline) return false;
    this.timeoutOf(this.cur);
    const pi = this.cur;
    for (let k = 0; k < 12 && this.cur === pi && this.phase === 'play'; k++) this.botAct(pi);
    return true;
  }
  view(i) {
    const me = this.players[i];
    return {
      me: i, phase: this.phase, cur: this.cur, winner: this.winner, board: this.board, chain: this.chain ? [this.chain.r, this.chain.c] : null,
      taken: this.chain ? [...this.chain.caps] : [], lastMove: this.lastMove,
      moves: me && this.cur === i && this.phase === 'play' ? this.legal(i) : [],
      deadline: this.deadline, serverNow: this.now(), waiting: this.waitingFor(),
      players: this.pubPlayers((p, k) => ({ left: this.count(k), kings: this.board.flat().filter((x) => x && x.p === k && x.k).length })),
    };
  }
}
