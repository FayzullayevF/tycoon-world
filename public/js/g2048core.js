// 2048 — umumiy dvigatel (server ham, klient ham ishlatadi). Tasodifiy sonlar urug'li (seed), shuning uchun
// klient yurishni darhol o'zida ko'rsatadi, server esa xuddi shu natijani hisoblab tasdiqlaydi.
export const SIZES = { classic: 4, big: 5, small: 3 };
export const UNDO_KEEP = 8;

// mulberry32 — holati bitta butun son, uni saqlab/tiklab bo'ladi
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

export class Game2048 {
  constructor({ size = 4, seed = 1, undos = 3, hammers = 1 } = {}) {
    this.n = size;
    this.rng = makeRng(seed);
    this.cells = Array(size * size).fill(null); // { id, v }
    this.nextId = 1;
    this.score = 0;
    this.moves = 0;
    this.maxTile = 0;
    this.won = false;       // 2048 ga yetdimi
    this.phase = 'play';    // play | over
    this.undos = undos;
    this.hammers = hammers;
    this.undosUsed = 0;
    this.hist = [];
    this.last = null;       // oxirgi yurish animatsiyasi uchun
    this.spawn(); this.spawn();
    this.last = { dead: [], born: this.cells.filter(Boolean).map((t) => t.id), merged: [] };
  }

  static from(snap) {
    const g = Object.create(Game2048.prototype);
    Object.assign(g, JSON.parse(JSON.stringify(snap)));
    g.rng = makeRng(snap.rng);
    g.hist = g.hist || [];
    return g;
  }
  snapshot() {
    return { n: this.n, rng: this.rng.s, cells: this.cells, nextId: this.nextId, score: this.score, moves: this.moves, maxTile: this.maxTile, won: this.won, phase: this.phase, undos: this.undos, hammers: this.hammers, undosUsed: this.undosUsed, last: this.last };
  }

  empties() { const e = []; this.cells.forEach((c, i) => { if (!c) e.push(i); }); return e; }
  spawn() {
    const e = this.empties();
    if (!e.length) return null;
    const i = e[Math.floor(this.rng.next() * e.length)];
    const v = this.rng.next() < 0.9 ? 2 : 4;
    this.cells[i] = { id: this.nextId++, v };
    this.maxTile = Math.max(this.maxTile, v);
    return i;
  }
  canMove() {
    if (this.empties().length) return true;
    const n = this.n;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const v = this.cells[r * n + c].v;
      if (c + 1 < n && this.cells[r * n + c + 1].v === v) return true;
      if (r + 1 < n && this.cells[(r + 1) * n + c].v === v) return true;
    }
    return false;
  }
  pushHist() {
    this.hist.push(JSON.stringify({ rng: this.rng.s, cells: this.cells, nextId: this.nextId, score: this.score, moves: this.moves, maxTile: this.maxTile, won: this.won }));
    if (this.hist.length > UNDO_KEEP) this.hist.shift();
  }

  // dir: up | down | left | right
  move(dir) {
    if (this.phase !== 'play') return { err: 'tf_over' };
    const n = this.n;
    const lines = [];
    for (let k = 0; k < n; k++) {
      const idx = [];
      for (let j = 0; j < n; j++) {
        if (dir === 'left') idx.push(k * n + j);
        else if (dir === 'right') idx.push(k * n + (n - 1 - j));
        else if (dir === 'up') idx.push(j * n + k);
        else if (dir === 'down') idx.push((n - 1 - j) * n + k);
        else return { err: 'tf_dir' };
      }
      lines.push(idx);
    }
    const before = JSON.stringify(this.cells.map((c) => c && c.id));
    const saved = JSON.stringify({ rng: this.rng.s, cells: this.cells, nextId: this.nextId, score: this.score, moves: this.moves, maxTile: this.maxTile, won: this.won });
    const out = Array(n * n).fill(null);
    const dead = [], merged = [];
    let gained = 0;
    for (const idx of lines) {
      const tiles = idx.map((i) => this.cells[i]).filter(Boolean);
      let w = 0;
      for (let t = 0; t < tiles.length; t++) {
        const a = tiles[t], b = tiles[t + 1];
        if (b && a.v === b.v) {
          const v = a.v * 2;
          const nt = { id: this.nextId++, v };
          dead.push({ id: a.id, v: a.v, to: idx[w] }, { id: b.id, v: b.v, to: idx[w] });
          merged.push(nt.id);
          out[idx[w]] = nt;
          gained += v;
          this.maxTile = Math.max(this.maxTile, v);
          t++;
        } else out[idx[w]] = a;
        w++;
      }
    }
    if (JSON.stringify(out.map((c) => c && c.id)) === before && !dead.length) return { moved: false };
    this.hist.push(saved);
    if (this.hist.length > UNDO_KEEP) this.hist.shift();
    this.cells = out;
    this.score += gained;
    this.moves++;
    const sp = this.spawn();
    const reached = !this.won && this.maxTile >= 2048;
    if (reached) this.won = true;
    this.last = { dead, born: sp != null ? [this.cells[sp].id] : [], merged };
    if (!this.canMove()) this.phase = 'over';
    return { moved: true, gained, reached };
  }

  undo() {
    if (this.undos <= 0) return { err: 'tf_no_undo' };
    const h = this.hist.pop();
    if (!h) return { err: 'tf_no_hist' };
    const s = JSON.parse(h);
    this.rng = makeRng(s.rng);
    Object.assign(this, { cells: s.cells, nextId: s.nextId, score: s.score, moves: s.moves, maxTile: s.maxTile, won: s.won });
    this.undos--; this.undosUsed++;
    this.phase = 'play';
    this.last = { dead: [], born: [], merged: [] };
    return { ok: true };
  }

  // bolg'a: bitta plitkani olib tashlash
  hammer(i) {
    if (this.phase !== 'play' && this.phase !== 'over') return { err: 'tf_over' };
    if (this.hammers <= 0) return { err: 'tf_no_hammer' };
    const t = this.cells[i];
    if (!Number.isInteger(i) || !t) return { err: 'tf_cell' };
    if (this.cells.filter(Boolean).length <= 1) return { err: 'tf_cell' };
    this.pushHist();
    this.cells[i] = null;
    this.hammers--;
    this.phase = 'play';
    this.last = { dead: [{ id: t.id, v: t.v, to: i, smash: true }], born: [], merged: [] };
    return { ok: true };
  }

  end() { this.phase = 'over'; }
  view() { return this.snapshot(); }
}
