// Ludo 2 — klient: klassik Ludo taxtasi (15×15), 2–4 kishi. Umumiy qismlar gamekit.js da.
// Yengil ishlashi uchun: taxta SVG faqat bir marta chiziladi (data-fill), dona yurishi va zar aylanishi
// butun ekranni qayta chizmasdan, faqat o'sha elementni o'zgartiradi.
import { makeGame } from './gamekit.js';
import { FILL } from './morph.js';
import { sfxTheme } from './sound.js';
import { TRACK, HOME, BOARDS, startOf, posRC, rotFor, ludoSvg, ensureSprite } from './caravanboard.js';

const SEAT_COL = ['#E8453C', '#2FB34A', '#F7B500', '#2F8FE8'];
const SEAT_NAME_KEY = ['red', 'green', 'yellow', 'blue'];
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

const STEP_MS = 170;  // bitta katakka yurish
const BACK_MS = 45;   // urilgan dona orqaga — tez
const SMOKE_MS = 1300; // VIP izi qancha turadi
const SPIN_MS = 650;   // zar aylanishi
const SHOW_MS = 2000;  // tushgan son tashlagan o'yinchi yonida shuncha turadi
// Zar aylanayotganda: butun ekran emas, faqat aylanayotgan zar yuzlari almashadi; holat o'zgaradigan paytlarda bir marta chiziladi
function spinTicks(api, ms = SHOW_MS + 60) {
  clearInterval(spinTicks.t); clearTimeout(spinTicks.a); clearTimeout(spinTicks.b);
  const t0 = Date.now();
  spinTicks.t = setInterval(() => {
    const els = document.querySelectorAll('.cvdie.tumble');
    if (!els.length && Date.now() - t0 > SPIN_MS + 200) return clearInterval(spinTicks.t);
    const on = PIPS[1 + Math.floor(Math.random() * 6)];
    els.forEach((el) => el.querySelectorAll('i').forEach((x, i) => x.classList.toggle('on', on.includes(i))));
  }, 80);
  spinTicks.a = setTimeout(() => api.C.render(), SPIN_MS + 20);
  spinTicks.b = setTimeout(() => { clearInterval(spinTicks.t); api.C.render(); }, ms);
}

const L = {
  uz: {
    name: 'Ludo 2', tag: "Klassik Ludo — 4 ta donangizni uyga birinchi bo'lib olib keling", skins: 'Donalar', dice: 'Zar',
    roll: '🎲 Zar tashlash', reroll: '🎲 Qayta tashlash ({n})', pickCamel: 'Yuradigan donani bosing', needSix: 'Donani chiqarish uchun 6 kerak', home: 'Uy', homeN: '🏁 {n}/4',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} {v} donasini bazaga qaytardi!', evHome: '🏁 {p} donasi uyga yetdi!', evNoMove: '{p}: yurish yo\'q', evThree6: '{p}: uch marta 6 — navbat o\'tdi', evAgain: '🎲 Yana tashlaysiz!', capturedYou: '😱 {p} donangizni bazaga qaytardi',
    tapDie: 'Navbatingiz — zarni bosing 🎲', autoGo: "⚡ Yagona yurish — o'zi yuryapti", boards: 'Stollar', boardT: "Stol ko'rinishi", boardN: { classic: 'Klassik', ludo: 'Qishki', neon: 'Tungi', garden: "Bog'" },
    skinN: { fire: 'Olov', shadow: 'Panda', classic: 'Klassik', desert: 'Lokatsiya', silk: 'Qorbobo', ikat: 'Archa', star: 'Yulduz', gold: 'Tojli sher', snow: 'Pingvin', sultan: "Tojli yo'lbars" },
    dieN: { fire: 'Olovli', shadow: 'Qora', classic: 'Oq zar', wood: 'Yog\'och', ruby: 'Yoqut', gold: 'Oltin', crystal: 'Billur' },
    boostAbout: "Zaxiradagi har bir «qayta tashlash» keyingi o'yinda bir marta yoqmagan zarni qayta tashlash imkonini beradi.", boostN: '{n} ta qayta tashlash', vipPerkD: "Har o'yinda 1 ta bepul qayta tashlash",
    packT: "👑 Yo'lbars to'plami", packD: "Tojli yo'lbars donalari + 5 qayta tashlash + 200 olmos",
    rulesList: [
      ['🎯', 'Maqsad', "4 ta donangizni taxta bo'ylab to'liq aylantirib, markazdagi uyga birinchi bo'lib olib kiring."],
      ['🎲', 'Zar', "Navbatingizda zarni bosing va qaysi dona yurishini tanlang. Bazadan chiqish uchun 6 kerak. 6 tushsa — yana tashlaysiz (uch marta 6 — navbat o'tadi)."],
      ['⚔️', 'Urish', 'Raqib donasi turgan katakka aniq tushsangiz, u bazaga qaytib ketadi va siz yana tashlaysiz.'],
      ['⭐', 'Xavfsiz joylar', "Yulduzchali kataklar va har bir o'yinchining rangli boshlanish katagi xavfsiz — u yerda urib bo'lmaydi. O'z rangli yo'lagingizga kirgan dona ham xavfsiz."],
      ['🏠', 'Uy', 'Uyga faqat aniq son bilan kiriladi. Uyga kirgan har bir dona uchun yana bir tashlash beriladi.'],
      ['⏱', 'Vaqt', "Zar tashlashga 15, yurishga 20 soniya. Vaqt tugasa — avtomatik. Ikki marta qatorasiga o'tkazib yuborsangiz, avto rejim yoqiladi."],
    ],
  },
  ru: {
    name: 'Ludo 2', tag: 'Классическое Лудо — первым приведите 4 фишки домой', skins: 'Фишки', dice: 'Кубик',
    roll: '🎲 Бросить кубик', reroll: '🎲 Перебросить ({n})', pickCamel: 'Нажмите на фишку, которая пойдёт', needSix: 'Чтобы вывести фишку, нужна 6', home: 'Дом', homeN: '🏁 {n}/4',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} отправил фишку {v} на базу!', evHome: '🏁 Фишка {p} дошла до дома!', evNoMove: '{p}: нет хода', evThree6: '{p}: три шестёрки — ход переходит', evAgain: '🎲 Бросаете ещё раз!', capturedYou: '😱 {p} отправил вашу фишку на базу',
    tapDie: 'Ваш ход — нажмите на кубик 🎲', autoGo: '⚡ Единственный ход — выполняется сам', boards: 'Столы', boardT: "Вид стола", boardN: { classic: 'Классика', ludo: 'Зимний', neon: 'Ночь', garden: 'Сад' },
    skinN: { fire: 'Огонь', shadow: 'Панда', classic: 'Классика', desert: 'Метка', silk: 'Снеговик', ikat: 'Ёлка', star: 'Звезда', gold: 'Лев в короне', snow: 'Пингвин', sultan: 'Тигр в короне' },
    dieN: { fire: 'Огненный', shadow: 'Чёрный', classic: 'Белый кубик', wood: 'Дерево', ruby: 'Рубин', gold: 'Золото', crystal: 'Хрусталь' },
    boostAbout: 'Каждый переброс из запаса в следующей игре позволит один раз перебросить неудачный кубик.', boostN: '{n} перебросов', vipPerkD: 'Один бесплатный переброс в каждой игре',
    packT: '👑 Набор тигра', packD: 'Тигры в короне + 5 перебросов + 200 алмазов',
    rulesList: [
      ['🎯', 'Цель', 'Проведите 4 фишки по всему кругу и первым заведите их в дом в центре.'],
      ['🎲', 'Кубик', 'В свой ход нажмите на кубик и выберите фишку. Чтобы выйти с базы, нужна 6. Выпала 6 — бросаете ещё (три шестёрки подряд — ход переходит).'],
      ['⚔️', 'Сбить', 'Встали точно на клетку соперника — его фишка возвращается на базу, а вы бросаете ещё раз.'],
      ['⭐', 'Безопасно', 'Клетки со звёздочкой и цветные стартовые клетки безопасны — там сбить нельзя. Фишка на своей цветной дорожке тоже в безопасности.'],
      ['🏠', 'Дом', 'Войти можно только точным числом. За каждую фишку, вошедшую домой, — ещё один бросок.'],
      ['⏱', 'Время', '15 секунд на бросок и 20 на ход. Время вышло — автоматически. Два пропуска подряд включают авто-режим.'],
    ],
  },
  en: {
    name: 'Ludo 2', tag: 'Classic Ludo — be the first to bring your 4 pawns home', skins: 'Pawns', dice: 'Die',
    roll: '🎲 Roll the die', reroll: '🎲 Re-roll ({n})', pickCamel: 'Tap the pawn to move', needSix: 'You need a 6 to leave the base', home: 'Home', homeN: '🏁 {n}/4',
    evRoll: '{p}: 🎲 {d}', evCapture: "⚔️ {p} sent {v}'s pawn back to base!", evHome: "🏁 {p}'s pawn made it home!", evNoMove: '{p}: no move', evThree6: '{p}: three 6s — turn passes', evAgain: '🎲 Roll again!', capturedYou: '😱 {p} sent your pawn back to base',
    tapDie: 'Your turn — tap the die 🎲', autoGo: '⚡ Only one move — playing it for you', boards: 'Tables', boardT: "Table style", boardN: { classic: 'Classic', ludo: 'Winter', neon: 'Night', garden: 'Garden' },
    skinN: { fire: 'Fire', shadow: 'Panda', classic: 'Classic', desert: 'Map pin', silk: 'Snowman', ikat: 'Tree', star: 'Star', gold: 'Crowned lion', snow: 'Penguin', sultan: 'Crowned tiger' },
    dieN: { fire: 'Fire', shadow: 'Black', classic: 'White die', wood: 'Wood', ruby: 'Ruby', gold: 'Gold', crystal: 'Crystal' },
    boostAbout: 'Each re-roll in stock lets you re-roll a bad die once in your next game.', boostN: '{n} re-rolls', vipPerkD: 'One free re-roll every game',
    packT: '👑 Tiger set', packD: 'Crowned tiger pawns + 5 re-rolls + 200 diamonds',
    rulesList: [
      ['🎯', 'Goal', 'Take your 4 pawns all the way round the board and be the first to bring them home to the centre.'],
      ['🎲', 'The die', 'Tap the die on your turn and pick a pawn. You need a 6 to leave the base. Roll a 6 and you go again (three 6s in a row pass the turn).'],
      ['⚔️', 'Capture', "Land exactly on an opponent's pawn and it goes back to base — and you roll again."],
      ['⭐', 'Safe spots', 'Star squares and every coloured start square are safe — no captures there. A pawn in its own coloured lane is safe too.'],
      ['🏠', 'Home', 'You can only get home with an exact roll. Each pawn that gets home earns another roll.'],
      ['⏱', 'Time', '15 seconds to roll and 20 to move. When time runs out it happens automatically. Two timeouts in a row switch on auto mode.'],
    ],
  },
};

const dieHtml = (n, skin = 'classic', cls = '') => `<div class="cvdie dd-${skin} ${cls}">${Array.from({ length: 9 }, (_, i) => `<i class="${n && PIPS[n].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`;
ensureSprite();
const pawnSvg = (skin) => `<svg viewBox="0 0 24 30" aria-hidden="true"><use href="#lp-${skin}"/></svg>`;
// do'kon/ko'rinish uchun (joylashmagan) dona
const pawnPv = (seat, skin, cls = '') => `<span class="lppv ${cls}" style="color:${SEAT_COL[seat]}">${pawnSvg(skin)}</span>`;

// tanlangan stol: server profilida saqlanadi (cvUse), har kim o'zi uchun tanlaydi
const boardOf = (C) => (BOARDS.includes(C.S.me?.caravan?.board) ? C.S.me.caravan.board : 'classic');
// qishki bezak: «Qishki» stolda doim; Klassik stolda — Yangi yil mavsumida yoki qorli fonda
function winterOf(C, board) {
  if (board === 'ludo') return true;
  if (board !== 'classic') return false;
  if (['snow', 'newyear'].includes(C.S.me?.scenes?.caravan)) return true;
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  return (m === 11 && day >= 10) || (m === 0 && day <= 20);
}
// taxta SVG bir marta yasaladi va keshda turadi
function boardKey(theme, cols, on, winter) {
  const k = `ld:${theme}:${cols.join('')}:${on.join('')}:${winter ? 1 : 0}`;
  if (!FILL.has(k)) FILL.set(k, ludoSvg(cols, on, theme, winter));
  return k;
}
const miniBoard = (id, C) => `<span class="cvmini" data-keep data-fill="${boardKey(id, SEAT_COL, [0, 1, 2, 3], winterOf(C, id))}"></span>`;
const boardPick = (api) => `<div class="cvboards">${BOARDS.map((id) => `<button class="${boardOf(api.C) === id ? 'on' : ''}" data-cv="board" data-id="${id}">${miniBoard(id, api.C)}<span>${api.T('boardN.' + id)}</span></button>`).join('')}</div>`;

// ekrandagi burilish: o'zim doim chap pastda
const VIEW = { R: 0 };
const vsOf = (seat) => (seat + VIEW.R) % 4;
const rcOf = (p, pos, ci) => posRC(vsOf(p.seat), pos, ci);
// premium ovoz: dona turiga qarab (Olov, Qorbobo, Oltin, Qora, Sulton); zar — zar turiga qarab
const DIE_SND = { fire: 'fire', gold: 'gold', shadow: 'shadow', crystal: 'snow' };
let SND = { me: -1, skinMe: null, dieMe: null };
const skinSnd = (g, i) => (i === SND.me && SND.skinMe ? SND.skinMe : g.players[i]?.skin);
const dieSnd = (g, i) => DIE_SND[i === SND.me && SND.dieMe ? SND.dieMe : g.players[i]?.die] || skinSnd(g, i);
const play = (theme, ev, fallback, C) => { if (!sfxTheme(theme, ev) && fallback) C.sfx(fallback); };

// Dona uyga yetganda: oddiy o'yinchiga — kichik uchqunlar, VIP — portlash/salut (≈0.9 s)
function burst(api, p, ci) {
  const layer = document.querySelector('.cvfx');
  if (!layer) return;
  const [r, c] = rcOf(p, HOME, ci);
  const box = document.createElement('i');
  box.className = `cvburst ${p.vip ? 'vip' : ''}`;
  box.style.cssText = `--r:${r};--c:${c};--sc:${SEAT_COL[p.seat]}`;
  const n = p.vip ? 22 : 10;
  const cols = p.vip ? ['#FFD66B', '#FF5A7A', '#4FB3E8', '#3BE38A', '#fff', SEAT_COL[p.seat]] : [SEAT_COL[p.seat], '#FFE7A3', '#fff'];
  let html = p.vip ? '<b>💥</b><u></u>' : '<u></u>';
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + Math.random() * 0.4, d = (p.vip ? 46 : 24) + Math.random() * (p.vip ? 30 : 12);
    html += `<s style="--x:${(Math.cos(a) * d).toFixed(1)}px;--y:${(Math.sin(a) * d).toFixed(1)}px;--k:${cols[k % cols.length]}"></s>`;
  }
  box.innerHTML = html;
  layer.appendChild(box);
  if (p.vip) { api.C.sfx('boom'); api.C.haptic?.('heavy'); }
  setTimeout(() => box.remove(), p.vip ? 1000 : 750);
}

// Dona katakma-katak yuradi (faqat o'sha element siljiydi — ekran qayta chizilmaydi); VIP orqasida iz qoladi.
// Urilgan dona yurayotgan dona yetib kelguncha turadi, keyin o'z yo'li bo'ylab tez orqaga — bazaga qaytadi.
// VIP iz: har dona o'z izini qoldiradi — aniq (vektor) shakllar, xira dog' emas
const sparkle = (c1, c2) => `<svg viewBox="0 0 20 20"><path d="M10 1l2.2 6.8L19 10l-6.8 2.2L10 19l-2.2-6.8L1 10l6.8-2.2z" fill="${c1}" stroke="${c2}" stroke-width="1" stroke-linejoin="round"/></svg>`;
const TRAIL = {
  shadow: '<svg viewBox="0 0 20 20"><circle cx="7" cy="12" r="5" fill="#3B4054"/><circle cx="12.5" cy="8.5" r="5.6" fill="#4C5370"/><circle cx="14" cy="13.4" r="4.4" fill="#3B4054"/><circle cx="11" cy="7" r="2" fill="#6A7294"/></svg>',
  gold: sparkle('#FFD34D', '#B97A10'),
  sultan: '<svg viewBox="0 0 20 20" fill="#F28C28" stroke="#fff" stroke-width=".8"><ellipse cx="10" cy="13" rx="4.4" ry="3.8"/><circle cx="4.6" cy="8.4" r="2"/><circle cx="8" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="15.4" cy="8.4" r="2"/></svg>',
  snow: '<svg viewBox="0 0 20 20" stroke="#5C9BE0" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M10 1.5v17M2.6 5.8l14.8 8.4M2.6 14.2l14.8-8.4M8 3.2l2 2 2-2M8 16.8l2-2 2 2"/></svg>',
  fire: '<svg viewBox="0 0 20 24"><path d="M10 1c1 3 4.6 4.4 5.6 8.4 1.2 4.6-1.6 9.6-5.6 9.6s-6.8-5-5.6-9.6c.4 1.4 1.4 2.4 2.6 2.8C6 9.8 8.6 5.6 10 1z" fill="#FF5A1F" stroke="#FFD36A" stroke-width=".8"/><path d="M10 8.6c.8 2 2.8 3 2.6 5.6-.2 2-1.2 3.4-2.6 3.4s-2.4-1.4-2.6-3.4C7.2 11.6 9.2 10.6 10 8.6z" fill="#FFE27A"/></svg>',
};
const walks = new Map(); // "o'yinchi-dona" -> { at: hozir ko'rsatiladigan qadam }
function puff(api, p, pos, ci) {
  const layer = document.querySelector('.cvfx');
  if (!layer) return;
  const [r, c] = rcOf(p, pos, ci);
  const el = document.createElement('i');
  el.className = `cvpuff svgp tr-${p.skin}`;
  el.style.cssText = `--r:${r};--c:${c};--sc:${SEAT_COL[p.seat]}`;
  el.innerHTML = TRAIL[p.skin] || TRAIL.shadow;
  layer.appendChild(el);
  setTimeout(() => el.remove(), SMOKE_MS);
}
function place(key, p, pos, ci, fast) {
  const el = document.querySelector(`.lp[data-pk="${key}"]`);
  if (!el) return;
  const [r, c] = rcOf(p, pos, ci);
  el.style.setProperty('--r', r); el.style.setProperty('--c', c);
  el.style.setProperty('--s', pos < 0 || pos >= HOME ? (pos >= HOME ? 0.72 : 1) : 1);
  el.style.setProperty('--ox', 0); el.style.setProperty('--oy', 0);
  el.style.zIndex = String(40 + Math.round(r * 2));
  el.classList.add(fast ? 'back' : 'walk');
  el.classList.remove('mv');
}
const range = (a, b) => { const out = []; if (a <= b) for (let i = a; i <= b; i++) out.push(i); else for (let i = a; i >= b; i--) out.push(i); return out; };
function walk(api, g, e) {
  const p = g.players[e.p], key = `${e.p}-${e.c}`;
  const path = e.from < 0 ? [0] : range(e.from + 1, e.to);
  walks.get(key)?.stop?.();
  const w = { at: e.from };
  walks.set(key, w);
  let vk = null, v = null, vpath = [];
  if (e.cap) {
    v = g.players[e.cap.p];
    const abs = (startOf(p.seat) + e.to) % TRACK;
    const vpos = (abs - startOf(v.seat) + TRACK) % TRACK;
    vk = `${e.cap.p}-${e.cap.c}`;
    walks.get(vk)?.stop?.();
    walks.set(vk, { at: vpos });
    vpath = vpos > 0 ? [...range(vpos - 1, 0), -1] : [-1];
  }
  let done = false;
  const end = () => {
    if (done) return; done = true;
    clearTimeout(w.timer);
    if (walks.get(key) === w) walks.delete(key);
    if (vk) walks.delete(vk);
    if (e.to >= HOME && !w.stopped) burst(api, p, e.c);
    api.C.render();
  };
  const back = () => {
    if (!vpath.length) return end();
    const vw = walks.get(vk);
    if (vw) { vw.at = vpath.shift(); place(vk, v, vw.at, e.cap.c, true); }
    w.timer = setTimeout(back, BACK_MS);
  };
  const step = () => {
    if (!path.length) { if (vk) { play(skinSnd(g, e.p), 'cap', 'boom', api.C); api.C.haptic?.('medium'); return back(); } return end(); }
    if (p.vip && w.at >= 0) puff(api, p, w.at, e.c);
    w.at = path.shift();
    place(key, p, w.at, e.c);
    play(skinSnd(g, e.p), 'step', 'step', api.C);
    w.timer = setTimeout(step, STEP_MS);
  };
  w.stop = () => { w.stopped = true; end(); };
  api.C.render(); // boshlang'ich joylar (urilgan dona hali joyida)
  step();
}
// bir katakdagi bir nechta dona: kichrayib, yonma-yon turadi
const OFF = { 2: [[-0.2, -0.06], [0.2, 0.06]], 3: [[-0.22, 0.1], [0.22, 0.1], [0, -0.16]], 4: [[-0.2, -0.14], [0.2, -0.14], [-0.2, 0.14], [0.2, 0.14]] };

const game = makeGame({
  key: 'caravan', prefix: 'cv', attr: 'cv', emoji: '🐪', maxN: 4, L, loseIcon: '🏜️', boostKey: 'reroll', boostIcon: '🎲', packId: 'caravan_sultan',
  reactions: ['👍', '😂', '😮', '😡', '🔥', '🐪'],
  kinds: [
    { kind: 'board', plural: 'boards', tab: 'boards', preview: (api, id) => miniBoard(id, api.C) },
    { kind: 'skin', plural: 'skins', tab: 'skins', preview: (api, id) => pawnPv(0, id, 'big') + pawnPv(3, id, 'big') },
    { kind: 'die', plural: 'dice', tab: 'dice', preview: (api, id) => dieHtml(5, id, 'mini') },
  ],
  heroHtml: (api) => { const sk = api.C.S.me?.caravan?.skin || 'classic'; return `<div class="cvhero">${pawnPv(0, sk, 'big')}${pawnPv(1, sk, 'big')}${pawnPv(3, sk, 'big')}${pawnPv(2, sk, 'big')}${dieHtml(6, api.C.S.me?.caravan?.die || 'classic', 'mini')}</div>`; },
  homeExtra: (api) => `<div class="setrow"><span>${api.T('boardT')}</span></div>${boardPick(api)}`,
  menuExtra: (api) => boardPick(api),
  rulesDemo: (api) => `<div class="dkrulesdemo">${dieHtml(6, api.C.S.me?.caravan?.die || 'classic', 'mini')}<span>→</span>${pawnPv(0, 'classic', 'big')}<span>→</span><span style="font-size:30px">⭐</span><span>→</span><span style="font-size:30px">🏠</span></div>`,
  packPreview: () => pawnPv(2, 'sultan', 'big') + pawnPv(0, 'sultan', 'big'),
  resultTag: (api, p) => `<span class="muted" style="font-size:12px">🏁 ${p.home}/4</span>`,
  onGame(api, g, events) {
    const { C, T, st } = api;
    const s = st(), me = g.me;
    const nm = (i) => (i === me && !g.spectator ? T('you') : C.esc(g.players[i]?.name || '?'));
    SND = { me: g.spectator ? -1 : me, skinMe: C.S.me?.caravan?.skin, dieMe: C.S.me?.caravan?.die };
    for (const e of events) {
      if (e.k === 'roll') { play(dieSnd(g, e.p), 'dice', 'dice', C); (s.lastBy ||= {})[e.p] = e.d; s.rolled = { d: e.d, at: Date.now(), p: e.p }; (s.recBy ||= {})[e.p] = { d: e.d, at: Date.now() }; spinTicks(api); }
      else if (e.k === 'move') walk(api, g, e);
      else if (e.k === 'capture') { if (e.victim === me) { s.pin = ['bad', T('capturedYou', { p: nm(e.p) })]; C.notify('warning'); } else s.pin = ['good', T('evCapture', { p: nm(e.p), v: nm(e.victim) })]; }
      else if (e.k === 'home') { play(skinSnd(g, e.p), 'home', 'win', C); s.pin = ['good', T('evHome', { p: nm(e.p) })]; }
      else if (e.k === 'three6') setTimeout(() => { s.pin = ['bad', T('evThree6', { p: nm(e.p) })]; C.render(); }, SPIN_MS);
      else if (e.k === 'again' && e.p === me) s.pin = ['good', T('evAgain')];
      else if (e.k === 'turn' && e.p !== me && g.players[e.p]?.vip) play(skinSnd(g, e.p), 'turn', null, C); // premium o'yinchi navbati — hamma eshitadi
      else if (e.k === 'over') C.sfx(e.winner === me ? 'win' : 'lose');
    }
  },
  turnSfx: (api, g) => g.players[g.me]?.vip && sfxTheme(api.C.S.me?.caravan?.skin || g.players[g.me]?.skin, 'turn'),
  gameView(api) {
    const { C, T, st } = api;
    const s = st(), g = s.game, me = g.me;
    // Zar aylanayotganda natija sir: navbat, yurish yo'qligi va yurish variantlari zar to'xtagandan keyin ko'rinadi
    const now = Date.now();
    const recOf = (i) => { const r = s.recBy?.[i]; return r && now - r.at < SHOW_MS ? r : null; };
    const tapSpin = s.tapAt && now - s.tapAt < 2000 && !(s.rolled && s.rolled.at >= s.tapAt);
    let spinI = null;
    g.players.forEach((_, i) => { const r = recOf(i); if (r && now - r.at < SPIN_MS && (spinI == null || i === me)) spinI = i; });
    if (tapSpin) spinI = me;
    const hold = spinI != null && g.phase !== 'over';
    const shownCur = hold ? spinI : g.cur;
    const myTurn = g.cur === me && g.phase !== 'over' && !hold;
    const board = boardOf(C);
    const mySeat = g.spectator ? null : g.players[me]?.seat;
    VIEW.R = (() => { const r = (2 - (mySeat ?? 2) + 4) % 4; return r; })();
    const dieOf = (i) => (i === me ? C.S.me?.caravan?.die : g.players[i]?.die) || 'classic';
    const cols = [0, 1, 2, 3].map((v) => SEAT_COL[(v - VIEW.R + 4) % 4]);
    const on = g.players.map((p) => vsOf(p.seat)).sort();
    const bkey = boardKey(board, cols, on, winterOf(C, board));
    // donalar: avval joyini hisoblaymiz, bir katakda bir nechta bo'lsa — kichrayib yonma-yon
    const items = [];
    const groups = {};
    g.players.forEach((p, pi) => p.camels.forEach((real, ci) => {
      const w = walks.get(`${pi}-${ci}`);
      const pos = w ? w.at : real; // yurayotgan bo'lsa — oraliq katak
      if (p.out && !w && real < 0) return;
      const [r, c] = rcOf(p, pos, ci);
      const it = { p, pi, ci, pos, r, c, w };
      items.push(it);
      if (pos >= 0 && pos < HOME) (groups[`${r},${c}`] ||= []).push(it);
    }));
    for (const grp of Object.values(groups)) if (grp.length > 1) grp.forEach((it, k) => { const o = OFF[Math.min(4, grp.length)][k % 4]; it.ox = o[0]; it.oy = o[1]; it.s = 0.74; });
    const pawns = items.map((it) => {
      const { p, pi, ci, pos, r, c, w } = it;
      const movable = pi === me && myTurn && g.phase === 'move' && !g.autoMove && g.movable.includes(ci);
      const skin = pi === me && !g.spectator ? (C.S.me?.caravan?.skin || p.skin || 'classic') : (p.skin || 'classic');
      const s0 = it.s ?? (pos >= HOME ? 0.72 : 1);
      return `<span class="lp ${movable ? 'mv' : ''} ${w ? 'walk' : ''} ${pos < 0 ? 'inbase' : ''} ${pos >= HOME ? 'athome' : ''}" data-pk="${pi}-${ci}" style="color:${SEAT_COL[p.seat]};--r:${r};--c:${c};--s:${s0};--ox:${it.ox || 0};--oy:${it.oy || 0};z-index:${(movable ? 80 : 40) + Math.round(r * 2)}" ${movable ? `data-cv="move" data-c="${ci}"` : ''}>${pawnSvg(skin)}</span>`;
    });
    // yura oladigan donalar uchun borish joyi
    if (myTurn && g.phase === 'move' && g.die && !g.autoMove) {
      const P0 = g.players[me];
      for (const ci of g.movable) {
        const from = P0.camels[ci];
        const to = from < 0 ? 0 : from + g.die;
        const [r, c] = rcOf(P0, to, ci);
        pawns.push(`<i class="lpdest" style="--r:${r};--c:${c};color:${SEAT_COL[P0.seat]}"></i>`);
      }
    }
    const card = (p, i) => `<div class="cvpl ${i === shownCur ? 'cur' : ''} ${p.out ? 'dead' : ''}" style="--sc:${SEAT_COL[p.seat]}"><div class="avring ${i === shownCur ? 'on' : ''}">${C.avatar(i === me && !g.spectator ? { name: C.S.me.name, photo_url: C.S.me.photo_url, vip: C.S.me.vip } : p, 30)}</div><div class="grow" style="min-width:0"><b>${C.esc(i === me && !g.spectator ? T('you') : p.name)}</b><span>${T('homeN', { n: p.home })}${p.auto ? ' · ' + T('auto') : ''}</span></div></div>`;
    // Zar: bosilganda aylanadi (yuzlari almashib turadi) va tushgan son bilan to'xtaydi.
    // Natija tashlagan o'yinchi yonida ~1.5 s ko'rinib turadi (navbat o'tib ketsa ham), boshqalarning zari qimirlamaydi.
    const spinFace = 1 + (Math.floor(now / 75) % 6);
    const canRoll = g.cur === me && g.phase === 'roll' && !tapSpin;
    const idleI = g.phase === 'roll' ? g.cur : g.lastRoll?.p ?? g.cur;
    const corner = (vseat) => {
      const i = g.players.findIndex((p) => vsOf(p.seat) === vseat);
      const seat = vseat;
      if (i < 0) return '<div class="cvcor"></div>';
      let inner = '';
      const rec = recOf(i), recSpin = rec && now - rec.at < SPIN_MS;
      const mineSpin = i === me && tapSpin;
      const live = canRoll && i === me && !hold;
      if (mineSpin) inner = dieHtml(spinFace, dieOf(i), 'mid tumble');
      else if (rec && !live) inner = dieHtml(recSpin ? spinFace : rec.d, dieOf(i), `mid ${recSpin ? 'tumble' : 'land'}`);
      else if (live) inner = dieHtml(s.lastBy?.[me] || 6, dieOf(i), 'mid');
      else if (!rec && !hold && i === idleI) inner = dieHtml(g.lastRoll?.p === i ? g.lastRoll.d : (s.lastBy?.[i] || 6), dieOf(i), 'mid idle');
      const skinI = i === me && !g.spectator ? (C.S.me?.caravan?.skin || g.players[i].skin) : g.players[i].skin;
      return `<div class="cvcor s${seat} ${g.players[i].vip ? `prem prem-${skinI}` : ''}">${card(g.players[i], i)}<div class="cvslot ${live ? 'live' : ''} ${i === me ? 'mine' : ''}" ${live ? 'data-cv="roll"' : ''}>${inner}${live ? '<em class="cvtap">👆</em>' : ''}</div></div>`;
    };
    const status = hold ? (spinI === me ? ['my', '🎲 …'] : ['info', T('turnOf', { p: C.esc(g.players[spinI]?.name || '') })])
      : myTurn ? (g.phase === 'roll' ? ['my', T('tapDie')] : g.autoMove ? ['my', T('autoGo')] : ['my', T('pickCamel')]) : ['info', T('turnOf', { p: C.esc(g.players[g.cur]?.name || '') })];
    const pin = s.pin ? `<div class="bmpin ${s.pin[0]}">${s.pin[1]}</div>` : '';
    const left = Math.max(0, g.deadline - (Date.now() + (s.clockOff || 0)));
    const btns = [];
    if (g.canReroll) btns.push(`<button class="btn3d green" data-cv="reroll">${T('reroll', { n: g.rerolls })}</button>`);
    return `<div class="dktop">
        <button class="icon-btn glass" data-cv="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
        <div class="dkchips"><span>🐪 ${T('name')}</span>${s.room?.set?.stake ? `<span>🪙 ${s.room.set.stake}</span>` : ''}</div>
        <span class="pill glass" style="font-size:13px;padding:6px 10px">⏱ <span class="pkclock">${Math.ceil(left / 1000)}</span></span>
      </div>
      <div class="cvrow">${corner(3)}${corner(0)}</div>
      <div class="cvboardwrap"><div class="ldboard ld-${board}"><div class="ldsvg" data-keep data-fill="${bkey}"></div><div class="cvfx" data-keep></div>${pawns.join('')}</div></div>
      <div class="cvrow">${corner(2)}${corner(1)}</div>
      <div class="cvctrl">
        <div class="grow col" style="gap:6px;min-width:0"><div class="dkstatus ${status[0]}">${status[1]}</div>${pin}</div>
      </div>
      <div class="dkacts">${btns.join('')}</div>
      <div class="dkbarline"><i id="cvBar" style="width:${Math.min(100, (left / 25000) * 100)}%"></i></div>`;
  },
  click(api, d) {
    const { C, send } = api;
    switch (d.cv) {
      case 'board': C.haptic(); return send('Use', { kind: 'board', id: d.id });
      case 'roll': { C.haptic('medium'); const s = api.st(); if (s.tapAt && Date.now() - s.tapAt < 800) return undefined; s.tapAt = Date.now(); spinTicks(api, 2000); C.render(); return send('Act', { a: 'roll' }); }
      case 'reroll': C.haptic('medium'); return send('Act', { a: 'reroll' });
      case 'move': C.haptic('medium'); return send('Act', { a: 'move', c: Number(d.c) });
      default: return undefined;
    }
  },
});
void SEAT_NAME_KEY;

export const { init, onMsg, view, click, active, backTarget, shopBody } = game;
export const cvT = (k, v) => game.T(k, v);
export const vipCaravanPreview = () => `${pawnPv(3, 'gold', 'big')}${pawnPv(2, 'shadow', 'big')}${pawnPv(1, 'snow', 'big')}${pawnPv(0, 'fire', 'big')}${pawnPv(3, 'sultan', 'big')}${dieHtml(6, 'gold', 'mini')}${dieHtml(6, 'fire', 'mini')}${dieHtml(5, 'crystal', 'mini')}`;
