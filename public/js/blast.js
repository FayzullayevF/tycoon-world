// Blok Master — klient: 8×8 maydon, shakllarni barmoq bilan sudrab qo'yish, combo, qutqaruv, do'kon.
import { N, shapeById, fits, fullLines, previewClear, lineScore, makeRng, dealPieces, anyFit } from './blastcore.js';

let C = null;
const L = {
  uz: {
    name: 'Blok Master', tag: "Kubiklarni joylang, qator va ustunlarni to'ldirib o'chiring!", play: "▶ O'ynash", cont: '▶ Davom etish', newGame: '🔄 Yangi o\'yin', best: 'Rekord', games: "O'yinlar", lines: 'Chiziqlar',
    score: 'Ochko', rescues: 'Qutqaruv', stuckT: "Joy qolmadi!", stuckS: "Pastdagi shakllarga maydonda joy yo'q. 1 ta qutqaruvni ishlatasizmi? Shakllar 1 katakli bo'lib qoladi.", left: 'Qoldi: {n}',
    yes: '✅ Ha, ishlataman', no: "Yo'q, o'yinni tugatish", overT: "O'yin tugadi", record: '🏆 Yangi rekord!', again: '🔁 Yana o\'ynash', toMenu: 'Menyuga', reward: 'Mukofot',
    good: 'Good!', great: 'Great!', excellent: 'Excellent!', amazing: 'Amazing!', perfect: 'Perfect!', combo: 'Combo ×{n}',
    shop: "Do'kon", look: "Ko'rinish", rules: 'Qoidalar', skins: 'Kubiklar', boosts: 'Kuchaytirgichlar', stars: "⭐ To'plamlar", using: 'Tanlangan', use: 'Tanlash', owned: 'Sizda bor', vipOnly: 'VIP', inStars: 'Stars',
    tierStd: 'Standart', tierMed: "O'rta", tierVip: 'VIP', invN: 'Zaxirada: {n}', boostAbout: "Zaxiradagi har bir qutqaruv keyingi o'yinda 4-qutqaruv bo'lib qo'shiladi.", boostN: '{n} ta qutqaruv', vipPerk: 'VIP imtiyozi', vipPerkD: "Har o'yinda +1 qutqaruv (jami 4 ta)",
    packT: '💎 Javohir bloklar', packD: 'Javohir kubiklar + 5 qutqaruv + 200 olmos', dragHint: 'Shaklni maydonga sudrang',
    skinN: { classic: 'Klassik', wood: "Yog'och", candy: 'Konfet', neon: 'Neon', gold: 'Oltin', ice: 'Muz', gem: 'Javohir' },
    rulesList: [
      ['🧩', 'Joylash', "Pastdagi 3 ta shakldan birini barmoq bilan sudrab, maydondagi bo'sh joyga qo'ying. Shakllarni aylantirib bo'lmaydi."],
      ['💥', "O'chirish", "Qator yoki ustun to'liq to'lsa — o'chadi va joy bo'shaydi. Bir vaqtda bir nechta chiziq — ko'proq ochko."],
      ['🔥', 'Combo', "Ketma-ket o'chirishlar combo beradi va ochko ko'payadi. 3 marta o'chirmasangiz combo yo'qoladi. Maydon butunlay bo'shasa — Perfect! +300."],
      ['🛟', 'Qutqaruv', "Shakllarga joy qolmasa, 3 marta qutqaruv bor: qolgan shakllar 1 katakli bo'ladi. VIP — 4 ta."],
      ['🏆', 'Reyting', "Eng yaxshi natijangiz reytingga yoziladi. Har 500 ochko — 1 💎 (o'yinda ko'pi bilan 20)."],
    ],
  },
  ru: {
    name: 'Блок Мастер', tag: 'Расставляйте кубики, заполняйте ряды и столбцы!', play: '▶ Играть', cont: '▶ Продолжить', newGame: '🔄 Новая игра', best: 'Рекорд', games: 'Игры', lines: 'Линии',
    score: 'Очки', rescues: 'Спасения', stuckT: 'Места нет!', stuckS: 'Для фигур внизу нет места. Использовать 1 спасение? Фигуры станут одиночными кубиками.', left: 'Осталось: {n}',
    yes: '✅ Да, использовать', no: 'Нет, закончить игру', overT: 'Игра окончена', record: '🏆 Новый рекорд!', again: '🔁 Ещё раз', toMenu: 'В меню', reward: 'Награда',
    good: 'Good!', great: 'Great!', excellent: 'Excellent!', amazing: 'Amazing!', perfect: 'Perfect!', combo: 'Комбо ×{n}',
    shop: 'Магазин', look: 'Оформление', rules: 'Правила', skins: 'Кубики', boosts: 'Усилители', stars: '⭐ Наборы', using: 'Выбрано', use: 'Выбрать', owned: 'Есть', vipOnly: 'VIP', inStars: 'Stars',
    tierStd: 'Стандарт', tierMed: 'Средний', tierVip: 'VIP', invN: 'В запасе: {n}', boostAbout: 'Каждое спасение из запаса добавится четвёртым в следующей игре.', boostN: '{n} спасений', vipPerk: 'Бонус VIP', vipPerkD: '+1 спасение в каждой игре (всего 4)',
    packT: '💎 Блоки-самоцветы', packD: 'Кубики-самоцветы + 5 спасений + 200 алмазов', dragHint: 'Перетащите фигуру на поле',
    skinN: { classic: 'Классика', wood: 'Дерево', candy: 'Конфеты', neon: 'Неон', gold: 'Золото', ice: 'Лёд', gem: 'Самоцветы' },
    rulesList: [
      ['🧩', 'Расстановка', 'Перетащите одну из 3 фигур внизу на свободное место. Фигуры не поворачиваются.'],
      ['💥', 'Очистка', 'Заполненный ряд или столбец исчезает. Несколько линий сразу — больше очков.'],
      ['🔥', 'Комбо', 'Очистки подряд дают комбо и множат очки. 3 хода без очистки — комбо сгорает. Пустое поле — Perfect! +300.'],
      ['🛟', 'Спасение', 'Если места нет — 3 спасения: оставшиеся фигуры станут одиночными кубиками. У VIP — 4.'],
      ['🏆', 'Рейтинг', 'В рейтинг идёт лучший результат. Каждые 500 очков — 1 💎 (до 20 за игру).'],
    ],
  },
  en: {
    name: 'Block Master', tag: 'Place the cubes, fill rows and columns to clear them!', play: '▶ Play', cont: '▶ Continue', newGame: '🔄 New game', best: 'Best', games: 'Games', lines: 'Lines',
    score: 'Score', rescues: 'Rescues', stuckT: 'No room left!', stuckS: 'The pieces below do not fit. Use 1 rescue? They will turn into single cubes.', left: 'Left: {n}',
    yes: '✅ Yes, use it', no: 'No, end the game', overT: 'Game over', record: '🏆 New record!', again: '🔁 Play again', toMenu: 'Menu', reward: 'Reward',
    good: 'Good!', great: 'Great!', excellent: 'Excellent!', amazing: 'Amazing!', perfect: 'Perfect!', combo: 'Combo ×{n}',
    shop: 'Shop', look: 'Look', rules: 'Rules', skins: 'Cubes', boosts: 'Boosters', stars: '⭐ Packs', using: 'Selected', use: 'Select', owned: 'Owned', vipOnly: 'VIP', inStars: 'Stars',
    tierStd: 'Standard', tierMed: 'Medium', tierVip: 'VIP', invN: 'In stock: {n}', boostAbout: 'Each rescue in stock is added as a 4th rescue in your next game.', boostN: '{n} rescues', vipPerk: 'VIP perk', vipPerkD: '+1 rescue every game (4 in total)',
    packT: '💎 Gem blocks', packD: 'Gem cubes + 5 rescues + 200 diamonds', dragHint: 'Drag a piece onto the board',
    skinN: { classic: 'Classic', wood: 'Wood', candy: 'Candy', neon: 'Neon', gold: 'Gold', ice: 'Ice', gem: 'Gems' },
    rulesList: [
      ['🧩', 'Placing', 'Drag one of the 3 pieces below onto an empty spot. Pieces cannot be rotated.'],
      ['💥', 'Clearing', 'A full row or column disappears. Several lines at once give more points.'],
      ['🔥', 'Combo', 'Clears in a row build a combo and multiply points. 3 moves without a clear end it. An empty board — Perfect! +300.'],
      ['🛟', 'Rescue', 'No room left? You have 3 rescues: the remaining pieces turn into single cubes. VIP gets 4.'],
      ['🏆', 'Rating', 'Your best score goes to the leaderboard. Every 500 points — 1 💎 (up to 20 per game).'],
    ],
  },
  kk: {
    name: 'Блок Мастер', tag: 'Кубиктерді орналастырып, қатар мен бағанды толтырыңыз!', play: '▶ Ойнау', cont: '▶ Жалғастыру', newGame: '🔄 Жаңа ойын', best: 'Рекорд', games: 'Ойындар', lines: 'Сызықтар',
    score: 'Ұпай', rescues: 'Құтқару', stuckT: 'Орын қалмады!', stuckS: 'Төмендегі пішіндерге орын жоқ. 1 құтқаруды қолданасыз ба? Пішіндер жалғыз кубикке айналады.', left: 'Қалды: {n}',
    yes: '✅ Иә, қолданамын', no: 'Жоқ, ойынды аяқтау', overT: 'Ойын аяқталды', record: '🏆 Жаңа рекорд!', again: '🔁 Тағы ойнау', toMenu: 'Мәзірге', reward: 'Сыйлық',
    combo: 'Комбо ×{n}', shop: 'Дүкен', look: 'Безендіру', rules: 'Ережелер', skins: 'Кубиктер', boosts: 'Күшейткіштер', stars: '⭐ Жиынтықтар', using: 'Таңдалған', use: 'Таңдау', owned: 'Бар',
    tierStd: 'Стандарт', tierMed: 'Орташа', invN: 'Қорда: {n}', boostAbout: 'Қордағы әр құтқару келесі ойында 4-ші болып қосылады.', boostN: '{n} құтқару', vipPerk: 'VIP артықшылығы', vipPerkD: 'Әр ойында +1 құтқару (барлығы 4)',
    packT: '💎 Асыл тас блоктар', packD: 'Асыл тас кубиктер + 5 құтқару + 200 алмаз', dragHint: 'Пішінді алаңға сүйреңіз',
    skinN: { classic: 'Классика', wood: 'Ағаш', candy: 'Кәмпит', neon: 'Неон', gold: 'Алтын', ice: 'Мұз', gem: 'Асыл тас' },
    rulesList: [
      ['🧩', 'Орналастыру', 'Төмендегі 3 пішіннің бірін бос орынға сүйреңіз. Пішіндер айналмайды.'],
      ['💥', 'Тазалау', 'Толған қатар не баған жойылады. Бірден бірнеше сызық — көбірек ұпай.'],
      ['🔥', 'Комбо', 'Қатарынан тазалау комбо береді. 3 жүріс тазаламасаңыз — комбо жоғалады. Бос алаң — Perfect! +300.'],
      ['🛟', 'Құтқару', 'Орын қалмаса — 3 құтқару: қалған пішіндер жалғыз кубикке айналады. VIP — 4.'],
      ['🏆', 'Рейтинг', 'Ең жақсы нәтиже рейтингке жазылады. Әр 500 ұпай — 1 💎 (ойында 20-ға дейін).'],
    ],
  },
  ky: {
    name: 'Блок Мастер', tag: 'Кубиктерди жайгаштырып, катар менен мамычаны толтуруңуз!', play: '▶ Ойноо', cont: '▶ Улантуу', newGame: '🔄 Жаңы оюн', best: 'Рекорд', games: 'Оюндар', lines: 'Сызыктар',
    score: 'Упай', rescues: 'Куткаруу', stuckT: 'Орун калбады!', stuckS: 'Төмөнкү фигураларга орун жок. 1 куткарууну колдоносузбу? Фигуралар жалгыз кубикке айланат.', left: 'Калды: {n}',
    yes: '✅ Ооба, колдоном', no: 'Жок, оюнду бүтүрүү', overT: 'Оюн бүттү', record: '🏆 Жаңы рекорд!', again: '🔁 Дагы ойноо', toMenu: 'Менюга', reward: 'Сыйлык',
    combo: 'Комбо ×{n}', shop: 'Дүкөн', look: 'Көрүнүш', rules: 'Эрежелер', skins: 'Кубиктер', boosts: 'Күчөткүчтөр', stars: '⭐ Топтомдор', using: 'Тандалган', use: 'Тандоо', owned: 'Бар',
    tierStd: 'Стандарт', tierMed: 'Орточо', invN: 'Запаста: {n}', boostAbout: 'Запастагы ар бир куткаруу кийинки оюнда 4-болуп кошулат.', boostN: '{n} куткаруу', vipPerk: 'VIP артыкчылыгы', vipPerkD: 'Ар оюнда +1 куткаруу (баары 4)',
    packT: '💎 Асыл таш блоктор', packD: 'Асыл таш кубиктер + 5 куткаруу + 200 алмаз', dragHint: 'Фигураны талаага сүйрөңүз',
    skinN: { classic: 'Классика', wood: 'Жыгач', candy: 'Конфет', neon: 'Неон', gold: 'Алтын', ice: 'Муз', gem: 'Асыл таш' },
    rulesList: [
      ['🧩', 'Жайгаштыруу', 'Төмөнкү 3 фигуранын бирин бош орунга сүйрөңүз. Фигуралар айланбайт.'],
      ['💥', 'Тазалоо', 'Толгон катар же мамыча жоголот. Бир эле учурда бир нече сызык — көбүрөөк упай.'],
      ['🔥', 'Комбо', 'Катары менен тазалоо комбо берет. 3 жүрүш тазалабасаңыз — комбо жоголот. Бош талаа — Perfect! +300.'],
      ['🛟', 'Куткаруу', 'Орун калбаса — 3 куткаруу: калган фигуралар жалгыз кубикке айланат. VIP — 4.'],
      ['🏆', 'Рейтинг', 'Эң жакшы натыйжа рейтингге жазылат. Ар 500 упай — 1 💎 (оюнда 20га чейин).'],
    ],
  },
  tg: {
    name: 'Блок Мастер', tag: 'Кубикҳоро гузоред, қатор ва сутунҳоро пур карда тоза кунед!', play: '▶ Бозӣ', cont: '▶ Идома', newGame: '🔄 Бозии нав', best: 'Рекорд', games: 'Бозиҳо', lines: 'Хатҳо',
    score: 'Хол', rescues: 'Наҷот', stuckT: 'Ҷой намонд!', stuckS: 'Барои шаклҳои поён ҷой нест. 1 наҷотро истифода мебаред? Шаклҳо кубики танҳо мешаванд.', left: 'Монд: {n}',
    yes: '✅ Ҳа, истифода мебарам', no: 'Не, бозиро тамом кардан', overT: 'Бозӣ тамом шуд', record: '🏆 Рекорди нав!', again: '🔁 Боз бозӣ', toMenu: 'Ба меню', reward: 'Мукофот',
    combo: 'Комбо ×{n}', shop: 'Мағоза', look: 'Намуд', rules: 'Қоидаҳо', skins: 'Кубикҳо', boosts: 'Тақвиятдиҳандаҳо', stars: '⭐ Маҷмӯаҳо', using: 'Интихобшуда', use: 'Интихоб', owned: 'Дорад',
    tierStd: 'Стандарт', tierMed: 'Миёна', invN: 'Дар захира: {n}', boostAbout: 'Ҳар наҷоти захиравӣ дар бозии навбатӣ 4-ум илова мешавад.', boostN: '{n} наҷот', vipPerk: 'Имтиёзи VIP', vipPerkD: 'Дар ҳар бозӣ +1 наҷот (ҳамагӣ 4)',
    packT: '💎 Блокҳои ҷавоҳир', packD: 'Кубикҳои ҷавоҳир + 5 наҷот + 200 алмос', dragHint: 'Шаклро ба майдон кашед',
    skinN: { classic: 'Классикӣ', wood: 'Чӯбин', candy: 'Қанд', neon: 'Неон', gold: 'Тилло', ice: 'Ях', gem: 'Ҷавоҳир' },
    rulesList: [
      ['🧩', 'Гузоштан', 'Яке аз 3 шакли поёнро ба ҷои холӣ кашед. Шаклҳо гардонда намешаванд.'],
      ['💥', 'Тоза кардан', 'Қатор ё сутуни пур нест мешавад. Якбора чанд хат — холи бештар.'],
      ['🔥', 'Комбо', 'Тоза кардани пай дар пай комбо медиҳад. 3 гардиш бе тоза — комбо месӯзад. Майдони холӣ — Perfect! +300.'],
      ['🛟', 'Наҷот', 'Ҷой намонад — 3 наҷот: шаклҳои боқимонда кубики танҳо мешаванд. VIP — 4.'],
      ['🏆', 'Рейтинг', 'Беҳтарин натиҷа ба рейтинг меравад. Ҳар 500 хол — 1 💎 (то 20 дар бозӣ).'],
    ],
  },
};
function T(key, vars) {
  const l = C.getLang();
  const pick = (d) => key.split('.').reduce((o, k) => (o ? o[k] : undefined), d);
  let s = pick(L[l]) ?? pick(L.en) ?? key;
  if (vars && typeof s === 'string') for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}
export const blT = (k, v) => T(k, v);
const st = () => C.S.blast;
const prof = () => C.S.me?.blast || { best: 0, games: 0, lines: 0, skin: 'classic', skins: [], inv: {} };
const skin = () => prof().skin || 'classic';

export function init(ctx) {
  C = ctx;
  C.S.blast = { view: 'home', state: null, fx: null, praise: null, over: null, shopTab: 'skins', asked: false, pending: 0 };
  document.addEventListener('pointerdown', (ev) => { pointerDown(ev); }, { passive: false });
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}
export const active = () => C.S.screen === 'blast' && st().view === 'game';

export function onMsg(m) {
  const s = st();
  if (m.t === 'blState') {
    if (s.pending && !m.res?.rescued) s.pending--;
    // bir nechta yurish yo'lda bo'lsa — oxirgisining javobini kutamiz (taxtacha "sakramasligi" uchun)
    if (!s.pending || !s.state || m.state?.phase === 'over') s.state = m.state;
    if (m.res?.rescued) { C.sfx('splash'); s.asked = false; }
    if (s.state?.phase !== 'stuck') s.asked = false;
  } else if (m.t === 'blOver') {
    s.over = m.rewards; s.view = 'over';
    C.sfx(m.rewards.record ? 'win' : 'lose');
    if (m.rewards.record) C.notify('success');
  } else if (m.t === 'blBought') { C.toast('✅'); C.notify(); }
  else return;
  if (!drag) C.render();
}

// ---------------- chizish ----------------
const cube = (color, cls = '') => `<i class="bc c${color} ${cls}"></i>`;
function pieceHtml(p, idx, size) {
  const sh = shapeById(p.id);
  const h = Math.max(...sh.cells.map(([r]) => r)) + 1, w = Math.max(...sh.cells.map(([, c]) => c)) + 1;
  const grid = Array.from({ length: h * w }, (_, k) => { const r = Math.floor(k / w), c = k % w; return sh.cells.some(([a, b]) => a === r && b === c) ? cube(p.color) : '<i class="bc e"></i>'; }).join('');
  return `<div class="blpiece" data-pi="${idx}" style="--pw:${w};--ph:${h};--cs:${size}px">${grid}</div>`;
}
function boardHtml(g) {
  let cells = '';
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) cells += `<i class="bc ${g.board[r][c] ? 'c' + g.board[r][c] : 'e'}" data-r="${r}" data-c="${c}"></i>`;
  return cells;
}
export function view() {
  const s = st();
  if (s.view === 'game' && s.state) return gameView();
  if (s.view === 'over' && s.over) return overView();
  if (s.view === 'shop') return shopView();
  if (s.view === 'rules') return rulesView();
  return homeView();
}
function homeView() {
  const p = prof(), s = st();
  const going = s.state && s.state.phase !== 'over' && s.state.moves > 0;
  const demo = [[0, 0, 1], [0, 1, 1], [1, 0, 1], [1, 1, 3], [2, 2, 5], [2, 3, 5], [3, 3, 5], [3, 2, 2]];
  return `<div class="screen blhome">
    <div class="top-bar"><button class="icon-btn" data-bl="toGames" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">${T('name')}</h1>${C.langBtn()}</div>
    <div class="pad"><div class="pkhero hero-blast"><div class="blhero sk-${skin()}">${Array.from({ length: 16 }, (_, k) => { const d = demo.find(([r, c]) => r * 4 + c === k); return d ? cube(d[2]) : '<i class="bc e"></i>'; }).join('')}</div>
      <div class="sht">${T('name')}</div><div class="shs">${T('tag')}</div></div></div>
    <div class="pad"><div class="sstats"><div><b>👑 ${C.fmt(p.best)}</b><span>${T('best')}</span></div><div><b>${p.games}</b><span>${T('games')}</span></div><div><b>${p.lines}</b><span>${T('lines')}</span></div></div></div>
    <div class="pad col" style="gap:10px;margin-top:14px">
      ${going ? `<button class="btn gold" style="height:56px;font-size:17px" data-bl="resume">${T('cont')} · ${C.fmt(s.state.score)}</button><button class="btn" data-bl="start">${T('newGame')}</button>` : `<button class="btn gold" style="height:56px;font-size:17px" data-bl="start">${T('play')}</button>`}
    </div>
    <div class="pad" style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
      <button class="archive-btn col" style="gap:4px;padding:10px" data-bl="shop"><span style="font-size:22px">🛒</span><b style="font-size:12px">${T('shop')}</b></button>
      <button class="archive-btn col" style="gap:4px;padding:10px" data-act="lookOpen" data-game="blast"><span style="font-size:22px">🎨</span><b style="font-size:12px">${T('look')}</b></button>
      <button class="archive-btn col" style="gap:4px;padding:10px" data-bl="rules"><span style="font-size:22px">📘</span><b style="font-size:12px">${T('rules')}</b></button>
    </div>
    <div style="flex:1;min-height:20px"></div></div>`;
}
function gameView() {
  const s = st(), g = s.state;
  const scene = C.S.me?.scenes?.blast || 'classic';
  const size = trayCell();
  const tray = g.pieces.map((p, i) => `<div class="blslot">${p ? pieceHtml(p, i, size) : ''}</div>`).join('');
  const fx = s.fx && Date.now() - s.fx.at < 520 ? `<div class="blfx">${s.fx.cells.map(([r, c, col]) => `<i class="bc c${col} clr" style="--r:${r};--c:${c}"></i>`).join('')}</div>` : '';
  const praise = s.praise && Date.now() - s.praise.at < 1300 ? `<div class="blpraise" data-k="pr${s.praise.at}"><b class="${s.praise.cls}">${s.praise.text}</b>${s.praise.combo ? `<span>${s.praise.combo}</span>` : ''}${s.praise.pts ? `<em>+${s.praise.pts}</em>` : ''}</div>` : '';
  const stuck = g.phase === 'stuck' && g.rescues > 0 && !s.pending ? `<div data-k="blstuck" class="overlay center-modal"><div class="sheet" style="text-align:center;align-items:center">
      <div style="font-size:48px">🛟</div><b style="font-size:18px">${T('stuckT')}</b><div class="muted" style="font-size:13px">${T('stuckS')}</div>
      <div class="blhearts">${Array.from({ length: g.rescues }, () => '🛟').join('')}</div><div class="muted" style="font-size:12px">${T('left', { n: g.rescues })}</div>
      <button class="btn gold" data-bl="rescue">${T('yes')}</button><button class="btn ghost" data-bl="end">${T('no')}</button></div></div>` : '';
  return `<div class="screen blscreen scene-${scene}">${C.sceneFx(scene)}
    <div class="bltop"><button class="icon-btn glass" data-bl="home" aria-label="back">${C.ICON.back}</button><span class="blbest">👑 ${C.fmt(Math.max(g.best || 0, prof().best))}</span><span class="grow"></span><span class="blres" title="${T('rescues')}">🛟 ${g.rescues}</span></div>
    <div class="blscore ${g.combo > 1 ? 'hot' : ''}">${C.fmt(g.score)}</div>
    <div class="blboardwrap"><div class="blboard sk-${skin()}" id="blBoard">${boardHtml(g)}${fx}</div>${praise}</div>
    <div class="bltray sk-${skin()}">${tray}</div>
    <div class="muted" style="text-align:center;font-size:11px;margin-top:4px">${g.moves ? '' : T('dragHint')}</div>
    <div style="flex:1"></div>
    ${stuck}
  </div>`;
}
function overView() {
  const o = st().over;
  return `<div class="screen">
    <div class="pad sres ${o.record ? 'win' : 'lose'}"><div class="sresi">${o.record ? '🏆' : '🧱'}</div><h1>${o.record ? T('record') : T('overT')}</h1><div class="blscore big">${C.fmt(o.score)}</div></div>
    <div class="pad"><div class="sstats"><div><b style="color:var(--gold)">+${o.diamonds} 💎</b><span>${T('reward')}</span></div><div><b>👑 ${C.fmt(o.best)}</b><span>${T('best')}</span></div><div><b>${o.lines}</b><span>${T('lines')}</span></div></div></div>
    <div style="flex:1;min-height:12px"></div>
    <div class="pad col" style="gap:10px;padding-bottom:16px">${o.score > 0 ? C.storyBtn('blast', 'score', o.score) : ''}<button class="btn gold" data-bl="start">${T('again')}</button><button class="btn" data-bl="home">${T('toMenu')}</button></div></div>`;
}
function rulesView() {
  return `<div class="screen"><div class="top-bar"><button class="icon-btn" data-bl="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">📘 ${T('name')} — ${T('rules')}</h1></div>
    <div class="pad col" style="gap:10px;margin-top:6px">${T('rulesList').map(([i, h, txt]) => `<div class="guide-card"><span>${i}</span><div><b>${h}</b><div>${txt}</div></div></div>`).join('')}</div><div style="flex:1;min-height:20px"></div></div>`;
}
export function shopBody() {
  const s = st(), me = C.S.me, p = prof();
  const cat = C.S.partyCat?.blast || { skins: [], boosts: [] };
  const tabs = [['skins', T('skins')], ['boosts', T('boosts')], ['stars', T('stars')]];
  let body = '';
  if (s.shopTab === 'skins') {
    const prev = (id) => `<div class="blmini sk-${id}">${[1, 2, 3, 5].map((c) => cube(c)).join('')}</div>`;
    body = [['std', T('tierStd')], ['med', T('tierMed')], ['vip', '👑 VIP'], ['stars', '⭐ Stars']].map(([tier, label]) => {
      const items = cat.skins.filter((x) => x.tier === tier);
      if (!items.length) return '';
      return `<div class="tierh">${label}</div>` + items.map((it) => {
        const owned = (!it.price && !it.vip && !it.stars) || (it.vip && me.vip) || (p.skins || []).includes(it.id);
        const btn = p.skin === it.id ? `<span class="btn sm inuse" style="width:auto">${T('using')}</span>`
          : owned ? `<button class="btn sm" style="width:auto" data-bl="use" data-id="${it.id}">${T('use')}</button>`
            : it.vip ? `<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="blast">👑 VIP</button>`
              : it.stars ? `<button class="btn sm" style="width:auto" data-bl="shopTab" data-tab="stars">⭐ Stars</button>`
                : `<button class="btn sm gold" style="width:auto" data-bl="buy" data-kind="skin" data-id="${it.id}" ${me.diamonds < it.price ? 'disabled' : ''}>💎 ${it.price}</button>`;
        return `<div class="sitem"><div class="pv pkpv">${prev(it.id)}</div><div class="grow"><b>${T('skinN.' + it.id)}</b>${it.vip ? ' <span class="badge-vip">VIP</span>' : ''}<div class="muted" style="font-size:12px">${owned ? T('owned') : it.price ? '💎 ' + it.price : it.vip ? 'VIP' : '⭐'}</div></div>${btn}</div>`;
      }).join('');
    }).join('');
  } else if (s.shopTab === 'boosts') {
    body = `<div class="pnote">🛟 ${T('boostAbout')}<br><b>${T('invN', { n: p.inv?.rescue || 0 })}</b></div>`
      + cat.boosts.map((b) => `<div class="sitem"><div class="pv pkpv"><span class="bigemo">🛟</span><span class="bxn">×${b.n}</span></div><div class="grow"><b>${T('boostN', { n: b.n })}</b><div class="muted" style="font-size:12px">💎 ${b.price}</div></div><button class="btn sm gold" style="width:auto" data-bl="buy" data-kind="boost" data-id="${b.id}" ${me.diamonds < b.price ? 'disabled' : ''}>💎 ${b.price}</button></div>`).join('')
      + `<div class="sitem vipperk"><div class="pv pkpv"><span class="bigemo">👑</span></div><div class="grow"><b>${T('vipPerk')}</b><div class="muted" style="font-size:12px">${T('vipPerkD')}</div></div>${me.vip ? '<span class="btn sm inuse" style="width:auto">✓</span>' : '<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="blast">👑 VIP</button>'}</div>`;
  } else {
    const pk = (C.S.packs || []).find((x) => x.id === 'blast_gem');
    body = (pk ? `<div class="sitem admiral"><div class="pv pkpv"><div class="blmini sk-gem">${[1, 4, 6, 3].map((c) => cube(c)).join('')}</div></div><div class="grow"><b>${T('packT')}</b><div class="muted" style="font-size:12px">${T('packD')}</div></div><button class="btn sm gold" style="width:auto" data-vip="blast_gem">⭐ ${pk.stars}</button></div>` : '') + `<div style="margin-top:6px">${C.gemsHtml()}</div>`;
  }
  return `<div class="chips">${tabs.map(([k, l]) => `<button class="chip ${s.shopTab === k ? 'on' : ''}" data-bl="shopTab" data-tab="${k}">${l}</button>`).join('')}</div><div class="col" style="gap:10px;margin-top:12px">${body}</div>`;
}
function shopView() {
  return `<div class="screen"><div class="top-bar"><button class="icon-btn" data-bl="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">🛒 ${T('shop')} · 🧱</h1>${C.diamondPill()}</div>
    <div class="pad" style="margin-top:6px">${shopBody()}</div><div style="flex:1;min-height:20px"></div></div>`;
}
export const vipBlastPreview = () => ['gold', 'ice'].map((k) => `<div class="blmini sk-${k}">${[1, 2, 3, 5].map((c) => cube(c)).join('')}</div>`).join('');

// ---------------- sudrab qo'yish ----------------
const trayCell = () => Math.min(22, Math.floor((Math.min(window.innerWidth, 480) - 60) / 3 / 5));
let drag = null;
function boardRect() { const b = document.getElementById('blBoard'); return b ? { b, rect: b.getBoundingClientRect() } : null; }
function startDrag(ev, i) {
  const g = st().state;
  if (!g || g.phase !== 'play' || !g.pieces[i]) return;
  const br = boardRect();
  if (!br) return;
  const pad = 6;
  const cell = (br.rect.width - pad * 2) / N;
  const p = g.pieces[i];
  const sh = shapeById(p.id);
  const h = Math.max(...sh.cells.map(([r]) => r)) + 1, w = Math.max(...sh.cells.map(([, c]) => c)) + 1;
  const el = document.createElement('div');
  el.className = `bldrag sk-${skin()}`;
  el.innerHTML = pieceHtml(p, i, cell).replace('class="blpiece"', 'class="blpiece big"');
  document.body.appendChild(el);
  // maydon kataklari bir marta yig'iladi (har harakatda qidirilmaydi)
  const cellEls = [];
  for (const e of br.b.querySelectorAll('[data-r]')) cellEls[Number(e.dataset.r) * N + Number(e.dataset.c)] = e;
  const src = document.querySelector(`.bltray [data-pi="${i}"]`);
  const sr = src?.getBoundingClientRect();
  drag = { i, el, cell, pad, w, h, cells: sh.cells, color: p.color, rect: br.rect, cellEls, marked: [], key: '', pos: null,
    sx: ev.clientX, sy: ev.clientY, ox: sr ? sr.left + sr.width / 2 : ev.clientX, oy: sr ? sr.top + sr.height / 2 : ev.clientY, x: ev.clientX, y: ev.clientY, raf: 0 };
  ev.preventDefault();
  C.haptic('light');
  src?.classList.add('lift');
  frame();
}
function unmark(d) { for (const e of d.marked) e.classList.remove('gh', 'wc', 'g' + d.color); d.marked = []; }
// kadr tezligida: shakl barmoqdan biroz tezroq yuradi (asl o'yindagidek), barmoq yopmasligi uchun yuqoriroqda
function frame() {
  const d = drag;
  if (!d) return;
  d.raf = 0;
  const k = 1.25;
  const cx = d.ox + (d.x - d.sx) * k, cy = d.oy + (d.y - d.sy) * k - 70;
  const left = cx - (d.w * d.cell) / 2, top = cy - (d.h * d.cell) / 2;
  d.el.style.transform = `translate3d(${left}px,${top}px,0)`;
  const c0 = Math.round((left - d.rect.left - d.pad) / d.cell), r0 = Math.round((top - d.rect.top - d.pad) / d.cell);
  const key = r0 + ',' + c0;
  if (key === d.key) return;
  d.key = key;
  unmark(d);
  const g = st().state;
  if (!g || !fits(g.board, d.cells, r0, c0)) { d.pos = null; return; }
  d.pos = [r0, c0];
  const lines = previewClear(g.board, d.cells, r0, c0);
  const mark = (r, c, ...cls) => { const e = d.cellEls[r * N + c]; if (e) { e.classList.add(...cls); d.marked.push(e); } };
  for (const [dr, dc] of d.cells) mark(r0 + dr, c0 + dc, 'gh', 'g' + d.color);
  for (const R of lines.rows) for (let q = 0; q < N; q++) mark(R, q, 'wc');
  for (const Cc of lines.cols) for (let q = 0; q < N; q++) mark(q, Cc, 'wc');
}
function onMove(ev) {
  if (!drag) return;
  ev.preventDefault();
  drag.x = ev.clientX; drag.y = ev.clientY;
  if (!drag.raf) drag.raf = requestAnimationFrame(frame);
}
function onUp() {
  if (!drag) return;
  const d = drag;
  drag = null;
  if (d.raf) cancelAnimationFrame(d.raf);
  d.el.remove();
  unmark(d);
  document.querySelector('.bltray .lift')?.classList.remove('lift');
  if (!d.pos) { C.render(); return; }
  applyLocal(d.i, d.pos[0], d.pos[1]);
}
// darhol ko'rsatamiz (server javobi kelguncha); server holati baribir ustun
function applyLocal(i, r0, c0) {
  const s = st(), g = s.state;
  const p = g.pieces[i];
  const sh = shapeById(p.id);
  const board = g.board.map((row) => row.slice());
  for (const [dr, dc] of sh.cells) board[r0 + dr][c0 + dc] = p.color;
  const { rows, cols } = fullLines(board);
  const L = rows.length + cols.length;
  const cleared = [];
  for (const R of rows) for (let k = 0; k < N; k++) cleared.push([R, k, board[R][k]]);
  for (const Cc of cols) for (let k = 0; k < N; k++) if (!rows.includes(k)) cleared.push([k, Cc, board[k][Cc]]);
  for (const [R, Cc] of cleared) board[R][Cc] = 0;
  let pts = sh.cells.length;
  if (L) {
    pts += lineScore(L, g.combo);
    const perfect = board.every((row) => row.every((x) => !x));
    if (perfect) pts += 300;
    const word = perfect ? 'perfect' : ['good', 'good', 'great', 'excellent', 'amazing'][Math.min(L, 4)];
    s.praise = { text: T(word), cls: 'p-' + word, combo: g.combo + 1 > 1 ? T('combo', { n: g.combo + 1 }) : '', pts, at: Date.now() };
    s.fx = { cells: cleared, at: Date.now() };
    C.sfx(L >= 2 || perfect ? 'win' : 'splash');
    C.haptic(L >= 2 ? 'heavy' : 'medium');
    setTimeout(() => C.render(), 540);
    setTimeout(() => C.render(), 1320);
  } else { C.sfx('card'); C.haptic('light'); }
  s.state = { ...g, board, score: g.score + pts, moves: g.moves + 1, pieces: g.pieces.map((x, k) => (k === i ? null : x)) };
  if (s.state.pieces.every((x) => !x)) {
    // 3 ta shakl tugadi — keyingilarini server bilan bir xil urug'dan o'zimiz hisoblaymiz (kutish yo'q)
    if (g.rs != null) {
      const r = makeRng(g.rs);
      const np = dealPieces(board, r.next);
      s.state.pieces = np.map((x) => ({ id: x.id, color: x.color }));
      s.state.rs = r.s;
    } else s.state.pieces = g.pieces.map(() => null);
  }
  const left = s.state.pieces.filter(Boolean);
  if (left.length) s.state.phase = left.some((x) => anyFit(board, shapeById(x.id).cells)) ? 'play' : 'stuck';
  s.pending++;
  C.send({ t: 'blPlace', i, r: r0, c: c0 });
  C.render();
}

export function pointerDown(ev) {
  const el = ev.target.closest('.bltray [data-pi]');
  if (!el || C.S.screen !== 'blast') return false;
  startDrag(ev, Number(el.dataset.pi));
  return true;
}

export function click(d) {
  const s = st();
  switch (d.bl) {
    case 'toGames': C.S.screen = 'games'; return C.render();
    case 'home': s.view = 'home'; return C.render();
    case 'start': s.view = 'game'; s.over = null; s.state = null; s.fx = null; s.praise = null; C.haptic('medium'); C.send({ t: 'blStart' }); return C.render();
    case 'resume': s.view = 'game'; return C.render();
    case 'rescue': s.asked = true; C.haptic('medium'); return C.send({ t: 'blRescue' });
    case 'end': return C.send({ t: 'blEnd' });
    case 'shop': s.view = 'shop'; return C.render();
    case 'rules': s.view = 'rules'; return C.render();
    case 'shopTab': s.shopTab = d.tab; return C.render();
    case 'buy': return C.send({ t: 'blBuy', kind: d.kind, id: d.id });
    case 'use': return C.send({ t: 'blUse', id: d.id });
    default: return undefined;
  }
}
export function backTarget() {
  const s = st();
  if (C.S.screen !== 'blast') return null;
  if (s.view !== 'home') return () => { s.view = 'home'; C.render(); };
  return () => { C.S.screen = 'games'; C.render(); };
}
