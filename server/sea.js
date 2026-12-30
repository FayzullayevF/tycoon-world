import { priceList } from './prices.js';
// Dengiz Jangi+ — 1 ga 1 dengiz jangi (Battleship) kapitan kuchlari bilan.
// Server hamma narsani hisoblaydi: raqib kemalari hech qachon klientga yuborilmaydi (o'yin tugaguncha).

export const N = 10;
export const FLEET = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];
export const PLACE_MS = 60_000;
export const TURN_MS = 20_000;
export const POWERS = ['bomb', 'radar', 'torpedo'];
const MAX_POWER_USES = 2; // har bir kuchdan bir o'yinda ko'pi bilan

// Kema ko'rinishlari va kuchlar (do'kon)
export const SEA_SKINS = [
  { id: 'classic', price: 0 },
  { id: 'pirate', price: 300 },
  { id: 'arctic', price: 400 },
  { id: 'desert', price: 500 },
  { id: 'neon', price: 0, vip: true },
  { id: 'gold', price: 0, vip: true },
  { id: 'admiral', price: 0, stars: true }, // faqat Admiral to'plami (Stars) bilan
];
export const SEA_ITEMS = [
  { id: 'bomb', price: 40, n: 1 },
  { id: 'radar', price: 25, n: 1 },
  { id: 'torpedo', price: 35, n: 1 },
  { id: 'bomb5', power: 'bomb', price: 170, n: 5 },
  { id: 'radar5', power: 'radar', price: 100, n: 5 },
  { id: 'torpedo5', power: 'torpedo', price: 150, n: 5 },
];

const idx = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
export const shipCells = (s) => Array.from({ length: s.len }, (_, k) => (s.dir === 'v' ? [s.x, s.y + k] : [s.x + k, s.y]));

// Flotni tekshirish: o'lchamlar, chegaralar, kemalar bir-biriga tegmasligi (burchak bilan ham)
export function validFleet(ships) {
  if (!Array.isArray(ships) || ships.length !== FLEET.length) return false;
  const sizes = ships.map((s) => s?.len).sort((a, b) => b - a);
  if (sizes.join() !== FLEET.join()) return false;
  const occ = new Array(N * N).fill(-1);
  for (let i = 0; i < ships.length; i++) {
    const s = ships[i];
    if (!Number.isInteger(s.x) || !Number.isInteger(s.y) || !['h', 'v'].includes(s.dir)) return false;
    for (const [x, y] of shipCells(s)) {
      if (!inside(x, y)) return false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (inside(nx, ny) && occ[idx(nx, ny)] !== -1 && occ[idx(nx, ny)] !== i) return false;
      }
    }
    for (const [x, y] of shipCells(s)) occ[idx(x, y)] = i;
  }
  return true;
}

export function randomFleet(rnd = Math.random) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const ships = [];
    let ok = true;
    for (const len of FLEET) {
      let placed = false;
      for (let k = 0; k < 300 && !placed; k++) {
        const dir = rnd() < 0.5 ? 'h' : 'v';
        const x = Math.floor(rnd() * (dir === 'h' ? N - len + 1 : N));
        const y = Math.floor(rnd() * (dir === 'v' ? N - len + 1 : N));
        const s = { x, y, len, dir };
        const test = [...ships, s];
        // vaqtincha to'liq bo'lmagan flotni tekshirish uchun soddalashtirilgan tekshiruv
        if (fits(test)) { ships.push(s); placed = true; }
      }
      if (!placed) { ok = false; break; }
    }
    if (ok) return ships;
  }
  throw new Error('fleet');
}
function fits(ships) {
  const occ = new Array(N * N).fill(-1);
  for (let i = 0; i < ships.length; i++) {
    for (const [x, y] of shipCells(ships[i])) {
      if (!inside(x, y)) return false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (inside(nx, ny) && occ[idx(nx, ny)] !== -1) return false;
      }
    }
    for (const [x, y] of shipCells(ships[i])) occ[idx(x, y)] = i;
  }
  return true;
}

export class SeaGame {
  /**
   * players: [{id, name, isBot, vip, skin, powers:{bomb,radar,torpedo}, level?}]
   */
  constructor({ players, rnd = Math.random, now = Date.now, placeMs = PLACE_MS }) {
    this.rnd = rnd; this.now = now;
    this.players = players.map((p) => ({
      id: p.id, name: p.name, isBot: !!p.isBot, vip: !!p.vip, skin: p.skin || 'classic', level: p.level || 'normal',
      powers: { bomb: 0, radar: 0, torpedo: 0, ...(p.powers || {}) }, used: { bomb: 0, radar: 0, torpedo: 0 }, paid: { ...(p.paid || {}) },
      ships: randomFleet(rnd), ready: !!p.isBot, timeouts: 0, auto: false, connected: true,
    }));
    // shots[i] — i-o'yinchi raqib maydoniga otgan o'qlar: 0 noma'lum, 1 xato, 2 tegdi, 3 cho'kdi
    this.shots = [new Array(N * N).fill(0), new Array(N * N).fill(0)];
    this.seen = [new Set(), new Set()]; // radar ko'rsatgan kema kataklari
    this.hits = [[], []]; // hits[i] — i-o'yinchining qaysi kemasi nechta zarba olgan
    this.phase = 'place';
    this.turn = Math.floor(rnd() * 2);
    this.deadline = this.now() + placeMs;
    this.events = []; this.seq = 0;
    this.winner = null; this.reason = null;
    this.startedAt = this.now();
    this.shotsCount = [0, 0]; this.hitCount = [0, 0];
  }

  emit(e) { this.events.push({ ...e, n: ++this.seq }); }
  drain() { const e = this.events; this.events = []; return e; }
  idxOf(id) { return this.players.findIndex((p) => p.id === id); }
  opp(i) { return 1 - i; }

  shipAt(pi, x, y) {
    const ships = this.players[pi].ships;
    for (let s = 0; s < ships.length; s++) if (shipCells(ships[s]).some(([a, b]) => a === x && b === y)) return s;
    return -1;
  }
  sunk(pi, s) { return (this.hits[pi][s] || 0) >= this.players[pi].ships[s].len; }
  alive(pi) { return this.players[pi].ships.some((_, s) => !this.sunk(pi, s)); }

  // ---------- joylashtirish ----------
  setFleet(pi, ships) {
    if (this.phase !== 'place') return { err: 'phase' };
    const clean = (ships || []).map((s) => ({ x: Number(s.x), y: Number(s.y), len: Number(s.len), dir: s.dir }));
    if (!validFleet(clean)) return { err: 'sea_fleet' };
    this.players[pi].ships = clean;
    return { ok: true };
  }
  shuffle(pi) {
    if (this.phase !== 'place') return { err: 'phase' };
    this.players[pi].ships = randomFleet(this.rnd);
    this.players[pi].ready = false;
    return { ok: true };
  }
  ready(pi, ships) {
    if (this.phase !== 'place') return { err: 'phase' };
    if (ships) { const r = this.setFleet(pi, ships); if (r.err) return r; }
    this.players[pi].ready = true;
    this.emit({ k: 'ready', p: pi });
    if (this.players.every((p) => p.ready)) this.startBattle();
    return { ok: true };
  }
  startBattle() {
    this.phase = 'battle';
    this.deadline = this.now() + TURN_MS;
    this.emit({ k: 'battle', p: this.turn });
  }

  // ---------- otish ----------
  // Bitta katakka o'q. Qaytaradi: 'miss' | 'hit' | 'sunk' | null (allaqachon otilgan)
  shootCell(pi, x, y, events) {
    const o = this.opp(pi);
    const sh = this.shots[pi];
    if (!inside(x, y) || sh[idx(x, y)]) return null;
    this.shotsCount[pi]++;
    const s = this.shipAt(o, x, y);
    if (s < 0) { sh[idx(x, y)] = 1; events.push({ x, y, r: 'miss' }); return 'miss'; }
    sh[idx(x, y)] = 2;
    this.hitCount[pi]++;
    this.hits[o][s] = (this.hits[o][s] || 0) + 1;
    if (this.sunk(o, s)) {
      const cells = shipCells(this.players[o].ships[s]);
      for (const [a, b] of cells) sh[idx(a, b)] = 3;
      // cho'kkan kema atrofi — avtomatik "xato" (u yerda kema bo'lishi mumkin emas)
      const around = [];
      for (const [a, b] of cells) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = a + dx, ny = b + dy;
        if (inside(nx, ny) && !sh[idx(nx, ny)]) { sh[idx(nx, ny)] = 1; around.push([nx, ny]); }
      }
      events.push({ x, y, r: 'sunk', ship: this.players[o].ships[s], around });
      return 'sunk';
    }
    events.push({ x, y, r: 'hit' });
    return 'hit';
  }

  afterShots(pi, results, kind) {
    const anyHit = results.some((r) => r.r === 'hit' || r.r === 'sunk');
    this.emit({ k: 'shot', p: pi, kind, cells: results });
    if (!this.alive(this.opp(pi))) return this.finish(pi, 'fleet');
    if (!anyHit) this.turn = this.opp(pi);
    this.deadline = this.now() + TURN_MS;
    if (!anyHit) this.emit({ k: 'turn', p: this.turn });
  }

  fire(pi, x, y) {
    if (this.phase !== 'battle') return { err: 'phase' };
    if (pi !== this.turn) return { err: 'not_your_turn' };
    x = Number(x); y = Number(y);
    if (!inside(x, y) || this.shots[pi][idx(x, y)]) return { err: 'sea_shot' };
    const res = [];
    this.shootCell(pi, x, y, res);
    this.afterShots(pi, res, 'fire');
    return { ok: true };
  }

  power(pi, type, x, y) {
    if (this.phase !== 'battle') return { err: 'phase' };
    if (pi !== this.turn) return { err: 'not_your_turn' };
    const P = this.players[pi];
    if (!POWERS.includes(type)) return { err: 'sea_power' };
    if ((P.powers[type] || 0) <= 0 || P.used[type] >= MAX_POWER_USES) return { err: 'sea_power' };
    x = Math.max(0, Math.min(N - 1, Number(x) || 0)); y = Math.max(0, Math.min(N - 1, Number(y) || 0));
    const sh = this.shots[pi];
    if (type === 'radar') {
      // 3x3 hududdagi raqib kemalarini ko'rsatadi (otmaydi, navbat o'zgarmaydi)
      const found = [];
      let scanned = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (!inside(nx, ny)) continue;
        scanned++;
        if (!sh[idx(nx, ny)] && this.shipAt(this.opp(pi), nx, ny) >= 0) { found.push([nx, ny]); this.seen[pi].add(idx(nx, ny)); }
      }
      if (!scanned) return { err: 'sea_power' };
      this.use(pi, type);
      this.emit({ k: 'radar', p: pi, x, y, found });
      this.deadline = this.now() + TURN_MS;
      return { ok: true };
    }
    const res = [];
    if (type === 'bomb') {
      // 2x2 maydon
      const bx = Math.min(x, N - 2), by = Math.min(y, N - 2);
      const targets = [[bx, by], [bx + 1, by], [bx, by + 1], [bx + 1, by + 1]].filter(([a, b]) => !sh[idx(a, b)]);
      if (!targets.length) return { err: 'sea_shot' };
      this.use(pi, type);
      for (const [a, b] of targets) this.shootCell(pi, a, b, res);
    } else if (type === 'torpedo') {
      // qatorning chap chetidan o'ngga yuradi, birinchi kemaga urilib to'xtaydi
      const row = [];
      for (let a = 0; a < N; a++) if (!sh[idx(a, y)]) row.push(a);
      if (!row.length) return { err: 'sea_shot' };
      this.use(pi, type);
      for (const a of row) {
        const r = this.shootCell(pi, a, y, res);
        if (r === 'hit' || r === 'sunk') break;
      }
    }
    this.afterShots(pi, res, type);
    return { ok: true };
  }
  use(pi, type) { this.players[pi].powers[type]--; this.players[pi].used[type]++; }

  resign(pi) {
    if (this.phase === 'over') return { err: 'over' };
    this.finish(this.opp(pi), 'resign');
    return { ok: true };
  }

  finish(winner, reason) {
    if (this.phase === 'over') return;
    this.phase = 'over';
    this.winner = winner; this.reason = reason;
    this.emit({ k: 'over', p: winner, reason });
  }

  // ---------- vaqt ----------
  tick() {
    if (this.phase === 'over') return false;
    const t = this.now();
    if (t < this.deadline) return false;
    if (this.phase === 'place') {
      for (const p of this.players) if (!p.ready) p.ready = true;
      this.startBattle();
      return true;
    }
    const p = this.players[this.turn];
    if (!p.isBot && !p.auto) {
      p.timeouts++;
      if (p.timeouts >= 3) { p.auto = true; this.emit({ k: 'auto', p: this.turn }); }
    }
    this.botMove(this.turn, true);
    return true;
  }

  // ---------- bot ----------
  // Ehtimollik xaritasi: qolgan kemalar qayerda turishi mumkinligini sanaydi.
  heat(pi) {
    const o = this.opp(pi), sh = this.shots[pi];
    const left = this.players[o].ships.map((s, i) => (this.sunk(o, i) ? 0 : s.len)).filter(Boolean);
    const w = new Array(N * N).fill(0);
    const open = []; // tegilgan, lekin cho'kmagan kataklar
    for (let i = 0; i < N * N; i++) if (sh[i] === 2) open.push(i);
    for (const len of left) {
      for (const dir of ['h', 'v']) {
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const cells = shipCells({ x, y, len, dir });
          if (cells.some(([a, b]) => !inside(a, b) || sh[idx(a, b)] === 1 || sh[idx(a, b)] === 3)) continue;
          const hitsIn = cells.filter(([a, b]) => sh[idx(a, b)] === 2).length;
          if (open.length && !hitsIn) continue; // nishon rejimi: faqat tegilgan joydan o'tadigan variantlar
          const k = open.length ? 1 + hitsIn * 6 : 1;
          for (const [a, b] of cells) if (!sh[idx(a, b)]) w[idx(a, b)] += k;
        }
      }
    }
    for (const i of this.seen[pi]) if (!sh[i]) w[i] += 1000; // radar topgan joylar
    return w;
  }

  botTarget(pi) {
    const p = this.players[pi];
    const sh = this.shots[pi];
    const w = this.heat(pi);
    const cand = [];
    for (let i = 0; i < N * N; i++) if (!sh[i]) cand.push(i);
    if (!cand.length) return null;
    const hunting = !sh.some((v) => v === 2);
    // oson bot: ko'proq tasodifiy otadi
    if (p.level === 'easy' && this.rnd() < (hunting ? 0.8 : 0.35)) return cand[Math.floor(this.rnd() * cand.length)];
    // qiyin bot: ba'zida "sezgi" bilan to'g'ri topadi
    if (p.level === 'hard' && hunting && this.rnd() < 0.1) {
      const real = cand.filter((i) => this.shipAt(this.opp(pi), i % N, Math.floor(i / N)) >= 0);
      if (real.length) return real[Math.floor(this.rnd() * real.length)];
    }
    const max = Math.max(...cand.map((i) => w[i]));
    if (max <= 0) return cand[Math.floor(this.rnd() * cand.length)];
    const thr = p.level === 'hard' ? 1 : hunting ? 0.75 : 0.9;
    const best = cand.filter((i) => w[i] >= max * thr);
    return best[Math.floor(this.rnd() * best.length)];
  }

  botMove(pi) {
    if (this.phase !== 'battle' || pi !== this.turn) return;
    const p = this.players[pi];
    const save = p.timeouts;
    const target = this.botTarget(pi);
    if (target == null) return;
    const x = target % N, y = Math.floor(target / N);
    const hunting = !this.shots[pi].some((v) => v === 2);
    // bot ba'zida kuch ishlatadi (faqat bot o'yinchida — odamning kuchini avtomatik sarflamaymiz)
    if (p.isBot && hunting && this.rnd() < 0.12) {
      const type = ['bomb', 'radar', 'torpedo'].find((tp) => p.powers[tp] > 0 && p.used[tp] < MAX_POWER_USES && this.rnd() < 0.5);
      if (type) {
        const r = this.power(pi, type, x, y);
        if (r.ok) { p.timeouts = save; if (type === 'radar') this.botMove(pi); return; }
      }
    }
    this.fire(pi, x, y);
    p.timeouts = save;
  }

  // ---------- klientga ----------
  view(pi) {
    const o = this.opp(pi);
    const me = this.players[pi], op = this.players[o];
    const over = this.phase === 'over';
    const fleetLeft = (who) => this.players[who].ships.map((s, i) => ({ len: s.len, sunk: this.sunk(who, i) }));
    const sunkShips = (shooter, owner) => this.players[owner].ships.filter((_, i) => this.sunk(owner, i));
    return {
      phase: this.phase, turn: this.turn, me: pi, deadline: this.deadline, serverNow: this.now(), seq: this.seq,
      players: this.players.map((p, i) => ({ id: p.id, name: p.name, isBot: p.isBot, vip: p.vip, skin: p.skin, ready: p.ready, auto: p.auto, connected: p.connected,
        shots: this.shotsCount[i], hits: this.hitCount[i] })),
      myShips: me.ships,
      myHits: this.shots[o], // raqib menga otgan o'qlar
      shots: this.shots[pi],
      seen: [...this.seen[pi]].filter((i) => !this.shots[pi][i]),
      enemySunk: sunkShips(pi, o),
      enemyShips: over ? op.ships : null,
      fleet: fleetLeft(o), myFleet: fleetLeft(pi),
      powers: me.powers, used: me.used, maxUse: MAX_POWER_USES,
      winner: this.winner, reason: this.reason,
    };
  }
}

// yangi narxlar: standart pullik — o'yin olmosi yoki haqiqiy olmos, VIP — haqiqiy olmos
for (const l of [SEA_SKINS]) priceList(l);
