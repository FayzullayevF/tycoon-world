// Animal Match — o'yin mantiqi (server va klient umumiy).
// Bir xil ikkita rasmni tanlaysiz; ular orasida bo'sh kataklardan ko'pi bilan 2 burilishli chiziq
// (maydon chetidan tashqarida ham) o'tsa — ikkalasi o'chadi. 13 bosqich; yuqori bosqichlarda rasmlar suriladi (gravitatsiya).

export const MAX_TURNS = 2; // klassik Onet: chiziq ko'pi bilan 3 bo'lak (2 burilish), maydon ichida ham, tashqarisida ham
// bosqichlar: o'lcham, rasm turlari soni, vaqt (soniya), gravitatsiya
export const LEVELS = [
  { rows: 8, cols: 6, kinds: 12, time: 150, grav: null },     // 1 — oddiy
  { rows: 10, cols: 6, kinds: 15, time: 170, grav: 'down' },  // 2 — tepadan pastga
  { rows: 10, cols: 7, kinds: 17, time: 190, grav: 'up' },    // 3 — pastdan tepaga
  { rows: 12, cols: 7, kinds: 20, time: 210, grav: 'outH' },  // 4 — o'rtadan ikki yonga
  { rows: 12, cols: 7, kinds: 21, time: 210, grav: 'inH' },   // 5 — ikki yondan o'rtaga
  { rows: 12, cols: 8, kinds: 22, time: 225, grav: 'outV' },  // 6 — o'rtadan tepa va pastga
  { rows: 12, cols: 8, kinds: 24, time: 230, grav: 'inV' },   // 7 — tepa va pastdan o'rtaga
  { rows: 12, cols: 8, kinds: 24, time: 235, grav: 'dl' },    // 8 — o'ng tepa burchakdan chap pastga
  { rows: 12, cols: 8, kinds: 24, time: 235, grav: 'dr' },    // 9 — chap tepa burchakdan o'ng pastga
  { rows: 12, cols: 8, kinds: 24, time: 240, grav: 'ul' },    // 10 — o'ng past burchakdan chap tepaga
  { rows: 12, cols: 8, kinds: 24, time: 240, grav: 'ur' },    // 11 — chap past burchakdan o'ng tepaga
  { rows: 14, cols: 8, kinds: 24, time: 270, grav: 'down' },  // 12 — kattaroq, tepadan pastga
  { rows: 14, cols: 8, kinds: 24, time: 280, grav: 'up' },    // 13 — kattaroq, pastdan tepaga
];
export const KINDS_MAX = 24;

const shuffleArr = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// yo'l qidirish: chet bilan kengaytirilgan maydonda.
// Chiziq bo'sh kataklardan (va maydon tashqarisidan) o'tadi, ko'pi bilan 2 burilish.
export function findPath(board, a, b, maxTurns = MAX_TURNS) {
  const R = board.length, Cn = board[0].length;
  const [ar, ac] = a, [br, bc] = b;
  if ((ar === br && ac === bc) || !board[ar]?.[ac] || board[ar][ac] !== board[br]?.[bc]) return null;
  const H = R + 2, W = Cn + 2;
  const outside = (r, c) => r === 0 || c === 0 || r === H - 1 || c === W - 1;
  const free = (r, c) => r < 0 || c < 0 || r >= H || c >= W ? false : (outside(r, c) ? true : !board[r - 1][c - 1]);
  const D = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const sr = ar + 1, sc = ac + 1, tr = br + 1, tc = bc + 1;
  const outMax = maxTurns;
  const best = new Map();
  const q = [];
  for (let d = 0; d < 4; d++) q.push([sr, sc, d, 0, false, [[sr, sc]]]);
  while (q.length) {
    const [r, c, d, t, viaOut, path] = q.shift();
    let nr = r + D[d][0], nc = c + D[d][1];
    let out = viaOut;
    while (nr >= 0 && nc >= 0 && nr < H && nc < W) {
      if (nr === tr && nc === tc) {
        if (t <= maxTurns || out) return [...path, [nr, nc]].map(([y, x]) => [y - 1, x - 1]);
        break;
      }
      if (!free(nr, nc)) break;
      if (outside(nr, nc)) out = true;
      const key = `${nr},${nc},${d},${out ? 1 : 0}`;
      if (!(best.has(key) && best.get(key) <= t)) {
        best.set(key, t);
        if (t < outMax) for (let nd = 0; nd < 4; nd++) if (nd !== d && (nd ^ 1) !== d) q.push([nr, nc, nd, t + 1, out, [...path, [nr, nc]]]);
      }
      nr += D[d][0]; nc += D[d][1];
    }
  }
  return null;
}
// mavjud birorta juftlik (maslahat)
export function findAnyPair(board) {
  const byKind = new Map();
  board.forEach((row, r) => row.forEach((k, c) => { if (k) { if (!byKind.has(k)) byKind.set(k, []); byKind.get(k).push([r, c]); } }));
  for (const list of byKind.values()) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const p = findPath(board, list[i], list[j]); if (p) return [list[i], list[j], p]; }
  return null;
}
export const remaining = (board) => board.reduce((s, row) => s + row.filter(Boolean).length, 0);

// gravitatsiya: rasmlar ko'rsatilgan tomonga suriladi
export function applyGravity(board, grav) {
  if (!grav) return board;
  const R = board.length, Cn = board[0].length;
  let b = board.map((row) => row.slice());
  const packLine = (vals, towardStart) => { const v = vals.filter(Boolean); const pad = Array(vals.length - v.length).fill(0); return towardStart ? [...v, ...pad] : [...pad, ...v]; };
  const vert = (fn) => { for (let c = 0; c < Cn; c++) { const col = fn(b.map((row) => row[c])); for (let r = 0; r < R; r++) b[r][c] = col[r]; } };
  const horiz = (fn) => { for (let r = 0; r < R; r++) b[r] = fn(b[r]); };
  // yarmilarga bo'lib: inward — markazga, outward — chetlarga
  const halves = (line, inward) => { const h = Math.floor(line.length / 2); return [...packLine(line.slice(0, h), !inward), ...packLine(line.slice(h), inward)]; };
  switch (grav) {
    case 'down': vert((l) => packLine(l, false)); break;
    case 'up': vert((l) => packLine(l, true)); break;
    case 'left': horiz((l) => packLine(l, true)); break;
    case 'right': horiz((l) => packLine(l, false)); break;
    case 'center': case 'inH': horiz((l) => halves(l, true)); break;
    case 'outH': horiz((l) => halves(l, false)); break;
    case 'inV': vert((l) => halves(l, true)); break;
    case 'outV': vert((l) => halves(l, false)); break;
    // burchakka: avval tik, keyin yotiq suriladi
    case 'dl': vert((l) => packLine(l, false)); horiz((l) => packLine(l, true)); break;
    case 'dr': vert((l) => packLine(l, false)); horiz((l) => packLine(l, false)); break;
    case 'ul': vert((l) => packLine(l, true)); horiz((l) => packLine(l, true)); break;
    case 'ur': vert((l) => packLine(l, true)); horiz((l) => packLine(l, false)); break;
    default: break;
  }
  return b;
}

export class MatchGame {
  constructor({ rnd = Math.random, now = Date.now, hints = 3, shuffles = 3, extraTime = 0 } = {}) {
    this.rnd = rnd; this.now = now;
    this.level = 0; this.score = 0; this.hints = hints; this.shuffles = shuffles; this.extraTime = extraTime;
    this.phase = 'play'; // play | paused | levelup | over | won
    this.combo = 0; this.lastAt = 0; this.pairs = 0; this.autoShuffles = 0;
    this.startLevel();
  }
  startLevel() {
    const L = LEVELS[this.level];
    const n = L.rows * L.cols;
    const tiles = [];
    for (let i = 0; i < n / 2; i++) { const k = 1 + (i % L.kinds); tiles.push(k, k); }
    shuffleArr(tiles, this.rnd);
    this.board = Array.from({ length: L.rows }, (_, r) => tiles.slice(r * L.cols, (r + 1) * L.cols));
    this.ensureMove();
    this.deadline = this.now() + (L.time + this.extraTime) * 1000;
    this.levelTime = (L.time + this.extraTime) * 1000;
    this.phase = 'play';
  }
  // yurish qolmasa — bepul aralashtiramiz
  ensureMove() {
    for (let k = 0; k < 30 && remaining(this.board) && !findAnyPair(this.board); k++) { this.reshuffle(); if (k === 0) this.autoShuffles++; }
  }
  reshuffle() {
    const vals = shuffleArr(this.board.flat().filter(Boolean), this.rnd);
    let i = 0;
    this.board = this.board.map((row) => row.map((v) => (v ? vals[i++] : 0)));
  }
  timeLeft() { return this.phase === 'paused' ? this.pausedLeft : Math.max(0, this.deadline - this.now()); }
  tick() {
    if (this.phase === 'play' && this.now() >= this.deadline) { this.phase = 'over'; return true; }
    return false;
  }
  pick(a, b) {
    if (this.tick()) return { err: 'mt_time' };
    if (this.phase !== 'play') return { err: 'mt_bad' };
    const path = findPath(this.board, a, b);
    if (!path) return { err: 'mt_nopath' };
    const kind = this.board[a[0]][a[1]];
    this.board[a[0]][a[1]] = 0; this.board[b[0]][b[1]] = 0;
    const now = this.now();
    this.combo = now - this.lastAt < 3500 ? this.combo + 1 : 0;
    this.lastAt = now;
    const gained = 10 + Math.min(this.combo, 10) * 2;
    this.score += gained;
    this.pairs++;
    this.board = applyGravity(this.board, LEVELS[this.level].grav);
    let shuffled = false;
    if (!remaining(this.board)) {
      // bosqich tugadi: qolgan vaqt uchun bonus
      const bonus = Math.floor(this.timeLeft() / 1000) * 2;
      this.score += bonus + 100;
      if (this.level >= LEVELS.length - 1) { this.phase = 'won'; return { ok: true, path, kind, gained, bonus, won: true }; }
      this.level++;
      this.startLevel();
      return { ok: true, path, kind, gained, bonus, levelUp: this.level + 1 };
    }
    if (!findAnyPair(this.board)) { this.ensureMove(); shuffled = true; }
    return { ok: true, path, kind, gained, combo: this.combo, shuffled };
  }
  hint() {
    if (this.phase !== 'play' || this.hints <= 0) return { err: 'mt_nohint' };
    const p = findAnyPair(this.board);
    if (!p) return { err: 'mt_nohint' };
    this.hints--;
    return { ok: true, a: p[0], b: p[1] };
  }
  useShuffle() {
    if (this.phase !== 'play' || this.shuffles <= 0) return { err: 'mt_noshuffle' };
    this.shuffles--;
    this.reshuffle();
    this.ensureMove();
    return { ok: true };
  }
  pause() { if (this.phase === 'play') { this.pausedLeft = this.timeLeft(); this.phase = 'paused'; } }
  resume() { if (this.phase === 'paused') { this.deadline = this.now() + this.pausedLeft; this.phase = 'play'; } }
  end() { if (this.phase !== 'won') this.phase = 'over'; }
  view() {
    return { board: this.board, level: this.level + 1, levels: LEVELS.length, score: this.score, hints: this.hints, shuffles: this.shuffles, phase: this.phase,
      timeLeft: this.timeLeft(), levelTime: this.levelTime, grav: LEVELS[this.level].grav, combo: this.combo };
  }
}
