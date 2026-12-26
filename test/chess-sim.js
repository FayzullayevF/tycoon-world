// Shaxmat: perft (yurishlar soni to'g'ri), mot/pat, rokirovka, o'tib urish, botlar o'yini
import assert from 'node:assert/strict';
import { ChessGame } from '../server/chess.js';
let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const mk = (now = () => 0) => new ChessGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], rnd, now });
const G = mk();
const st0 = { board: G.board, turn: 'w', castle: G.castle, ep: null, half: 0 };
const perft = (st, d) => (d === 0 ? 1 : G.legalFor(st).reduce((n, m) => n + perft(G.play(st, m), d - 1), 0));
assert.equal(perft(st0, 1), 20); assert.equal(perft(st0, 2), 400); assert.equal(perft(st0, 3), 8902);
// "Kiwipete" pozitsiyasi: rokirovka, o'tib urish, aylanish — depth 2 = 2039
const kiwi = 'r...k..r/p.ppqpb./bn..pnp./...PN.../.p..P.../..N..Q.p/PPPBBPPP/R...K..R'.split('/').map((r) => r.split('').map((x) => (x === '.' ? '' : x)));
const ks = { board: kiwi, turn: 'w', castle: { K: true, Q: true, k: true, q: true }, ep: null, half: 0 };
assert.equal(perft(ks, 1), 48); assert.equal(perft(ks, 2), 2039);
// qo'zichoq mot (fool's mate)
const F = mk();
F.move(0, [6, 5], [5, 5]); F.move(1, [1, 4], [3, 4]); F.move(0, [6, 6], [4, 6]); F.move(1, [0, 3], [4, 7]);
assert.equal(F.phase, 'over'); assert.equal(F.winner, 1);
// botlar o'yini
let T = 0; const t0 = Date.now(); const res = {};
for (let g = 0; g < 2; g++) {
  const B = new ChessGame({ players: [{ id: 'a', name: 'A', isBot: true, level: g % 2 ? 'hard' : 'easy' }, { id: 'b', name: 'B', isBot: true, level: 'normal' }], rnd, now: () => T });
  for (let k = 0; k < 400 && B.phase !== 'over'; k++) { const i = B.waitingFor()[0]; if (!B.botAct(i)) { T += 70000; B.tick(); } }
  res[g] = B.phase === 'over' ? B.winner ?? 'draw' : 'long';
}
console.log('chess bots', res, Date.now() - t0, 'ms');
// bitta "hard" yurish vaqti
const H = new ChessGame({ players: [{ id: 'a', name: 'A', isBot: true, level: 'hard' }, { id: 'b', name: 'B' }], rnd, now: () => 0 });
let t1 = Date.now(); H.botAct(0); console.log('hard move ms', Date.now() - t1);
console.log('chess-sim OK');
