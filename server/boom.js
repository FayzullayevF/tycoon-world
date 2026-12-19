// Portla! — 2–5 o'yinchi, portlovchi kartalar. Server hamma narsani hisoblaydi.
// Navbatdagi o'yinchi istagancha harakat kartasini o'ynaydi, oxirida koloda ustidan 1 ta karta oladi.
// Bomba chiqsa: "Zararsizlantirish" kartasi bo'lsa — bombani kolodaga xohlagan joyga qaytaradi, bo'lmasa — portlaydi va chiqadi.
// Oxirgi qolgan o'yinchi g'olib.

export const TURN_MS = 25_000;
export const DEFUSE_MS = 15_000;
export const STEAL_MS = 12_000;
// harakat kartalari
export const ACTIONS = ['skip', 'attack', 'future', 'shuffle', 'steal', 'reverse'];
const COUNTS = { skip: 4, attack: 4, future: 4, shuffle: 3, steal: 4, reverse: 3 };

const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class BoomGame {
  /** players: [{id,name,isBot,vip,level,skin, extraDefuse, extraFuture}] */
  constructor({ players, rnd = Math.random, now = Date.now }) {
    this.rnd = rnd; this.now = now;
    this.uid = 0;
    const n = players.length;
    const mk = (k) => ({ k, id: ++this.uid });
    // harakat kartalari: o'yinchilar soniga qarab ko'payadi
    let deck = [];
    for (const [k, c] of Object.entries(COUNTS)) for (let i = 0; i < c + Math.floor(n / 2); i++) deck.push(mk(k));
    deck = shuffle(deck, rnd);
    this.players = players.map((p) => ({ id: p.id, name: p.name, isBot: !!p.isBot, vip: !!p.vip, level: p.level || 'normal', skin: p.skin || 'classic', bomb: p.bomb || 'classic',
      hand: [], out: false, place: 0, timeouts: 0, auto: false, connected: true, known: null }));
    // har kimga: 1 zararsizlantirish + 4 ta harakat kartasi (+ do'kondan/VIP qo'shimchalar)
    players.forEach((src, i) => {
      const p = this.players[i];
      p.hand.push(mk('defuse'));
      for (let k = 0; k < 4; k++) p.hand.push(deck.pop());
      for (let k = 0; k < (src.extraDefuse || 0); k++) p.hand.push(mk('defuse'));
      for (let k = 0; k < (src.extraFuture || 0); k++) p.hand.push(mk('future'));
    });
    // kolodaga: qo'shimcha zararsizlantirishlar (2 ta, 2 kishida 1 ta) va n-1 bomba
    for (let i = 0; i < (n <= 2 ? 1 : 2); i++) deck.push(mk('defuse'));
    for (let i = 0; i < n - 1; i++) deck.push(mk('bomb'));
    this.deck = shuffle(deck, rnd); // oxiri — koloda usti
    this.discard = [];
    this.dir = 1;
    this.cur = Math.floor(rnd() * n);
    this.turns = 1;            // joriy o'yinchi necha marta karta olishi kerak (hujumda 2+)
    this.phase = 'play';       // play | defuse | steal | over
    this.events = []; this.seq = 0;
    this.finishOrder = [];
    this.winner = null;
    this.peek = null;          // { p, cards } — "kelajakni ko'rish" faqat o'sha o'yinchiga
    this.deadline = this.now() + TURN_MS;
    this.sortHands();
  }

  emit(e) { this.events.push({ ...e, n: ++this.seq }); }
  drain() { const e = this.events; this.events = []; return e; }
  idxOf(id) { return this.players.findIndex((p) => p.id === id); }
  alive() { return this.players.map((_, i) => i).filter((i) => !this.players[i].out); }
  nextAlive(i, dir = this.dir) {
    const n = this.players.length;
    for (let k = 1; k <= n; k++) { const j = (((i + dir * k) % n) + n) % n; if (!this.players[j].out) return j; }
    return i;
  }
  sortHands() { const ord = ['defuse', ...ACTIONS]; for (const p of this.players) p.hand.sort((a, b) => ord.indexOf(a.k) - ord.indexOf(b.k)); }
  bombsLeft() { return this.deck.filter((c) => c.k === 'bomb').length; }
  take(p, cardId) { const i = p.hand.findIndex((c) => c.id === cardId); return i < 0 ? null : p.hand.splice(i, 1)[0]; }
  // koloda o'zgarsa, oldingi "ko'rilgan" ma'lumot eskiradi
  forget() { for (const p of this.players) p.known = null; }

  endTurn(extra = 0) {
    this.peek = null;
    const from = this.cur;
    this.cur = this.nextAlive(from);
    this.turns = Math.max(1, extra);
    this.phase = 'play';
    this.deadline = this.now() + TURN_MS;
    this.emit({ k: 'turn', p: this.cur, turns: this.turns });
  }
  // bitta "navbat" tugadi (karta olindi yoki o'tkazib yuborildi)
  turnDone() {
    if (this.turns > 1) { this.turns--; this.phase = 'play'; this.deadline = this.now() + TURN_MS; this.emit({ k: 'turn', p: this.cur, turns: this.turns }); return; }
    this.endTurn();
  }

  // ---- harakatlar ----
  play(pi, cardId, target) {
    if (this.phase !== 'play' || pi !== this.cur) return { err: 'not_your_turn' };
    const p = this.players[pi];
    const c = p.hand.find((x) => x.id === cardId);
    if (!c || !ACTIONS.includes(c.k)) return { err: 'bm_bad_card' };
    if (c.k === 'steal') {
      const others = this.alive().filter((i) => i !== pi && this.players[i].hand.length);
      if (!others.length) return { err: 'bm_no_target' };
      if (target == null || !others.includes(Number(target))) return { err: 'bm_pick_target' };
    }
    this.take(p, cardId);
    this.discard.push(c);
    p.timeouts = 0;
    this.emit({ k: 'play', p: pi, c: c.k, to: c.k === 'steal' ? Number(target) : undefined });
    switch (c.k) {
      case 'skip': this.turnDone(); break;
      case 'reverse': this.dir = -this.dir; this.emit({ k: 'dir', dir: this.dir }); this.turnDone(); break;
      case 'attack': { const rest = this.turns > 1 ? this.turns - 1 : 0; this.endTurn(rest + 2); break; }
      case 'shuffle': this.deck = shuffle(this.deck, this.rnd); this.forget(); this.peek = null; this.deadline = this.now() + TURN_MS; break;
      case 'future': {
        const top = this.deck.slice(-3).reverse();
        this.peek = { p: pi, cards: top.map((x) => x.k) };
        p.known = { size: this.deck.length, top: top.map((x) => x.k) };
        this.deadline = this.now() + TURN_MS;
        break;
      }
      case 'steal': {
        const t = this.players[Number(target)];
        const got = t.hand.splice(Math.floor(this.rnd() * t.hand.length), 1)[0];
        p.hand.push(got);
        this.sortHands();
        this.emit({ k: 'stole', p: pi, from: Number(target), c: got.k, priv: [pi, Number(target)] });
        this.deadline = this.now() + TURN_MS;
        break;
      }
      default: break;
    }
    return { ok: true };
  }

  draw(pi) {
    if (this.phase !== 'play' || pi !== this.cur) return { err: 'not_your_turn' };
    const p = this.players[pi];
    const c = this.deck.pop();
    if (p.known) p.known = p.known.top.length > 1 ? { size: this.deck.length, top: p.known.top.slice(1) } : null;
    for (const o of this.players) if (o !== p && o.known) o.known = o.known.top.length > 1 ? { size: this.deck.length, top: o.known.top.slice(1) } : null;
    this.peek = null;
    if (c.k === 'bomb') {
      this.emit({ k: 'bomb', p: pi });
      const d = p.hand.find((x) => x.k === 'defuse');
      if (d) {
        this.take(p, d.id);
        this.discard.push(d);
        this.pending = c;
        this.phase = 'defuse';
        this.deadline = this.now() + DEFUSE_MS;
        this.emit({ k: 'defused', p: pi });
        return { ok: true };
      }
      this.discard.push(c);
      this.explode(pi);
      return { ok: true };
    }
    p.hand.push(c);
    this.sortHands();
    this.emit({ k: 'draw', p: pi, c: c.k, priv: [pi] });
    this.turnDone();
    return { ok: true };
  }

  // bombani kolodaga qaytarish: pos = 0 (eng usti), 1, 2, ... yoki -1 (eng osti), 'rand'
  place(pi, pos) {
    if (this.phase !== 'defuse' || pi !== this.cur) return { err: 'not_your_turn' };
    const n = this.deck.length;
    let idx;
    if (pos === 'rand' || pos == null) idx = Math.floor(this.rnd() * (n + 1));
    else if (Number(pos) < 0) idx = 0;
    else idx = Math.max(0, n - Math.min(n, Number(pos)));
    this.deck.splice(idx, 0, this.pending);
    this.pending = null;
    // bombani qo'ygan o'yinchi joyini biladi; boshqalarning bilgani eskiradi
    this.forget();
    const fromTop = n - idx;
    if (fromTop <= 2) this.players[pi].known = { size: this.deck.length, top: Array.from({ length: fromTop + 1 }, (_, k) => (k === fromTop ? 'bomb' : '?')) };
    this.emit({ k: 'placed', p: pi });
    this.turnDone();
    return { ok: true };
  }

  explode(pi) {
    const p = this.players[pi];
    p.out = true;
    p.place = this.alive().length + 1;
    this.finishOrder.push(pi);
    this.discard.push(...p.hand);
    p.hand = [];
    this.emit({ k: 'boom', p: pi, place: p.place });
    // bomba endi kolodada bitta kam — portlagan bomba olib tashlanadi
    const left = this.alive();
    if (left.length <= 1) return this.finish(left[0] ?? null);
    this.cur = pi;
    this.turns = 1;
    this.endTurn();
  }

  finish(winner) {
    this.phase = 'over';
    this.winner = winner;
    if (winner != null) this.players[winner].place = 1;
    this.peek = null;
    this.emit({ k: 'over', winner });
  }
  resign(pi) {
    const p = this.players[pi];
    if (!p || p.out || this.phase === 'over') return { err: 'bad' };
    p.resigned = true;
    if (this.cur === pi && this.phase === 'defuse') this.pending = null;
    const wasCur = this.cur === pi;
    p.out = true;
    p.place = this.alive().length + 1;
    this.finishOrder.push(pi);
    this.discard.push(...p.hand);
    p.hand = [];
    this.emit({ k: 'resign', p: pi });
    const left = this.alive();
    if (left.length <= 1) { this.finish(left[0] ?? null); return { ok: true }; }
    if (wasCur) { this.turns = 1; this.endTurn(); }
    return { ok: true };
  }

  waitingFor() { return this.phase === 'over' ? [] : [this.cur]; }

  tick() {
    if (this.phase === 'over' || this.now() < this.deadline) return false;
    const p = this.players[this.cur];
    if (!p.isBot && !p.auto) { p.timeouts++; if (p.timeouts >= (this.autoAfter || 2)) { p.auto = true; this.emit({ k: 'auto', p: this.cur }); } }
    if (this.phase === 'defuse') this.place(this.cur, 'rand');
    else this.draw(this.cur);
    return true;
  }

  // ---- bot ----
  botAct(pi) {
    if (pi !== this.cur || this.phase === 'over') return false;
    const p = this.players[pi];
    const lvl = p.auto ? 'easy' : p.level;
    if (this.phase === 'defuse') {
      // keyingi o'yinchiga bomba: aqlli bot eng ustiga qo'yadi (keyingi oladi), oson — tasodifiy
      const nextHasDefuse = this.players[this.nextAlive(pi)].hand.length > 3;
      const pos = lvl === 'easy' ? 'rand' : lvl === 'hard' ? (nextHasDefuse ? 1 : 0) : (this.rnd() < 0.5 ? 0 : 'rand');
      return !!this.place(pi, pos).ok;
    }
    const has = (k) => p.hand.find((c) => c.k === k);
    const bombs = this.bombsLeft(), size = this.deck.length || 1;
    const risk = bombs / size;
    const knowTop = p.known && p.known.size === this.deck.length ? p.known.top[0] : null;
    const escape = () => has('attack') || has('skip') || has('reverse') || has('shuffle');
    if (lvl !== 'easy') {
      if (knowTop === 'bomb') {
        const e = escape();
        if (e) return !!this.play(pi, e.id).ok;
      }
      if (knowTop && knowTop !== 'bomb') return !!this.draw(pi).ok;
      const hasDef = !!has('defuse');
      const scared = lvl === 'hard' ? (!hasDef ? risk > 0.12 : risk > 0.45) : (!hasDef ? risk > 0.25 : risk > 0.6);
      if (scared && has('future') && !p.known) return !!this.play(pi, has('future').id).ok;
      if (scared) { const e = has('attack') || has('skip') || has('reverse'); if (e) return !!this.play(pi, e.id).ok; }
      if (lvl === 'hard' && has('steal') && this.rnd() < 0.5) {
        const t = this.alive().filter((i) => i !== pi && this.players[i].hand.length).sort((a, b) => this.players[b].hand.length - this.players[a].hand.length)[0];
        if (t != null) return !!this.play(pi, has('steal').id, t).ok;
      }
      return !!this.draw(pi).ok;
    }
    // oson bot: ba'zan tasodifiy karta o'ynaydi
    if (p.hand.length && this.rnd() < 0.3) {
      const acts = p.hand.filter((c) => ACTIONS.includes(c.k) && c.k !== 'steal');
      if (acts.length) return !!this.play(pi, acts[Math.floor(this.rnd() * acts.length)].id).ok;
    }
    return !!this.draw(pi).ok;
  }

  view(i) {
    const me = this.players[i];
    return {
      me: i, phase: this.phase, cur: this.cur, turns: this.turns, dir: this.dir,
      deck: this.deck.length, bombs: this.bombsLeft(), top: this.discard.length ? this.discard[this.discard.length - 1].k : null,
      hand: me ? me.hand.map((c) => ({ id: c.id, k: c.k })) : [],
      peek: this.peek && this.peek.p === i ? this.peek.cards : null,
      known: me?.known && me.known.size === this.deck.length ? me.known.top : null,
      deadline: this.deadline, serverNow: this.now(), waiting: this.waitingFor(), winner: this.winner,
      players: this.players.map((p) => ({ id: p.id, name: p.name, isBot: p.isBot, vip: p.vip, skin: p.skin, cards: p.hand.length, out: p.out, place: p.place,
        auto: p.auto, connected: p.connected, resigned: !!p.resigned })),
    };
  }
  // o'yinchiga yuboriladigan voqealar: boshqalarning yashirin kartalari ko'rinmaydi
  eventsFor(i, events) {
    return events.map((e) => (e.priv && !e.priv.includes(i) ? { ...e, c: undefined } : e)).map(({ priv, ...e }) => e);
  }
}
