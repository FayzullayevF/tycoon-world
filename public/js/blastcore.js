// Blok Master — o'yin mantiqi (server ham, klient ham shu faylni ishlatadi).
// 8×8 maydon, pastda 3 ta shakl. Shaklni bo'sh kataklarga qo'yasiz; to'lgan qator yoki ustun o'chadi.
// Uchala shakl qo'yilgach yangi 3 tasi beriladi. Hech biriga joy qolmasa — "qutqaruv" (3 marta):
// qolgan shakllar 1 katakli bo'lib qoladi. Qutqaruv tugasa yoki rad etilsa — o'yin tugaydi.

export const N = 8;
export const RESCUES = 3;
// shakllar: [qator, ustun] kataklari
const S = (rows) => rows.flatMap((line, r) => [...line].map((ch, c) => (ch === '#' ? [r, c] : null)).filter(Boolean));
export const SHAPES = [
  { id: 'o1', w: 3, cells: S(['#']) },
  { id: 'i2h', w: 5, cells: S(['##']) }, { id: 'i2v', w: 5, cells: S(['#', '#']) },
  { id: 'i3h', w: 6, cells: S(['###']) }, { id: 'i3v', w: 6, cells: S(['#', '#', '#']) },
  { id: 'i4h', w: 5, cells: S(['####']) }, { id: 'i4v', w: 5, cells: S(['#', '#', '#', '#']) },
  { id: 'i5h', w: 3, cells: S(['#####']) }, { id: 'i5v', w: 3, cells: S(['#', '#', '#', '#', '#']) },
  { id: 'o2', w: 7, cells: S(['##', '##']) },
  { id: 'o3', w: 3, cells: S(['###', '###', '###']) },
  { id: 'r23', w: 4, cells: S(['###', '###']) }, { id: 'r32', w: 4, cells: S(['##', '##', '##']) },
  { id: 'l3a', w: 4, cells: S(['#.', '##']) }, { id: 'l3b', w: 4, cells: S(['.#', '##']) }, { id: 'l3c', w: 4, cells: S(['##', '#.']) }, { id: 'l3d', w: 4, cells: S(['##', '.#']) },
  { id: 'l4a', w: 3, cells: S(['#.', '#.', '##']) }, { id: 'l4b', w: 3, cells: S(['.#', '.#', '##']) }, { id: 'l4c', w: 3, cells: S(['##', '#.', '#.']) }, { id: 'l4d', w: 3, cells: S(['##', '.#', '.#']) },
  { id: 'l4e', w: 3, cells: S(['###', '#..']) }, { id: 'l4f', w: 3, cells: S(['###', '..#']) }, { id: 'l4g', w: 3, cells: S(['#..', '###']) }, { id: 'l4h', w: 3, cells: S(['..#', '###']) },
  { id: 't4a', w: 3, cells: S(['###', '.#.']) }, { id: 't4b', w: 3, cells: S(['.#.', '###']) }, { id: 't4c', w: 3, cells: S(['#.', '##', '#.']) }, { id: 't4d', w: 3, cells: S(['.#', '##', '.#']) },
  { id: 's4a', w: 2, cells: S(['.##', '##.']) }, { id: 's4b', w: 2, cells: S(['##.', '.##']) }, { id: 's4c', w: 2, cells: S(['#.', '##', '.#']) }, { id: 's4d', w: 2, cells: S(['.#', '##', '#.']) },
  { id: 'l5a', w: 2, cells: S(['#..', '#..', '###']) }, { id: 'l5b', w: 2, cells: S(['###', '..#', '..#']) }, { id: 'l5c', w: 2, cells: S(['..#', '..#', '###']) }, { id: 'l5d', w: 2, cells: S(['###', '#..', '#..']) },
  { id: 'd2a', w: 2, cells: S(['#.', '.#']) }, { id: 'd2b', w: 2, cells: S(['.#', '#.']) },
];
export const shapeById = (id) => SHAPES.find((x) => x.id === id);
const TOTAL_W = SHAPES.reduce((s, x) => s + x.w, 0);
export const COLORS = 7;

export function emptyBoard() { return Array.from({ length: N }, () => Array(N).fill(0)); }
// joy bormi
export function fits(board, cells, r0, c0) {
  for (const [r, c] of cells) {
    const R = r0 + r, Cc = c0 + c;
    if (R < 0 || Cc < 0 || R >= N || Cc >= N || board[R][Cc]) return false;
  }
  return true;
}
export function anyFit(board, cells) {
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(board, cells, r, c)) return true;
  return false;
}
// qo'ygandan keyin to'ladigan qator va ustunlar
export function fullLines(board) {
  const rows = [], cols = [];
  for (let r = 0; r < N; r++) if (board[r].every((x) => x)) rows.push(r);
  for (let c = 0; c < N; c++) if (board.every((row) => row[c])) cols.push(c);
  return { rows, cols };
}
// ko'lanka uchun: shu joyga qo'yilsa qaysi chiziqlar o'chadi
export function previewClear(board, cells, r0, c0) {
  const b = board.map((row) => row.slice());
  for (const [r, c] of cells) b[r0 + r][c0 + c] = 9;
  return fullLines(b);
}
// ochko: har qo'yilgan katak 1; chiziqlar: 10 × 8 × L × (L+1)/2, combo bilan ko'payadi; maydon to'liq bo'shasa +300
export function lineScore(lines, combo) {
  if (!lines) return 0;
  return Math.round(((10 * N * lines * (lines + 1)) / 2) * (1 + combo * 0.5));
}

// Urug'li tasodif (server va klient bir xil shakllarni hisoblaydi — klient 3 ta shakl tugagach javob kutmaydi)
export function makeRng(state) {
  const r = { s: state >>> 0 };
  r.next = () => {
    r.s = (r.s + 0x6D2B79F5) >>> 0;
    let t = r.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return r;
}
function pickShape(rnd) {
  let x = rnd() * TOTAL_W;
  for (const s of SHAPES) { x -= s.w; if (x < 0) return s; }
  return SHAPES[0];
}
// yangi 3 ta shakl; kamida bittasiga joy bo'lishiga harakat qilinadi
export function dealPieces(board, rnd) {
  let set = null;
  for (let k = 0; k < 12; k++) {
    set = [pickShape(rnd), pickShape(rnd), pickShape(rnd)];
    if (set.some((s) => anyFit(board, s.cells))) break;
  }
  return set.map((s) => ({ id: s.id, cells: s.cells, color: Math.floor(rnd() * COLORS) + 1 }));
}

export class BlastGame {
  constructor({ rnd = null, seed = null, rescues = RESCUES } = {}) {
    if (rnd) this.rnd = rnd;
    else { this.rs = makeRng(seed ?? Math.floor(Math.random() * 2 ** 32)); this.rnd = this.rs.next; }
    this.board = emptyBoard();
    this.score = 0;
    this.combo = 0;       // ketma-ket o'chirishlar
    this.miss = 0;        // o'chirishsiz qo'yishlar (3 ta bo'lsa combo yo'qoladi)
    this.moves = 0;
    this.lines = 0;
    this.rescues = rescues;
    this.rescuesUsed = 0;
    this.phase = 'play';  // play | stuck | over
    this.pieces = [];
    this.deal();
  }
  deal() {
    this.pieces = dealPieces(this.board, this.rnd);
    this.check();
  }
  check() {
    if (this.phase === 'over') return;
    const left = this.pieces.filter(Boolean);
    if (!left.length) return;
    this.phase = left.some((p) => anyFit(this.board, p.cells)) ? 'play' : 'stuck';
  }
  // i — shakl raqami (0..2), r,c — shaklning chap-yuqori burchagi
  place(i, r, c) {
    if (this.phase !== 'play') return { err: 'bl_stuck' };
    const p = this.pieces[i];
    if (!p) return { err: 'bl_bad' };
    r = Number(r); c = Number(c);
    if (!Number.isInteger(r) || !Number.isInteger(c) || !fits(this.board, p.cells, r, c)) return { err: 'bl_nofit' };
    for (const [dr, dc] of p.cells) this.board[r + dr][c + dc] = p.color;
    this.pieces[i] = null;
    this.moves++;
    let gained = p.cells.length;
    const { rows, cols } = fullLines(this.board);
    const L = rows.length + cols.length;
    let perfect = false;
    if (L) {
      for (const R of rows) for (let k = 0; k < N; k++) this.board[R][k] = 0;
      for (const Cc of cols) for (let k = 0; k < N; k++) this.board[k][Cc] = 0;
      gained += lineScore(L, this.combo);
      this.combo++;
      this.miss = 0;
      this.lines += L;
      perfect = this.board.every((row) => row.every((x) => !x));
      if (perfect) gained += 300;
    } else if (++this.miss >= 3) { this.combo = 0; this.miss = 0; }
    this.score += gained;
    if (this.pieces.every((x) => !x)) this.deal(); else this.check();
    return { ok: true, gained, rows, cols, combo: L ? this.combo : 0, perfect };
  }
  // qutqaruv: qolgan shakllar 1 katakli bo'ladi
  rescue() {
    if (this.phase !== 'stuck' || this.rescues <= 0) return { err: 'bl_norescue' };
    this.rescues--;
    this.rescuesUsed++;
    const one = shapeById('o1');
    this.pieces = this.pieces.map((p) => (p ? { id: 'o1', cells: one.cells, color: p.color } : null));
    this.phase = 'play';
    this.check();
    return { ok: true };
  }
  end() { this.phase = 'over'; return { ok: true }; }
  view() {
    return { board: this.board, score: this.score, combo: this.combo, moves: this.moves, lines: this.lines, rescues: this.rescues, phase: this.phase, rs: this.rs ? this.rs.s : null,
      pieces: this.pieces.map((p) => (p ? { id: p.id, color: p.color } : null)) };
  }
}
