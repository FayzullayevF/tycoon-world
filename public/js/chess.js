// Shaxmat — klient: donani bosing → yashil nuqta/halqaga bosing. Piyoda oxirgi qatorga yetsa — shakl tanlanadi.
import { makeGame } from './gamekit.js';

const L = {
  uz: {
    name: 'Shaxmat', tag: "Klassik shaxmat — do'st bilan yoki 3 darajali botga qarshi",
    pick: 'Donani tanlang', pickTo: 'Qayerga? Yashil nuqtani bosing', check: '⚠️ Shoh!', mate: 'Mot! ♚', turnOf: '{p} navbati', promoT: 'Piyoda nimaga aylansin?',
    draw: { stalemate: 'Pat — durang 🤝', fifty: '50 yurish — durang 🤝', repeat: 'Takrorlanish — durang 🤝', material: 'Material yetarli emas — durang 🤝' },
    boards: 'Taxtalar', pieces: 'Donalar', boardN: { classic: 'Klassik', green: 'Turnir', blue: 'Moviy', marble: 'Marmar' },
    skinN: { classic: 'Klassik', ice: 'Muz', emerald: 'Zumrad', sand: 'Qum', gold: 'Oltin', ruby: 'Yoqut' }, packT: '', packD: '',
    rulesList: [
      ['🎯', 'Maqsad', 'Raqib shohiga mot qo\'yish: shoh hujum ostida va qochib qutula olmaydi.'],
      ['♟', 'Piyoda', "Oldinga 1 katak (birinchi yurishda 2), qiya uradi. Oxirgi qatorga yetsa — farzin, ruh, fil yoki otga aylanadi. O'tib urish ham bor."],
      ['♞', 'Donalar', "Ot — «G» shaklida, fil — qiya, ruh — to'g'ri, farzin — har tomonga, shoh — 1 katak."],
      ['🏰', 'Rokirovka', "Shoh va ruh hali yurmagan, orada dona yo'q va shoh hujum ostidan o'tmasa — shoh 2 katak, ruh uning yoniga."],
      ['🤝', 'Durang', 'Pat, 50 yurish urishsiz, holatning 3 marta takrorlanishi yoki mot qo\'yishga material yetmasligi.'],
    ],
  },
  ru: {
    name: 'Шахматы', tag: 'Классические шахматы — с другом или против бота 3 уровней',
    pick: 'Выберите фигуру', pickTo: 'Куда? Нажмите зелёную точку', check: '⚠️ Шах!', mate: 'Мат! ♚', turnOf: 'Ход: {p}', promoT: 'Во что превратить пешку?',
    draw: { stalemate: 'Пат — ничья 🤝', fifty: '50 ходов — ничья 🤝', repeat: 'Повторение — ничья 🤝', material: 'Недостаточно материала — ничья 🤝' },
    boards: 'Доски', pieces: 'Фигуры', boardN: { classic: 'Классика', green: 'Турнирная', blue: 'Синяя', marble: 'Мрамор' },
    skinN: { classic: 'Классика', ice: 'Лёд', emerald: 'Изумруд', sand: 'Песок', gold: 'Золото', ruby: 'Рубин' }, packT: '', packD: '',
    rulesList: [
      ['🎯', 'Цель', 'Поставить мат королю соперника: король под ударом и не может уйти.'],
      ['♟', 'Пешка', 'Вперёд на 1 (первым ходом на 2), бьёт по диагонали. На последней линии превращается. Есть взятие на проходе.'],
      ['♞', 'Фигуры', 'Конь — буквой «Г», слон — по диагонали, ладья — по прямой, ферзь — во все стороны, король — на 1 клетку.'],
      ['🏰', 'Рокировка', 'Король и ладья не ходили, между ними пусто, король не проходит через битые поля.'],
      ['🤝', 'Ничья', 'Пат, 50 ходов без взятий, троекратное повторение или недостаточно материала.'],
    ],
  },
  en: {
    name: 'Chess', tag: 'Classic chess — with a friend or against a 3-level bot',
    pick: 'Pick a piece', pickTo: 'Where? Tap a green dot', check: '⚠️ Check!', mate: 'Checkmate! ♚', turnOf: "{p}'s turn", promoT: 'Promote the pawn to…',
    draw: { stalemate: 'Stalemate — draw 🤝', fifty: '50 moves — draw 🤝', repeat: 'Repetition — draw 🤝', material: 'Insufficient material — draw 🤝' },
    boards: 'Boards', pieces: 'Pieces', boardN: { classic: 'Classic', green: 'Tournament', blue: 'Blue', marble: 'Marble' },
    skinN: { classic: 'Classic', ice: 'Ice', emerald: 'Emerald', sand: 'Sand', gold: 'Gold', ruby: 'Ruby' }, packT: '', packD: '',
    rulesList: [
      ['🎯', 'Goal', "Checkmate the opponent's king: it is attacked and cannot escape."],
      ['♟', 'Pawn', 'Moves 1 forward (2 on its first move), captures diagonally, promotes on the last rank. En passant included.'],
      ['♞', 'Pieces', 'Knight — L-shape, bishop — diagonal, rook — straight, queen — any direction, king — one square.'],
      ['🏰', 'Castling', "King and rook haven't moved, the squares between are empty and the king doesn't pass through check."],
      ['🤝', 'Draw', 'Stalemate, 50 moves without captures, threefold repetition or insufficient material.'],
    ],
  },
};
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
// Figuralar — aniq (vektor) SVG, chetida chiziq yo'q: rang va soya bilan ajralib turadi
const CH_SPRITE = '<svg class="chsprite" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="chShade" x1="0" x2="1"><stop offset=".42" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient></defs><symbol id="chp-p" viewBox="0 0 45 45"><path d="M22.5 7.5a5.6 5.6 0 0 0-3.6 9.9c-2.3 1.3-3.6 3.4-3.6 5.8 0 .6.1 1.2.3 1.8h2.6c-.6 3.4-2.6 6.9-5.6 9.1v1.4h19.8V34c-3-2.2-5-5.7-5.6-9.1h2.6c.2-.6.3-1.2.3-1.8 0-2.4-1.3-4.5-3.6-5.8a5.6 5.6 0 0 0-3.6-9.9zM10.5 36.6h24v3.6h-24z" fill="var(--pf)"/><path d="M22.5 7.5a5.6 5.6 0 0 0-3.6 9.9c-2.3 1.3-3.6 3.4-3.6 5.8 0 .6.1 1.2.3 1.8h2.6c-.6 3.4-2.6 6.9-5.6 9.1v1.4h19.8V34c-3-2.2-5-5.7-5.6-9.1h2.6c.2-.6.3-1.2.3-1.8 0-2.4-1.3-4.5-3.6-5.8a5.6 5.6 0 0 0-3.6-9.9zM10.5 36.6h24v3.6h-24z" fill="url(#chShade)"/></symbol><symbol id="chp-r" viewBox="0 0 45 45"><path d="M10.5 36.6h24v3.6h-24zM13 34.5h19l-1.3-3H14.3zM15.2 30.3h14.6l-1-13H16.2zM12.4 15.9h20.2l-1.6-2.5V8.6h-4v2.8h-3.2V8.6h-4.6v2.8H16V8.6h-4v4.8z" fill="var(--pf)"/><path d="M10.5 36.6h24v3.6h-24zM13 34.5h19l-1.3-3H14.3zM15.2 30.3h14.6l-1-13H16.2zM12.4 15.9h20.2l-1.6-2.5V8.6h-4v2.8h-3.2V8.6h-4.6v2.8H16V8.6h-4v4.8z" fill="url(#chShade)"/></symbol><symbol id="chp-b" viewBox="0 0 45 45"><path d="M22.5 4.6a2.6 2.6 0 0 0-1.4 4.8c-4.4 2.6-7.4 7-7.4 11.2 0 3 1.6 5.2 4.2 6.4l-1.1 4.1h11.4l-1.1-4.1c2.6-1.2 4.2-3.4 4.2-6.4 0-2.1-.8-4.2-2.1-6.1l-5.6 6.4-1.9-1.6 5.8-6.7c-.8-.7-1.7-1.4-2.8-2a2.6 2.6 0 0 0-1.4-4.8zM14.2 32.4h16.6v2.4H14.2zM10.5 36.6h24v3.6h-24z" fill="var(--pf)"/><path d="M22.5 4.6a2.6 2.6 0 0 0-1.4 4.8c-4.4 2.6-7.4 7-7.4 11.2 0 3 1.6 5.2 4.2 6.4l-1.1 4.1h11.4l-1.1-4.1c2.6-1.2 4.2-3.4 4.2-6.4 0-2.1-.8-4.2-2.1-6.1l-5.6 6.4-1.9-1.6 5.8-6.7c-.8-.7-1.7-1.4-2.8-2a2.6 2.6 0 0 0-1.4-4.8zM14.2 32.4h16.6v2.4H14.2zM10.5 36.6h24v3.6h-24z" fill="url(#chShade)"/></symbol><symbol id="chp-n" viewBox="0 0 45 45"><path d="M10.8 36.6h24v3.6h-24zM14.4 34.5h18.8c.6-6.6-.2-12.8-3-17.3-2.4-3.9-6-6.6-10.4-7.6l-1.2-3.3-2.2 4.4c-3.4 2.1-6.2 5.7-7.6 9.8-.5 1.6.3 3.2 1.9 3.6l1.2.3c1.2-1.8 3.2-3 5.4-3.4l1.4-.2c-.6 2.7-2.6 5.1-4.6 7.3-1.5 1.7-1.6 4-.4 6.4z" fill="var(--pf)"/><path d="M10.8 36.6h24v3.6h-24zM14.4 34.5h18.8c.6-6.6-.2-12.8-3-17.3-2.4-3.9-6-6.6-10.4-7.6l-1.2-3.3-2.2 4.4c-3.4 2.1-6.2 5.7-7.6 9.8-.5 1.6.3 3.2 1.9 3.6l1.2.3c1.2-1.8 3.2-3 5.4-3.4l1.4-.2c-.6 2.7-2.6 5.1-4.6 7.3-1.5 1.7-1.6 4-.4 6.4z" fill="url(#chShade)"/></symbol><symbol id="chp-q" viewBox="0 0 45 45"><path d="M10.5 36.6h24v3.6h-24zM13.4 34.5H31.6L35.2 16.9L30.4 25.2L28.8 12.4L25.3 23.9L22.5 11L19.7 23.9L16.2 12.4L14.6 25.2L9.8 16.9ZM7.200000000000001 16.9a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0zM13.6 12.4a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0zM19.9 11a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0zM26.2 12.4a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0zM32.6 16.9a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0z" fill="var(--pf)"/><path d="M10.5 36.6h24v3.6h-24zM13.4 34.5H31.6L35.2 16.9L30.4 25.2L28.8 12.4L25.3 23.9L22.5 11L19.7 23.9L16.2 12.4L14.6 25.2L9.8 16.9ZM7.200000000000001 16.9a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0zM13.6 12.4a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0zM19.9 11a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0zM26.2 12.4a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0zM32.6 16.9a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0z" fill="url(#chShade)"/></symbol><symbol id="chp-k" viewBox="0 0 45 45"><path d="M10.5 36.6h24v3.6h-24zM21.1 3.6h2.8v3.8h3.7v2.7h-3.7v4.6c1.6-2.1 3.8-3.4 6.3-3.4 3.7 0 6.6 2.9 6.6 6.6 0 5.4-4.2 9.1-4.8 16.5H12.9c-.6-7.4-4.8-11.1-4.8-16.5 0-3.7 2.9-6.6 6.6-6.6 2.5 0 4.7 1.3 6.3 3.4v-4.6h-3.7V7.4h3.7z" fill="var(--pf)"/><path d="M10.5 36.6h24v3.6h-24zM21.1 3.6h2.8v3.8h3.7v2.7h-3.7v4.6c1.6-2.1 3.8-3.4 6.3-3.4 3.7 0 6.6 2.9 6.6 6.6 0 5.4-4.2 9.1-4.8 16.5H12.9c-.6-7.4-4.8-11.1-4.8-16.5 0-3.7 2.9-6.6 6.6-6.6 2.5 0 4.7 1.3 6.3 3.4v-4.6h-3.7V7.4h3.7z" fill="url(#chShade)"/></symbol></svg>';
if (typeof document !== 'undefined' && !document.querySelector('.chsprite')) document.body.insertAdjacentHTML('beforeend', CH_SPRITE);
const pieceHtml = (x, skin, cls = '') => `<span class="chp ${x === x.toUpperCase() ? 'w' : 'b'} cs-${skin} ${cls}"><svg viewBox="0 0 45 45" aria-hidden="true"><use href="#chp-${x.toLowerCase()}"/></svg></span>`;
const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];

const game = makeGame({
  key: 'chess', prefix: 'ch', attr: 'chs', emoji: '♟', maxN: 2, L, loseIcon: '♚', noBoosts: true,
  reactions: ['👍', '😂', '😮', '😡', '🔥', '♟'],
  kinds: [
    { kind: 'board', plural: 'boards', tab: 'boards', preview: (api, id) => `<span class="ckmini chb-${id}">${'<i></i>'.repeat(16)}</span>` },
    { kind: 'skin', plural: 'skins', tab: 'pieces', preview: (api, id) => pieceHtml('K', id, 'pv') + pieceHtml('q', id, 'pv') },
  ],
  heroHtml: (api) => { const sk = api.C.S.me?.chess?.skin || 'classic'; return `<div class="ndhero chhero">${pieceHtml('K', sk)}${pieceHtml('Q', sk)}${pieceHtml('n', sk)}${pieceHtml('k', sk)}</div>`; },
  rulesDemo: () => `<div class="dkrulesdemo chhero">${pieceHtml('P', 'classic')}<span>→</span>${pieceHtml('Q', 'classic')}<span>⚔</span>${pieceHtml('k', 'classic')}</div>`,
  resultTag: () => '',
  onGame(api, g, events) {
    const { C, T, st } = api;
    const s = st();
    for (const e of events) {
      if (e.k === 'move') { C.sfx(e.cap ? 'splash' : 'card'); if (e.check) { s.pin = ['bad', T('check')]; C.haptic('heavy'); } else s.pin = null; }
      else if (e.k === 'mate') s.pin = ['bad', T('mate')];
      else if (e.k === 'draw') s.pin = ['info', T('draw.' + e.why)];
    }
    if (g.cur !== g.me) { s.sel = null; s.promo = null; }
  },
  gameView(api) {
    const { C, T, st } = api;
    const s = st(), g = s.game, me = g.me, P = g.players;
    const flip = me === 1;
    const myTurn = g.cur === me && g.phase === 'play';
    const moves = myTurn ? g.moves : [];
    const sel = s.sel && moves.some((m) => same(m.from, s.sel)) ? s.sel : null;
    const targets = sel ? moves.filter((m) => same(m.from, sel)) : [];
    const board = C.S.me?.chess?.board || 'classic';
    const myCol = me === 0 ? 'w' : 'b';
    let kingSq = null;
    if (g.check) for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (g.board[r][c] === (g.cur === 0 ? 'K' : 'k')) kingSq = [r, c];
    let cells = '';
    for (let vr = 0; vr < 8; vr++) for (let vc = 0; vc < 8; vc++) {
      const r = flip ? 7 - vr : vr, c = flip ? 7 - vc : vc;
      const x = g.board[r][c];
      const mine = x && (x === x.toUpperCase() ? 'w' : 'b') === myCol;
      const canFrom = mine && moves.some((m) => m.from[0] === r && m.from[1] === c);
      const tgt = targets.find((m) => m.to[0] === r && m.to[1] === c);
      const last = g.lastMove && (same(g.lastMove.from, [r, c]) || same(g.lastMove.to, [r, c]));
      const owner = x ? (x === x.toUpperCase() ? 0 : 1) : 0;
      const coord = (vc === 0 ? `<u class="chr">${8 - r}</u>` : '') + (vr === 7 ? `<u class="chf">${'abcdefgh'[c]}</u>` : '');
      cells += `<div class="chc ${(r + c) % 2 ? 'd' : 'l'} ${last ? 'last' : ''} ${same(kingSq, [r, c]) ? 'chk' : ''} ${same(sel, [r, c]) ? 'sel' : ''}" ${tgt ? `data-chs="to" data-r="${r}" data-c="${c}"${tgt.promo ? ' data-pr="1"' : ''}` : canFrom ? `data-chs="from" data-r="${r}" data-c="${c}"` : ''}>${coord}${x ? pieceHtml(x, P[owner].skin || 'classic', canFrom ? 'mv' : '') : ''}${tgt ? `<em class="${x ? 'chcap' : 'chdot'}"></em>` : ''}</div>`;
    }
    const capLine = (col) => (g.captured?.[col] || []).sort((a, b) => 'qrbnp'.indexOf(a.toLowerCase()) - 'qrbnp'.indexOf(b.toLowerCase())).map((x) => GLYPH[x.toLowerCase()]).join('');
    const card = (i) => `<div class="ndpl ${g.cur === i ? 'cur' : ''}">${C.avatar(P[i], 34)}<div class="grow" style="min-width:0"><b>${C.esc(i === me && !g.spectator ? T('you') : P[i].name)}</b>${P[i].isBot ? ' 🤖' : ''}${P[i].auto ? ` <span class="muted">${T('auto')}</span>` : ''}
      <div class="ndstat chcapl">${i === 0 ? '⚪' : '⚫'} ${capLine(i === 0 ? 'w' : 'b')}</div></div></div>`;
    const status = myTurn ? (g.check ? ['bad', T('check')] : sel ? ['my', T('pickTo')] : ['my', T('pick')]) : ['info', T('turnOf', { p: C.esc(P[g.cur]?.name || '') })];
    const left = Math.max(0, g.deadline - (Date.now() + (s.clockOff || 0)));
    const promo = s.promo ? `<div data-k="chpromo" class="overlay center-modal" data-chs="promoX"><div class="sheet" style="align-items:center;text-align:center"><b>${T('promoT')}</b><div class="chpromo">${['q', 'r', 'b', 'n'].map((t) => `<button data-chs="promo" data-t="${t}">${pieceHtml(me === 0 ? t.toUpperCase() : t, P[me].skin || 'classic')}</button>`).join('')}</div></div></div>` : '';
    return `<div class="dktop">
        <button class="icon-btn glass" data-chs="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
        <div class="dkchips"><span>♟ ${T('name')}</span>${s.room?.set?.stake ? `<span>🪙 ${s.room.set.stake}</span>` : ''}</div>
        <span class="pill glass" style="font-size:13px;padding:6px 10px">⏱ <span class="pkclock">${Math.ceil(left / 1000)}</span></span>
      </div>
      ${card(1 - me)}
      <div class="ndwrap"><div class="chboard chb-${board}">${cells}</div></div>
      ${card(me)}
      <div class="cvctrl"><div class="grow col" style="gap:6px;min-width:0"><div class="dkstatus ${status[0]}">${status[1]}</div>${s.pin ? `<div class="bmpin ${s.pin[0]}">${s.pin[1]}</div>` : ''}</div></div>
      <div class="dkbarline"><i id="chBar" style="width:${Math.min(100, (left / 25000) * 100)}%"></i></div>${promo}`;
  },
  click(api, d) {
    const { C, st, send } = api;
    const s = st(), g = s.game;
    if (!g) return undefined;
    switch (d.chs) {
      case 'from': { const p = [Number(d.r), Number(d.c)]; s.sel = same(s.sel, p) ? null : p; C.haptic(); return C.render(); }
      case 'to': {
        if (!s.sel) return undefined;
        const to = [Number(d.r), Number(d.c)];
        if (d.pr) { s.promo = { from: s.sel, to }; return C.render(); }
        const from = s.sel; s.sel = null; C.haptic('light'); C.render();
        return send('Act', { a: 'move', from, to });
      }
      case 'promo': { const p = s.promo; s.promo = null; s.sel = null; C.render(); return p ? send('Act', { a: 'move', from: p.from, to: p.to, promo: d.t }) : undefined; }
      case 'promoX': s.promo = null; return C.render();
      default: return undefined;
    }
  },
});

export const { init, onMsg, view, click, active, backTarget, shopBody } = game;
export const chT = (k, v) => game.T(k, v);
export const subT = () => game.T('tag');
export const vipPreview = () => `<span class="chhero">${pieceHtml('K', 'gold')}${pieceHtml('q', 'ruby')}</span>`;
