// "Rangli" (Uno uslubidagi o'yin) — 2–6 o'yinchi, 108 karta: 4 rang × (0, 1–9 ×2, To'xta ×2, Teskari ×2, +2 ×2) + Rang ×4 + Rang+4 ×4.
// Navbatda: rangi yoki soni/belgisi mos karta tashlanadi yoki koloda ustidan bitta olinadi (mos bo'lsa — darhol tashlash mumkin).
// Bitta karta qolganda "Bitta!" deyish kerak — aytilmasa +2 karta jarima. Birinchi bo'lib kartasi tugagan yutadi.
import { TurnBase } from './turnbase.js';

export const TURN_MS = 20_000;
export const COLOR_MS = 12_000;
export const ONE_MS = 3_500;
const COLORS = ['r', 'y', 'g', 'b'];
const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pts = (c) => (c.v === 'w' || c.v === 'w4' ? 50 : ['s', 'rv', 'd2'].includes(c.v) ? 20 : Number(c.v));

export class UnoGame extends TurnBase {
  constructor(opts) {
    super(opts, (p) => ({ back: p.back || 'classic', hand: [], said: false }));
    const deck = [];
    let id = 0;
    for (const c of COLORS) {
      deck.push({ id: ++id, c, v: '0' });
      for (let k = 0; k < 2; k++) for (const v of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 's', 'rv', 'd2']) deck.push({ id: ++id, c, v });
    }
    for (let k = 0; k < 4; k++) { deck.push({ id: ++id, c: 'k', v: 'w' }); deck.push({ id: ++id, c: 'k', v: 'w4' }); }
    this.deck = shuffle(deck, this.rnd);
    for (const p of this.players) for (let k = 0; k < 7; k++) p.hand.push(this.deck.pop());
    // birinchi ochiq karta — oddiy son
    let top = this.deck.findIndex((c) => /^\d$/.test(c.v));
    this.discard = [this.deck.splice(top, 1)[0]];
    this.color = this.discard[0].c;
    this.dir = 1;
    this.cur = Math.floor(this.rnd() * this.players.length);
    this.phase = 'play';     // play | color (rang tanlash) | over
    this.drawn = null;       // shu navbatda olingan karta (darhol tashlash mumkin)
    this.oneAt = null;       // {p, until} — "Bitta!" kutilmoqda
    this.deadline = this.now() + TURN_MS;
  }
  get top() { return this.discard[this.discard.length - 1]; }
  canPlay(c) { return c.c === 'k' || c.c === this.color || c.v === this.top.v; }
  draw1() {
    if (!this.deck.length) {
      const top = this.discard.pop();
      this.deck = shuffle(this.discard.map((c) => (c.c === 'k' || c.wild ? { id: c.id, c: 'k', v: c.v } : c)), this.rnd);
      this.discard = [top];
    }
    return this.deck.pop() || null;
  }
  give(pi, n) { const got = []; for (let k = 0; k < n; k++) { const c = this.draw1(); if (c) { this.players[pi].hand.push(c); got.push(c); } } return got; }
  nextOf(i, steps = 1) { let j = i; for (let k = 0; k < steps; k++) j = this.nextAlive(j, this.dir); return j; }

  // "Bitta!" muddati o'tdimi — aytilmagan bo'lsa jarima
  checkOne() {
    if (!this.oneAt) return;
    if (this.now() < this.oneAt.until) return;
    const p = this.players[this.oneAt.p];
    if (!p.said && p.hand.length === 1) { this.give(this.oneAt.p, 2); this.emit({ k: 'onePenalty', p: this.oneAt.p }); }
    this.oneAt = null;
  }
  sayOne(pi) {
    const p = this.players[pi];
    if (!p || p.hand.length > 2) return { err: 'bad' };
    p.said = true;
    this.emit({ k: 'one', p: pi });
    return { ok: true };
  }

  play(pi, cardId, color) {
    if (this.phase !== 'play' || pi !== this.cur) return { err: 'not_your_turn' };
    const p = this.players[pi];
    const idx = p.hand.findIndex((c) => c.id === Number(cardId));
    if (idx < 0) return { err: 'bad' };
    const c = p.hand[idx];
    if (this.drawn && this.drawn !== c.id) return { err: 'un_bad' };
    if (!this.canPlay(c)) return { err: 'un_bad' };
    p.hand.splice(idx, 1);
    this.discard.push(c);
    this.drawn = null;
    this.emit({ k: 'play', p: pi, card: c });
    if (p.hand.length === 1) { if (p.isBot) p.said = true; this.oneAt = { p: pi, until: this.now() + ONE_MS }; } else p.said = false;
    if (!p.hand.length) { this.oneAt = null; this.finish(pi, (i) => -this.players[i].hand.reduce((s, x) => s + pts(x), 0)); return { ok: true }; }
    if (c.c === 'k') {
      if (COLORS.includes(color)) return this.setColor(pi, color);
      this.phase = 'color'; this.deadline = this.now() + COLOR_MS;
      return { ok: true };
    }
    this.color = c.c;
    this.after(c);
    return { ok: true };
  }
  setColor(pi, color) {
    if (pi !== this.cur || (this.phase !== 'color' && this.top.c !== 'k')) return { err: 'bad' };
    if (!COLORS.includes(color)) return { err: 'bad' };
    this.color = color;
    this.phase = 'play';
    this.emit({ k: 'color', p: pi, c: color });
    this.after(this.top);
    return { ok: true };
  }
  // tashlangan kartaning ta'siri va navbatni o'tkazish
  after(c) {
    const n = this.alive().length;
    if (c.v === 'rv') { this.dir = -this.dir; this.emit({ k: 'reverse', dir: this.dir }); if (n === 2) { this.turnTo(this.cur); return; } }
    if (c.v === 's') { const sk = this.nextOf(this.cur); this.emit({ k: 'skip', p: sk }); this.turnTo(this.nextOf(this.cur, 2)); return; }
    if (c.v === 'd2' || c.v === 'w4') {
      const vic = this.nextOf(this.cur), k = c.v === 'd2' ? 2 : 4;
      this.give(vic, k);
      this.emit({ k: 'take', p: vic, n: k });
      this.turnTo(this.nextOf(this.cur, 2));
      return;
    }
    this.turnTo(this.nextOf(this.cur));
  }
  turnTo(i) { this.cur = i; this.drawn = null; this.phase = 'play'; this.deadline = this.now() + TURN_MS; }
  drawCard(pi) {
    if (this.phase !== 'play' || pi !== this.cur || this.drawn) return { err: 'not_your_turn' };
    const [c] = this.give(pi, 1);
    this.players[pi].said = false;
    this.emit({ k: 'draw', p: pi });
    if (c && this.canPlay(c)) { this.drawn = c.id; this.deadline = this.now() + TURN_MS; return { ok: true }; }
    this.turnTo(this.nextOf(this.cur));
    return { ok: true };
  }
  pass(pi) {
    if (pi !== this.cur || !this.drawn) return { err: 'bad' };
    this.turnTo(this.nextOf(this.cur));
    return { ok: true };
  }
  resign(pi) {
    const p = this.players[pi];
    if (!p || p.out || this.phase === 'over') return { err: 'bad' };
    p.resigned = true; p.out = true;
    this.deck.push(...p.hand); p.hand = [];
    this.emit({ k: 'resign', p: pi });
    const left = this.alive();
    if (left.length <= 1) { this.finish(left[0] ?? null, (i) => -this.players[i].hand.reduce((s, x) => s + pts(x), 0)); return { ok: true }; }
    if (this.cur === pi) this.turnTo(this.nextOf(pi));
    return { ok: true };
  }
  waitingFor() { return this.phase === 'over' ? [] : [this.cur]; }

  // ---- bot ----
  bestColor(pi) {
    const cnt = { r: 0, y: 0, g: 0, b: 0 };
    for (const c of this.players[pi].hand) if (cnt[c.c] != null) cnt[c.c]++;
    return Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
  }
  botAct(pi) {
    if (pi !== this.cur || this.phase === 'over') return false;
    const p = this.players[pi];
    if (this.phase === 'color') return !!this.setColor(pi, this.bestColor(pi)).ok;
    const lvl = p.auto ? 'normal' : p.level;
    let cand = p.hand.filter((c) => this.canPlay(c) && (!this.drawn || c.id === this.drawn));
    if (!cand.length) return this.drawn ? !!this.pass(pi).ok : !!this.drawCard(pi).ok;
    const nextN = this.players[this.nextOf(pi)].hand.length;
    const score = (c) => {
      if (lvl === 'easy') return this.rnd();
      let s = 0;
      if (c.c === 'k') s -= 30;                          // yovvoyi kartani oxirga saqlaydi
      if (['s', 'd2', 'rv'].includes(c.v)) s += nextN <= 2 ? 40 : 8;
      if (c.v === 'w4') s += nextN <= 2 ? 60 : -10;
      s += p.hand.filter((x) => x.c === c.c).length * (lvl === 'hard' ? 4 : 2);
      s += pts(c) * 0.2;
      return s + this.rnd();
    };
    cand = cand.sort((a, b) => score(b) - score(a));
    const c = cand[0];
    return !!this.play(pi, c.id, c.c === 'k' ? this.bestColor(pi) : undefined).ok;
  }
  tick() {
    let ch = false;
    if (this.oneAt && this.now() >= this.oneAt.until) { this.checkOne(); ch = true; }
    if (this.phase === 'over' || this.now() < this.deadline) return ch;
    this.timeoutOf(this.cur);
    this.botAct(this.cur);
    return true;
  }
  view(i) {
    const me = this.players[i];
    const mine = me ? me.hand : [];
    return {
      me: i, phase: this.phase, cur: this.cur, dir: this.dir, color: this.color, top: this.top, winner: this.winner, deck: this.deck.length,
      hand: mine, playable: me && this.cur === i && this.phase === 'play' ? mine.filter((c) => this.canPlay(c) && (!this.drawn || c.id === this.drawn)).map((c) => c.id) : [],
      drawn: this.cur === i ? this.drawn : null, oneAt: this.oneAt ? { p: this.oneAt.p, until: this.oneAt.until } : null,
      canOne: !!me && me.hand.length <= 2 && !me.said && (me.hand.length === 2 ? this.cur === i : true),
      deadline: this.deadline, serverNow: this.now(), waiting: this.waitingFor(),
      players: this.pubPlayers((p) => ({ n: p.hand.length, said: p.said, back: p.back, pts: p.hand.reduce((s, x) => s + pts(x), 0) })),
    };
  }
}
