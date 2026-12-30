// Shashka — klient: 8×8 taxta, donani bosing → yashil nuqtaga bosing. Ketma-ket urishda o'sha dona davom etadi.
import { makeGame } from './gamekit.js';

const L = {
  uz: {
    name: 'Shashka', tag: "Rus shashkasi — urish majburiy, damka uzoqdan uradi",
    pick: 'Donani tanlang', pickTo: 'Qayerga? Yashil nuqtani bosing', mustCap: '⚔️ Urish majburiy!', chainGo: '⚔️ Yana urasiz — davom eting!', turnOf: '{p} navbati', draw: 'Durang 🤝',
    boards: 'Taxtalar', pieces: 'Donalar', boardN: { classic: 'Klassik', green: 'Yashil', royal: 'Shohona' },
    skinN: { classic: 'Oq-qora', wood: "Yog'och", marble: 'Marmar', jade: 'Nefrit', amber: 'Qahrabo', gold: 'Oltin', ruby: 'Yoqut' },
    left: 'qoldi', packT: '', packD: '',
    rulesList: [
      ['🎯', 'Maqsad', "Raqibning hamma donasini urish yoki uni yurolmaydigan holatga keltirish."],
      ['↗️', 'Yurish', "Oddiy dona faqat oldinga, qiya bo'ylab bitta katak yuradi."],
      ['⚔️', 'Urish', "Urish majburiy. Dona raqib donasidan sakrab o'tib uni uradi — oldinga ham, orqaga ham. Imkoni bo'lsa, ketma-ket uradi."],
      ['👑', 'Damka', "Oxirgi qatorga yetgan dona damka bo'ladi: qiya bo'ylab istalgancha yuradi va uzoqdan uradi."],
      ['🤝', 'Durang', "30 yurish davomida hech kim urmasa va oddiy dona yurmasa — durang."],
    ],
  },
  ru: {
    name: 'Шашки', tag: 'Русские шашки — бить обязательно, дамка бьёт издалека',
    pick: 'Выберите шашку', pickTo: 'Куда? Нажмите зелёную точку', mustCap: '⚔️ Бить обязательно!', chainGo: '⚔️ Можно бить ещё — продолжайте!', turnOf: 'Ход: {p}', draw: 'Ничья 🤝',
    boards: 'Доски', pieces: 'Шашки', boardN: { classic: 'Классика', green: 'Зелёная', royal: 'Королевская' },
    skinN: { classic: 'Белые-чёрные', wood: 'Дерево', marble: 'Мрамор', jade: 'Нефрит', amber: 'Янтарь', gold: 'Золото', ruby: 'Рубин' },
    left: 'осталось', packT: '', packD: '',
    rulesList: [
      ['🎯', 'Цель', 'Побить все шашки соперника или лишить его ходов.'],
      ['↗️', 'Ход', 'Простая шашка ходит вперёд по диагонали на одну клетку.'],
      ['⚔️', 'Взятие', 'Бить обязательно — вперёд и назад. Если можно, бьёте несколько шашек подряд.'],
      ['👑', 'Дамка', 'Шашка на последнем ряду становится дамкой: ходит на любое расстояние и бьёт издалека.'],
      ['🤝', 'Ничья', '30 ходов без взятий и ходов простыми шашками — ничья.'],
    ],
  },
  en: {
    name: 'Checkers', tag: 'Russian draughts — captures are mandatory, kings fly',
    pick: 'Pick a piece', pickTo: 'Where? Tap a green dot', mustCap: '⚔️ You must capture!', chainGo: '⚔️ Capture again — keep going!', turnOf: "{p}'s turn", draw: 'Draw 🤝',
    boards: 'Boards', pieces: 'Pieces', boardN: { classic: 'Classic', green: 'Green', royal: 'Royal' },
    skinN: { classic: 'White-black', wood: 'Wood', marble: 'Marble', jade: 'Jade', amber: 'Amber', gold: 'Gold', ruby: 'Ruby' },
    left: 'left', packT: '', packD: '',
    rulesList: [
      ['🎯', 'Goal', "Capture all the opponent's pieces or leave them with no moves."],
      ['↗️', 'Moving', 'A man moves one square diagonally forward.'],
      ['⚔️', 'Capturing', 'Captures are mandatory, forwards and backwards. Chain them when you can.'],
      ['👑', 'King', 'A man reaching the last row becomes a king: it moves any distance and captures from afar.'],
      ['🤝', 'Draw', '30 moves without captures or man moves — a draw.'],
    ],
  },
};
const disc = (side, skin, cls = '', king = false) => `<i class="ndc ns-${skin} s${side} ${cls}">${king ? '<b class="ckk">♛</b>' : ''}</i>`;
const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];

const game = makeGame({
  key: 'checkers', prefix: 'ck', attr: 'ck', emoji: '⚪', maxN: 2, L, loseIcon: '⚫', noBoosts: true,
  reactions: ['👍', '😂', '😮', '😡', '🔥', '👑'],
  kinds: [
    { kind: 'board', plural: 'boards', tab: 'boards', preview: (api, id) => `<span class="ckmini cb-${id}">${'<i></i>'.repeat(16)}</span>` },
    { kind: 'skin', plural: 'skins', tab: 'pieces', preview: (api, id) => disc(0, id, 'pv') + disc(1, id, 'pv', true) },
  ],
  heroHtml: (api) => { const sk = api.C.S.me?.checkers?.skin || 'classic'; return `<div class="ndhero">${disc(0, sk, 'big')}${disc(1, sk, 'big', true)}${disc(0, sk, 'big', true)}</div>`; },
  rulesDemo: () => `<div class="dkrulesdemo">${disc(0, 'classic', 'big')}<span>⤴</span>${disc(1, 'classic', 'big')}<span>→</span>${disc(0, 'classic', 'big', true)}</div>`,
  resultTag: (api, p) => `<span class="muted" style="font-size:12px">⚪ ${p.left}</span>`,
  onGame(api, g, events) {
    const { C, T, st } = api;
    const s = st();
    for (const e of events) {
      if (e.k === 'cap') { C.sfx('splash'); C.haptic('medium'); }
      else if (e.k === 'move') C.sfx('card');
      else if (e.k === 'draw') s.pin = ['info', T('draw')];
      if (e.crowned) C.sfx('win');
    }
    if (g.chain && g.cur === g.me) s.sel = g.chain; else if (g.cur !== g.me) s.sel = null;
  },
  gameView(api) {
    const { C, T, st } = api;
    const s = st(), g = s.game, me = g.me, P = g.players;
    const flip = me === 1;
    const myTurn = g.cur === me && g.phase === 'play';
    const moves = myTurn ? g.moves : [];
    const capMode = moves.some((m) => m.cap);
    const froms = moves.map((m) => m.from);
    const sel = s.sel && froms.some((f) => same(f, s.sel)) ? s.sel : null;
    const targets = sel ? moves.filter((m) => same(m.from, sel)) : [];
    const taken = new Set(g.taken || []);
    const board = C.S.me?.checkers?.board || 'classic';
    let cells = '';
    for (let vr = 0; vr < 8; vr++) for (let vc = 0; vc < 8; vc++) {
      const r = flip ? 7 - vr : vr, c = flip ? 7 - vc : vc;
      const dark = (r + c) % 2 === 1;
      const x = g.board[r][c];
      const canFrom = froms.some((f) => f[0] === r && f[1] === c);
      const tgt = targets.find((m) => m.to[0] === r && m.to[1] === c);
      const last = g.lastMove && (same(g.lastMove.from, [r, c]) || same(g.lastMove.to, [r, c]));
      const piece = x ? disc(x.p === me ? 0 : 1, P[x.p].skin || 'classic', `${canFrom ? 'mv' : ''} ${same(sel, [r, c]) ? 'sel' : ''} ${taken.has(r * 8 + c) ? 'gone' : ''}`, x.k) : '';
      cells += `<div class="ckc ${dark ? 'd' : 'l'} ${last ? 'last' : ''}" ${tgt ? `data-ck="to" data-r="${r}" data-c="${c}"` : canFrom ? `data-ck="from" data-r="${r}" data-c="${c}"` : ''}>${piece}${tgt ? '<em class="ndtgt ckt"></em>' : ''}</div>`;
    }
    const card = (i) => `<div class="ndpl ${g.cur === i ? 'cur' : ''}">${C.avatar(P[i], 34)}<div class="grow" style="min-width:0"><b>${C.esc(i === me && !g.spectator ? T('you') : P[i].name)}</b>${P[i].isBot ? ' 🤖' : ''}${P[i].auto ? ` <span class="muted">${T('auto')}</span>` : ''}
      <div class="ndstat">${disc(i === me ? 0 : 1, P[i].skin || 'classic', 'xs')} ${P[i].left} ${T('left')}${P[i].kings ? ` · ♛ ${P[i].kings}` : ''}</div></div></div>`;
    const status = myTurn ? (g.chain ? ['my', T('chainGo')] : capMode ? ['my', T('mustCap')] : sel ? ['my', T('pickTo')] : ['my', T('pick')]) : ['info', T('turnOf', { p: C.esc(P[g.cur]?.name || '') })];
    const left = Math.max(0, g.deadline - (Date.now() + (s.clockOff || 0)));
    return `<div class="dktop">
        <button class="icon-btn glass" data-ck="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
        <div class="dkchips"><span>⚪ ${T('name')}</span>${s.room?.set?.stake ? `<span>🪙 ${s.room.set.stake}</span>` : ''}</div>
        <span class="pill glass" style="font-size:13px;padding:6px 10px">⏱ <span class="pkclock">${Math.ceil(left / 1000)}</span></span>
      </div>
      ${card(1 - me)}
      <div class="ndwrap"><div class="ckboard cb-${board}">${cells}</div></div>
      ${card(me)}
      <div class="cvctrl"><div class="grow col" style="gap:6px;min-width:0"><div class="dkstatus ${status[0]}">${status[1]}</div>${s.pin ? `<div class="bmpin ${s.pin[0]}">${s.pin[1]}</div>` : ''}</div></div>
      <div class="dkbarline"><i id="ckBar" style="width:${Math.min(100, (left / 25000) * 100)}%"></i></div>`;
  },
  click(api, d) {
    const { C, st, send } = api;
    const s = st(), g = s.game;
    if (!g) return undefined;
    if (d.ck === 'from') { const p = [Number(d.r), Number(d.c)]; if (g.chain) return undefined; s.sel = same(s.sel, p) ? null : p; C.haptic(); return C.render(); }
    if (d.ck === 'to' && s.sel) { const from = s.sel; s.sel = null; C.haptic('light'); C.render(); return send('Act', { a: 'move', from, to: [Number(d.r), Number(d.c)] }); }
    return undefined;
  },
});

export const { init, onMsg, view, click, active, backTarget, shopBody } = game;
export const ckT = (k, v) => game.T(k, v);
export const subT = () => game.T('tag');
export const vipPreview = () => `${disc(0, 'gold', 'big', true)}${disc(1, 'ruby', 'big', true)}`;
