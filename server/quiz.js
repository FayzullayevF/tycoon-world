// Viktorina — 2–6 o'yinchi, 10 savol. Hamma bir vaqtda javob beradi (12 s). To'g'ri javob: 100 + tezlik uchun 50 gacha ochko.
// Har savoldan keyin to'g'ri javob ~3 s ko'rsatiladi. Eng ko'p ochko to'plagan yutadi.
import { TurnBase } from './turnbase.js';
import { QUESTIONS } from './quizbank.js';

export const Q_MS = Number(process.env.QZ_Q_MS || 12_000);
export const REVEAL_MS = Number(process.env.QZ_REVEAL_MS || 3_000);
export const ROUNDS = 10;
const ACC = { easy: 0.45, normal: 0.65, hard: 0.85 };

export class QuizGame extends TurnBase {
  constructor(opts) {
    super(opts, () => ({ score: 0, ans: null, right: 0 }));
    const idx = QUESTIONS.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    this.pool = idx.slice(0, ROUNDS);
    this.round = -1;
    this.phase = 'reveal'; // q | reveal | over (birinchi savol darhol)
    this.deadline = this.now() + 1500;
    this.q = null;
  }
  nextQ() {
    this.round++;
    if (this.round >= ROUNDS) { this.finish(this.leader(), (i) => this.players[i].score); return; }
    const src = QUESTIONS[this.pool[this.round]];
    // javoblarni aralashtiramiz (hamma tillarda bir xil tartib)
    const order = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const loc = (l) => ({ q: src[l][0], a: order.map((k) => src[l][1 + k]) });
    this.q = { cat: src.cat, uz: loc('uz'), ru: loc('ru'), en: loc('en'), correct: order.indexOf(0), t0: this.now() };
    for (const p of this.players) p.ans = null;
    this.phase = 'q';
    this.deadline = this.now() + Q_MS;
    this.emit({ k: 'q', r: this.round });
  }
  leader() {
    const alive = this.alive();
    if (!alive.length) return null;
    const best = Math.max(...alive.map((i) => this.players[i].score));
    const top = alive.filter((i) => this.players[i].score === best);
    return top.length === 1 ? top[0] : top.sort((a, b) => this.players[b].right - this.players[a].right)[0];
  }
  answer(pi, k) {
    const p = this.players[pi];
    if (this.phase !== 'q' || !p || p.out || p.ans) return { err: 'bad' };
    k = Number(k);
    if (!(k >= 0 && k < 4)) return { err: 'bad' };
    const left = Math.max(0, this.deadline - this.now());
    p.ans = { k, t: Q_MS - left };
    this.emit({ k: 'ans', p: pi });
    if (this.alive().every((i) => this.players[i].ans)) this.reveal();
    return { ok: true };
  }
  reveal() {
    this.phase = 'reveal';
    const got = [];
    for (const [i, p] of this.players.entries()) {
      if (p.ans && p.ans.k === this.q.correct) {
        const pts = 100 + Math.round(50 * Math.max(0, Q_MS - p.ans.t) / Q_MS);
        p.score += pts; p.right++; got.push([i, pts]);
      }
    }
    this.emit({ k: 'reveal', correct: this.q.correct, got });
    this.deadline = this.now() + REVEAL_MS;
  }
  resign(pi) {
    const p = this.players[pi];
    if (!p || p.out || this.phase === 'over') return { err: 'bad' };
    p.resigned = true; p.out = true;
    this.emit({ k: 'resign', p: pi });
    const left = this.alive();
    if (left.length <= 1) { this.finish(left[0] ?? null, (i) => this.players[i].score); return { ok: true }; }
    if (this.phase === 'q' && left.every((i) => this.players[i].ans)) this.reveal();
    return { ok: true };
  }
  waitingFor() { return this.phase === 'q' ? this.alive().filter((i) => !this.players[i].ans) : []; }
  botAct(pi) {
    const p = this.players[pi];
    if (this.phase !== 'q' || p.ans || p.out) return false;
    // "o'ylash": savol berilgandan keyin 1.5–8 s orasida javob beradi
    const think = 1500 + ((pi * 2654435761 + this.round * 40503) % 6500);
    if (this.now() - this.q.t0 < think) return false;
    const right = this.rnd() < (ACC[p.level] || ACC.normal);
    const k = right ? this.q.correct : [0, 1, 2, 3].filter((x) => x !== this.q.correct)[Math.floor(this.rnd() * 3)];
    return !!this.answer(pi, k).ok;
  }
  tick() {
    if (this.phase === 'over' || this.now() < this.deadline) return false;
    if (this.phase === 'q') { this.reveal(); return true; }
    this.nextQ();
    return true;
  }
  view(i) {
    const me = this.players[i];
    const q = this.q ? { cat: this.q.cat, uz: this.q.uz, ru: this.q.ru, en: this.q.en, ...(this.phase !== 'q' ? { correct: this.q.correct } : {}) } : null;
    return {
      me: i, phase: this.phase, round: this.round, rounds: ROUNDS, q, myAns: me?.ans ? me.ans.k : null, winner: this.winner,
      deadline: this.deadline, serverNow: this.now(), waiting: this.waitingFor(),
      players: this.pubPlayers((p) => ({ score: p.score, right: p.right, answered: !!p.ans, ans: this.phase !== 'q' && p.ans ? p.ans.k : null })),
    };
  }
}
