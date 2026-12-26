// Rangli (Uno uslubida): botlar o'ynaydi; kartalar soni saqlanadi; maxsus kartalar
import assert from 'node:assert/strict';
import { UnoGame } from '../server/uno.js';
let seed = 9; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
let T = 0;
for (let g = 0; g < 60; g++) {
  const n = 2 + (g % 5);
  const G = new UnoGame({ players: Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: true, level: ['easy', 'normal', 'hard'][i % 3] })), rnd, now: () => T });
  for (let k = 0; k < 3000 && G.phase !== 'over'; k++) { T += 100; G.tick(); const i = G.waitingFor()[0]; if (i != null && !G.botAct(i)) { T += 30000; G.tick(); } }
  assert.equal(G.phase, 'over', 'tugadi ' + g);
  const total = G.deck.length + G.discard.length + G.players.reduce((s, p) => s + p.hand.length, 0);
  assert.equal(total, 108, 'kartalar soni');
  assert.equal(G.players[G.winner].hand.length, 0);
}
// +2: keyingi o'yinchi 2 ta oladi va navbatni o'tkazadi
const G = new UnoGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }], rnd, now: () => 0 });
G.cur = 0; G.dir = 1; G.color = 'r'; G.discard.push({ id: 900, c: 'r', v: '5' });
G.players[0].hand = [{ id: 901, c: 'r', v: 'd2' }, { id: 902, c: 'g', v: '1' }];
const bN = G.players[1].hand.length;
G.play(0, 901); assert.equal(G.players[1].hand.length, bN + 2); assert.equal(G.cur, 2);
// rang tanlash
G.players[2].hand = [{ id: 903, c: 'k', v: 'w' }, { id: 904, c: 'b', v: '3' }];
G.play(2, 903); assert.equal(G.phase, 'color'); G.setColor(2, 'b'); assert.equal(G.color, 'b'); assert.equal(G.cur, 0);
console.log('uno-sim OK');
