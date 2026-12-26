// Nardi: botlar to'liq o'yinlarni o'ynaydi; toshlar soni saqlanadi; asosiy qoidalar
import assert from 'node:assert/strict';
import { NardiGame } from '../server/nardi.js';
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
let T = 0;
for (let g = 0; g < 40; g++) {
  const G = new NardiGame({ players: [{ id: 'a', name: 'A', isBot: true, level: ['easy', 'normal', 'hard'][g % 3] }, { id: 'b', name: 'B', isBot: true }], rnd, now: () => T });
  for (let k = 0; k < 6000 && G.phase !== 'over'; k++) { const i = G.waitingFor()[0]; if (!G.botAct(i)) { T += 60000; G.tick(); } }
  assert.equal(G.phase, 'over', 'o\'yin tugaydi');
  for (const p of G.players) assert.equal(p.off + p.pos.reduce((a, b) => a + b, 0), 15);
  assert.equal(G.players[G.winner].off, 15);
}
const mk = () => new NardiGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], rnd, now: () => 0 });
let G = mk(); G.cur = 0; G.roll(0, [3, 5]);
assert.deepEqual(G.legal(0).map((m) => m.to).sort(), [3, 5], 'boshdan');
G.move(0, 0, 3); assert.deepEqual(G.legal(0).map((m) => `${m.from}-${m.to}`), ['3-8'], 'boshdan faqat bitta');
G = mk(); G.cur = 0; G.roll(0, [6, 6]); G.move(0, 0, 6);
assert.deepEqual(G.legal(0).map((m) => `${m.from}-${m.to}`), ['0-6'], '6-6: ikkinchi tosh boshdan, raqib boshi to\'sadi');
G = mk(); G.cur = 1; G.roll(1, [2, 1]); assert(G.legal(1).every((m) => m.from === 0), 'ikkinchi o\'yinchi ham boshdan');
console.log('nardi-sim OK');
