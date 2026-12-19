// Sudoku — umumiy dvigatel. Jumboq faqat serverda yaratiladi va yechim klientga yuborilmaydi:
// klient raqam qo'yadi, server to'g'ri yoki xato ekanini aytadi.
import { makeRng } from './g2048core.js';

export const LEVELS = ['easy', 'medium', 'hard', 'expert'];
const CLUES = { easy: 40, medium: 33, hard: 28, expert: 24 };
export const BASE = { easy: 400, medium: 800, hard: 1400, expert: 2200 };
export const PAR = { easy: 480, medium: 720, hard: 1080, expert: 1500 }; // soniya

const box = (r, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3);

function candidates(g, i) {
  const r = Math.floor(i / 9), c = i % 9, b = box(r, c);
  const used = new Set();
  for (let k = 0; k < 9; k++) {
    used.add(g[r * 9 + k]); used.add(g[k * 9 + c]);
    const br = Math.floor(b / 3) * 3 + Math.floor(k / 3), bc = (b % 3) * 3 + (k % 3);
    used.add(g[br * 9 + bc]);
  }
  const out = [];
  for (let v = 1; v <= 9; v++) if (!used.has(v)) out.push(v);
  return out;
}

function fill(g, rng) {
  // eng kam variantli katakdan boshlab to'ldirish (tez)
  let best = -1, bestC = null;
  for (let i = 0; i < 81; i++) if (!g[i]) {
    const cs = candidates(g, i);
    if (!cs.length) return false;
    if (!bestC || cs.length < bestC.length) { best = i; bestC = cs; if (cs.length === 1) break; }
  }
  if (best < 0) return true;
  for (let k = bestC.length - 1; k > 0; k--) { const j = Math.floor(rng.next() * (k + 1)); [bestC[k], bestC[j]] = [bestC[j], bestC[k]]; }
  for (const v of bestC) { g[best] = v; if (fill(g, rng)) return true; }
  g[best] = 0;
  return false;
}

export function countSolutions(g, limit = 2) {
  let best = -1, bestC = null;
  for (let i = 0; i < 81; i++) if (!g[i]) {
    const cs = candidates(g, i);
    if (!cs.length) return 0;
    if (!bestC || cs.length < bestC.length) { best = i; bestC = cs; if (cs.length === 1) break; }
  }
  if (best < 0) return 1;
  let n = 0;
  for (const v of bestC) {
    g[best] = v;
    n += countSolutions(g, limit - n);
    if (n >= limit) break;
  }
  g[best] = 0;
  return n;
}

export function makePuzzle(level = 'easy', seed = Date.now()) {
  const rng = makeRng(seed);
  const sol = Array(81).fill(0);
  fill(sol, rng);
  const puz = sol.slice();
  const order = [...Array(81).keys()];
  for (let k = 80; k > 0; k--) { const j = Math.floor(rng.next() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
  let clues = 81;
  const target = CLUES[level] || CLUES.easy;
  for (const i of order) {
    if (clues <= target) break;
    const keep = puz[i];
    puz[i] = 0;
    if (countSolutions(puz.slice(), 2) !== 1) puz[i] = keep;
    else clues--;
  }
  return { puzzle: puz, solution: sol };
}

export class SudokuGame {
  constructor({ level = 'easy', seed = Date.now(), hints = 3, lives = 3 } = {}) {
    const { puzzle, solution } = makePuzzle(level, seed);
    this.level = LEVELS.includes(level) ? level : 'easy';
    this.given = puzzle.map((v) => (v ? 1 : 0));
    this.cur = puzzle.slice();      // to'g'ri qo'yilganlar ham shu yerda
    this.sol = solution;
    this.bad = {};                  // katak -> xato qo'yilgan raqam
    this.mistakes = 0;
    this.lives = lives;
    this.hints = hints;
    this.hintsUsed = 0;
    this.phase = 'play';            // play | paused | won | over
    this.elapsed = 0;               // ms (pauzasiz)
    this.runAt = Date.now();
  }
  time() { return this.elapsed + (this.phase === 'play' ? Date.now() - this.runAt : 0); }
  pause() { if (this.phase === 'play') { this.elapsed = this.time(); this.phase = 'paused'; } }
  resume() { if (this.phase === 'paused') { this.phase = 'play'; this.runAt = Date.now(); } }
  left() { return this.cur.filter((v) => !v).length; }

  place(i, v) {
    if (this.phase === 'paused') this.resume();
    if (this.phase !== 'play') return { err: 'sd_over' };
    if (!Number.isInteger(i) || i < 0 || i > 80 || !Number.isInteger(v) || v < 1 || v > 9) return { err: 'sd_cell' };
    if (this.cur[i]) return { err: 'sd_fixed' };
    if (this.sol[i] === v) {
      this.cur[i] = v;
      delete this.bad[i];
      if (!this.left()) { this.elapsed = this.time(); this.phase = 'won'; }
      return { ok: true, i, v };
    }
    this.bad[i] = v;
    this.mistakes++;
    if (this.mistakes >= this.lives) { this.elapsed = this.time(); this.phase = 'over'; }
    return { wrong: true, i, v };
  }
  erase(i) {
    if (this.phase !== 'play' && this.phase !== 'paused') return { err: 'sd_over' };
    if (this.bad[i] == null) return { err: 'sd_fixed' };
    delete this.bad[i];
    return { ok: true, i };
  }
  hint(i) {
    if (this.phase === 'paused') this.resume();
    if (this.phase !== 'play') return { err: 'sd_over' };
    if (this.hints <= 0) return { err: 'sd_no_hint' };
    let k = Number.isInteger(i) && i >= 0 && i < 81 && !this.cur[i] ? i : -1;
    if (k < 0) { const e = []; this.cur.forEach((v, j) => { if (!v) e.push(j); }); if (!e.length) return { err: 'sd_cell' }; k = e[Math.floor(Math.random() * e.length)]; }
    this.cur[k] = this.sol[k];
    delete this.bad[k];
    this.hints--; this.hintsUsed++;
    if (!this.left()) { this.elapsed = this.time(); this.phase = 'won'; }
    return { ok: true, i: k, v: this.cur[k], hint: true };
  }
  addLife() { this.lives++; if (this.phase === 'over' && this.mistakes < this.lives) { this.phase = 'play'; this.runAt = Date.now(); } }
  end() { this.elapsed = this.time(); if (this.phase !== 'won') this.phase = 'over'; }
  score() {
    if (this.phase !== 'won') return 0;
    const secs = this.elapsed / 1000, par = PAR[this.level];
    const speed = 1 + Math.max(0, (par - secs) / par);
    return Math.max(50, Math.round(BASE[this.level] * speed * Math.max(0.4, 1 - 0.15 * this.mistakes) - this.hintsUsed * 60));
  }
  view() {
    return { level: this.level, given: this.given, cur: this.cur, bad: this.bad, mistakes: this.mistakes, lives: this.lives, hints: this.hints, phase: this.phase, time: this.time(), left: this.left() };
  }
}
