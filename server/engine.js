// Tycoon World — o'yin dvigateli (faqat serverda ishlaydi, klient faqat chizadi)
import { BOARD, JAIL_POS, START_BONUS, START_MONEY, JAIL_FEE } from './maps.js';

export const TURN_MS = 30_000;     // yurish uchun vaqt
export const END_MS = 12_000;      // "Yakunlash" bosqichi uchun vaqt
export const GAME_MS = 20 * 60_000; // butun o'yin vaqti
export const AUCTION_MS = 9_000;   // auksion davomiyligi
export const AUCTION_EXTEND = 4_000; // har taklifdan keyin kamida shuncha qoladi
export const TRADE_MS = 25_000;    // savdo taklifiga javob vaqti
const MAX_TRADES_PER_TURN = 3;
const RENT_MULT = [1, 5, 15, 30];  // 0..3 bino
const MAX_HOUSES = 3;

// Imkoniyat kartalari. Matni klientda tarjima qilinadi (id bo'yicha)
export const CARDS = [
  { id: 'dividend', money: 150 },
  { id: 'fine', money: -100 },
  { id: 'gostart', moveTo: 0 },
  { id: 'jail', jail: true },
  { id: 'back3', move: -3 },
  { id: 'rail', nearestRail: true },
  { id: 'collect', each: 30 },
  { id: 'payeach', each: -30 },
  { id: 'jailfree', jailFree: true },
  { id: 'repairs', perHouse: 25 },
  { id: 'lottery', money: 100 },
  { id: 'go21', moveTo: 21 },
  { id: 'go13', moveTo: 13 },
  { id: 'audit', money: -50 },
  { id: 'investor', money: 200 },
  { id: 'fwd3', move: 3 },
];

const shuffle = (arr, rnd) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const houseCost = (idx) => Math.round(BOARD[idx].price / 2);
export const baseRent = (idx) => Math.round(BOARD[idx].price * 0.1);

export class Game {
  /**
   * @param {{players:{id:any,name:string,color:string,skin?:string,isBot?:boolean}[], mapId:string,
   *          rnd?:()=>number, now?:()=>number, durationMs?:number}} opts
   */
  constructor(opts) {
    this.rnd = opts.rnd || Math.random;
    this.now = opts.now || Date.now;
    this.mapId = opts.mapId || 'uz';
    this.players = shuffle(opts.players, this.rnd).map((p) => ({
      id: p.id, name: p.name, color: p.color, skin: p.skin || 'classic', dice: p.dice || 'classic', vip: !!p.vip, isBot: !!p.isBot,
      money: START_MONEY, pos: 0, inJail: false, jailTurns: 0, jailFree: p.jailFree || 0, shield: p.shield || 0,
      bankrupt: false, auto: false, timeouts: 0, connected: true,
    }));
    this.props = {}; // idx -> { owner: playerIndex, houses, mortgaged }
    this.turn = 0;
    this.phase = 'roll'; // roll | buy | end | over
    this.dice = [1, 1];
    this.doubles = 0;
    this.lastDoubles = false;
    this.pending = null; // { cell }
    this.deck = shuffle(CARDS.map((c) => c.id), this.rnd);
    this.bankruptOrder = [];
    this.events = [];
    this.seq = 0;
    this.startedAt = this.now();
    this.endsAt = this.startedAt + (opts.durationMs || GAME_MS);
    this.deadline = this.startedAt + TURN_MS;
    this.result = null;
    this.auction = null; // { cell, bid, by, ends, startedBy, lastAt, botMax }
    this.trade = null;   // { id, from, to, give:{money,cells}, want:{money,cells}, ends, round }
    this.tradeCount = 0; // shu navbatdagi takliflar soni
    this.tradeSeq = 0;
  }

  // ---------- yordamchi ----------
  emit(e) { this.events.push({ ...e, n: ++this.seq }); }
  drainEvents() { const e = this.events; this.events = []; return e; }
  get cur() { return this.players[this.turn]; }
  idxOf(id) { return this.players.findIndex((p) => p.id === id); }
  alive() { return this.players.filter((p) => !p.bankrupt); }

  setPhase(ph, ms) {
    this.phase = ph;
    this.deadline = this.now() + (ms ?? (ph === 'end' ? END_MS : TURN_MS));
  }

  ownsGroup(pi, g) {
    return BOARD.every((c, idx) => c.kind !== 'prop' || c.g !== g || this.props[idx]?.owner === pi);
  }

  groupCells(g) {
    const r = [];
    BOARD.forEach((c, idx) => { if (c.kind === 'prop' && c.g === g) r.push(idx); });
    return r;
  }

  rentFor(idx, diceSum) {
    const c = BOARD[idx];
    const pr = this.props[idx];
    if (!pr || pr.mortgaged) return 0;
    if (c.kind === 'rail') {
      const n = BOARD.reduce((s, cc, i) => s + (cc.kind === 'rail' && this.props[i]?.owner === pr.owner ? 1 : 0), 0);
      return 25 * 2 ** (n - 1);
    }
    const base = baseRent(idx);
    if (pr.houses > 0) return base * RENT_MULT[pr.houses];
    const fullGroup = this.ownsGroup(pr.owner, c.g) && this.groupCells(c.g).every((i) => !this.props[i].mortgaged);
    return fullGroup ? base * 2 : base;
  }

  worth(pi) {
    const p = this.players[pi];
    if (p.bankrupt) return 0;
    let w = p.money;
    for (const [k, pr] of Object.entries(this.props)) {
      if (pr.owner !== pi) continue;
      const idx = +k;
      w += pr.mortgaged ? Math.round(BOARD[idx].price / 2) : BOARD[idx].price;
      if (BOARD[idx].kind === 'prop') w += pr.houses * houseCost(idx);
    }
    return w;
  }

  // ---------- pul ----------
  give(pi, amount, reason) {
    this.players[pi].money += amount;
    this.emit({ k: 'money', p: pi, a: amount, r: reason });
  }

  // amount ni to'laydi (to = o'yinchi indeksi yoki null = bank). Pul yetmasa avtomatik sotadi/garovga qo'yadi.
  pay(pi, amount, to, reason) {
    const p = this.players[pi];
    if (amount <= 0 || p.bankrupt) return true;
    if (p.money < amount) this.liquidate(pi, amount);
    if (p.money < amount) {
      this.bankrupt(pi, to, reason);
      return false;
    }
    p.money -= amount;
    if (to != null) this.players[to].money += amount;
    this.emit({ k: 'pay', p: pi, to, a: amount, r: reason });
    return true;
  }

  liquidate(pi, need) {
    const p = this.players[pi];
    const mine = Object.entries(this.props).filter(([, pr]) => pr.owner === pi).map(([k]) => +k);
    // 1) binolarni sotish (eng ko'p binoli joydan)
    while (p.money < need) {
      const withH = mine.filter((i) => this.props[i].houses > 0).sort((a, b) => this.props[b].houses - this.props[a].houses);
      if (!withH.length) break;
      const i = withH[0];
      this.props[i].houses--;
      const back = Math.round(houseCost(i) / 2);
      p.money += back;
      this.emit({ k: 'sellHouse', p: pi, c: i, a: back, auto: true });
    }
    // 2) garovga qo'yish (eng arzonidan)
    const free = mine.filter((i) => !this.props[i].mortgaged).sort((a, b) => BOARD[a].price - BOARD[b].price);
    for (const i of free) {
      if (p.money >= need) break;
      this.props[i].mortgaged = true;
      const v = Math.round(BOARD[i].price / 2);
      p.money += v;
      this.emit({ k: 'mortgage', p: pi, c: i, a: v, auto: true });
    }
  }

  bankrupt(pi, to, reason) {
    const p = this.players[pi];
    p.bankrupt = true;
    this.bankruptOrder.push(pi);
    if (to != null && !this.players[to].bankrupt) this.players[to].money += p.money;
    p.money = 0;
    for (const [k, pr] of Object.entries(this.props)) {
      if (pr.owner !== pi) continue;
      if (to != null && !this.players[to].bankrupt) { pr.owner = to; pr.houses = 0; }
      else delete this.props[k];
    }
    if (this.trade && (this.trade.from === pi || this.trade.to === pi)) this.endTrade('bankrupt');
    if (this.auction && this.auction.by === pi) { this.auction.by = null; this.auction.bid = 0; }
    this.emit({ k: 'bankrupt', p: pi, to, r: reason });
    if (this.alive().length <= 1) return this.finish('last');
    if (this.turn === pi && this.phase !== 'over') this.nextTurn();
  }

  // ---------- harakat ----------
  sendJail(pi) {
    const p = this.players[pi];
    p.pos = JAIL_POS; p.inJail = true; p.jailTurns = 0;
    this.lastDoubles = false;
    this.emit({ k: 'jail', p: pi });
  }

  moveBy(pi, steps) {
    const p = this.players[pi];
    const from = p.pos;
    let to = (from + steps) % BOARD.length;
    if (to < 0) to += BOARD.length;
    p.pos = to;
    this.emit({ k: 'move', p: pi, from, to, steps });
    if (steps > 0 && to < from) this.give(pi, START_BONUS, 'start');
    this.land(pi);
  }

  moveTo(pi, to) {
    const p = this.players[pi];
    const steps = (to - p.pos + BOARD.length) % BOARD.length;
    this.moveBy(pi, steps === 0 ? BOARD.length : steps);
  }

  land(pi) {
    if (this.phase === 'over') return;
    const p = this.players[pi];
    const c = BOARD[p.pos];
    if (c.kind === 'prop' || c.kind === 'rail') {
      const pr = this.props[p.pos];
      if (!pr) { this.pending = { cell: p.pos }; return this.setPhase('buy'); }
      if (pr.owner !== pi && !pr.mortgaged) {
        const rent = this.rentFor(p.pos);
        if (p.shield > 0 && rent > 0) {
          p.shield--;
          this.emit({ k: 'shield', p: pi, c: p.pos, a: rent, to: pr.owner });
        } else this.pay(pi, rent, pr.owner, { t: 'rent', c: p.pos });
      }
    } else if (c.kind === 'chance') {
      this.drawCard(pi);
      return; // drawCard o'zi davom ettiradi
    } else if (c.kind === 'tax') {
      this.pay(pi, c.amount, null, { t: 'tax' });
    } else if (c.kind === 'gotojail') {
      this.sendJail(pi);
    }
    this.afterResolve(pi);
  }

  afterResolve(pi) {
    if (this.phase === 'over' || this.turn !== pi) return;
    const p = this.players[pi];
    if (p.bankrupt) return;
    if (this.phase === 'buy') return;
    if (this.lastDoubles && !p.inJail) this.setPhase('roll');
    else this.setPhase('end');
  }

  drawCard(pi) {
    if (!this.deck.length) this.deck = shuffle(CARDS.map((c) => c.id), this.rnd);
    const id = this.deck.shift();
    const card = CARDS.find((c) => c.id === id);
    const p = this.players[pi];
    this.emit({ k: 'card', p: pi, card: id });
    if (card.money > 0) this.give(pi, card.money, 'card');
    else if (card.money < 0) this.pay(pi, -card.money, null, { t: 'card' });
    else if (card.jail) this.sendJail(pi);
    else if (card.jailFree) p.jailFree++;
    else if (card.each) {
      for (let j = 0; j < this.players.length; j++) {
        if (j === pi || this.players[j].bankrupt) continue;
        if (card.each > 0) this.pay(j, card.each, pi, { t: 'card' });
        else if (!this.pay(pi, -card.each, j, { t: 'card' })) break;
      }
    } else if (card.perHouse) {
      const h = Object.values(this.props).reduce((s, pr) => s + (pr.owner === pi ? pr.houses : 0), 0);
      if (h) this.pay(pi, h * card.perHouse, null, { t: 'card' });
    } else if (card.moveTo != null) return this.moveTo(pi, card.moveTo);
    else if (card.move) return this.moveBy(pi, card.move);
    else if (card.nearestRail) {
      let t = p.pos;
      do { t = (t + 1) % BOARD.length; } while (BOARD[t].kind !== 'rail');
      return this.moveTo(pi, t);
    }
    this.afterResolve(pi);
  }

  nextTurn() {
    if (this.phase === 'over') return;
    this.doubles = 0; this.lastDoubles = false; this.pending = null;
    if (this.trade) this.endTrade('turn');
    this.tradeCount = 0;
    let n = this.turn;
    for (let k = 0; k < this.players.length; k++) {
      n = (n + 1) % this.players.length;
      if (!this.players[n].bankrupt) break;
    }
    this.turn = n;
    this.setPhase('roll');
    this.emit({ k: 'turn', p: n });
  }

  finish(reason) {
    if (this.phase === 'over') return;
    this.trade = null; this.auction = null;
    this.phase = 'over';
    const aliveIdx = this.players.map((_, i) => i).filter((i) => !this.players[i].bankrupt);
    aliveIdx.sort((a, b) => this.worth(b) - this.worth(a));
    const ranking = [...aliveIdx, ...this.bankruptOrder.slice().reverse()];
    this.result = {
      reason,
      ranking: ranking.map((i, place) => ({ p: i, place: place + 1, worth: this.worth(i) })),
    };
    this.emit({ k: 'over', reason });
  }

  // ---------- o'yinchi buyruqlari ----------
  act(playerId, a, arg) {
    const pi = this.idxOf(playerId);
    if (pi < 0) return { err: 'not_in_game' };
    return this.actIdx(pi, a, arg);
  }

  actIdx(pi, a, arg) {
    if (this.phase === 'over') return { err: 'over' };
    const p = this.players[pi];
    if (p.bankrupt) return { err: 'bankrupt' };
    if (a === 'resign') { this.bankrupt(pi, null, { t: 'resign' }); return { ok: true }; }
    // navbatdan tashqari ham mumkin bo'lgan buyruqlar
    if (a === 'bid') return this.bid(pi, arg);
    if (a === 'tradeAccept') return this.tradeAnswer(pi, true);
    if (a === 'tradeReject') return this.tradeAnswer(pi, false);
    if (a === 'tradeCounter') return this.tradeCounter(pi, arg);
    if (a === 'tradeCancel') {
      if (!this.trade || this.trade.from !== pi) return { err: 'no_trade' };
      this.endTrade('cancel'); return { ok: true };
    }
    // o'z joylarini boshqarish (yangilash, garov) — istalgan payt, auksiondan tashqari
    if (pi !== this.turn && ['build', 'sellHouse', 'mortgage', 'unmortgage'].includes(a)) {
      if (this.phase === 'auction') return { err: 'phase' };
      return this[a](pi, arg);
    }
    if (pi !== this.turn) return { err: 'not_your_turn' };
    p.timeouts = 0;
    if (!p.isBot) p.auto = false;

    switch (a) {
      case 'roll': {
        if (this.phase !== 'roll') return { err: 'phase' };
        const d1 = 1 + Math.floor(this.rnd() * 6), d2 = 1 + Math.floor(this.rnd() * 6);
        this.dice = [d1, d2];
        const dbl = d1 === d2;
        this.emit({ k: 'roll', p: pi, d: [d1, d2] });
        if (p.inJail) {
          if (dbl) {
            p.inJail = false; p.jailTurns = 0; this.lastDoubles = false;
            this.emit({ k: 'jailOut', p: pi, how: 'dbl' });
            this.moveBy(pi, d1 + d2);
          } else {
            p.jailTurns++;
            if (p.jailTurns >= 3) {
              if (!this.pay(pi, JAIL_FEE, null, { t: 'jail' })) return { ok: true };
              p.inJail = false; p.jailTurns = 0; this.lastDoubles = false;
              this.emit({ k: 'jailOut', p: pi, how: 'pay' });
              this.moveBy(pi, d1 + d2);
            } else {
              this.setPhase('end');
            }
          }
          return { ok: true };
        }
        if (dbl) {
          this.doubles++;
          if (this.doubles >= 3) { this.sendJail(pi); this.setPhase('end'); return { ok: true }; }
        }
        this.lastDoubles = dbl;
        this.moveBy(pi, d1 + d2);
        return { ok: true };
      }
      case 'payJail': {
        if (this.phase !== 'roll' || !p.inJail) return { err: 'phase' };
        if (p.money < JAIL_FEE) return { err: 'money' };
        this.pay(pi, JAIL_FEE, null, { t: 'jail' });
        p.inJail = false; p.jailTurns = 0;
        this.emit({ k: 'jailOut', p: pi, how: 'pay' });
        return { ok: true };
      }
      case 'jailCard': {
        if (this.phase !== 'roll' || !p.inJail || p.jailFree < 1) return { err: 'phase' };
        p.jailFree--; p.inJail = false; p.jailTurns = 0;
        this.emit({ k: 'jailOut', p: pi, how: 'card' });
        return { ok: true };
      }
      case 'buy': {
        if (this.phase !== 'buy' || !this.pending) return { err: 'phase' };
        const idx = this.pending.cell;
        const price = BOARD[idx].price;
        if (p.money < price) return { err: 'money' };
        p.money -= price;
        this.props[idx] = { owner: pi, houses: 0, mortgaged: false };
        this.pending = null;
        this.emit({ k: 'buy', p: pi, c: idx, a: price });
        this.phase = 'end';
        this.afterResolve(pi);
        return { ok: true };
      }
      case 'skip': {
        if (this.phase !== 'buy') return { err: 'phase' };
        const idx = this.pending?.cell;
        this.pending = null;
        this.emit({ k: 'skip', p: pi, c: idx });
        if (idx != null && this.alive().length > 1) { this.startAuction(idx, pi); return { ok: true }; }
        this.phase = 'end';
        this.afterResolve(pi);
        return { ok: true };
      }
      case 'trade': return this.propose(pi, arg);
      case 'end': {
        if (this.phase !== 'end') return { err: 'phase' };
        this.nextTurn();
        return { ok: true };
      }
      case 'build': return this.build(pi, arg);
      case 'sellHouse': return this.sellHouse(pi, arg);
      case 'mortgage': return this.mortgage(pi, arg);
      case 'unmortgage': return this.unmortgage(pi, arg);
      default: return { err: 'unknown' };
    }
  }

  // ---------- auksion ----------
  // Joy sotib olinmasa, hamma uchun qisqa auksion boshlanadi. Kim ko'p taklif qilsa, joy o'shaniki.
  startAuction(idx, startedBy) {
    const t = this.now();
    const price = BOARD[idx].price;
    const botMax = {};
    this.players.forEach((p, i) => {
      if (p.bankrupt || !(p.isBot || p.auto)) return;
      // bot joyni narxining 50–95% igacha oladi, guruhni to'ldirsa qimmatroq ham
      let k = 0.5 + this.rnd() * 0.45;
      const c = BOARD[idx];
      if (c.kind === 'prop' && this.groupCells(c.g).some((j) => j !== idx && this.props[j]?.owner === i)) k += 0.35;
      botMax[i] = Math.max(0, Math.min(Math.round(price * k / 10) * 10, p.money - 120));
    });
    this.auction = { cell: idx, bid: 0, by: null, ends: t + AUCTION_MS, startedBy, lastAt: t, botMax };
    this.phase = 'auction';
    this.deadline = this.auction.ends;
    this.emit({ k: 'auction', c: idx, p: startedBy });
  }

  bid(pi, amount) {
    const au = this.auction;
    if (this.phase !== 'auction' || !au) return { err: 'phase' };
    const p = this.players[pi];
    amount = Math.floor(Number(amount));
    if (!Number.isFinite(amount) || amount < Math.max(10, au.bid + 10)) return { err: 'bid_low' };
    if (amount > p.money) return { err: 'money' };
    if (au.by === pi) return { err: 'bid_top' };
    const t = this.now();
    au.bid = amount; au.by = pi; au.lastAt = t;
    au.ends = Math.max(au.ends, t + AUCTION_EXTEND);
    this.deadline = au.ends;
    this.emit({ k: 'bid', p: pi, a: amount, c: au.cell });
    return { ok: true };
  }

  auctionTick(t) {
    const au = this.auction;
    if (t >= au.ends) return this.closeAuction(), true;
    // botlar: 1–2 soniya o'ylab, keyin taklif qiladi
    if (t - au.lastAt < 1400) return false;
    const cands = Object.entries(au.botMax)
      .map(([i, max]) => [+i, max])
      .filter(([i, max]) => i !== au.by && !this.players[i].bankrupt && max >= au.bid + 10);
    if (!cands.length) return false;
    const [i, max] = cands[Math.floor(this.rnd() * cands.length)];
    const step = au.bid < 60 ? 10 : this.rnd() < 0.5 ? 10 : 50;
    this.bid(i, Math.min(max, Math.max(10, au.bid + step)));
    return true;
  }

  closeAuction() {
    const au = this.auction;
    this.auction = null;
    if (au.by != null && !this.players[au.by].bankrupt && this.players[au.by].money >= au.bid && !this.props[au.cell]) {
      this.players[au.by].money -= au.bid;
      this.props[au.cell] = { owner: au.by, houses: 0, mortgaged: false };
      this.emit({ k: 'auctionWon', p: au.by, c: au.cell, a: au.bid });
    } else this.emit({ k: 'auctionNone', c: au.cell });
    this.phase = 'end';
    this.afterResolve(this.turn);
  }

  // ---------- savdo ----------
  cleanOffer(o) {
    const money = Math.max(0, Math.floor(Number(o?.money) || 0));
    const cells = [...new Set((Array.isArray(o?.cells) ? o.cells : []).map(Number).filter((n) => Number.isInteger(n)))].slice(0, 8);
    return { money, cells };
  }

  // offer: { to, give:{money,cells}, want:{money,cells} }
  checkOffer(from, to, give, want) {
    const P = this.players;
    if (to == null || to === from || !P[to] || P[to].bankrupt) return 'trade_bad';
    if (!give.money && !give.cells.length && !want.money && !want.cells.length) return 'trade_empty';
    if (!give.cells.length && !want.cells.length) return 'trade_empty';
    for (const c of give.cells) { const pr = this.props[c]; if (!pr || pr.owner !== from || pr.houses) return 'trade_cells'; }
    for (const c of want.cells) { const pr = this.props[c]; if (!pr || pr.owner !== to || pr.houses) return 'trade_cells'; }
    // juda adolatsiz savdo (bir hisobdan boshqasiga hamma narsani o'tkazib yuborish) taqiqlanadi
    const val = (o) => o.money + o.cells.reduce((t, c) => t + BOARD[c].price, 0);
    const vg = val(give), vw = val(want);
    if (Math.min(vg, vw) < Math.max(vg, vw) * 0.3) return 'trade_unfair';
    if (give.money > P[from].money) return 'money';
    if (want.money > P[to].money) return 'trade_money';
    return null;
  }

  propose(pi, arg) {
    if (!['roll', 'end'].includes(this.phase)) return { err: 'phase' };
    if (this.trade) return { err: 'trade_busy' };
    if (this.tradeCount >= MAX_TRADES_PER_TURN) return { err: 'trade_limit' };
    const to = Number(arg?.to);
    const give = this.cleanOffer(arg?.give), want = this.cleanOffer(arg?.want);
    const bad = this.checkOffer(pi, to, give, want);
    if (bad) return { err: bad };
    this.tradeCount++;
    this.openTrade(pi, to, give, want, 0);
    return { ok: true };
  }

  openTrade(from, to, give, want, round) {
    const t = this.now();
    this.trade = { id: ++this.tradeSeq, from, to, give, want, ends: t + TRADE_MS, round, at: t };
    // navbat vaqti savdo tugashini kutadi
    this.deadline = Math.max(this.deadline, this.trade.ends + 8000);
    this.emit({ k: 'trade', p: from, to, give, want, round });
  }

  tradeAnswer(pi, yes) {
    const tr = this.trade;
    if (!tr || tr.to !== pi) return { err: 'no_trade' };
    if (!yes) { this.endTrade('reject'); return { ok: true }; }
    const bad = this.checkOffer(tr.from, tr.to, tr.give, tr.want);
    if (bad) { this.endTrade('invalid'); return { err: bad }; }
    const A = this.players[tr.from], B = this.players[tr.to];
    A.money += tr.want.money - tr.give.money;
    B.money += tr.give.money - tr.want.money;
    for (const c of tr.give.cells) this.props[c].owner = tr.to;
    for (const c of tr.want.cells) this.props[c].owner = tr.from;
    this.trade = null;
    this.emit({ k: 'tradeOk', p: tr.from, to: tr.to, give: tr.give, want: tr.want });
    if (this.phase !== 'over') this.deadline = Math.max(this.deadline, this.now() + 8000);
    return { ok: true };
  }

  tradeCounter(pi, arg) {
    const tr = this.trade;
    if (!tr || tr.to !== pi) return { err: 'no_trade' };
    if (tr.round >= 2) return { err: 'trade_limit' };
    // qarshi taklif: endi pi beruvchi, oldingi taklif qiluvchi javob beradi
    const give = this.cleanOffer(arg?.give), want = this.cleanOffer(arg?.want);
    const bad = this.checkOffer(pi, tr.from, give, want);
    if (bad) return { err: bad };
    this.emit({ k: 'tradeNo', p: tr.from, to: tr.to, why: 'counter' });
    this.openTrade(pi, tr.from, give, want, tr.round + 1);
    return { ok: true };
  }

  endTrade(why) {
    const tr = this.trade;
    if (!tr) return;
    this.trade = null;
    this.emit({ k: 'tradeNo', p: tr.from, to: tr.to, why });
  }

  // Bot savdoga qanday qaraydi: guruhni to'ldiradigan joylar qimmatroq
  cellValue(owner, idx, gaining) {
    const c = BOARD[idx];
    let v = this.props[idx]?.mortgaged ? c.price * 0.5 : c.price;
    if (c.kind === 'prop') {
      const others = this.groupCells(c.g).filter((j) => j !== idx);
      if (others.every((j) => this.props[j]?.owner === owner)) v *= gaining ? 1.8 : 1.6;
    }
    return v;
  }

  botTrade(t) {
    const tr = this.trade;
    const B = this.players[tr.to];
    if (!(B.isBot || B.auto) || t - tr.at < 1800) return false;
    const gain = tr.give.money + tr.give.cells.reduce((s, c) => s + this.cellValue(tr.to, c, true), 0);
    // bot bergan joy sherigining guruhini to'ldirsa — qimmatroq baholaydi
    const lose = tr.want.money + tr.want.cells.reduce((s, c) => {
      const cc = BOARD[c];
      let v = this.props[c]?.mortgaged ? cc.price * 0.5 : cc.price;
      if (cc.kind === 'prop' && this.groupCells(cc.g).filter((j) => j !== c).every((j) => this.props[j]?.owner === tr.from)) v *= 1.7;
      if (cc.kind === 'prop' && this.groupCells(cc.g).filter((j) => j !== c).every((j) => this.props[j]?.owner === tr.to)) v *= 1.5;
      return s + v;
    }, 0);
    const okMoney = B.money - tr.want.money >= 100;
    this.tradeAnswer(tr.to, okMoney && gain >= lose * 1.15);
    return true;
  }

  // Yangilash (uy qurish): 1- va 2-uyni istalgan o'z joyingizga qurasiz,
  // 3-bino (mehmonxona) uchun esa guruhning ikkala joyi ham sizda bo'lishi kerak.
  buildBlock(pi, idx) {
    const c = BOARD[idx], pr = this.props[idx];
    if (!c || c.kind !== 'prop' || !pr || pr.owner !== pi) return 'cant';
    if (pr.mortgaged) return 'mortgaged';
    if (pr.houses >= MAX_HOUSES) return 'max';
    if (pr.houses === MAX_HOUSES - 1) {
      if (!this.ownsGroup(pi, c.g)) return 'hotel_group';
      if (this.groupCells(c.g).some((i) => this.props[i].mortgaged)) return 'mortgaged';
    }
    if (this.players[pi].money < houseCost(idx)) return 'money';
    return null;
  }

  canBuild(pi, idx) { return this.buildBlock(pi, idx) === null; }

  build(pi, idx) {
    if (!['roll', 'end', 'buy'].includes(this.phase)) return { err: 'phase' };
    const block = this.buildBlock(pi, idx);
    if (block) return { err: block === 'money' ? 'money' : block === 'hotel_group' ? 'hotel_group' : 'cant_build' };
    const cost = houseCost(idx);
    this.players[pi].money -= cost;
    this.props[idx].houses++;
    this.emit({ k: 'build', p: pi, c: idx, a: cost, h: this.props[idx].houses });
    return { ok: true };
  }

  sellHouse(pi, idx) {
    const pr = this.props[idx];
    if (!pr || pr.owner !== pi || !pr.houses) return { err: 'cant' };
    pr.houses--;
    const back = Math.round(houseCost(idx) / 2);
    this.players[pi].money += back;
    this.emit({ k: 'sellHouse', p: pi, c: idx, a: back });
    return { ok: true };
  }

  mortgage(pi, idx) {
    const pr = this.props[idx];
    if (!pr || pr.owner !== pi || pr.mortgaged) return { err: 'cant' };
    const c = BOARD[idx];
    if (c.kind === 'prop' && this.groupCells(c.g).some((i) => this.props[i]?.houses > 0)) return { err: 'has_houses' };
    pr.mortgaged = true;
    const v = Math.round(c.price / 2);
    this.players[pi].money += v;
    this.emit({ k: 'mortgage', p: pi, c: idx, a: v });
    return { ok: true };
  }

  unmortgage(pi, idx) {
    const pr = this.props[idx];
    if (!pr || pr.owner !== pi || !pr.mortgaged) return { err: 'cant' };
    const cost = Math.round(BOARD[idx].price * 0.55);
    if (this.players[pi].money < cost) return { err: 'money' };
    this.players[pi].money -= cost;
    pr.mortgaged = false;
    this.emit({ k: 'unmortgage', p: pi, c: idx, a: cost });
    return { ok: true };
  }

  // ---------- vaqt / avtomatik harakatlar ----------
  // Har ~0.5 soniyada chaqiriladi. true qaytarsa holat o'zgargan.
  tick() {
    if (this.phase === 'over') return false;
    const t = this.now();
    if (t >= this.endsAt) { this.finish('time'); return true; }
    if (this.phase === 'auction') return this.auctionTick(t);
    if (this.trade) {
      if (t >= this.trade.ends) { this.endTrade('timeout'); return true; }
      if (this.botTrade(t)) return true;
    }
    if (t < this.deadline) return false;
    const p = this.cur;
    if (!p.isBot && !p.auto) {
      p.timeouts++;
      if (p.timeouts >= 3) { p.auto = true; this.emit({ k: 'auto', p: this.turn }); }
    }
    this.autoAct(this.turn, true);
    return true;
  }

  // Vaqt tugaganda yoki bot uchun
  autoAct(pi, timeout = false) {
    const p = this.players[pi];
    const save = p.timeouts, auto = p.auto;
    let r;
    if (this.phase === 'auction') return { ok: true };
    if (this.trade && this.trade.from === pi) this.endTrade('cancel');
    if (this.phase === 'roll') {
      if (p.inJail && p.jailFree) r = this.actIdx(pi, 'jailCard');
      else r = this.actIdx(pi, 'roll');
    } else if (this.phase === 'buy') {
      r = (!timeout || p.auto || p.isBot) && this.botWantsBuy(pi) ? this.actIdx(pi, 'buy') : this.actIdx(pi, 'skip');
    } else if (this.phase === 'end') {
      if (p.isBot || p.auto) this.botBuild(pi);
      r = this.actIdx(pi, 'end');
    }
    p.timeouts = save; p.auto = auto; // actIdx nolga tushirib yubormasin (avto-rejim faqat o'yinchi o'zi bosganda o'chadi)
    return r;
  }

  botWantsBuy(pi) {
    const p = this.players[pi];
    const idx = this.pending?.cell;
    if (idx == null) return false;
    return p.money - BOARD[idx].price >= 150;
  }

  botBuild(pi) {
    const p = this.players[pi];
    // garovdagilarni qaytarish
    for (const [k, pr] of Object.entries(this.props)) {
      if (pr.owner === pi && pr.mortgaged && p.money > Math.round(BOARD[+k].price * 0.55) + 400) this.unmortgage(pi, +k);
    }
    let guard = 0;
    while (guard++ < 10) {
      const can = Object.keys(this.props).map(Number)
        .filter((i) => this.canBuild(pi, i) && p.money - houseCost(i) >= 250)
        .sort((a, b) => this.props[a].houses - this.props[b].houses);
      if (!can.length) break;
      this.build(pi, can[0]);
    }
  }

  // Klientga yuboriladigan holat
  toPublic() {
    return {
      mapId: this.mapId,
      players: this.players.map((p) => ({
        id: p.id, name: p.name, color: p.color, skin: p.skin, dice: p.dice, vip: p.vip, isBot: p.isBot, money: p.money, pos: p.pos,
        inJail: p.inJail, jailFree: p.jailFree, shield: p.shield, bankrupt: p.bankrupt, auto: p.auto, connected: p.connected,
        worth: this.worth(this.players.indexOf(p)),
      })),
      props: this.props,
      turn: this.turn,
      phase: this.phase,
      dice: this.dice,
      pending: this.pending,
      auction: this.auction && { cell: this.auction.cell, bid: this.auction.bid, by: this.auction.by, ends: this.auction.ends },
      trade: this.trade && { id: this.trade.id, from: this.trade.from, to: this.trade.to, give: this.trade.give, want: this.trade.want, ends: this.trade.ends, round: this.trade.round },
      deadline: this.deadline,
      endsAt: this.endsAt,
      serverNow: this.now(),
      result: this.result,
      seq: this.seq,
    };
  }
}
