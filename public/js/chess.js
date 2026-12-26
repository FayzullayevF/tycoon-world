// Shaxmat — klient: donani bosing → yashil nuqta/halqaga bosing. Piyoda oxirgi qatorga yetsa — shakl tanlanadi.
import { makeGame } from './gamekit.js';

const L = {
  uz: {
    name: 'Shaxmat', tag: "Klassik shaxmat — do'st bilan yoki 3 darajali botga qarshi",
    pick: 'Donani tanlang', pickTo: 'Qayerga? Yashil nuqtani bosing', check: '⚠️ Shoh!', mate: 'Mot! ♚', turnOf: '{p} navbati', promoT: 'Piyoda nimaga aylansin?',
    draw: { stalemate: 'Pat — durang 🤝', fifty: '50 yurish — durang 🤝', repeat: 'Takrorlanish — durang 🤝', material: 'Material yetarli emas — durang 🤝' },
    boards: 'Taxtalar', pieces: 'Donalar', boardN: { classic: 'Klassik', green: 'Turnir', blue: 'Moviy', marble: 'Marmar' },
    skinN: { classic: 'Klassik', ice: 'Muz', gold: 'Oltin', ruby: 'Yoqut' }, packT: '', packD: '',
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
    skinN: { classic: 'Классика', ice: 'Лёд', gold: 'Золото', ruby: 'Рубин' }, packT: '', packD: '',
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
    skinN: { classic: 'Classic', ice: 'Ice', gold: 'Gold', ruby: 'Ruby' }, packT: '', packD: '',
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
const pieceHtml = (x, skin, cls = '') => `<span class="chp ${x === x.toUpperCase() ? 'w' : 'b'} cs-${skin} ${cls}">${GLYPH[x.toLowerCase()]}&#xFE0E;</span>`;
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
