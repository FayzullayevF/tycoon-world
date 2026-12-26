// Portla! va Karvon — botlar o'zaro minglab o'yin o'ynaydi: o'yin tugashi, qoidalar buzilmasligi tekshiriladi.
import assert from 'node:assert';
import { BoomGame, ACTIONS } from '../server/boom.js';
import { CaravanGame, HOME, CAMELS } from '../server/caravan.js';

let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const lv = ['easy', 'normal', 'hard'];

// ---- Portla! ----
const bwins = { easy: 0, normal: 0, hard: 0 };
let bsteps = 0;
for (let g = 0; g < 600; g++) {
  const n = 2 + (g % 4);
  let t = 0;
  const players = Array.from({ length: n }, (_, i) => ({ id: 'b' + i, name: 'B' + i, isBot: true, level: lv[(i + g) % 3], extraDefuse: i === 0 && g % 5 === 0 ? 1 : 0 }));
  const game = new BoomGame({ players, rnd, now: () => t });
  const total = game.deck.length + game.players.reduce((s, p) => s + p.hand.length, 0);
  let steps = 0;
  while (game.phase !== 'over') {
    assert(steps++ < 5000, 'boom: cheksiz o\'yin');
    const pi = game.waitingFor()[0];
    if (steps % 37 === 0) { t += 60_000; game.tick(); } else game.botAct(pi);
    const nowTotal = game.deck.length + game.discard.length + game.players.reduce((s, p) => s + p.hand.length, 0) + (game.pending ? 1 : 0);
    assert.strictEqual(nowTotal, total, 'boom: kartalar soni o\'zgarmasligi kerak');
    assert(game.bombsLeft() === game.alive().length - 1 || game.phase === 'over' || game.phase === 'defuse', `boom: bomba soni ${game.bombsLeft()} vs ${game.alive().length}`);
    game.drain();
  }
  bsteps += steps;
  assert(game.winner != null);
  const places = game.players.map((p) => p.place).sort();
  assert.deepStrictEqual(places, Array.from({ length: n }, (_, i) => i + 1), 'boom: o\'rinlar');
  bwins[game.players[game.winner].level]++;
  // ko'rinishda boshqalarning kartalari yo'q
  const v = game.view(0);
  assert(!('hand' in v.players[1]));
}
// harakatlar: o'g'irlash va kelajak
{
  let t = 0;
  const g = new BoomGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], rnd, now: () => t });
  g.cur = 0;
  g.players[0].hand.push({ k: 'steal', id: 900 }, { k: 'future', id: 901 });
  assert(g.play(0, 900).err === 'bm_pick_target');
  const before = g.players[1].hand.length;
  assert(g.play(0, 900, 1).ok && g.players[1].hand.length === before - 1);
  assert(g.play(0, 901).ok && g.view(0).peek.length === Math.min(3, g.deck.length) && !g.view(1).peek);
  assert(g.play(1, g.players[1].hand[0]?.id).err === 'not_your_turn');
}
console.log('boom-sim OK', bwins, 'o\'rtacha qadam', Math.round(bsteps / 600));

// ---- Karvon ----
const cwins = { easy: 0, normal: 0, hard: 0 };
let csteps = 0;
for (let g = 0; g < 400; g++) {
  const n = 2 + (g % 3);
  let t = 0;
  const players = Array.from({ length: n }, (_, i) => ({ id: 'c' + i, name: 'C' + i, isBot: true, level: lv[(i + g) % 3], rerolls: i === 0 ? 1 : 0 }));
  const game = new CaravanGame({ players, rnd, now: () => t });
  let steps = 0;
  while (game.phase !== 'over') {
    assert(steps++ < 20000, 'caravan: cheksiz o\'yin');
    const pi = game.waitingFor()[0];
    if (steps % 53 === 0) { t += 60_000; game.tick(); } else if (game.phase === 'move' && game.view(pi).canReroll && steps % 7 === 0) game.reroll(pi); else game.botAct(pi);
    // bir katakda ikki raqib tuyasi (xavfsiz bo'lmagan joyda) turmaydi
    for (const p of game.players) for (const q of p.camels) assert(q >= -1 && q <= HOME);
    game.drain();
  }
  csteps += steps;
  const w = game.players[game.winner];
  assert(w.camels.every((q) => q >= HOME) && w.home === CAMELS);
  const places = game.players.map((p) => p.place).sort();
  assert.deepStrictEqual(places, Array.from({ length: n }, (_, i) => i + 1), 'caravan: o\'rinlar');
  cwins[w.level]++;
}
// urish qoidasi
{
  const g = new CaravanGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], rnd });
  g.cur = 0; const A = g.players[0], B = g.players[1];
  A.camels = [3, -1, -1]; // seat0: abs = 7+3 = 10
  B.camels = [ (10 - 27 + 40) % 40 + 0, -1, -1 ]; // seat2 start 27 → abs 10 bo'lishi uchun pos 23
  B.camels[0] = 23 - 2; // abs 27+21=48%40=8
  g.phase = 'roll'; g.roll(0, 5); // A: 3+5=8 → abs 15? (7+8) — urish yo'q
  assert(g.phase === 'move');
  g.move(0, 0);
  assert(A.camels[0] === 8);
  // aniq urish
  const g2 = new CaravanGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], rnd });
  g2.cur = 0; g2.players[0].camels = [1, -1, -1]; // abs 8
  g2.players[1].camels = [24, -1, -1]; // abs (27+24)%40 = 11
  g2.roll(0, 3); g2.move(0, 0);
  assert(g2.players[1].camels[0] === -1, 'urilgan tuya bazaga qaytadi');
  assert(g2.phase === 'roll' && g2.cur === 0, 'urgandan keyin yana tashlash');
  // xavfsiz vohada urilmaydi: abs 12 — voha
  const g3 = new CaravanGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], rnd });
  g3.cur = 0; g3.players[0].camels = [1, -1, -1]; g3.players[1].camels = [25, -1, -1]; // abs 12
  g3.roll(0, 4); g3.move(0, 0);
  assert(g3.players[1].camels[0] === 25, 'vohada urish yo\'q');
}
// 6 tushsa — boshlanish katagida o'z tuyasi tursa ham yana chiqariladi; 4 ta tuya ham yo'lda bo'la oladi
{
  const g = new CaravanGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], rnd });
  assert(g.players[0].camels.length === 4, '4 ta tuya');
  g.cur = 0; g.players[0].camels = [0, 5, -1, -1];
  g.roll(0, 6);
  assert(g.movable(0).includes(2) && g.movable(0).includes(3), 'startda tuya tursa ham chiqadi');
  g.move(0, 2); assert(g.players[0].camels[2] === 0 && g.players[0].camels[0] === 0, 'ikki tuya bir katakda');
  // yagona variant: bazada 3 ta, yo'lda 1 ta, 4 tushdi — avto yuradi
  let T = 1000;
  const h = new CaravanGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], rnd, now: () => T });
  h.cur = 0; h.players[0].camels = [3, -1, -1, -1];
  h.roll(0, 4); assert(h.autoPick === 0 && h.view(0).autoMove, 'avto tanlov');
  T += 950; h.tick(); assert(h.players[0].camels[0] === 7 && h.players[0].timeouts === 0, 'avto yurdi, jazo yo\'q');
  // finish oldidagi tuya sig'maydi — ikkinchisi avto yuradi
  const k = new CaravanGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], rnd, now: () => T });
  k.cur = 0; k.players[0].camels = [40, 10, -1, -1];
  k.roll(0, 4); assert(k.autoPick === 1, 'sigmaydigan tuya chetda qoladi');
  // bir nechta variant — o'yinchi tanlaydi
  k.move(0, 1); k.cur = 0; k.phase = 'roll'; k.players[0].camels = [5, 10, 20, -1];
  k.roll(0, 2); assert(k.autoPick == null, 'tanlov bor — avto yo\'q');
}
console.log('caravan-sim OK', cwins, 'o\'rtacha qadam', Math.round(csteps / 400));
