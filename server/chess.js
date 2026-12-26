// Shaxmat — to'liq qoidalar: rokirovka, o'tib urish (en passant), piyoda aylanishi, shoh/mot/pat,
// durang: 50 yurish, takrorlanish (3 marta), material yetishmasligi. Oq = o'yinchi 0.
// board[r][c]: '' yoki 'P N B R Q K' (oq) / 'p n b r q k' (qora); r=0 — 8-qator (qoralar tomoni).
import { TurnBase } from './turnbase.js';

export const MOVE_MS = 60_000;
const START = ['rnbqkbnr', 'pppppppp', '........', '........', '........', '........', 'PPPPPPPP', 'RNBQKBNR'];
const isW = (x) => x && x === x.toUpperCase();
const colorOf = (x) => (!x ? null : isW(x) ? 'w' : 'b');
const inB = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const BI = [[-1, -1], [-1, 1], [1, -1], [1, 1]], RO = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const NODE_CAP = Number(process.env.CH_NODES || 1500); // 0.1 vCPU serverda bot yurishi ~0.3 s dan oshmasin

export class ChessGame extends TurnBase {
  constructor(opts) {
    super(opts, () => ({}));
    this.board = START.map((row) => row.split('').map((x) => (x === '.' ? '' : x)));
    this.turn = 'w';
    this.castle = { K: true, Q: true, k: true, q: true };
    this.ep = null;
    this.half = 0;
    this.reps = new Map();
    this.lastMove = null;
    this.captured = { w: [], b: [] }; // kim urgan
    this.bump();
    this.deadline = this.now() + MOVE_MS;
  }
  get cur() { return this.turn === 'w' ? 0 : 1; }
  key() { return this.board.map((r) => r.map((x) => x || '.').join('')).join('/') + this.turn + Object.entries(this.castle).filter(([, v]) => v).map(([k]) => k).join('') + (this.ep ? this.ep.join('') : '-'); }
  bump() { const k = this.key(); this.reps.set(k, (this.reps.get(k) || 0) + 1); return this.reps.get(k); }

  attacked(b, r, c, by) {
    // (r,c) katak `by` rangidagi donalar tomonidan urilyaptimi
    const pr = by === 'w' ? 1 : -1; // oq piyoda pastdan yuqoriga uradi: piyoda (r+1) da turadi
    for (const dc of [-1, 1]) { const rr = r + pr, cc = c + dc; if (inB(rr, cc) && b[rr][cc] === (by === 'w' ? 'P' : 'p')) return true; }
    for (const [dr, dc] of KN) { const rr = r + dr, cc = c + dc; if (inB(rr, cc) && b[rr][cc] === (by === 'w' ? 'N' : 'n')) return true; }
    for (const [dr, dc] of KG) { const rr = r + dr, cc = c + dc; if (inB(rr, cc) && b[rr][cc] === (by === 'w' ? 'K' : 'k')) return true; }
    const slide = (dirs, set) => {
      for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        while (inB(rr, cc)) { const x = b[rr][cc]; if (x) { if (colorOf(x) === by && set.includes(x.toLowerCase())) return true; break; } rr += dr; cc += dc; }
      }
      return false;
    };
    return slide(BI, 'bq') || slide(RO, 'rq');
  }
  kingAt(b, col) { const k = col === 'w' ? 'K' : 'k'; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] === k) return [r, c]; return null; }
  inCheck(col, b = this.board) { const k = this.kingAt(b, col); return !!k && this.attacked(b, k[0], k[1], col === 'w' ? 'b' : 'w'); }

  pseudo(col, st = this) {
    const b = st.board, out = [];
    const add = (fr, fc, tr, tc, extra = {}) => out.push({ from: [fr, fc], to: [tr, tc], ...extra });
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const x = b[r][c];
      if (!x || colorOf(x) !== col) continue;
      const t = x.toLowerCase();
      if (t === 'p') {
        const d = col === 'w' ? -1 : 1, start = col === 'w' ? 6 : 1, last = col === 'w' ? 0 : 7;
        const push = (tr, tc, extra = {}) => { if (tr === last) for (const pr of ['q', 'r', 'b', 'n']) add(r, c, tr, tc, { ...extra, promo: pr }); else add(r, c, tr, tc, extra); };
        if (inB(r + d, c) && !b[r + d][c]) { push(r + d, c); if (r === start && !b[r + 2 * d][c]) add(r, c, r + 2 * d, c, { dbl: true }); }
        for (const dc of [-1, 1]) {
          const tr = r + d, tc = c + dc;
          if (!inB(tr, tc)) continue;
          if (b[tr][tc] && colorOf(b[tr][tc]) !== col) push(tr, tc);
          else if (st.ep && st.ep[0] === tr && st.ep[1] === tc) add(r, c, tr, tc, { ep: true });
        }
      } else if (t === 'n' || t === 'k') {
        for (const [dr, dc] of t === 'n' ? KN : KG) { const tr = r + dr, tc = c + dc; if (inB(tr, tc) && colorOf(b[tr][tc]) !== col) add(r, c, tr, tc); }
        if (t === 'k') {
          const row = col === 'w' ? 7 : 0, opp = col === 'w' ? 'b' : 'w';
          if (r === row && c === 4 && !this.attacked(b, row, 4, opp)) {
            const [K, Q] = col === 'w' ? ['K', 'Q'] : ['k', 'q'];
            if (st.castle[K] && !b[row][5] && !b[row][6] && b[row][7] === (col === 'w' ? 'R' : 'r') && !this.attacked(b, row, 5, opp) && !this.attacked(b, row, 6, opp)) add(r, c, row, 6, { castle: 'K' });
            if (st.castle[Q] && !b[row][3] && !b[row][2] && !b[row][1] && b[row][0] === (col === 'w' ? 'R' : 'r') && !this.attacked(b, row, 3, opp) && !this.attacked(b, row, 2, opp)) add(r, c, row, 2, { castle: 'Q' });
          }
        }
      } else {
        const dirs = t === 'b' ? BI : t === 'r' ? RO : [...BI, ...RO];
        for (const [dr, dc] of dirs) {
          let tr = r + dr, tc = c + dc;
          while (inB(tr, tc)) { if (b[tr][tc]) { if (colorOf(b[tr][tc]) !== col) add(r, c, tr, tc); break; } add(r, c, tr, tc); tr += dr; tc += dc; }
        }
      }
    }
    return out;
  }
  // yurishni qo'llash (yangi holat qaytaradi, o'zgarmas)
  play(st, m) {
    const b = st.board.map((r) => r.slice());
    const x = b[m.from[0]][m.from[1]];
    const col = colorOf(x);
    let cap = b[m.to[0]][m.to[1]];
    b[m.to[0]][m.to[1]] = m.promo ? (col === 'w' ? m.promo.toUpperCase() : m.promo) : x;
    b[m.from[0]][m.from[1]] = '';
    if (m.ep) { cap = b[m.from[0]][m.to[1]]; b[m.from[0]][m.to[1]] = ''; }
    if (m.castle) {
      const row = m.from[0];
      if (m.castle === 'K') { b[row][5] = b[row][7]; b[row][7] = ''; } else { b[row][3] = b[row][0]; b[row][0] = ''; }
    }
    const castle = { ...st.castle };
    if (x === 'K') { castle.K = false; castle.Q = false; } if (x === 'k') { castle.k = false; castle.q = false; }
    const rk = (r, c) => { if (r === 7 && c === 7) castle.K = false; if (r === 7 && c === 0) castle.Q = false; if (r === 0 && c === 7) castle.k = false; if (r === 0 && c === 0) castle.q = false; };
    rk(m.from[0], m.from[1]); rk(m.to[0], m.to[1]);
    return { board: b, turn: col === 'w' ? 'b' : 'w', castle, ep: m.dbl ? [(m.from[0] + m.to[0]) / 2, m.from[1]] : null, half: cap || x.toLowerCase() === 'p' ? 0 : st.half + 1, cap };
  }
  legalFor(st) { return this.pseudo(st.turn, st).filter((m) => !this.inCheck(st.turn, this.play(st, m).board)); }
  legal(pi = this.cur) { return this.phase !== 'play' || pi !== this.cur ? [] : this.legalFor(this); }

  move(pi, from, to, promo) {
    if (this.phase !== 'play' || pi !== this.cur) return { err: 'not_your_turn' };
    const L = this.legal(pi).filter((x) => x.from[0] === Number(from?.[0]) && x.from[1] === Number(from?.[1]) && x.to[0] === Number(to?.[0]) && x.to[1] === Number(to?.[1]));
    if (!L.length) return { err: 'ch_bad_move' };
    const m = L.find((x) => !x.promo || x.promo === (['q', 'r', 'b', 'n'].includes(promo) ? promo : 'q'));
    const piece = this.board[m.from[0]][m.from[1]];
    const ns = this.play(this, m);
    this.board = ns.board; this.turn = ns.turn; this.castle = ns.castle; this.ep = ns.ep; this.half = ns.half;
    if (ns.cap) this.captured[colorOf(piece)].push(ns.cap);
    const check = this.inCheck(this.turn);
    this.lastMove = { from: m.from, to: m.to, p: pi };
    this.emit({ k: 'move', p: pi, from: m.from, to: m.to, piece, cap: ns.cap || null, castle: m.castle || null, promo: m.promo || null, check });
    const reps = this.bump();
    const next = this.legalFor(this);
    if (!next.length) {
      if (check) { this.emit({ k: 'mate', p: pi }); this.finish(pi, (i) => this.material(i)); } else { this.emit({ k: 'draw', why: 'stalemate' }); this.finish(null, (i) => this.material(i)); }
    } else if (this.half >= 100 || reps >= 3 || this.insufficient()) {
      this.emit({ k: 'draw', why: this.half >= 100 ? 'fifty' : reps >= 3 ? 'repeat' : 'material' });
      this.finish(null, (i) => this.material(i));
    } else this.deadline = this.now() + MOVE_MS;
    return { ok: true };
  }
  insufficient() {
    const rest = this.board.flat().filter((x) => x && x.toLowerCase() !== 'k');
    return !rest.length || (rest.length === 1 && 'nb'.includes(rest[0].toLowerCase()));
  }
  material(pi) { const col = pi === 0 ? 'w' : 'b'; let s = 0; for (const x of this.board.flat()) if (x && colorOf(x) === col) s += VAL[x.toLowerCase()]; return s; }
  resign(pi) {
    const p = this.players[pi];
    if (!p || p.out || this.phase === 'over') return { err: 'bad' };
    p.resigned = true; p.out = true;
    this.emit({ k: 'resign', p: pi });
    this.finish(1 - pi, (i) => this.material(i));
    return { ok: true };
  }
  waitingFor() { return this.phase === 'over' ? [] : [this.cur]; }

  // ---- bot: alfa-beta (tugunlar soni cheklangan — server qotmasin) ----
  evalSt(st) {
    let s = 0;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const x = st.board[r][c];
      if (!x) continue;
      const t = x.toLowerCase(), w = isW(x);
      let v = VAL[t];
      const cen = 3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - c));
      if (t === 'n' || t === 'b') v += cen * 8;
      if (t === 'p') v += (w ? 6 - r : r - 1) * 6 + (c >= 2 && c <= 5 ? cen * 4 : 0);
      if (t === 'q') v += cen * 2;
      s += w ? v : -v;
    }
    return s; // oq nuqtai nazaridan
  }
  ab(st, depth, alpha, beta, ctx) {
    if (++ctx.n > NODE_CAP) return this.evalSt(st) * (st.turn === 'w' ? 1 : -1);
    const moves = this.legalFor(st);
    if (!moves.length) return this.inCheck(st.turn, st.board) ? -100000 - depth : 0;
    if (depth === 0) return this.evalSt(st) * (st.turn === 'w' ? 1 : -1);
    moves.sort((a, b) => (st.board[b.to[0]][b.to[1]] ? VAL[st.board[b.to[0]][b.to[1]].toLowerCase()] : 0) - (st.board[a.to[0]][a.to[1]] ? VAL[st.board[a.to[0]][a.to[1]].toLowerCase()] : 0));
    let best = -1e9;
    for (const m of moves) {
      const v = -this.ab(this.play(st, m), depth - 1, -beta, -alpha, ctx);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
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
    if (!(lvl === 'easy' && this.rnd() < 0.5)) {
      const depth = lvl === 'hard' ? 3 : 2;
      const ctx = { n: 0 };
      let best = -1e9;
      const st = { board: this.board, turn: this.turn, castle: this.castle, ep: this.ep, half: this.half };
      const order = L.slice().sort(() => this.rnd() - 0.5);
      for (const m of order) {
        const v = -this.ab(this.play(st, m), (lvl === 'easy' ? 1 : depth) - 1, -1e9, 1e9, ctx) + (m.promo && m.promo !== 'q' ? -500 : 0);
        if (v > best) { best = v; pick = m; }
      }
    }
    return !!this.move(pi, pick.from, pick.to, pick.promo).ok;
  }
  tick() {
    if (this.phase === 'over' || this.now() < this.deadline) return false;
    this.timeoutOf(this.cur);
    this.botAct(this.cur);
    return true;
  }
  view(i) {
    const me = this.players[i];
    return {
      me: i, phase: this.phase, cur: this.cur, winner: this.winner, board: this.board, lastMove: this.lastMove, check: this.phase === 'play' && this.inCheck(this.turn),
      captured: this.captured,
      moves: me && this.cur === i && this.phase === 'play' ? this.legal(i).filter((m) => !m.promo || m.promo === 'q').map((m) => ({ from: m.from, to: m.to, promo: !!m.promo })) : [],
      deadline: this.deadline, serverNow: this.now(), waiting: this.waitingFor(),
      players: this.pubPlayers((p, k) => ({ material: this.material(k) })),
    };
  }
}
