// Dengiz Jangi+: botlar o'rtasida minglab o'yin — dvigatel xatosiz tugashini tekshiradi
import { SeaGame, validFleet, randomFleet, N } from '../server/sea.js';

let seed = 777;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
for (let i = 0; i < 300; i++) if (!validFleet(randomFleet(rnd))) throw new Error('randomFleet noto\'g\'ri');
// noto'g'ri flotlar rad etilishi kerak
const f = randomFleet(rnd);
if (validFleet(f.slice(1))) throw new Error('kam kema');
if (validFleet([{ ...f[0], x: 9, dir: 'h' }, ...f.slice(1)])) throw new Error('chegara');

let games = 0, totalShots = 0, wins = [0, 0], hardVsEasy = 0;
for (let g = 0; g < 1500; g++) {
  let clock = 0;
  const lv = g % 3 === 0 ? ['hard', 'easy'] : ['normal', 'normal'];
  const game = new SeaGame({ rnd, now: () => clock, players: [
    { id: 'a', name: 'A', isBot: true, level: lv[0], powers: { bomb: 1, radar: 1, torpedo: 1 } },
    { id: 'b', name: 'B', isBot: true, level: lv[1], powers: { radar: 1 } }] });
  if (game.phase !== 'place') throw new Error('phase');
  clock += 61_000; game.tick();
  if (game.phase !== 'battle') throw new Error('battle boshlanmadi');
  let steps = 0;
  while (game.phase !== 'over') {
    if (++steps > 400) throw new Error('cheksiz');
    game.botMove(game.turn);
    for (let i = 0; i < 2; i++) for (const v of game.shots[i]) if (v < 0 || v > 3) throw new Error('grid');
  }
  // tekshiruv: g'olib raqibning barcha kemalarini cho'ktirgan
  const w = game.winner;
  if (game.alive(1 - w)) throw new Error('g\'olib noto\'g\'ri');
  const sunkCells = game.shots[w].filter((v) => v === 3).length;
  if (sunkCells !== 20) throw new Error('cho\'kkan kataklar ' + sunkCells);
  // view raqib kemalarini o'yin davomida yashiradi
  wins[w]++; games++; totalShots += game.shotsCount[0] + game.shotsCount[1];
  if (lv[0] === 'hard' && w === 0) hardVsEasy++;
}
// vaqt tugashi: odam o'yinchi 3 marta o'tkazib yuborsa avtomatga o'tadi
{
  let clock = 0;
  const game = new SeaGame({ rnd, now: () => clock, players: [{ id: 'h', name: 'H' }, { id: 'b', name: 'B', isBot: true }] });
  const v = game.view(0);
  if (v.enemyShips !== null) throw new Error('raqib kemalari ko\'rinib qoldi');
  clock += 61_000; game.tick();
  let guard = 0;
  while (game.phase !== 'over' && guard++ < 1000) { clock += 21_000; game.tick(); }
  if (game.phase !== 'over' || !game.players[0].auto) throw new Error('timeout/auto');
}
console.log(`sea-sim OK: ${games} o'yin, o'rtacha ${Math.round(totalShots / games)} o'q, qiyin bot osonni ${Math.round(hardVsEasy / 500 * 100)}% yutdi`);
