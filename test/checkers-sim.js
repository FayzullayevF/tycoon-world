// Shashka: botlar o'ynaydi; majburiy urish, ketma-ket urish, damka
import assert from 'node:assert/strict';
import { CheckersGame } from '../server/checkers.js';
let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
let T = 0; const t0 = Date.now(); const res = { 0: 0, 1: 0, d: 0 };
for (let g = 0; g < 12; g++) {
  const G = new CheckersGame({ players: [{ id: 'a', name: 'A', isBot: true, level: g % 2 ? 'hard' : 'easy' }, { id: 'b', name: 'B', isBot: true, level: 'normal' }], rnd, now: () => T });
  for (let k = 0; k < 2000 && G.phase !== 'over'; k++) { const i = G.waitingFor()[0]; if (!G.botAct(i)) { T += 60000; G.tick(); } }
  assert.equal(G.phase, 'over');
  res[G.winner ?? 'd']++;
}
console.log('checkers results', res, Date.now() - t0, 'ms');
const empty = () => Array.from({ length: 8 }, () => Array(8).fill(0));
const mk = () => new CheckersGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], rnd, now: () => 0 });
// majburiy urish
let G = mk(); G.board = empty(); G.board[5][2] = { p: 0, k: false }; G.board[4][3] = { p: 1, k: false }; G.board[5][6] = { p: 0, k: false }; G.board[0][1] = { p: 1, k: false };
assert.deepEqual(G.legal(0).map((m) => m.to), [[3, 4]], 'urish majburiy');
// ketma-ket urish
G = mk(); G.board = empty(); G.board[5][0] = { p: 0, k: false }; G.board[4][1] = { p: 1, k: false }; G.board[2][3] = { p: 1, k: false }; G.board[0][7] = { p: 1, k: false };
let r = G.move(0, [5, 0], [3, 2]); assert(r.more && G.cur === 0, 'davom etadi');
r = G.move(0, [3, 2], [1, 4]); assert(!r.more && G.board[4][1] === 0 && G.board[2][3] === 0, 'ikkalasi olindi');
// urish paytida damka bo'lib davom etadi
G = mk(); G.board = empty(); G.board[2][1] = { p: 0, k: false }; G.board[1][2] = { p: 1, k: false }; G.board[2][5] = { p: 1, k: false }; G.board[7][0] = { p: 1, k: false };
r = G.move(0, [2, 1], [0, 3]); assert(G.board[0][3].k && r.more, 'damka bo\'lib davom');
// damka uzoqdan uradi
G = mk(); G.board = empty(); G.board[7][0] = { p: 0, k: true }; G.board[3][4] = { p: 1, k: false }; G.board[0][1] = { p: 1, k: false };
assert(G.legal(0).some((m) => m.to[0] === 2 && m.to[1] === 5), 'uzoqdan urish');
console.log('checkers-sim OK');
