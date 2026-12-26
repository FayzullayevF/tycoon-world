// Viktorina: botlar 10 savolga javob beradi, ochkolar hisoblanadi
import assert from 'node:assert/strict';
import { QuizGame, ROUNDS } from '../server/quiz.js';
import { QUESTIONS } from '../server/quizbank.js';
let seed = 4; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
assert(QUESTIONS.length >= 60 && QUESTIONS.every((q) => ['uz', 'ru', 'en'].every((l) => q[l].length === 5 && new Set(q[l].slice(1)).size === 4)), 'savollar to\'liq');
let T = 0;
const G = new QuizGame({ players: [{ id: 'h', name: 'H' }, { id: 'b1', name: 'B1', isBot: true, level: 'hard' }, { id: 'b2', name: 'B2', isBot: true, level: 'easy' }], rnd, now: () => T });
let qs = 0;
for (let k = 0; k < 2000 && G.phase !== 'over'; k++) {
  T += 250; G.tick();
  if (G.phase === 'q') { if (!G.players[0].ans) { G.answer(0, G.q.correct); qs++; } G.botAct(1); G.botAct(2); }
}
assert.equal(G.phase, 'over'); assert.equal(qs, ROUNDS);
assert(G.players[0].score >= ROUNDS * 100, 'hamma to\'g\'ri');
assert.equal(G.winner, 0);
console.log('quiz-sim OK', G.players.map((p) => p.score));
