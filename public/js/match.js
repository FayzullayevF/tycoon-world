// Animal Match — klient: bir xil rasmlarni to'g'ri yoki bitta burilishli chiziq bilan ulash. 13 bosqich, vaqt, maslahat.
import { findPath, applyGravity, LEVELS } from './matchcore.js';

let C = null;
export const SETS = {
  animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦆', '🦉', '🐴', '🦄', '🐝', '🐢'],
  food: ['🍎', '🍌', '🍇', '🍓', '🍒', '🍑', '🍍', '🥝', '🥑', '🍉', '🍋', '🥕', '🌽', '🍄', '🍩', '🍪', '🧁', '🍕', '🍔', '🌭', '🥨', '🧀', '🍫', '🍦'],
  sea: ['🐠', '🐡', '🦈', '🐙', '🦀', '🦞', '🦐', '🦑', '🐬', '🐳', '🐋', '🐚', '🐟', '🐊', '🐸', '🦩', '🐧', '🦆', '⚓', '🌊', '🏝️', '⛵', '🦢', '🐢'],
  garden: ['🌸', '🌻', '🌹', '🌷', '🌼', '🌺', '🍀', '🌵', '🌴', '🌳', '🍁', '🍄', '🐞', '🦋', '🐝', '🐛', '🐌', '🌽', '🥕', '🍅', '🍆', '🥦', '🍓', '🌾'],
  fantasy: ['🦄', '🐉', '🧚', '🧜', '🧙', '🔮', '👑', '💎', '🏰', '🌈', '⭐', '🌙', '☄️', '⚡', '🐲', '🧞', '🦚', '🦢', '🍄', '🗝️', '🧿', '🎠', '🎭', '🛸'],
  xmas: ['🎄', '🎅', '🤶', '⛄', '❄️', '🎁', '🔔', '🕯️', '🍪', '🥛', '🦌', '🛷', '🧦', '⭐', '🌟', '🍬', '🍭', '🎀', '🧣', '🧤', '☃️', '🎉', '🎊', '🏔️'],
};
const L = {
  uz: {
    name: 'Animal Match', tag: "Bir xil rasmlarni ko'pi bilan 2 burilishli chiziq bilan ulang!", play: "▶ O'ynash", cont: '▶ Davom etish', newGame: '🔄 Yangi o\'yin',
    best: 'Rekord', games: "O'yinlar", maxLevel: 'Eng yuqori bosqich', level: 'Bosqich {n}/{m}', hint: 'Maslahat', shuffle: 'Aralashtirish', pause: 'Pauza', paused: 'Pauza', resume: '▶ Davom etish', quit: "O'yinni tugatish",
    levelUp: '{n}-bosqich!', bonus: 'Vaqt bonusi +{n}', noPath: "Bu ikkisini ulab bo'lmaydi", autoShuffle: "🔀 Yo'l qolmadi — rasmlar almashtirildi!", overT: 'Vaqt tugadi', wonT: "Barcha bosqichlar o'tildi!", record: '🏆 Yangi rekord!',
    again: '🔁 Yana o\'ynash', toMenu: 'Menyuga', reward: 'Mukofot', score: 'Ochko', reached: 'Bosqich', combo: 'Combo ×{n}',
    grav: { outH: '↔️ Rasmlar o\'rtadan ikki yonga suriladi', inH: '➡️⬅️ Rasmlar ikki yondan o\'rtaga suriladi', outV: '↕️ Rasmlar o\'rtadan tepa va pastga suriladi', inV: '⬇️⬆️ Rasmlar tepa va pastdan o\'rtaga suriladi', dl: '↙️ Rasmlar chap pastki burchakka suriladi', dr: '↘️ Rasmlar o\'ng pastki burchakka suriladi', ul: '↖️ Rasmlar chap yuqori burchakka suriladi', ur: '↗️ Rasmlar o\'ng yuqori burchakka suriladi', down: '⬇️ Rasmlar pastga tushadi', up: '⬆️ Rasmlar yuqoriga ko\'tariladi', left: '⬅️ Rasmlar chapga suriladi', right: '➡️ Rasmlar o\'ngga suriladi', center: '↔️ Rasmlar markazga suriladi' },
    shop: "Do'kon", look: "Ko'rinish", rules: 'Qoidalar', skins: 'Plitkalar', sets: "To'plamlar", boosts: 'Kuchaytirgichlar', stars: "⭐ To'plamlar", using: 'Tanlangan', use: 'Tanlash', owned: 'Sizda bor',
    tierStd: 'Standart', tierMed: "O'rta", invN: 'Zaxirada: maslahat {h}, aralashtirish {s}', boostAbout: "O'yindagi maslahat yoki aralashtirish tugasa, zaxiradan avtomatik olinadi.", boostHint: '5 ta maslahat', boostShuf: '3 ta aralashtirish',
    vipPerk: 'VIP imtiyozi', vipPerkD: '+2 maslahat, +1 aralashtirish, har bosqichga +20 soniya', packT: '👑 Qirollik plitkalari', packD: '+10 maslahat, +5 aralashtirish, +200 olmos',
    skinN: { pink: 'Pushti', mint: 'Yalpiz', wood: "Yog'och", night: 'Tun', gold: 'Oltin', frost: 'Ayoz', royal: 'Qirollik' },
    setN: { animals: 'Hayvonlar', food: 'Ovqatlar', sea: 'Dengiz', garden: "Bog'", fantasy: 'Sehrli olam', xmas: 'Yangi yil' },
    rulesList: [
      ['👆', 'Juftlik', "Ikkita bir xil rasmni ketma-ket bosing. Ular orasida bo'sh kataklardan ko'pi bilan 2 ta burilishli chiziq (3 bo'lak) o'tsa — ikkalasi o'chadi."],
      ['🔲', 'Chet', "Chiziq maydon tashqarisidan ham o'tishi mumkin — chetdagi rasmlar tashqaridan aylanib ulanadi."],
      ['⏱', 'Vaqt', "Har bosqichga vaqt beriladi. Hamma rasmlarni o'chirsangiz — keyingi bosqich va qolgan vaqt uchun bonus. 13 bosqich."],
      ['⬇️', 'Surilish', "2-bosqichdan boshlab rasmlar o'chganda qolganlari pastga, yuqoriga, chapga yoki o'ngga suriladi."],
      ['💡', 'Yordam', "💡 Maslahat — mos juftlikni ko'rsatadi. 🔀 Aralashtirish — rasmlarni aralashtiradi. Yurish qolmasa — avtomatik aralashadi."],
      ['🏆', 'Reyting', "Eng yaxshi natija reytingga yoziladi. Har o'tilgan bosqich — 2 💎, hammasini o'tsangiz +5."],
    ],
  },
  ru: {
    name: 'Animal Match', tag: 'Соединяйте одинаковые картинки линией максимум с 2 поворотами!', play: '▶ Играть', cont: '▶ Продолжить', newGame: '🔄 Новая игра',
    best: 'Рекорд', games: 'Игры', maxLevel: 'Лучший уровень', level: 'Уровень {n}/{m}', hint: 'Подсказка', shuffle: 'Перемешать', pause: 'Пауза', paused: 'Пауза', resume: '▶ Продолжить', quit: 'Закончить игру',
    levelUp: 'Уровень {n}!', bonus: 'Бонус за время +{n}', noPath: 'Эти две не соединить', autoShuffle: '🔀 Ходов нет — картинки перемешаны!', overT: 'Время вышло', wonT: 'Все уровни пройдены!', record: '🏆 Новый рекорд!',
    again: '🔁 Ещё раз', toMenu: 'В меню', reward: 'Награда', score: 'Очки', reached: 'Уровень', combo: 'Комбо ×{n}',
    grav: { outH: '↔️ Картинки расходятся от центра в стороны', inH: '➡️⬅️ Картинки сдвигаются к центру', outV: '↕️ Картинки расходятся вверх и вниз', inV: '⬇️⬆️ Картинки сходятся к середине', dl: '↙️ Картинки съезжают в левый нижний угол', dr: '↘️ Картинки съезжают в правый нижний угол', ul: '↖️ Картинки съезжают в левый верхний угол', ur: '↗️ Картинки съезжают в правый верхний угол', down: '⬇️ Картинки падают вниз', up: '⬆️ Картинки поднимаются вверх', left: '⬅️ Картинки сдвигаются влево', right: '➡️ Картинки сдвигаются вправо', center: '↔️ Картинки сдвигаются к центру' },
    shop: 'Магазин', look: 'Оформление', rules: 'Правила', skins: 'Плитки', sets: 'Наборы', boosts: 'Усилители', stars: '⭐ Наборы', using: 'Выбрано', use: 'Выбрать', owned: 'Есть',
    tierStd: 'Стандарт', tierMed: 'Средний', invN: 'В запасе: подсказок {h}, перемешиваний {s}', boostAbout: 'Когда подсказки или перемешивания в игре закончатся, они возьмутся из запаса.', boostHint: '5 подсказок', boostShuf: '3 перемешивания',
    vipPerk: 'Бонус VIP', vipPerkD: '+2 подсказки, +1 перемешивание, +20 секунд на уровень', packT: '👑 Королевские плитки', packD: '+10 подсказок, +5 перемешиваний, +200 алмазов',
    skinN: { pink: 'Розовые', mint: 'Мята', wood: 'Дерево', night: 'Ночь', gold: 'Золото', frost: 'Мороз', royal: 'Королевские' },
    setN: { animals: 'Животные', food: 'Еда', sea: 'Море', garden: 'Сад', fantasy: 'Волшебный мир', xmas: 'Новый год' },
    rulesList: [
      ['👆', 'Пара', 'Нажмите две одинаковые картинки. Если между ними по пустым клеткам проходит линия максимум с 2 поворотами (3 отрезка) — обе исчезают.'],
      ['🔲', 'Край', 'Линия может проходить и снаружи поля — картинки у края соединяются в обход.'],
      ['⏱', 'Время', 'На каждый уровень дано время. Очистите поле — следующий уровень и бонус за оставшееся время. Всего 13 уровней.'],
      ['⬇️', 'Сдвиг', 'Со 2-го уровня оставшиеся картинки сдвигаются вниз, вверх, влево или вправо.'],
      ['💡', 'Помощь', '💡 Подсказка покажет пару. 🔀 Перемешать — перетасует картинки. Если ходов нет — перемешается само.'],
      ['🏆', 'Рейтинг', 'В рейтинг идёт лучший результат. За каждый уровень — 2 💎, за прохождение всех +5.'],
    ],
  },
  en: {
    name: 'Animal Match', tag: 'Connect identical pictures with a line of at most 2 turns!', play: '▶ Play', cont: '▶ Continue', newGame: '🔄 New game',
    best: 'Best', games: 'Games', maxLevel: 'Best level', level: 'Level {n}/{m}', hint: 'Hint', shuffle: 'Shuffle', pause: 'Pause', paused: 'Paused', resume: '▶ Resume', quit: 'End game',
    levelUp: 'Level {n}!', bonus: 'Time bonus +{n}', noPath: "These two can't be connected", autoShuffle: '🔀 No moves left — tiles reshuffled!', overT: "Time's up", wonT: 'All levels cleared!', record: '🏆 New record!',
    again: '🔁 Play again', toMenu: 'Menu', reward: 'Reward', score: 'Score', reached: 'Level', combo: 'Combo ×{n}',
    grav: { outH: '↔️ Tiles spread from the centre to the sides', inH: '➡️⬅️ Tiles slide to the centre', outV: '↕️ Tiles spread up and down', inV: '⬇️⬆️ Tiles slide to the middle', dl: '↙️ Tiles slide to the bottom-left corner', dr: '↘️ Tiles slide to the bottom-right corner', ul: '↖️ Tiles slide to the top-left corner', ur: '↗️ Tiles slide to the top-right corner', down: '⬇️ Tiles fall down', up: '⬆️ Tiles rise up', left: '⬅️ Tiles slide left', right: '➡️ Tiles slide right', center: '↔️ Tiles slide to the centre' },
    shop: 'Shop', look: 'Look', rules: 'Rules', skins: 'Tiles', sets: 'Sets', boosts: 'Boosters', stars: '⭐ Packs', using: 'Selected', use: 'Select', owned: 'Owned',
    tierStd: 'Standard', tierMed: 'Medium', invN: 'In stock: {h} hints, {s} shuffles', boostAbout: 'When your in-game hints or shuffles run out, they are taken from stock automatically.', boostHint: '5 hints', boostShuf: '3 shuffles',
    vipPerk: 'VIP perk', vipPerkD: '+2 hints, +1 shuffle, +20 seconds per level', packT: '👑 Royal tiles', packD: '+10 hints, +5 shuffles, +200 diamonds',
    skinN: { pink: 'Pink', mint: 'Mint', wood: 'Wood', night: 'Night', gold: 'Gold', frost: 'Frost', royal: 'Royal' },
    setN: { animals: 'Animals', food: 'Food', sea: 'Sea', garden: 'Garden', fantasy: 'Fantasy', xmas: 'New Year' },
    rulesList: [
      ['👆', 'Pairs', 'Tap two identical pictures. If a line with at most 2 turns (3 segments) runs between them through empty cells, both disappear.'],
      ['🔲', 'Edges', 'The line may also run outside the board — edge tiles connect around it.'],
      ['⏱', 'Time', 'Each level has a time limit. Clear the board for the next level and a bonus for the time left. 13 levels.'],
      ['⬇️', 'Sliding', 'From level 2 the remaining tiles slide down, up, left or right.'],
      ['💡', 'Help', '💡 Hint shows a pair. 🔀 Shuffle mixes the tiles. With no moves left they shuffle automatically.'],
      ['🏆', 'Rating', 'Your best score goes to the leaderboard. Each level cleared — 2 💎, all of them +5.'],
    ],
  },
  kk: {
    tag: 'Бірдей суреттерді ең көбі 2 бұрылысты сызықпен қосыңыз!', play: '▶ Ойнау', cont: '▶ Жалғастыру', newGame: '🔄 Жаңа ойын', best: 'Рекорд', games: 'Ойындар', maxLevel: 'Ең жоғары деңгей', level: 'Деңгей {n}/{m}',
    hint: 'Кеңес', shuffle: 'Араластыру', pause: 'Үзіліс', paused: 'Үзіліс', resume: '▶ Жалғастыру', quit: 'Ойынды аяқтау', levelUp: '{n}-деңгей!', bonus: 'Уақыт бонусы +{n}', noPath: 'Бұл екеуін қосу мүмкін емес',
    autoShuffle: '🔀 Жүріс қалмады — суреттер араласты', overT: 'Уақыт бітті', wonT: 'Барлық деңгей өтілді!', record: '🏆 Жаңа рекорд!', again: '🔁 Тағы ойнау', toMenu: 'Мәзірге', reward: 'Сыйлық', score: 'Ұпай', reached: 'Деңгей',
    shop: 'Дүкен', look: 'Безендіру', rules: 'Ережелер', skins: 'Плиткалар', sets: 'Жиынтықтар', boosts: 'Күшейткіштер', using: 'Таңдалған', use: 'Таңдау', owned: 'Бар', vipPerk: 'VIP артықшылығы', vipPerkD: '+2 кеңес, +1 араластыру, әр деңгейге +20 секунд',
    setN: { animals: 'Жануарлар', food: 'Тағамдар', sea: 'Теңіз', garden: 'Бақ', fantasy: 'Сиқырлы әлем', xmas: 'Жаңа жыл' },
  },
  ky: {
    tag: 'Бирдей сүрөттөрдү эң көп 2 бурулуштуу сызык менен туташтырыңыз!', play: '▶ Ойноо', cont: '▶ Улантуу', newGame: '🔄 Жаңы оюн', best: 'Рекорд', games: 'Оюндар', maxLevel: 'Эң жогорку деңгээл', level: 'Деңгээл {n}/{m}',
    hint: 'Кеңеш', shuffle: 'Аралаштыруу', pause: 'Тыныгуу', paused: 'Тыныгуу', resume: '▶ Улантуу', quit: 'Оюнду бүтүрүү', levelUp: '{n}-деңгээл!', bonus: 'Убакыт бонусу +{n}', noPath: 'Бул экөөнү туташтырууга болбойт',
    autoShuffle: '🔀 Жүрүш калбады — сүрөттөр аралашты', overT: 'Убакыт бүттү', wonT: 'Бардык деңгээлдер өтүлдү!', record: '🏆 Жаңы рекорд!', again: '🔁 Дагы ойноо', toMenu: 'Менюга', reward: 'Сыйлык', score: 'Упай', reached: 'Деңгээл',
    shop: 'Дүкөн', look: 'Көрүнүш', rules: 'Эрежелер', skins: 'Плиткалар', sets: 'Топтомдор', boosts: 'Күчөткүчтөр', using: 'Тандалган', use: 'Тандоо', owned: 'Бар', vipPerk: 'VIP артыкчылыгы', vipPerkD: '+2 кеңеш, +1 аралаштыруу, ар деңгээлге +20 секунд',
    setN: { animals: 'Жаныбарлар', food: 'Тамак-аш', sea: 'Деңиз', garden: 'Бак', fantasy: 'Сыйкырдуу дүйнө', xmas: 'Жаңы жыл' },
  },
  tg: {
    tag: 'Расмҳои якхеларо бо хати то 2 гардиш пайваст кунед!', play: '▶ Бозӣ', cont: '▶ Идома', newGame: '🔄 Бозии нав', best: 'Рекорд', games: 'Бозиҳо', maxLevel: 'Сатҳи баландтарин', level: 'Сатҳ {n}/{m}',
    hint: 'Маслиҳат', shuffle: 'Омехтан', pause: 'Таваққуф', paused: 'Таваққуф', resume: '▶ Идома', quit: 'Бозиро тамом кардан', levelUp: 'Сатҳи {n}!', bonus: 'Бонуси вақт +{n}', noPath: 'Ин дуро пайваст кардан мумкин нест',
    autoShuffle: '🔀 Гардиш намонд — расмҳо омехта шуданд', overT: 'Вақт тамом шуд', wonT: 'Ҳамаи сатҳҳо гузашт!', record: '🏆 Рекорди нав!', again: '🔁 Боз бозӣ', toMenu: 'Ба меню', reward: 'Мукофот', score: 'Хол', reached: 'Сатҳ',
    shop: 'Мағоза', look: 'Намуд', rules: 'Қоидаҳо', skins: 'Плиткаҳо', sets: 'Маҷмӯаҳо', boosts: 'Тақвиятдиҳандаҳо', using: 'Интихобшуда', use: 'Интихоб', owned: 'Дорад', vipPerk: 'Имтиёзи VIP', vipPerkD: '+2 маслиҳат, +1 омехтан, ба ҳар сатҳ +20 сония',
    setN: { animals: 'Ҳайвонот', food: 'Хӯрок', sea: 'Баҳр', garden: 'Боғ', fantasy: 'Олами сеҳрнок', xmas: 'Соли нав' },
  },
};
function T(key, vars) {
  const l = C.getLang();
  const pick = (d) => key.split('.').reduce((o, k) => (o ? o[k] : undefined), d);
  let s = pick(L[l]) ?? pick(['kk', 'ky', 'tg'].includes(l) ? L.ru : L.en) ?? pick(L.en) ?? key;
  if (vars && typeof s === 'string') for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}
export const mtT = (k, v) => T(k, v);
const st = () => C.S.match;
const prof = () => C.S.me?.match || { best: 0, games: 0, maxLevel: 0, skin: 'pink', set: 'animals', inv: {} };
const icon = (k, set) => (SETS[set || prof().set] || SETS.animals)[(k - 1) % 24];

export function init(ctx) {
  C = ctx;
  C.S.match = { view: 'home', state: null, sel: null, hint: null, line: null, gone: [], sent: 0, acked: 0, over: null, toast: null, shopTab: 'sets', recv: 0 };
  setInterval(tickClock, 250);
  document.addEventListener('visibilitychange', () => { if (document.hidden && active()) C.send({ t: 'mtPause' }); });
}
export const active = () => C.S.screen === 'match' && st().view === 'game';

function tickClock() {
  const s = st(), g = s.state;
  if (!g || C.S.screen !== 'match' || s.view !== 'game' || g.phase !== 'play') return;
  const left = Math.max(0, g.timeLeft - (Date.now() - s.recv));
  const bar = document.getElementById('mtBar');
  if (bar) bar.style.width = `${Math.min(100, (left / g.levelTime) * 100)}%`;
  const tx = document.getElementById('mtTime');
  if (tx) tx.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
}

export function onMsg(m) {
  const s = st();
  if (m.t === 'mtState') {
    // har bir juftlik yurishi raqamlanadi: barcha yuborilgan yurishlarga javob kelgandagina server holati qo'llanadi
    // (aks holda tezkor ketma-ket yurishlarda maydon "orqaga sakraydi")
    if (m.seq != null) s.acked = Math.max(s.acked, m.seq);
    const prevLevel = s.state?.level;
    if (s.acked >= s.sent || !s.state || ['over', 'won'].includes(m.state?.phase)) { s.state = m.state; s.recv = Date.now(); }
    const r = m.res;
    if (r?.hint) { s.hint = r.hint; s.sel = null; C.sfx('turn'); C.haptic('light'); }
    if (r?.shuffled && !r.ok) { s.flash = { text: '🔀', at: Date.now() }; s.shuf = Date.now(); s.sel = null; s.hint = null; C.sfx('splash'); C.haptic('medium'); setTimeout(() => C.render(), 520); }
    if (r?.err === 'mt_nopath') { s.sel = null; }
    if (r?.ok && r.auto) setTimeout(() => { s.flash = { text: T('autoShuffle'), at: Date.now(), auto: true }; s.shuf = Date.now(); s.sel = null; s.hint = null; C.sfx('splash'); C.haptic('medium'); C.render(); setTimeout(() => C.render(), 520); setTimeout(() => C.render(), 2250); }, 420);
    if (m.state && prevLevel && m.state.level > prevLevel) { s.flash = { text: T('levelUp', { n: m.state.level }), sub: r?.bonus ? T('bonus', { n: r.bonus }) : '', at: Date.now(), big: true }; C.sfx('win'); s.sel = null; s.hint = null; }
  } else if (m.t === 'mtOver') { s.over = m.rewards; s.view = 'over'; C.sfx(m.rewards.won || m.rewards.record ? 'win' : 'lose'); }
  else if (m.t === 'mtBought') { C.toast('✅'); C.notify(); }
  else return;
  C.render();
}

// ---------------- ekranlar ----------------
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
  const going = s.state && ['play', 'paused'].includes(s.state.phase);
  const demo = [1, 2, 3, 2, 4, 1, 5, 6, 3].map((k) => `<i class="mtt">${icon(k)}</i>`).join('');
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-mt="toGames" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">${T('name')}</h1>${C.langBtn()}</div>
    <div class="pad"><div class="pkhero hero-match"><div class="mthero mts-${p.skin}">${demo}</div><div class="sht">${T('name')}</div><div class="shs">${T('tag')}</div></div></div>
    <div class="pad"><div class="sstats"><div><b>👑 ${C.fmt(p.best)}</b><span>${T('best')}</span></div><div><b>${p.maxLevel}/${LEVELS.length}</b><span>${T('maxLevel')}</span></div><div><b>${p.games}</b><span>${T('games')}</span></div></div></div>
    <div class="pad chips" style="margin-top:12px">${Object.keys(SETS).filter((k) => (C.S.partyCat?.match?.sets || []).length === 0 || ownsSet(k)).map((k) => `<button class="chip ${p.set === k ? 'on' : ''}" data-mt="use" data-kind="set" data-id="${k}">${SETS[k][0]} ${T('setN.' + k)}</button>`).join('')}</div>
    <div class="pad col" style="gap:10px;margin-top:12px">
      ${going ? `<button class="btn gold" style="height:56px;font-size:17px" data-mt="resume">${T('cont')} · ${C.fmt(s.state.score)}</button><button class="btn" data-mt="start">${T('newGame')}</button>` : `<button class="btn gold" style="height:56px;font-size:17px" data-mt="start">${T('play')}</button>`}
    </div>
    <div class="pad" style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
      <button class="archive-btn col" style="gap:4px;padding:10px" data-mt="shop"><span style="font-size:22px">🛒</span><b style="font-size:12px">${T('shop')}</b></button>
      <button class="archive-btn col" style="gap:4px;padding:10px" data-act="lookOpen" data-game="match"><span style="font-size:22px">🎨</span><b style="font-size:12px">${T('look')}</b></button>
      <button class="archive-btn col" style="gap:4px;padding:10px" data-mt="rules"><span style="font-size:22px">📘</span><b style="font-size:12px">${T('rules')}</b></button>
    </div>
    <div style="flex:1;min-height:20px"></div></div>`;
}
function ownsSet(k) {
  const it = (C.S.partyCat?.match?.sets || []).find((x) => x.id === k);
  if (!it) return false;
  return (!it.price && !it.vip) || (it.vip && C.S.me.vip) || (prof().sets || []).includes(k);
}
function gameView() {
  const s = st(), g = s.state;
  const rows = g.board.length, cols = g.board[0].length;
  const scene = C.S.me?.scenes?.match || 'classic';
  const p = prof();
  const isHint = (r, c) => s.hint && s.hint.some(([a, b]) => a === r && b === c);
  let tiles = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = g.board[r][c];
    const sel = s.sel && s.sel[0] === r && s.sel[1] === c;
 const shuf = s.shuf && Date.now() - s.shuf < 500;
    tiles += k ? `<button class="mtt k${k} ${sel ? 'sel' : ''} ${isHint(r, c) ? 'hint' : ''} ${shuf ? 'shuf' : ''}" style="${shuf ? `--d:${((r * 7 + c * 3) % 9) * 25}ms` : ''}" data-mt="tile" data-r="${r}" data-c="${c}">${icon(k)}</button>` : '<i class="mtt e"></i>';
  }
  // o'chayotgan juftlik va chiziq (qisqa animatsiya)
  const lineOn = s.line && Date.now() - s.line.at < 380;
  const svg = lineOn ? `<svg class="mtline" viewBox="0 0 ${cols + 2} ${rows * 1.12 + 2}" preserveAspectRatio="none"><polyline points="${s.line.pts.map(([r, c]) => `${c + 1.5},${1 + r * 1.12 + 0.56}`).join(' ')}"/></svg>` : '';
  const gone = lineOn ? s.line.cells.map(([r, c, k]) => `<i class="mtt k${k} gone" style="--r:${r};--c:${c}">${icon(k)}</i>`).join('') : '';
  const flash = s.flash && Date.now() - s.flash.at < (s.flash.auto ? 2200 : 1600) ? `<div class="mtflash ${s.flash.big ? 'big' : ''} ${s.flash.auto ? 'auto' : ''}"><b>${s.flash.text}</b>${s.flash.sub ? `<span>${s.flash.sub}</span>` : ''}</div>` : '';
  const paused = g.phase === 'paused' ? `<div data-k="mtpause" class="overlay center-modal"><div class="sheet" style="text-align:center;align-items:center"><div style="font-size:46px">⏸</div><b style="font-size:18px">${T('paused')}</b>
      <button class="btn gold" data-mt="unpause">${T('resume')}</button><button class="btn ghost" data-mt="quit">${T('quit')}</button></div></div>` : '';
  return `<div class="screen mtscreen scene-${scene}">${C.sceneFx(scene)}
    <div class="mttop"><button class="icon-btn glass" data-mt="home" aria-label="back">${C.ICON.back}</button>
      <div class="grow col" style="gap:4px;min-width:0"><div class="row" style="justify-content:space-between;font-weight:900;font-size:13px;color:#fff"><span>${T('level', { n: g.level, m: g.levels })}</span><span>⏱ <span id="mtTime">--</span></span><span class="mtscore">${C.fmt(g.score)}</span></div>
        <div class="mtbar"><i id="mtBar"></i></div></div></div>
    <div class="mttools"><button class="mttool" data-mt="hint">💡<b>${g.hints + (p.inv?.hint || 0)}</b><span>${T('hint')}</span></button><button class="mttool" data-mt="shuffle">🔀<b>${g.shuffles + (p.inv?.shuffle || 0)}</b><span>${T('shuffle')}</span></button>
      <button class="mttool" data-mt="pause">⏸<span>${T('pause')}</span></button></div>
    ${g.grav ? `<div class="mtgrav">${T('grav.' + g.grav)}</div>` : ''}
    <div class="mtwrap"><div class="mtboard mts-${p.skin}" style="--rows:${rows};--cols:${cols}">${tiles}<div class="mtgone">${gone}</div>${svg}</div>${flash}</div>
    <div style="flex:1"></div>${paused}</div>`;
}
function overView() {
  const o = st().over;
  return `<div class="screen">
    <div class="pad sres ${o.won || o.record ? 'win' : 'lose'}"><div class="sresi">${o.won ? '🏆' : o.record ? '🥇' : '⏰'}</div><h1>${o.won ? T('wonT') : o.record ? T('record') : T('overT')}</h1><div class="blscore big">${C.fmt(o.score)}</div></div>
    <div class="pad"><div class="sstats"><div><b style="color:var(--gold)">+${o.diamonds} 💎</b><span>${T('reward')}</span></div><div><b>👑 ${C.fmt(o.best)}</b><span>${T('best')}</span></div><div><b>${o.level}/7</b><span>${T('reached')}</span></div></div></div>
    <div style="flex:1;min-height:12px"></div>
    <div class="pad col" style="gap:10px;padding-bottom:16px">${o.score > 0 ? C.storyBtn('match', 'score', o.score) : ''}<button class="btn gold" data-mt="start">${T('again')}</button><button class="btn" data-mt="home">${T('toMenu')}</button></div></div>`;
}
function rulesView() {
  return `<div class="screen"><div class="top-bar"><button class="icon-btn" data-mt="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">📘 ${T('name')} — ${T('rules')}</h1></div>
    <div class="pad col" style="gap:10px;margin-top:6px">${(T('rulesList') || []).map(([i, h, txt]) => `<div class="guide-card"><span>${i}</span><div><b>${h}</b><div>${txt}</div></div></div>`).join('')}</div><div style="flex:1;min-height:20px"></div></div>`;
}
export function shopBody() {
  const s = st(), me = C.S.me, p = prof();
  const cat = C.S.partyCat?.match || { skins: [], sets: [], boosts: [] };
  const tabs = [['sets', T('sets')], ['skins', T('skins')], ['boosts', T('boosts')], ['stars', T('stars')]];
  let body = '';
  const tierList = (list, kind, prev) => [['std', T('tierStd')], ['med', T('tierMed')], ['vip', '👑 VIP'], ['stars', '⭐ Stars']].map(([tier, label]) => {
    const items = list.filter((x) => x.tier === tier);
    if (!items.length) return '';
    return `<div class="tierh">${label}</div>` + items.map((it) => {
      const owned = (!it.price && !it.vip && !it.stars) || (it.vip && me.vip) || (p[kind + 's'] || []).includes(it.id);
      const btn = p[kind] === it.id ? `<span class="btn sm inuse" style="width:auto">${T('using')}</span>`
        : owned ? `<button class="btn sm" style="width:auto" data-mt="use" data-kind="${kind}" data-id="${it.id}">${T('use')}</button>`
          : it.vip ? `<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="match">👑 VIP</button>`
            : it.stars ? `<button class="btn sm" style="width:auto" data-mt="shopTab" data-tab="stars">⭐ Stars</button>`
              : `<button class="btn sm gold" style="width:auto" data-mt="buy" data-kind="${kind}" data-id="${it.id}" ${me.diamonds < it.price ? 'disabled' : ''}>💎 ${it.price}</button>`;
      return `<div class="sitem"><div class="pv pkpv">${prev(it.id)}</div><div class="grow"><b>${T(kind + 'N.' + it.id)}</b>${it.vip ? ' <span class="badge-vip">VIP</span>' : ''}<div class="muted" style="font-size:12px">${owned ? T('owned') : it.price ? '💎 ' + it.price : it.vip ? 'VIP' : '⭐'}</div></div>${btn}</div>`;
    }).join('');
  }).join('');
  if (s.shopTab === 'sets') body = tierList(cat.sets, 'set', (id) => `<div class="mtmini mts-${p.skin}">${SETS[id].slice(0, 4).map((e) => `<i class="mtt">${e}</i>`).join('')}</div>`);
  else if (s.shopTab === 'skins') body = tierList(cat.skins, 'skin', (id) => `<div class="mtmini mts-${id}">${[1, 2, 3, 4].map((k) => `<i class="mtt">${icon(k)}</i>`).join('')}</div>`);
  else if (s.shopTab === 'boosts') {
    body = `<div class="pnote">💡🔀 ${T('boostAbout')}<br><b>${T('invN', { h: p.inv?.hint || 0, s: p.inv?.shuffle || 0 })}</b></div>`
      + cat.boosts.map((b) => `<div class="sitem"><div class="pv pkpv"><span class="bigemo">${b.key === 'hint' ? '💡' : '🔀'}</span><span class="bxn">×${b.n}</span></div><div class="grow"><b>${b.key === 'hint' ? T('boostHint') : T('boostShuf')}</b><div class="muted" style="font-size:12px">💎 ${b.price}</div></div><button class="btn sm gold" style="width:auto" data-mt="buy" data-kind="boost" data-id="${b.id}" ${me.diamonds < b.price ? 'disabled' : ''}>💎 ${b.price}</button></div>`).join('')
      + `<div class="sitem vipperk"><div class="pv pkpv"><span class="bigemo">👑</span></div><div class="grow"><b>${T('vipPerk')}</b><div class="muted" style="font-size:12px">${T('vipPerkD')}</div></div>${me.vip ? '<span class="btn sm inuse" style="width:auto">✓</span>' : '<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="match">👑 VIP</button>'}</div>`;
  } else {
    const pk = (C.S.packs || []).find((x) => x.id === 'match_royal');
    body = (pk ? `<div class="sitem admiral"><div class="pv pkpv"><div class="mtmini mts-royal">${[1, 11, 22, 8].map((k) => `<i class="mtt">${icon(k)}</i>`).join('')}</div></div><div class="grow"><b>${T('packT')}</b><div class="muted" style="font-size:12px">${T('packD')}</div></div><button class="btn sm gold" style="width:auto" data-vip="match_royal">⭐ ${pk.stars}</button></div>` : '') + `<div style="margin-top:6px">${C.gemsHtml()}</div>`;
  }
  return `<div class="chips">${tabs.map(([k, l]) => `<button class="chip ${s.shopTab === k ? 'on' : ''}" data-mt="shopTab" data-tab="${k}">${l}</button>`).join('')}</div><div class="col" style="gap:10px;margin-top:12px">${body}</div>`;
}
function shopView() {
  return `<div class="screen"><div class="top-bar"><button class="icon-btn" data-mt="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">🛒 ${T('shop')} · 🐼</h1>${C.diamondPill()}</div>
    <div class="pad" style="margin-top:6px">${shopBody()}</div><div style="flex:1;min-height:20px"></div></div>`;
}
export const vipMatchPreview = () => ['gold', 'frost'].map((k, i) => `<div class="mtmini mts-${k}">${(i ? SETS.xmas : SETS.fantasy).slice(0, 4).map((e) => `<i class="mtt">${e}</i>`).join('')}</div>`).join('');

// juftlikni darhol ko'rsatamiz (server javobi kelguncha)
function pickLocal(a, b) {
  const s = st(), g = s.state;
  const path = findPath(g.board, a, b);
  if (!path) {
    s.sel = b; C.sfx('no'); C.haptic('light');
    s.flash = { text: T('noPath'), at: Date.now() };
    return C.render();
  }
  const k = g.board[a[0]][a[1]];
  const board = g.board.map((row) => row.slice());
  board[a[0]][a[1]] = 0; board[b[0]][b[1]] = 0;
  s.line = { pts: path, cells: [[...a, k], [...b, k]], at: Date.now() };
  s.sel = null; s.hint = null;
  s.state = { ...g, board: applyGravity(board, g.grav), score: g.score + 10 };
  s.sent++;
  C.sfx('bid'); C.haptic('medium');
  C.send({ t: 'mtPick', a, b, seq: s.sent });
  C.render();
  setTimeout(() => C.render(), 400);
}

export function click(d) {
  const s = st();
  switch (d.mt) {
    case 'toGames': C.S.screen = 'games'; return C.render();
    case 'home': if (s.view === 'game' && s.state?.phase === 'play') C.send({ t: 'mtPause' }); s.view = 'home'; return C.render();
    case 'start': s.view = 'game'; s.over = null; s.state = null; s.sel = null; s.hint = null; s.sent = 0; s.acked = 0; C.haptic('medium'); C.send({ t: 'mtStart' }); return C.render();
    case 'resume': s.view = 'game'; C.send({ t: 'mtResume' }); return C.render();
    case 'unpause': C.send({ t: 'mtResume' }); return;
    case 'pause': C.send({ t: 'mtPause' }); return;
    case 'quit': return C.send({ t: 'mtEnd' });
    case 'hint': {
      const g = s.state;
      if (!g || g.phase !== 'play') return;
      if (g.hints + (prof().inv?.hint || 0) <= 0) { C.toast('💡 0', true); return; }
      C.haptic(); return C.send({ t: 'mtHint' });
    }
    case 'shuffle': {
      const g = s.state;
      if (!g || g.phase !== 'play') return;
      if (g.shuffles + (prof().inv?.shuffle || 0) <= 0) { C.toast('🔀 0', true); return; }
      C.haptic(); s.sel = null; s.hint = null;
      return C.send({ t: 'mtShuffle' });
    }
    case 'tile': {
      const g = s.state;
      if (!g || g.phase !== 'play') return;
      const p = [Number(d.r), Number(d.c)];
      if (!s.sel) { s.sel = p; C.sfx('step'); C.haptic('light'); return C.render(); }
      if (s.sel[0] === p[0] && s.sel[1] === p[1]) { s.sel = null; return C.render(); }
      if (g.board[s.sel[0]][s.sel[1]] !== g.board[p[0]][p[1]]) { s.sel = p; C.sfx('step'); return C.render(); }
      return pickLocal(s.sel, p);
    }
    case 'shop': s.view = 'shop'; return C.render();
    case 'rules': s.view = 'rules'; return C.render();
    case 'shopTab': s.shopTab = d.tab; return C.render();
    case 'buy': return C.send({ t: 'mtBuy', kind: d.kind, id: d.id });
    case 'use': return C.send({ t: 'mtUse', kind: d.kind, id: d.id });
    default: return undefined;
  }
}
export function backTarget() {
  const s = st();
  if (C.S.screen !== 'match') return null;
  if (s.view !== 'home') return () => click({ mt: 'home' });
  return () => { C.S.screen = 'games'; C.render(); };
}
