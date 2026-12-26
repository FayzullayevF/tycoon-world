// Durak (podkidnoy) — 2–4 o'yinchi, 36 karta. Server hamma narsani hisoblaydi.
// Karta: { s: 0..3 (♠♥♦♣), r: 6..14 (6..A) }, id = "r-s"

export const SUITS = ['S', 'H', 'D', 'C'];
export const TURN_MS = 30_000;    // birinchi karta / himoya uchun
export const PASS_MS = 12_000;    // hammasi urilgandan keyin "Bito"/qo'shish uchun
export const TAKE_MS = 8_000;     // "Olaman" dan keyin qo'shimcha tashlash uchun
export const AUTO_PASS_MS = Number(process.env.DK_AUTO_PASS_MS || 1200); // qo'shadigan karta yo'q — o'zi Bas/Bito
// Koloda: 24 (9–A), 36 (6–A), 52 (2–A). Kolodada kamida 1 karta qolishi uchun o'yinchilar soni cheklanadi.
export const DECKS = { 24: 9, 36: 6, 52: 2 };
export const MAX_PLAYERS = { 24: 3, 36: 5, 52: 6 };
export const MODES = ['podkidnoy', 'perevodnoy'];

const cid = (c) => `${c.r}-${c.s}`;
const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class DurakGame {
  /** players: [{id,name,isBot,vip,level,skin}] */
  constructor({ players, rnd = Math.random, now = Date.now, deckSize = 36, mode = 'podkidnoy' }) {
    this.rnd = rnd; this.now = now;
    this.deckSize = DECKS[deckSize] ? deckSize : 36;
    this.mode = MODES.includes(mode) ? mode : 'podkidnoy';
    let deck = [];
    for (let s = 0; s < 4; s++) for (let r = DECKS[this.deckSize]; r <= 14; r++) deck.push({ s, r });
    deck = shuffle(deck, rnd);
    this.players = players.map((p) => ({ id: p.id, name: p.name, isBot: !!p.isBot, vip: !!p.vip, level: p.level || 'normal', skin: p.skin || 'classic',
      hand: [], out: false, place: 0, timeouts: 0, auto: false, connected: true, passed: false }));
    for (let k = 0; k < 6; k++) for (const p of this.players) p.hand.push(deck.pop());
    this.trumpCard = deck[0];          // eng ostki karta — ochiq turadi va oxirida olinadi
    this.trump = this.trumpCard.s;
    this.deck = deck;                  // oxiridan olinadi (pop), trump eng oxirida
    this.table = [];                   // [{a: card, d: card|null}]
    this.discard = 0;
    this.finishOrder = [];
    this.firstBout = true;
    this.events = []; this.seq = 0;
    this.phase = 'attack';             // attack | over
    this.taking = false;               // himoyachi "Olaman" degan
    this.result = null;
    // birinchi hujumchi — eng kichik kozirli o'yinchi
    let best = -1, bestR = 99;
    this.players.forEach((p, i) => p.hand.forEach((c) => { if (c.s === this.trump && c.r < bestR) { bestR = c.r; best = i; } }));
    this.attacker = best >= 0 ? best : Math.floor(rnd() * this.players.length);
    this.defender = this.nextActive(this.attacker);
    this.boutStart();
    this.sortHands();
  }

  emit(e) { this.events.push({ ...e, n: ++this.seq }); }
  drain() { const e = this.events; this.events = []; return e; }
  idxOf(id) { return this.players.findIndex((p) => p.id === id); }
  active() { return this.players.map((_, i) => i).filter((i) => !this.players[i].out); }
  nextActive(i) {
    const n = this.players.length;
    for (let k = 1; k <= n; k++) { const j = (i + k) % n; if (!this.players[j].out) return j; }
    return i;
  }
  sortHands() {
    const tr = this.trump;
    for (const p of this.players) p.hand.sort((a, b) => (a.s === tr) - (b.s === tr) || a.s - b.s || a.r - b.r);
  }

  boutStart() {
    this.table = [];
    this.taking = false;
    this.limit = Math.min(this.firstBout ? 5 : 6, this.players[this.defender].hand.length);
    for (const p of this.players) p.passed = false;
    this.deadline = this.now() + TURN_MS;
  }

  attackers() { return this.active().filter((i) => i !== this.defender); }
  ranksOnTable() { const s = new Set(); for (const t of this.table) { s.add(t.a.r); if (t.d) s.add(t.d.r); } return s; }
  unbeaten() { return this.table.filter((t) => !t.d).length; }
  beats(d, a) { return (d.s === a.s && d.r > a.r) || (d.s === this.trump && a.s !== this.trump); }

  // Bu karta bilan hujum/qo'shish mumkinmi?
  // Qo'shadigan kartasi yo'q hujumchilar o'zi "Bas/Bito" qiladi (o'yin qotib qolmasin) — 1.2 s dan keyin
  stuckAttackers() {
    if (this.phase !== 'attack' || !this.table.length || (!this.taking && this.unbeaten())) return [];
    const live = this.attackers().filter((i) => !this.players[i].passed && this.players[i].hand.length);
    return live.length && live.every((i) => !this.players[i].hand.some((c) => this.canThrow(i, c))) ? live : [];
  }
  checkStuck() {
    this.autoPassAt = null;
    if (this.stuckAttackers().length) { this.autoPassAt = this.now() + AUTO_PASS_MS; this.deadline = Math.min(this.deadline, this.autoPassAt); }
  }
  canThrow(pi, c) {
    if (this.phase !== 'attack' || pi === this.defender || this.players[pi].out) return false;
    if (this.table.length >= this.limit) return false;
    // himoyachining qo'lida urilmagan kartalar sonidan ko'p tashlab bo'lmaydi
    if (this.unbeaten() >= this.players[this.defender].hand.length) return false;
    if (!this.table.length) return pi === this.attacker;
    return this.ranksOnTable().has(c.r);
  }

  takeCard(pi, card) {
    const h = this.players[pi].hand;
    const k = h.findIndex((c) => c.s === card?.s && c.r === card?.r);
    if (k < 0) return null;
    return h.splice(k, 1)[0];
  }

  throwCard(pi, card) {
    if (this.phase !== 'attack') return { err: 'phase' };
    const c = this.players[pi].hand.find((x) => x.s === card?.s && x.r === card?.r);
    if (!c) return { err: 'dk_card' };
    if (!this.canThrow(pi, c)) return { err: 'dk_cant' };
    this.takeCard(pi, c);
    this.table.push({ a: c, d: null, by: pi });
    for (const p of this.players) p.passed = false;
    this.emit({ k: 'throw', p: pi, c });
    this.deadline = this.now() + (this.taking ? TAKE_MS : TURN_MS);
    this.checkStuck();
    return { ok: true };
  }

  defend(pi, slot, card) {
    if (this.phase !== 'attack' || pi !== this.defender || this.taking) return { err: 'dk_cant' };
    const t = this.table[slot];
    if (!t || t.d) return { err: 'dk_cant' };
    const c = this.players[pi].hand.find((x) => x.s === card?.s && x.r === card?.r);
    if (!c || !this.beats(c, t.a)) return { err: 'dk_beat' };
    this.takeCard(pi, c);
    t.d = c;
    this.emit({ k: 'beat', p: pi, slot, c });
    this.deadline = this.now() + (this.unbeaten() ? TURN_MS : PASS_MS);
    // himoyachi qo'li bo'shasa (koloda ham bo'sh) — chiqadi
    if (!this.players[pi].hand.length) return this.endBout(false);
    this.checkStuck();
    return { ok: true };
  }

  take(pi) {
    if (this.phase !== 'attack' || pi !== this.defender || this.taking || !this.table.length) return { err: 'dk_cant' };
    this.taking = true;
    for (const p of this.players) p.passed = false;
    this.emit({ k: 'take', p: pi });
    this.deadline = this.now() + TAKE_MS;
    this.checkStuck();
    return { ok: true };
  }

  // Perevodnoy: himoyachi hali hech narsani urmagan bo'lsa, xuddi shu qiymatli karta tashlab hujumni keyingi o'yinchiga o'tkazadi
  canTransfer(pi, c) {
    if (this.mode !== 'perevodnoy' || this.phase !== 'attack' || pi !== this.defender || this.taking) return false;
    if (!this.table.length || this.table.some((t) => t.d) || this.table.some((t) => t.a.r !== c.r)) return false;
    const nd = this.nextActive(pi);
    if (nd === pi) return false;
    const cnt = this.table.length + 1;
    return cnt <= 6 && this.players[nd].hand.length >= cnt;
  }
  transfer(pi, card) {
    const c = this.players[pi].hand.find((x) => x.s === card?.s && x.r === card?.r);
    if (!c) return { err: 'dk_card' };
    if (!this.canTransfer(pi, c)) return { err: 'dk_cant' };
    this.takeCard(pi, c);
    this.table.push({ a: c, d: null, by: pi });
    const nd = this.nextActive(pi);
    this.attacker = pi;
    this.defender = nd;
    this.limit = Math.min(6, this.table.length + this.players[nd].hand.length - this.table.length);
    for (const p of this.players) p.passed = false;
    this.emit({ k: 'transfer', p: pi, to: nd, c });
    this.deadline = this.now() + TURN_MS;
    return { ok: true };
  }

  // Hujumchi: "Bito" (hammasi urilgan) yoki olayotganda "Bas"
  pass(pi) {
    if (this.phase !== 'attack' || pi === this.defender || this.players[pi].out) return { err: 'dk_cant' };
    if (!this.table.length) return { err: 'dk_cant' };
    if (!this.taking && this.unbeaten()) return { err: 'dk_cant' };
    this.players[pi].passed = true;
    this.emit({ k: 'pass', p: pi });
    if (this.attackers().every((i) => this.players[i].passed || !this.players[i].hand.length)) this.endBout(this.taking);
    return { ok: true };
  }

  endBout(took) {
    const d = this.defender;
    if (took) {
      for (const t of this.table) { this.players[d].hand.push(t.a); if (t.d) this.players[d].hand.push(t.d); }
      this.emit({ k: 'took', p: d, n: this.table.reduce((s, t) => s + (t.d ? 2 : 1), 0) });
    } else {
      this.discard += this.table.reduce((s, t) => s + (t.d ? 2 : 1), 0);
      this.emit({ k: 'bito', p: d });
    }
    this.table = [];
    this.firstBout = false;
    // kartalar olish: hujumchi, keyin boshqalar navbat bilan, himoyachi oxirida
    const order = [];
    let i = this.attacker;
    for (let k = 0; k < this.players.length; k++) { if (i !== d && !this.players[i].out) order.push(i); i = (i + 1) % this.players.length; }
    order.push(d);
    for (const pi of order) {
      const p = this.players[pi];
      while (p.hand.length < 6 && this.deck.length) p.hand.push(this.deck.pop());
    }
    this.sortHands();
    this.settleOuts();
    if (this.phase === 'over') return { ok: true };
    // keyingi bout
    if (took) this.attacker = this.nextActive(d);
    else this.attacker = this.players[d].out ? this.nextActive(d) : d;
    this.defender = this.nextActive(this.attacker);
    this.emit({ k: 'bout', a: this.attacker, d: this.defender });
    this.boutStart();
    return { ok: true };
  }

  // Koloda tugagan va qo'li bo'sh o'yinchilar chiqadi (bir vaqtda chiqqanlar — bir xil o'rin)
  settleOuts() {
    if (this.deck.length) return;
    const empties = this.active().filter((i) => !this.players[i].hand.length);
    if (!empties.length) return;
    const place = this.finishOrder.length + 1;
    for (const pi of empties) {
      const p = this.players[pi];
      p.out = true; p.place = place;
      this.finishOrder.push(pi);
      this.emit({ k: 'out', p: pi, place });
    }
    const left = this.active();
    if (left.length <= 1) this.finish(left[0] ?? null);
  }

  finish(durak) {
    if (this.phase === 'over') return;
    this.phase = 'over';
    this.durak = durak; // null — durang
    if (durak != null) { this.players[durak].place = this.players.length; }
    this.emit({ k: 'over', durak });
  }

  resign(pi) {
    if (this.phase === 'over') return { err: 'over' };
    this.players[pi].resigned = true;
    // taslim bo'lgan o'yinchi — durak; qolganlar chiqqan tartibda
    for (const i of this.active()) if (i !== pi) { this.players[i].out = true; this.finishOrder.push(i); this.players[i].place = this.finishOrder.length; }
    this.finish(pi);
    return { ok: true };
  }

  // ---------- vaqt ----------
  tick() {
    if (this.phase === 'over' || this.now() < this.deadline) return false;
    if (this.autoPassAt && this.now() >= this.autoPassAt) {
      this.autoPassAt = null;
      const st = this.stuckAttackers();
      for (const i of st) if (this.phase === 'attack' && !this.players[i].passed) this.pass(i);
      if (st.length) return true;
      this.deadline = this.now() + PASS_MS; return false;
    }
    // kim kutilyapti?
    const waiting = this.waitingFor();
    for (const pi of waiting) {
      const p = this.players[pi];
      if (!p.isBot && !p.auto) { p.timeouts++; if (p.timeouts >= 3) { p.auto = true; this.emit({ k: 'auto', p: pi }); } }
    }
    this.forceMove();
    return true;
  }
  waitingFor() {
    if (this.phase !== 'attack') return [];
    if (!this.table.length) return [this.attacker];
    if (!this.taking && this.unbeaten()) return [this.defender];
    return this.attackers().filter((i) => !this.players[i].passed && this.players[i].hand.length);
  }
  forceMove() {
    if (!this.table.length) { const p = this.players[this.attacker]; return this.throwCard(this.attacker, this.botPick(this.attacker) || p.hand[0]); }
    if (!this.taking && this.unbeaten()) return this.take(this.defender);
    for (const i of this.attackers()) if (!this.players[i].passed && this.phase === 'attack' && this.table.length) this.pass(i);
  }

  // ---------- bot ----------
  val(c) { return c.r + (c.s === this.trump ? 20 : 0); }
  botPick(pi) {
    // birinchi hujum: eng kichik kozir bo'lmagan karta (juftlarini ham hisobga olib)
    const h = this.players[pi].hand;
    if (!h.length) return null;
    const lvl = this.players[pi].level;
    const sorted = h.slice().sort((a, b) => this.val(a) - this.val(b));
    if (lvl === 'easy' && this.rnd() < 0.4) return h[Math.floor(this.rnd() * h.length)];
    return sorted[0];
  }
  // Bot uchun bitta harakat (true — biror narsa qildi)
  botAct(pi) {
    if (this.phase !== 'attack') return false;
    const p = this.players[pi];
    const lvl = p.level;
    if (pi === this.defender) {
      if (this.taking || !this.unbeaten()) return false;
      // o'tkazish (kozir bo'lmagan karta bilan) — eng foydali
      const tr = p.hand.filter((c) => c.s !== this.trump && this.canTransfer(pi, c));
      if (tr.length && lvl !== 'easy') { this.transfer(pi, tr[0]); return true; }
      const slot = this.table.findIndex((t) => !t.d);
      const a = this.table[slot].a;
      const options = p.hand.filter((c) => this.beats(c, a)).sort((x, y) => this.val(x) - this.val(y));
      if (!options.length) { this.take(pi); return true; }
      const c = options[0];
      // kozirni arzon kartaga sarflamaslik: koloda katta bo'lsa va karta past bo'lsa — olib qo'yadi
      const cheap = a.s !== this.trump && a.r <= 9 && c.s === this.trump && c.r >= 11;
      if (lvl !== 'easy' && cheap && this.deck.length > 10 && this.table.length <= 2 && this.rnd() < 0.7) { this.take(pi); return true; }
      this.defend(pi, slot, c);
      return true;
    }
    // hujumchi
    if (!this.table.length) {
      if (pi !== this.attacker) return false;
      this.throwCard(pi, this.botPick(pi));
      return true;
    }
    if (p.passed || !p.hand.length) return false;
    if (!this.taking && this.unbeaten()) return false;
    const ranks = this.ranksOnTable();
    const cand = p.hand.filter((c) => ranks.has(c.r) && this.canThrow(pi, c)).sort((a, b) => this.val(a) - this.val(b));
    const endgame = this.deck.length === 0;
    const pick = cand.find((c) => c.s !== this.trump && (c.r <= 11 || endgame || lvl === 'hard')) || (endgame && cand[0]);
    if (pick && !(lvl === 'easy' && this.rnd() < 0.5)) { this.throwCard(pi, pick); return true; }
    this.pass(pi);
    return true;
  }

  // ---------- klientga ----------
  view(pi) {
    const me = this.players[pi];
    return {
      phase: this.phase, me: pi, mode: this.mode, deckSize: this.deckSize, attacker: this.attacker, defender: this.defender, taking: this.taking, limit: this.limit,
      trump: this.trump, trumpCard: this.deck.length ? this.trumpCard : null, deck: this.deck.length, discard: this.discard,
      table: this.table.map((t) => ({ a: t.a, d: t.d, by: t.by })),
      hand: me.hand, deadline: this.deadline, serverNow: this.now(), waiting: this.waitingFor(),
      players: this.players.map((p, i) => ({ id: p.id, name: p.name, isBot: p.isBot, vip: p.vip, skin: p.skin, cards: p.hand.length, out: p.out, place: p.place,
        passed: p.passed, auto: p.auto, connected: p.connected })),
      durak: this.phase === 'over' ? this.durak : undefined,
    };
  }
}
