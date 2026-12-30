// "Rangli" (Uno uslubida) — klient: qo'ldagi kartalar, ochiq karta, rang, yo'nalish, "Bitta!" tugmasi.
import { makeGame } from './gamekit.js';

const L = {
  uz: {
    name: 'Rangli', tag: "Uno uslubidagi kartalar: rang yoki son mos kelsin, birinchi bo'lib qutul!",
    yourTurn: 'Navbatingiz — mos kartani bosing', noCard: "Mos karta yo'q — koloda ustidan oling", drawnPlay: "Olingan kartani tashlaysizmi?", turnOf: '{p} navbati',
    draw: '🂠 Olish', pass: "⏭ O'tkazish", one: '1️⃣ Bitta!', pickColor: 'Rangni tanlang', saidOne: '{p}: «Bitta!» 🔔', penalty: '{p} «Bitta!» demadi — +2 karta',
    skipped: '{p} navbatdan qoldi ⊘', took: '{p} +{n} karta oldi', reversed: "Yo'nalish o'zgardi ⇄", colorIs: 'Rang: {c}',
    colors: { r: 'Qizil', y: 'Sariq', g: 'Yashil', b: "Ko'k" }, cards: 'karta',
    backs: 'Orqa tomoni', backN: { classic: 'Klassik', neon: 'Neon', galaxy: 'Galaktika', candy: 'Konfet', gold: 'Oltin' }, packT: '', packD: '',
    rulesList: [
      ['🎯', 'Maqsad', "Qo'lingizdagi hamma kartadan birinchi bo'lib qutuling."],
      ['🎨', 'Yurish', "Ochiq kartaga rangi yoki soni/belgisi mos kartani tashlang. Mos karta bo'lmasa — bitta oling (mos kelsa, darhol tashlash mumkin)."],
      ['⊘', 'Maxsus', "⊘ — keyingi o'yinchi navbatdan qoladi, ⇄ — yo'nalish o'zgaradi, +2 — keyingisi 2 ta oladi."],
      ['🌈', 'Rang', "🌈 — rangni o'zingiz tanlaysiz; +4 — rang tanlaysiz va keyingisi 4 ta oladi."],
      ['1️⃣', 'Bitta!', "Bitta karta qolganda «Bitta!» tugmasini bosing — aks holda +2 karta jarima."],
    ],
  },
  ru: {
    name: 'Цвета', tag: 'Карты в стиле Uno: совпади цветом или числом, избавься от карт первым!',
    yourTurn: 'Ваш ход — нажмите подходящую карту', noCard: 'Нет подходящей — возьмите из колоды', drawnPlay: 'Сыграть взятую карту?', turnOf: 'Ход: {p}',
    draw: '🂠 Взять', pass: '⏭ Пропустить', one: '1️⃣ Одна!', pickColor: 'Выберите цвет', saidOne: '{p}: «Одна!» 🔔', penalty: '{p} не сказал «Одна!» — +2 карты',
    skipped: '{p} пропускает ход ⊘', took: '{p} берёт +{n}', reversed: 'Направление изменилось ⇄', colorIs: 'Цвет: {c}',
    colors: { r: 'Красный', y: 'Жёлтый', g: 'Зелёный', b: 'Синий' }, cards: 'карт',
    backs: 'Рубашки', backN: { classic: 'Классика', neon: 'Неон', galaxy: 'Галактика', candy: 'Конфета', gold: 'Золото' }, packT: '', packD: '',
    rulesList: [
      ['🎯', 'Цель', 'Первым избавиться от всех карт.'],
      ['🎨', 'Ход', 'Кладите карту того же цвета или того же числа/знака. Нет подходящей — возьмите одну (если подходит — можно сразу сыграть).'],
      ['⊘', 'Особые', '⊘ — следующий пропускает ход, ⇄ — смена направления, +2 — следующий берёт 2.'],
      ['🌈', 'Цвет', '🌈 — выбираете цвет; +4 — выбираете цвет, следующий берёт 4.'],
      ['1️⃣', 'Одна!', 'Когда осталась одна карта, нажмите «Одна!» — иначе штраф +2.'],
    ],
  },
  en: {
    name: 'Colors', tag: 'Uno-style cards: match the color or number, empty your hand first!',
    yourTurn: 'Your turn — tap a matching card', noCard: 'No match — draw from the deck', drawnPlay: 'Play the card you drew?', turnOf: "{p}'s turn",
    draw: '🂠 Draw', pass: '⏭ Pass', one: '1️⃣ One!', pickColor: 'Pick a color', saidOne: '{p}: "One!" 🔔', penalty: "{p} didn't say \"One!\" — +2 cards",
    skipped: '{p} is skipped ⊘', took: '{p} draws +{n}', reversed: 'Direction reversed ⇄', colorIs: 'Color: {c}',
    colors: { r: 'Red', y: 'Yellow', g: 'Green', b: 'Blue' }, cards: 'cards',
    backs: 'Card backs', backN: { classic: 'Classic', neon: 'Neon', galaxy: 'Galaxy', candy: 'Candy', gold: 'Gold' }, packT: '', packD: '',
    rulesList: [
      ['🎯', 'Goal', 'Be the first to get rid of all your cards.'],
      ['🎨', 'Turn', 'Play a card matching the color or the number/symbol. No match — draw one (play it right away if it fits).'],
      ['⊘', 'Specials', '⊘ — next player is skipped, ⇄ — direction reverses, +2 — next player draws 2.'],
      ['🌈', 'Color', '🌈 — you pick the color; +4 — pick a color and the next player draws 4.'],
      ['1️⃣', 'One!', 'With one card left, tap "One!" — otherwise a +2 penalty.'],
    ],
  },
};
const SYM = { s: '⊘', rv: '⇄', d2: '+2', w: '🌈', w4: '+4' };
export const unoCard = (c, cls = '', attrs = '') => `<span class="unc uc-${c.c} ${c.c === 'k' ? 'wild' : ''} ${cls}" ${attrs}><i class="ucl">${SYM[c.v] || c.v}</i><b>${SYM[c.v] || c.v}</b><i class="ucr">${SYM[c.v] || c.v}</i></span>`;
const backHtml = (skin, cls = '') => `<span class="unc back ub-${skin} ${cls}"><b>R</b></span>`;

const game = makeGame({
  key: 'uno', prefix: 'un', attr: 'un', emoji: '🌈', maxN: 6, L, loseIcon: '🃏', noBoosts: true,
  reactions: ['👍', '😂', '😮', '😡', '🔥', '🌈'],
  kinds: [{ kind: 'back', plural: 'backs', tab: 'backs', preview: (api, id) => backHtml(id, 'pv') }],
  heroHtml: () => `<div class="unhero">${unoCard({ c: 'r', v: '7' })}${unoCard({ c: 'b', v: 'rv' })}${unoCard({ c: 'k', v: 'w4' })}${unoCard({ c: 'g', v: 'd2' })}</div>`,
  rulesDemo: () => `<div class="dkrulesdemo unhero">${unoCard({ c: 'y', v: '5' })}<span>→</span>${unoCard({ c: 'y', v: '2' })}<span>→</span>${unoCard({ c: 'k', v: 'w' })}</div>`,
  resultTag: (api, p) => `<span class="muted" style="font-size:12px">🃏 ${p.n}</span>`,
  onGame(api, g, events) {
    const { C, T, st } = api;
    const s = st();
    const nm = (i) => (i === g.me ? T('you') : C.esc(g.players[i]?.name || ''));
    for (const e of events) {
      if (e.k === 'play') { C.sfx('card'); s.flyAt = Date.now(); }
      else if (e.k === 'draw') C.sfx('card');
      else if (e.k === 'skip') s.pin = ['info', T('skipped', { p: nm(e.p) })];
      else if (e.k === 'take') { s.pin = ['bad', T('took', { p: nm(e.p), n: e.n })]; if (e.p === g.me) C.haptic('heavy'); }
      else if (e.k === 'reverse') s.pin = ['info', T('reversed')];
      else if (e.k === 'one') { s.pin = ['my', T('saidOne', { p: nm(e.p) })]; C.sfx('turn'); }
      else if (e.k === 'onePenalty') s.pin = ['bad', T('penalty', { p: nm(e.p) })];
      else if (e.k === 'color') s.pin = ['info', T('colorIs', { c: T('colors.' + e.c) })];
    }
    if (s.pin) { const pin = s.pin; clearTimeout(s.pinT); s.pinT = setTimeout(() => { if (s.pin === pin) { s.pin = null; C.render(); } }, 2600); }
  },
  gameView(api) {
    const { C, T, st } = api;
    const s = st(), g = s.game, me = g.me, P = g.players;
    const myTurn = g.cur === me && g.phase !== 'over';
    const playable = new Set(g.playable || []);
    const order = []; for (let k = 1; k < P.length; k++) order.push((me + k) % P.length);
    const opp = (i) => `<div class="unop ${g.cur === i ? 'cur' : ''} ${P[i].out ? 'out' : ''}">${C.avatar(P[i], 34)}<span class="uncnt">${P[i].n}</span>${P[i].n === 1 ? '<em class="unone">1!</em>' : ''}<b>${C.esc(P[i].name)}</b>${P[i].isBot ? '<i>🤖</i>' : ''}</div>`;
    const hand = g.hand.slice().sort((a, b) => 'rygbk'.indexOf(a.c) - 'rygbk'.indexOf(b.c) || String(a.v).localeCompare(String(b.v)));
    const n = hand.length;
    const handHtml = hand.map((c, k) => unoCard(c, `hc ${playable.has(c.id) ? 'ok' : myTurn ? 'no' : ''} ${g.drawn === c.id ? 'drawn' : ''}`, `style="--k:${(k - (n - 1) / 2).toFixed(2)};--n:${n}" ${playable.has(c.id) ? `data-un="play" data-id="${c.id}" data-w="${c.c === 'k' ? 1 : ''}"` : ''}`)).join('');
    const status = g.phase === 'color' && myTurn ? ['my', T('pickColor')] : myTurn ? (g.drawn ? ['my', T('drawnPlay')] : playable.size ? ['my', T('yourTurn')] : ['my', T('noCard')]) : ['info', T('turnOf', { p: C.esc(P[g.cur]?.name || '') })];
    const btns = [];
    if (myTurn && g.phase === 'play' && !g.drawn) btns.push(`<button class="btn3d ${playable.size ? '' : 'orange'}" data-un="draw">${T('draw')}</button>`);
    if (myTurn && g.drawn) btns.push(`<button class="btn3d" data-un="pass">${T('pass')}</button>`);
    if (g.canOne && (g.hand.length === 1 || (g.hand.length === 2 && myTurn && playable.size))) btns.push(`<button class="btn3d green unbtn1" data-un="one">${T('one')}</button>`);
    const picker = (g.phase === 'color' && myTurn) || s.wildPick ? `<div data-k="unpick" class="overlay center-modal" data-un="pickX"><div class="sheet" style="align-items:center;text-align:center"><b>${T('pickColor')}</b><div class="unpick">${['r', 'y', 'g', 'b'].map((c) => `<button class="uc-${c}" data-un="color" data-c="${c}">${T('colors.' + c)}</button>`).join('')}</div></div></div>` : '';
    const left = Math.max(0, g.deadline - (Date.now() + (s.clockOff || 0)));
    const myBack = C.S.me?.uno?.back || 'classic';
    return `<div class="dktop">
        <button class="icon-btn glass" data-un="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
        <div class="dkchips"><span>🌈 ${T('name')}</span>${s.room?.set?.stake ? `<span>🪙 ${s.room.set.stake}</span>` : ''}</div>
        <span class="pill glass" style="font-size:13px;padding:6px 10px">⏱ <span class="pkclock">${Math.ceil(left / 1000)}</span></span>
      </div>
      <div class="unops">${order.map(opp).join('')}</div>
      <div class="untable">
        <div class="undir ${g.dir > 0 ? 'cw' : 'ccw'}">${g.dir > 0 ? '↻' : '↺'}</div>
        <div class="undeck" ${myTurn && g.phase === 'play' && !g.drawn ? 'data-un="draw"' : ''}>${backHtml(myBack)}<span class="undn">${g.deck}</span></div>
        <div class="unpile ring-${g.color}">${unoCard(g.top, `top ${s.flyAt && Date.now() - s.flyAt < 400 ? 'fly' : ''}`)}</div>
      </div>
      <div class="cvctrl"><div class="grow col" style="gap:6px;min-width:0"><div class="dkstatus ${status[0]}">${status[1]}</div>${s.pin ? `<div class="bmpin ${s.pin[0]}">${s.pin[1]}</div>` : ''}</div></div>
      <div class="unme ${myTurn ? 'cur' : ''}">${C.avatar(P[me], 30)}<b>${T('you')}</b><span class="muted">${n} ${T('cards')}</span></div>
      <div class="unhand">${handHtml}</div>
      <div class="dkacts">${btns.join('')}</div>
      <div class="dkbarline"><i id="unBar" style="width:${Math.min(100, (left / 20000) * 100)}%"></i></div>${picker}`;
  },
  click(api, d) {
    const { C, st, send } = api;
    const s = st(), g = s.game;
    if (!g) return undefined;
    switch (d.un) {
      case 'play':
        C.haptic('light');
        if (d.w) { s.wildPick = Number(d.id); return C.render(); }
        return send('Act', { a: 'play', id: Number(d.id) });
      case 'color': {
        C.haptic();
        if (s.wildPick) { const id = s.wildPick; s.wildPick = null; C.render(); return send('Act', { a: 'play', id, color: d.c }); }
        return send('Act', { a: 'color', c: d.c });
      }
      case 'pickX': if (s.wildPick) { s.wildPick = null; return C.render(); } return undefined;
      case 'draw': C.haptic(); return send('Act', { a: 'draw' });
      case 'pass': C.haptic(); return send('Act', { a: 'pass' });
      case 'one': C.haptic('medium'); return send('Act', { a: 'one' });
      default: return undefined;
    }
  },
});

export const { init, onMsg, view, click, active, backTarget, shopBody } = game;
export const unT = (k, v) => game.T(k, v);
export const subT = () => game.T('tag');
export const vipPreview = () => `<span class="unhero">${backHtml('gold')}${unoCard({ c: 'k', v: 'w4' })}</span>`;
