// Botlar o'rtasida minglab o'yin: dvigatel xatosiz tugashini va pul/holat to'g'riligini tekshiradi
import { Game } from '../server/engine.js';
import { BOARD } from '../server/maps.js';

let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

let trades = 0, tradesOk = 0, auctions = 0;
let games = 0, byLast = 0, byTime = 0, totalTurns = 0;
for (let g = 0; g < 2000; g++) {
  let clock = 0;
  const n = 2 + (g % 5);
  const players = Array.from({ length: n }, (_, i) => ({ id: 'b' + i, name: 'Bot' + i, color: '#fff', isBot: true }));
  const game = new Game({ players, mapId: 'uz', rnd, now: () => clock });
  let steps = 0;
  while (game.phase !== 'over') {
    if (++steps > 20000) throw new Error('cheksiz sikl');
    // ba'zida tasodifiy savdo taklifi
    if (['roll', 'end'].includes(game.phase) && !game.trade && rnd() < 0.08) {
      const me = game.turn, others = game.players.map((_, i) => i).filter((i) => i !== me && !game.players[i].bankrupt);
      const to = others[Math.floor(rnd() * others.length)];
      const mine = Object.keys(game.props).map(Number).filter((c) => game.props[c].owner === me && !game.props[c].houses);
      const his = Object.keys(game.props).map(Number).filter((c) => game.props[c].owner === to && !game.props[c].houses);
      const r = game.actIdx(me, 'trade', { to, give: { money: Math.floor(rnd() * 3) * 50, cells: mine.slice(0, 1) }, want: { money: 0, cells: his.slice(0, 1) } });
      if (r.ok) { trades++; clock += 2000; game.tick(); if (game.events.some((e) => e.k === 'tradeOk')) tradesOk++; game.events = []; }
      if (r.err && !['trade_empty', 'money', 'trade_limit', 'trade_money', 'trade_unfair'].includes(r.err)) throw new Error('savdo: ' + r.err);
    }
    const before = game.phase;
    const r = game.autoAct(game.turn);
    if (r && r.err) throw new Error(`xato: ${r.err} phase=${before}`);
    clock += 4000; // har harakat ~4 soniya
    game.tick();
    for (const e of game.events) { if (e.k === 'tradeOk') tradesOk++; if (e.k === 'auctionWon') auctions++; }
    game.events = [];
    // invariantlar
    for (const p of game.players) {
      if (!p.bankrupt && p.money < 0) throw new Error('manfiy pul ' + p.money);
      if (p.pos < 0 || p.pos >= BOARD.length) throw new Error('pos');
    }
    for (const [k, pr] of Object.entries(game.props)) {
      if (game.players[pr.owner].bankrupt) throw new Error('bankrot egasi ' + k);
      if (pr.houses < 0 || pr.houses > 3) throw new Error('uy soni');
    }
    totalTurns++;
  }
  games++;
  if (game.result.reason === 'last') byLast++; else byTime++;
  if (game.result.ranking.length !== n) throw new Error('reyting');
}
console.log(`sim OK: ${games} o'yin, oxirgi qolgan bilan ${byLast}, vaqt bilan ${byTime}, o'rtacha ${Math.round(totalTurns / games)} harakat, savdo ${tradesOk}/${trades}, auksion ${auctions}`);
