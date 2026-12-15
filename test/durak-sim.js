// Durak: botlar o'rtasida minglab o'yin — qoidalar va kartalar soni to'g'riligini tekshiradi
import { DurakGame, MAX_PLAYERS } from '../server/durak.js';

let seed = 4242;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
let games = 0, draws = 0, moves = 0, transfers = 0;
const lv = ['easy', 'normal', 'hard'];
for (let g = 0; g < 3000; g++) {
  let clock = 0;
  const deckSize = [24, 36, 52][g % 3];
  const n = 2 + ((g >> 2) % (MAX_PLAYERS[deckSize] - 1));
  const mode = g % 2 ? 'perevodnoy' : 'podkidnoy';
  const players = Array.from({ length: n }, (_, i) => ({ id: 'b' + i, name: 'B' + i, isBot: true, level: lv[(g + i) % 3] }));
  const game = new DurakGame({ players, rnd, now: () => clock, deckSize, mode });
  let steps = 0;
  while (game.phase !== 'over') {
    if (++steps > 5000) throw new Error('cheksiz');
    // har o'yinchi navbat bilan urinadi; hech kim qilmasa vaqt o'tadi
    let acted = false;
    for (let i = 0; i < n; i++) if (!game.players[i].out && game.botAct(i)) { acted = true; break; }
    if (!acted) { clock += 31_000; game.tick(); }
    // invariant: 36 karta yo'qolmaydi
    const total = game.deck.length + game.discard + game.players.reduce((s, p) => s + p.hand.length, 0) + game.table.reduce((s, t) => s + (t.d ? 2 : 1), 0);
    if (total !== deckSize) throw new Error('kartalar soni ' + total);
    for (const t of game.table) if (t.d && !game.beats(t.d, t.a)) throw new Error('noto\'g\'ri urish');
    if (game.table.length > 6) throw new Error('stolda ko\'p karta');
    moves++;
    for (const e of game.events) if (e.k === 'transfer') transfers++;
    game.events = [];
  }
  games++;
  if (game.durak == null) draws++;
  else if (!game.players[game.durak].hand.length && !game.players[game.durak].resigned) throw new Error('durakning kartasi yo\'q');
}
// odam o'yinchi vaqtni o'tkazib yuborsa — avto
{
  let clock = 0;
  const game = new DurakGame({ rnd, now: () => clock, players: [{ id: 'h', name: 'H' }, { id: 'b', name: 'B', isBot: true }] });
  const v = game.view(0);
  if (v.players[1].hand !== undefined) throw new Error('raqib kartalari oshkor');
  let guard = 0;
  while (game.phase !== 'over' && guard++ < 3000) { if (!game.botAct(1)) { clock += 31_000; game.tick(); } }
  if (game.phase !== 'over') throw new Error('odam+bot tugamadi');
}
console.log(`durak-sim OK: ${games} o'yin (24/36/52, 2–6 kishi, perevodnoy: ${transfers} o'tkazish), durang ${draws}, ${Math.round(moves / games)} harakat/o'yin`);
