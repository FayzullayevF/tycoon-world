// Mafia: botlar o'ynaydi; rollar taqsimoti; g'olib jamoa
import assert from 'node:assert/strict';
import { MafiaGame } from '../server/mafia.js';
let seed = 21; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
let T = 0; const res = { town: 0, mafia: 0 };
for (let g = 0; g < 40; g++) {
  const n = 1 + (g % 8);
  const G = new MafiaGame({ players: Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: true })), rnd, now: () => T });
  assert(G.players.length >= 5);
  const roles = G.players.map((p) => p.role);
  assert.equal(roles.filter((r) => r === 'mafia').length, G.players.length >= 7 ? 2 : 1);
  assert(roles.includes('doctor') && roles.includes('sheriff'));
  for (let k = 0; k < 4000 && G.phase !== 'over'; k++) { T += 1000; for (const i of G.waitingFor()) G.botAct(i); G.tick(); }
  assert.equal(G.phase, 'over', 'tugadi');
  res[G.team]++;
  for (const p of G.players) assert.equal(p.place === 1, (p.role === 'mafia') === (G.team === 'mafia'));
}
// odam: komissar tekshiruvi faqat o'ziga ko'rinadi
const G = new MafiaGame({ players: Array.from({ length: 5 }, (_, i) => ({ id: 'h' + i, name: 'H' + i })), rnd, now: () => 0 });
const sh = G.players.findIndex((p) => p.role === 'sheriff'), maf = G.players.findIndex((p) => p.role === 'mafia');
G.act(sh, maf);
assert.equal(G.view(sh).checked[maf], true); assert.deepEqual(G.view(maf).checked, {});
assert.equal(G.view(sh).players[maf].role, null, 'rol yashirin');
console.log('mafia-sim OK', res);
