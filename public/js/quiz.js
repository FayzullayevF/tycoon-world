// Viktorina — klient: savol, 4 ta javob, vaqt chizig'i, ochkolar jadvali.
import { makeGame } from './gamekit.js';

const L = {
  uz: {
    name: 'Viktorina', tag: "Bilimingizni sinang: 10 savol, tez va to'g'ri javob — ko'proq ochko!",
    qN: 'Savol {n}/{m}', wait: 'Boshqalar javob bermoqda…', ready: 'Tayyorlaning…', right: "✅ To'g'ri! +{n}", wrong: "❌ Noto'g'ri", noAns: '⏱ Vaqt tugadi', pts: 'ochko',
    cats: { geo: 'Geografiya', uzb: "O'zbekiston", his: 'Tarix', sci: 'Fan', spo: 'Sport', gen: 'Umumiy', mat: 'Matematika' },
    themes: 'Mavzular', themeN: { classic: 'Klassik', ocean: 'Okean', sunset: 'Shom', gold: 'Oltin' }, packT: '', packD: '',
    rulesList: [
      ['❓', 'Savollar', "10 ta savol: geografiya, tarix, fan, sport, O'zbekiston va boshqalar."],
      ['⚡', 'Tezlik', "Har savolga 12 soniya. To'g'ri javob — 100 ochko va tez javob uchun yana 50 gacha."],
      ['🏆', "G'olib", "10 savoldan keyin eng ko'p ochko to'plagan yutadi."],
    ],
  },
  ru: {
    name: 'Викторина', tag: 'Проверьте знания: 10 вопросов, быстрый и верный ответ — больше очков!',
    qN: 'Вопрос {n}/{m}', wait: 'Остальные отвечают…', ready: 'Приготовьтесь…', right: '✅ Верно! +{n}', wrong: '❌ Неверно', noAns: '⏱ Время вышло', pts: 'очков',
    cats: { geo: 'География', uzb: 'Узбекистан', his: 'История', sci: 'Наука', spo: 'Спорт', gen: 'Разное', mat: 'Математика' },
    themes: 'Темы', themeN: { classic: 'Классика', ocean: 'Океан', sunset: 'Закат', gold: 'Золото' }, packT: '', packD: '',
    rulesList: [
      ['❓', 'Вопросы', '10 вопросов: география, история, наука, спорт, Узбекистан и другое.'],
      ['⚡', 'Скорость', '12 секунд на вопрос. Верный ответ — 100 очков и до 50 за скорость.'],
      ['🏆', 'Победа', 'После 10 вопросов побеждает набравший больше очков.'],
    ],
  },
  en: {
    name: 'Quiz', tag: 'Test your knowledge: 10 questions, fast and right — more points!',
    qN: 'Question {n}/{m}', wait: 'Others are answering…', ready: 'Get ready…', right: '✅ Correct! +{n}', wrong: '❌ Wrong', noAns: "⏱ Time's up", pts: 'pts',
    cats: { geo: 'Geography', uzb: 'Uzbekistan', his: 'History', sci: 'Science', spo: 'Sport', gen: 'General', mat: 'Math' },
    themes: 'Themes', themeN: { classic: 'Classic', ocean: 'Ocean', sunset: 'Sunset', gold: 'Gold' }, packT: '', packD: '',
    rulesList: [
      ['❓', 'Questions', '10 questions: geography, history, science, sport, Uzbekistan and more.'],
      ['⚡', 'Speed', '12 seconds per question. A right answer gives 100 points plus up to 50 for speed.'],
      ['🏆', 'Winner', 'After 10 questions the highest score wins.'],
    ],
  },
};
const LET = ['A', 'B', 'C', 'D'];

const game = makeGame({
  key: 'quiz', prefix: 'qz', attr: 'qz', emoji: '❓', maxN: 6, L, loseIcon: '📚', noBoosts: true,
  reactions: ['👍', '😂', '😮', '😡', '🔥', '🧠'],
  kinds: [{ kind: 'theme', plural: 'themes', tab: 'themes', preview: (api, id) => `<span class="qzmini qt-${id}">?</span>` }],
  heroHtml: () => '<div class="qzhero"><span>❓</span><span>🧠</span><span>🏆</span></div>',
  rulesDemo: () => '<div class="dkrulesdemo qzhero"><span>❓</span><span>→</span><span>⚡</span><span>→</span><span>🏆</span></div>',
  resultTag: (api, p) => `<span class="muted" style="font-size:12px">⭐ ${p.score}</span>`,
  onGame(api, g, events) {
    const { C, st } = api;
    const s = st();
    for (const e of events) {
      if (e.k === 'q') { C.sfx('turn'); s.picked = null; }
      else if (e.k === 'reveal') {
        const mine = e.got.find(([i]) => i === g.me);
        s.res = mine ? ['ok', mine[1]] : g.myAns != null ? ['bad'] : ['none'];
        C.sfx(mine ? 'win' : 'lose'); C.haptic(mine ? 'medium' : 'light');
      }
    }
  },
  gameView(api) {
    const { C, T, st } = api;
    const s = st(), g = s.game, me = g.me, P = g.players;
    const lang = ['uz', 'ru', 'en'].includes(C.getLang()) ? C.getLang() : C.getLang() === 'tg' || C.getLang() === 'kk' || C.getLang() === 'ky' ? 'ru' : 'uz';
    const theme = C.S.me?.quiz?.theme || 'classic';
    const q = g.q?.[lang];
    const left = Math.max(0, g.deadline - (Date.now() + (s.clockOff || 0)));
    const order = P.map((p, i) => ({ ...p, i })).sort((a, b) => b.score - a.score);
    const board = `<div class="qzscores">${order.map((p, k) => `<div class="qzsc ${p.i === me ? 'me' : ''} ${g.phase === 'q' && p.answered ? 'done' : ''}"><b>${k + 1}</b>${C.avatar(P[p.i], 24)}<span>${C.esc(p.i === me ? T('you') : p.name)}</span><i>${p.score}</i>${g.phase === 'q' ? (p.answered ? '✓' : '…') : ''}</div>`).join('')}</div>`;
    let body;
    if (!q) body = `<div class="qzcard"><div class="qzq">${T('ready')}</div><div class="spinner" style="margin:14px auto"></div></div>`;
    else {
      const reveal = g.phase !== 'q';
      const mine = g.myAns ?? s.picked;
      const btns = q.a.map((a, k) => {
        const cls = reveal ? (k === g.q.correct ? 'ok' : k === mine ? 'bad' : 'dim') : k === mine ? 'pick' : '';
        const who = reveal ? P.filter((p) => p.ans === k).map((p) => C.avatar(p, 18)).join('') : '';
        return `<button class="qzans ${cls}" ${!reveal && mine == null ? `data-qz="ans" data-k="${k}"` : ''}><b>${LET[k]}</b><span>${C.esc(a)}</span><em>${who}</em></button>`;
      }).join('');
      const res = reveal && s.res ? `<div class="qzres ${s.res[0]}">${s.res[0] === 'ok' ? T('right', { n: s.res[1] }) : s.res[0] === 'bad' ? T('wrong') : T('noAns')}</div>` : mine != null ? `<div class="qzres wait">${T('wait')}</div>` : '';
      body = `<div class="qzcard"><div class="qzmeta"><span>${T('qN', { n: g.round + 1, m: g.rounds })}</span><span>${T('cats.' + g.q.cat)}</span></div>
        <div class="qzq">${C.esc(q.q)}</div><div class="qzbar"><i style="width:${g.phase === 'q' ? Math.min(100, (left / 12000) * 100) : 0}%" id="qzBar2"></i></div>
        <div class="qzanss">${btns}</div>${res}</div>`;
    }
    return `<div class="dktop">
        <button class="icon-btn glass" data-qz="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
        <div class="dkchips"><span>❓ ${T('name')}</span></div>
        <span class="pill glass" style="font-size:13px;padding:6px 10px">⏱ <span class="pkclock">${Math.ceil(left / 1000)}</span></span>
      </div>
      <div class="qzwrap qt-${theme}">${body}${board}</div>
      <div class="dkbarline"><i id="qzBar" style="width:${Math.min(100, (left / 12000) * 100)}%"></i></div>`;
  },
  click(api, d) {
    const { C, st, send } = api;
    const s = st();
    if (d.qz === 'ans') { s.picked = Number(d.k); C.haptic('light'); C.render(); return send('Act', { a: 'ans', k: Number(d.k) }); }
    return undefined;
  },
});

export const { init, onMsg, view, click, active, backTarget, shopBody } = game;
export const qzT = (k, v) => game.T(k, v);
export const subT = () => game.T('tag');
export const vipPreview = () => '<span class="qzmini qt-gold">?</span>';
