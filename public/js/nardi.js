// Nardi (uzun nardi) — klient: taxta, toshlar, zar (zarning o'zini bosib tashlanadi), yurishlarni tanlash.
import { makeGame } from './gamekit.js';

const L = {
  uz: {
    name: 'Nardi', tag: "Uzun nardi — 15 ta tosh, 2 ta zar, sof strategiya",
    tapDie: 'Navbatingiz — zarni bosing 🎲', pick: 'Toshni tanlang', pickTo: 'Qayerga? Yashil nuqtani bosing', noMove: "Yurish yo'q", off: 'Chiqarish',
    yourTurn: 'Sizning navbatingiz', turnOf: '{p} navbati', mars: 'MARS! 🔥', home: 'Uyda', offN: 'Chiqdi',
    boards: 'Taxtalar', checkers: 'Toshlar', dice: 'Zarlar', boardT: 'Taxta',
    boardN: { classic: "Yong'oq", green: 'Yashil movut', royal: 'Shohona' },
    checkerN: { classic: 'Oq-qora', wood: "Yog'och", marble: 'Marmar', jade: 'Nefrit', amber: 'Qahrabo', gold: 'Oltin', ruby: 'Yoqut' },
    dieN: { classic: 'Klassik', wood: "Yog'och", ruby: 'Yoqut', shadow: 'Soya', gold: 'Oltin', crystal: 'Billur' },
    packT: '', packD: '',
    rulesList: [
      ['🎯', 'Maqsad', "15 ta toshingizni taxta bo'ylab aylantirib, uyga olib keling va birinchi bo'lib hammasini chiqaring."],
      ['🎲', 'Zar', "Zarni bosing. Har zar soni — bitta tosh shuncha katak yuradi. Juft tushsa (masalan 4-4) — 4 marta yurasiz."],
      ['🚫', 'Urish yo\'q', "Raqib toshi turgan katakka tushib bo'lmaydi. Bitta tosh ham katakni egallaydi."],
      ['🏠', 'Bosh', "Boshdan bir navbatda faqat bitta tosh olinadi. Birinchi yurishda 6-6, 4-4 yoki 3-3 tushsa — ikkita."],
      ['🧱', "To'siq", "Ketma-ket 6 ta katakni egallab, raqibni butunlay qamab qo'yish mumkin emas (agar uning toshi oldinda bo'lmasa)."],
      ['🏁', 'Chiqarish', "Hamma tosh uyga (oxirgi chorak) kirgach, toshlarni chiqarasiz. Raqib bitta ham chiqarmagan bo'lsa — MARS!"],
    ],
  },
  ru: {
    name: 'Нарды', tag: 'Длинные нарды — 15 шашек, 2 кубика, чистая стратегия',
    tapDie: 'Ваш ход — нажмите на кубики 🎲', pick: 'Выберите шашку', pickTo: 'Куда? Нажмите зелёную точку', noMove: 'Нет хода', off: 'Выбросить',
    yourTurn: 'Ваш ход', turnOf: 'Ход: {p}', mars: 'МАРС! 🔥', home: 'Дома', offN: 'Вышло',
    boards: 'Доски', checkers: 'Шашки', dice: 'Кубики', boardT: 'Доска',
    boardN: { classic: 'Орех', green: 'Зелёное сукно', royal: 'Королевская' },
    checkerN: { classic: 'Белые-чёрные', wood: 'Дерево', marble: 'Мрамор', jade: 'Нефрит', amber: 'Янтарь', gold: 'Золото', ruby: 'Рубин' },
    dieN: { classic: 'Классика', wood: 'Дерево', ruby: 'Рубин', shadow: 'Тень', gold: 'Золото', crystal: 'Хрусталь' },
    packT: '', packD: '',
    rulesList: [
      ['🎯', 'Цель', 'Проведите 15 шашек по кругу в свой дом и первым выбросите их все.'],
      ['🎲', 'Кубики', 'Нажмите на кубики. Каждое число — одна шашка идёт на столько пунктов. Дубль (например 4-4) — 4 хода.'],
      ['🚫', 'Без боя', 'Нельзя ставить шашку на пункт соперника. Даже одна шашка занимает пункт.'],
      ['🏠', 'Голова', 'С головы за ход берётся одна шашка. В первом ходу при 6-6, 4-4 или 3-3 — две.'],
      ['🧱', 'Блок', 'Нельзя строить 6 пунктов подряд, запирая все шашки соперника (если ни одна не прошла вперёд).'],
      ['🏁', 'Выброс', 'Когда все шашки в доме — выбрасывайте. Если у соперника ни одной не вышло — МАРС!'],
    ],
  },
  en: {
    name: 'Nardi', tag: 'Long backgammon — 15 checkers, 2 dice, pure strategy',
    tapDie: 'Your turn — tap the dice 🎲', pick: 'Pick a checker', pickTo: 'Where? Tap a green dot', noMove: 'No moves', off: 'Bear off',
    yourTurn: 'Your turn', turnOf: "{p}'s turn", mars: 'MARS! 🔥', home: 'Home', offN: 'Off',
    boards: 'Boards', checkers: 'Checkers', dice: 'Dice', boardT: 'Board',
    boardN: { classic: 'Walnut', green: 'Green felt', royal: 'Royal' },
    checkerN: { classic: 'White-black', wood: 'Wood', marble: 'Marble', jade: 'Jade', amber: 'Amber', gold: 'Gold', ruby: 'Ruby' },
    dieN: { classic: 'Classic', wood: 'Wood', ruby: 'Ruby', shadow: 'Shadow', gold: 'Gold', crystal: 'Crystal' },
    packT: '', packD: '',
    rulesList: [
      ['🎯', 'Goal', 'Bring all 15 checkers around the board into your home and bear them off first.'],
      ['🎲', 'Dice', 'Tap the dice. Each number moves one checker that many points. Doubles (e.g. 4-4) give 4 moves.'],
      ['🚫', 'No hitting', "You can't land on a point held by the opponent — even a single checker blocks it."],
      ['🏠', 'Head', 'Only one checker may leave the head per turn. On the first move with 6-6, 4-4 or 3-3 — two.'],
      ['🧱', 'Prime', "You can't build 6 points in a row trapping all opponent checkers (unless one has passed it)."],
      ['🏁', 'Bear off', 'Once all checkers are home, bear them off. If the opponent has none off — MARS!'],
    ],
  },
};
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieHtml = (n, skin = 'classic', cls = '') => `<div class="cvdie dd-${skin} ${cls}">${Array.from({ length: 9 }, (_, i) => `<i class="${n && PIPS[n].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`;
const chk = (side, skin, cls = '', label = '') => `<i class="ndc ns-${skin} s${side} ${cls}">${label ? `<b>${label}</b>` : ''}</i>`;
const SPIN_MS = 650;

// mening yo'limdagi pozitsiya ↔ mutlaq katak
const myPos = (me, abs) => (me === 0 ? abs : (abs + 12) % 24);
const absOf = (me, pos) => (me === 0 ? pos : (pos + 12) % 24);
// ekrandagi ustun: yuqori qator chapdan → men pos 11..0, pastki qator chapdan → 12..23
const colOf = (pos) => (pos < 12 ? { top: true, c: 11 - pos } : { top: false, c: pos - 12 });

// zar aylanishi: faqat zar yuzlari almashadi (butun ekran qayta chizilmaydi), to'xtaganda bir marta chiziladi
const PIPS9 = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function spinTicks(api, ms = SPIN_MS + 40) {
  const t0 = Date.now(); clearInterval(spinTicks.t); clearTimeout(spinTicks.e);
  spinTicks.t = setInterval(() => {
    document.querySelectorAll('.nddice .cvdie.tumble').forEach((el) => { const on = PIPS9[1 + Math.floor(Math.random() * 6)]; el.querySelectorAll('i').forEach((x, i) => x.classList.toggle('on', on.includes(i))); });
    if (Date.now() - t0 > 1600) clearInterval(spinTicks.t);
  }, 80);
  spinTicks.e = setTimeout(() => api.C.render(), ms);
}

const game = makeGame({
  key: 'nardi', prefix: 'nd', attr: 'nd', emoji: '🎲', maxN: 2, L, loseIcon: '🎲', noBoosts: true,
  reactions: ['👍', '😂', '😮', '😡', '🔥', '🎲'],
  kinds: [
    { kind: 'board', plural: 'boards', tab: 'boards', preview: (api, id) => `<span class="ndmini nb-${id}"><i></i><i></i><i></i><i></i></span>` },
    { kind: 'skin', plural: 'skins', tab: 'checkers', preview: (api, id) => chk(0, id, 'pv') + chk(1, id, 'pv') },
    { kind: 'die', plural: 'dice', tab: 'dice', preview: (api, id) => dieHtml(5, id, 'mini') },
  ],
  heroHtml: (api) => { const p = api.C.S.me?.nardi || {}; return `<div class="ndhero">${chk(0, p.skin || 'classic', 'big')}${chk(1, p.skin || 'classic', 'big')}${dieHtml(6, p.die || 'classic', 'mini')}${dieHtml(5, p.die || 'classic', 'mini')}</div>`; },
  rulesDemo: (api) => `<div class="dkrulesdemo">${dieHtml(6, 'classic', 'mini')}${dieHtml(3, 'classic', 'mini')}<span>→</span>${chk(0, 'classic', 'big')}<span>→</span><span style="font-size:30px">🏁</span></div>`,
  resultTag: (api, p) => `<span class="muted" style="font-size:12px">🏁 ${p.off}/15</span>`,
  onGame(api, g, events) {
    const { C, T, st } = api;
    const s = st();
    for (const e of events) {
      if (e.k === 'roll') { C.sfx('dice'); (s.recBy ||= {})[e.p] = { d: e.d, at: Date.now() }; spinTicks(api); }
      else if (e.k === 'move') { C.sfx('card'); s.last = { af: e.af, at: e.at, t: Date.now() }; }
      else if (e.k === 'win' && e.mars) s.pin = ['bad', T('mars')];
      else if (e.k === 'auto' && e.p === g.me) C.toast(C.t('autoOn') || '🤖');
    }
    if (g.cur !== g.me || g.phase !== 'move') s.sel = null;
  },
  gameView(api) {
    const { C, T, st } = api;
    const s = st(), g = s.game, me = g.me;
    const P = g.players, my = P[me], op = P[1 - me];
    const skin = (i) => P[i].skin || 'classic';
    const board = C.S.me?.nardi?.board || 'classic';
    const now = Date.now();
    const rec = (i) => { const r = s.recBy?.[i]; return r && now - r.at < 2200 ? r : null; };
    const spinning = [0, 1].some((i) => { const r = rec(i); return r && now - r.at < SPIN_MS; }) || (s.tapAt && now - s.tapAt < 1500 && !(rec(me) && rec(me).at >= s.tapAt));
    const myTurn = g.cur === me && !spinning;
    const canRoll = myTurn && g.phase === 'roll';
    const moves = myTurn && g.phase === 'move' ? g.moves : [];
    const froms = new Set(moves.map((m) => m.from));
    const targets = s.sel != null ? moves.filter((m) => m.from === s.sel) : [];
    // ustunlar
    const col = (pos) => {
      const abs = absOf(me, pos);
      const cell = g.board[abs];
      const { top, c } = colOf(pos);
      const tgt = targets.find((m) => m.to === pos);
      const canFrom = froms.has(pos);
      let stack = '';
      if (cell) {
        const [o, n] = cell;
        const side = o === me ? 0 : 1;
        const show = Math.min(n, 5);
        for (let k = 0; k < show; k++) stack += chk(side, skin(o), `${k === show - 1 && canFrom && o === me ? 'mv' : ''} ${s.sel === pos && k === show - 1 ? 'sel' : ''}`, k === show - 1 && n > 5 ? String(n) : '');
      }
      const lastHit = s.last && now - s.last.t < 2500 && (s.last.at === abs || s.last.af === abs) ? (s.last.at === abs ? 'lto' : 'lfrom') : '';
      const x = 2.5 + c * 6.8333 + (c >= 6 ? 4 : 0);
      return `<div class="ndpt ${top ? 'top' : 'bot'} ${c % 2 ? 'odd' : ''} ${pos >= 18 ? 'myhome' : ''} ${lastHit}" style="left:${x.toFixed(3)}%" ${canFrom || tgt ? `data-nd="${tgt ? 'to' : 'from'}" data-pos="${pos}"${tgt ? ` data-d="${tgt.d}"` : ''}` : ''}><span class="ndtri"></span><span class="ndstack">${stack}</span>${tgt ? '<em class="ndtgt"></em>' : ''}</div>`;
    };
    const offT = targets.find((m) => m.to === 'off');
    // zar: tashlagan o'yinchi tomonida
    const diceBox = (i) => {
      const r = rec(i), spin = r && now - r.at < SPIN_MS;
      const mine = i === me;
      if (mine && s.tapAt && now - s.tapAt < 1500 && !(r && r.at >= s.tapAt)) return `<div class="nddice">${dieHtml(1 + (Math.floor(now / 75) % 6), P[i].dice, 'tumble')}${dieHtml(1 + (Math.floor(now / 90) % 6), P[i].dice, 'tumble')}</div>`;
      if (r) return `<div class="nddice">${r.d.map((d, k) => dieHtml(spin ? 1 + (Math.floor(now / (75 + k * 15)) % 6) : d, P[i].dice, spin ? 'tumble' : 'land')).join('')}</div>`;
      if (canRoll && mine) return `<div class="nddice live" data-nd="roll">${dieHtml(6, P[i].dice)}${dieHtml(6, P[i].dice)}<em class="cvtap">👆</em></div>`;
      if (g.cur === i && g.phase === 'move' && g.dice?.length) {
        const used = g.dice[0] === g.dice[1] ? 4 - g.left.length : 0;
        return `<div class="nddice">${g.dice.map((d, k) => dieHtml(d, P[i].dice, (g.dice[0] !== g.dice[1] ? !g.left.includes(d) : k < Math.min(2, used)) ? 'used' : '')).join('')}${g.dice[0] === g.dice[1] ? `<span class="nddbl">×${g.left.length}</span>` : ''}</div>`;
      }
      return '';
    };
    const card = (i) => `<div class="ndpl ${g.cur === i ? 'cur' : ''}">${C.avatar(P[i], 34)}<div class="grow" style="min-width:0"><b>${C.esc(i === me && !g.spectator ? T('you') : P[i].name)}</b>${P[i].isBot ? ' 🤖' : ''}${P[i].auto ? ` <span class="muted">${T('auto')}</span>` : ''}
      <div class="ndstat">${chk(i === me ? 0 : 1, skin(i), 'xs')} 🏁 ${P[i].off}/15</div></div>${diceBox(i)}</div>`;
    const status = spinning ? ['info', '🎲 …'] : myTurn ? (g.phase === 'roll' ? ['my', T('tapDie')] : s.sel != null ? ['my', T('pickTo')] : ['my', T('pick')]) : ['info', T('turnOf', { p: C.esc(P[g.cur]?.name || '') })];
    const pin = s.pin && now - (s.pinAt ||= now) < 3000 ? s.pin : null;
    if (!pin) { s.pin = null; s.pinAt = 0; }
    const cols = Array.from({ length: 24 }, (_, pos) => col(pos)).join('');
    const left = Math.max(0, g.deadline - (Date.now() + (s.clockOff || 0)));
    return `<div class="dktop">
        <button class="icon-btn glass" data-nd="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
        <div class="dkchips"><span>🎲 ${T('name')}</span>${s.room?.set?.stake ? `<span>🪙 ${s.room.set.stake}</span>` : ''}</div>
        <span class="pill glass" style="font-size:13px;padding:6px 10px">⏱ <span class="pkclock">${Math.ceil(left / 1000)}</span></span>
      </div>
      ${card(1 - me)}
      <div class="ndwrap"><div class="ndboard nb-${board}">
        <div class="ndhalf l"></div><div class="ndhalf r"></div><div class="ndbar"></div>
        ${cols}
        <div class="ndoff top">${op.off ? chk(1, skin(1 - me), 'xs') + `<b>${op.off}</b>` : ''}</div>
        <div class="ndoff bot ${offT ? 'live' : ''}" ${offT ? `data-nd="to" data-pos="off" data-d="${offT.d}"` : ''}>${my.off ? chk(0, skin(me), 'xs') + `<b>${my.off}</b>` : ''}${offT ? `<em>${T('off')}</em>` : ''}</div>
      </div></div>
      ${card(me)}
      <div class="cvctrl"><div class="grow col" style="gap:6px;min-width:0"><div class="dkstatus ${status[0]}">${status[1]}</div>${pin ? `<div class="bmpin ${pin[0]}">${pin[1]}</div>` : ''}</div></div>
      <div class="dkbarline"><i id="ndBar" style="width:${Math.min(100, (left / 25000) * 100)}%"></i></div>`;
  },
  click(api, d) {
    const { C, st, send } = api;
    const s = st(), g = s.game;
    if (!g) return;
    switch (d.nd) {
      case 'roll': {
        if (s.tapAt && Date.now() - s.tapAt < 800) return;
        s.tapAt = Date.now(); C.haptic('medium'); spinTicks(api); C.render();
        return send('Act', { a: 'roll' });
      }
      case 'from': { const pos = Number(d.pos); s.sel = s.sel === pos ? null : pos; C.haptic(); return C.render(); }
      case 'to': {
        if (s.sel == null) return;
        const to = d.pos === 'off' ? 'off' : Number(d.pos);
        const from = s.sel; s.sel = null; C.haptic('light');
        C.render();
        return send('Act', { a: 'move', from, to, d: Number(d.d) });
      }
      default: return undefined;
    }
  },
});

export const { init, onMsg, view, click, active, backTarget, shopBody } = game;
export const ndT = (k, v) => game.T(k, v);
export const subT = () => game.T('tag');
export const vipNardiPreview = () => `${chk(0, 'gold', 'big')}${chk(1, 'ruby', 'big')}${dieHtml(6, 'gold', 'mini')}`;
