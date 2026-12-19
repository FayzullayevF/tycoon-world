// 2048 — klient. Yurish darhol ko'rsatiladi (urug'li tasodif serverdagi bilan bir xil), server tasdiqlaydi.
import { Game2048 } from './g2048core.js';

let C = null;
// plitka ranglari: 2, 4, 8 ... 2048 (11 ta), keyingilari — "big"
export const SKINS = {
  classic: { board: '#BBADA0', cell: '#CDC1B4', ink: '#776E65', light: '#F9F6F2', dark: 2, big: '#3C3A32', cols: ['#EEE4DA', '#EDE0C8', '#F2B179', '#F59563', '#F67C5F', '#F65E3B', '#EDCF72', '#EDCC61', '#EDC850', '#EDC53F', '#EDC22E'] },
  ocean: { board: '#1F4E79', cell: '#2D6599', ink: '#0B2A47', light: '#FFFFFF', dark: 2, big: '#081C33', cols: ['#D7F0FF', '#B3E3FF', '#7FD0FF', '#4DB8F5', '#2A9DE8', '#1C7FD6', '#36C9C6', '#1FB5A8', '#14A08C', '#0E8A72', '#FFC94D'] },
  candy: { board: '#E7A5C9', cell: '#F2C2DC', ink: '#7A2758', light: '#FFFFFF', dark: 2, big: '#4A0F33', cols: ['#FFF0F7', '#FFDDEE', '#FFB3D9', '#FF8AC4', '#FF5FAE', '#E83E8C', '#B57BFF', '#9B5DE5', '#7B3FD1', '#5E2BB8', '#FFD166'] },
  forest: { board: '#5C7A4A', cell: '#6F8F5B', ink: '#2F4A21', light: '#FFFFFF', dark: 2, big: '#1B2B12', cols: ['#EAF5DC', '#D6EDBC', '#B5DE8A', '#93CC5E', '#74B83F', '#5A9E2E', '#E0C35C', '#D9A93A', '#C98B23', '#B06F15', '#F4E04D'] },
  neon: { board: '#0D0F24', cell: '#1A1E40', ink: '#0D0F24', light: '#0D0F24', dark: 11, big: '#FFFFFF', glow: true, cols: ['#7DF9FF', '#5CE1E6', '#39FF14', '#B8FF2C', '#FFE600', '#FFAA00', '#FF5F1F', '#FF2079', '#E400FF', '#9D4EDD', '#FFFFFF'] },
  gold: { board: '#5A3E12', cell: '#73521B', ink: '#4A3208', light: '#FFF8E1', dark: 4, big: '#2A1A00', shine: true, cols: ['#FFF4CC', '#FFE8A3', '#FFD970', '#FFC94D', '#F5B942', '#E0A12B', '#D18A1C', '#B87212', '#9E5C0A', '#C98B00', '#FFD700'] },
  galaxy: { board: '#1B1038', cell: '#2A1B52', ink: '#1B1038', light: '#FFFFFF', dark: 2, big: '#000000', glow: true, shine: true, cols: ['#E5DBFF', '#C9B6FF', '#A88BFF', '#8A63FF', '#6E45F0', '#5A2FD8', '#3FA9F5', '#2A7FE0', '#FF6EC7', '#FF3FA4', '#FFE36E'] },
  royal: { board: '#4A0E1E', cell: '#63162A', ink: '#3A0815', light: '#FFF3D6', dark: 3, big: '#1A0008', shine: true, cols: ['#FFF3D6', '#FFE3A8', '#F7C873', '#E8A33D', '#D4812A', '#B8571F', '#A8323A', '#8E1E3A', '#7A1438', '#C9A227', '#FFD700'] },
};
const L = {
  uz: {
    name: '2048', tag: "Bir xil sonlarni birlashtiring va 2048 ga yeting!", play: "▶ O'ynash", cont: '▶ Davom etish', newGame: "🔄 Yangi o'yin",
    best: 'Rekord', games: "O'yinlar", maxTile: 'Eng katta plitka', score: 'Ochko', bestS: 'Rekord', undo: 'Ortga', hammer: "Bolg'a", restart: 'Qaytadan',
    modes: { classic: '4×4 Klassik', big: '5×5 Katta', small: '3×3 Mini' }, modeNote: { classic: 'Reytingga yoziladi', big: "Ko'proq joy — uzoq o'yin", small: "Juda qiyin — tez o'yin" },
    hammerHint: "🔨 Olib tashlash uchun plitkani bosing", cancel: 'Bekor qilish', reached: '🎉 2048!', reachedSub: "Zo'r! Davom etib, rekordni oshiring", keepOn: '▶ Davom etish',
    stuckT: "Yurish qolmadi", stuckSub: "Ortga qaytaring yoki bolg'a bilan plitkani olib tashlang", finish: "O'yinni tugatish",
    overT: "O'yin tugadi", record: '🏆 Yangi rekord!', again: "🔁 Yana o'ynash", toMenu: 'Menyuga', reward: 'Mukofot', moves: 'Yurishlar', restartQ: "Yangi o'yin boshlansinmi? Joriy natija saqlanadi.",
    shop: "Do'kon", look: "Ko'rinish", rules: 'Qoidalar', skins: 'Plitkalar', boosts: 'Kuchaytirgichlar', stars: "⭐ To'plamlar", using: 'Tanlangan', use: 'Tanlash', owned: 'Sizda bor',
    tierStd: 'Standart', tierMed: "O'rta", invN: "Zaxirada: ortga qaytarish {u}, bolg'a {h}", boostAbout: "O'yindagi ortga qaytarish yoki bolg'a tugasa, zaxiradan avtomatik olinadi.", boostUndo: '5 ta ortga qaytarish', boostHam: "3 ta bolg'a",
    vipPerk: 'VIP imtiyozi', vipPerkD: "+2 ortga qaytarish, +1 bolg'a, olmos ×1.5", packT: '👑 Qirollik plitkalari', packD: "+10 ortga qaytarish, +5 bolg'a, +200 olmos",
    skinN: { classic: 'Klassik', ocean: 'Okean', candy: 'Konfet', forest: "O'rmon", neon: 'Neon', gold: 'Oltin', galaxy: 'Galaktika', royal: 'Qirollik' },
    swipe: '👆 Barmoq bilan suring',
    rulesList: [
      ['👆', 'Surish', "Barmoq bilan yuqoriga, pastga, chapga yoki o'ngga suring — hamma plitkalar shu tomonga siljiydi."],
      ['➕', 'Birlashish', "Bir xil sonli ikki plitka to'qnashsa, bitta bo'lib qo'shiladi: 2+2=4, 4+4=8 ... Har birlashishda shu son ochkoga qo'shiladi."],
      ['🎯', 'Maqsad', "2048 plitkasini yig'ing! Keyin ham davom etib, rekordni oshirishingiz mumkin."],
      ['↩️', 'Ortga', "Oxirgi yurishni bekor qiladi. Har o'yinda 3 ta (VIP — 5 ta)."],
      ['🔨', "Bolg'a", "Bitta plitkani olib tashlaydi — tiqilib qolganda qutqaradi. Har o'yinda 1 ta (VIP — 2 ta)."],
      ['🏆', 'Reyting', "4×4 klassik rejimdagi eng yaxshi natija reytingga yoziladi. Har 1000 ochko — 1 💎, 2048 ga yetsangiz +5 💎."],
    ],
  },
  ru: {
    name: '2048', tag: 'Соединяйте одинаковые числа и доберитесь до 2048!', play: '▶ Играть', cont: '▶ Продолжить', newGame: '🔄 Новая игра',
    best: 'Рекорд', games: 'Игры', maxTile: 'Лучшая плитка', score: 'Счёт', bestS: 'Рекорд', undo: 'Отмена', hammer: 'Молоток', restart: 'Заново',
    modes: { classic: '4×4 Классика', big: '5×5 Большое', small: '3×3 Мини' }, modeNote: { classic: 'Идёт в рейтинг', big: 'Больше места — долгая игра', small: 'Очень сложно — быстрая игра' },
    hammerHint: '🔨 Нажмите на плитку, чтобы убрать её', cancel: 'Отмена', reached: '🎉 2048!', reachedSub: 'Отлично! Продолжайте и побейте рекорд', keepOn: '▶ Продолжить',
    stuckT: 'Ходов нет', stuckSub: 'Отмените ход или уберите плитку молотком', finish: 'Закончить игру',
    overT: 'Игра окончена', record: '🏆 Новый рекорд!', again: '🔁 Ещё раз', toMenu: 'В меню', reward: 'Награда', moves: 'Ходы', restartQ: 'Начать новую игру? Текущий результат сохранится.',
    shop: 'Магазин', look: 'Оформление', rules: 'Правила', skins: 'Плитки', boosts: 'Усилители', stars: '⭐ Наборы', using: 'Выбрано', use: 'Выбрать', owned: 'Есть',
    tierStd: 'Стандарт', tierMed: 'Средний', invN: 'В запасе: отмен {u}, молотков {h}', boostAbout: 'Когда отмены или молотки в игре закончатся, они возьмутся из запаса.', boostUndo: '5 отмен', boostHam: '3 молотка',
    vipPerk: 'Бонус VIP', vipPerkD: '+2 отмены, +1 молоток, алмазы ×1.5', packT: '👑 Королевские плитки', packD: '+10 отмен, +5 молотков, +200 алмазов',
    skinN: { classic: 'Классика', ocean: 'Океан', candy: 'Конфеты', forest: 'Лес', neon: 'Неон', gold: 'Золото', galaxy: 'Галактика', royal: 'Королевские' },
    swipe: '👆 Проводите пальцем',
    rulesList: [
      ['👆', 'Свайп', 'Проведите пальцем вверх, вниз, влево или вправо — все плитки сдвинутся в эту сторону.'],
      ['➕', 'Слияние', 'Две плитки с одинаковым числом сливаются в одну: 2+2=4, 4+4=8 ... Число новой плитки прибавляется к счёту.'],
      ['🎯', 'Цель', 'Соберите плитку 2048! Можно продолжать и дальше, чтобы побить рекорд.'],
      ['↩️', 'Отмена', 'Отменяет последний ход. 3 за игру (VIP — 5).'],
      ['🔨', 'Молоток', 'Убирает одну плитку — спасает, когда ходов нет. 1 за игру (VIP — 2).'],
      ['🏆', 'Рейтинг', 'В рейтинг идёт лучший результат в классике 4×4. За каждые 1000 очков — 1 💎, за 2048 — ещё +5 💎.'],
    ],
  },
  en: {
    name: '2048', tag: 'Merge matching numbers and reach 2048!', play: '▶ Play', cont: '▶ Continue', newGame: '🔄 New game',
    best: 'Best', games: 'Games', maxTile: 'Best tile', score: 'Score', bestS: 'Best', undo: 'Undo', hammer: 'Hammer', restart: 'Restart',
    modes: { classic: '4×4 Classic', big: '5×5 Big', small: '3×3 Mini' }, modeNote: { classic: 'Counts for the leaderboard', big: 'More room — a long game', small: 'Very hard — a quick game' },
    hammerHint: '🔨 Tap a tile to remove it', cancel: 'Cancel', reached: '🎉 2048!', reachedSub: 'Great! Keep going to beat your record', keepOn: '▶ Keep going',
    stuckT: 'No moves left', stuckSub: 'Undo a move or smash a tile with the hammer', finish: 'End game',
    overT: 'Game over', record: '🏆 New record!', again: '🔁 Play again', toMenu: 'Menu', reward: 'Reward', moves: 'Moves', restartQ: 'Start a new game? Your current result will be saved.',
    shop: 'Shop', look: 'Look', rules: 'Rules', skins: 'Tiles', boosts: 'Boosters', stars: '⭐ Packs', using: 'Selected', use: 'Select', owned: 'Owned',
    tierStd: 'Standard', tierMed: 'Medium', invN: 'In stock: {u} undos, {h} hammers', boostAbout: 'When your in-game undos or hammers run out, they are taken from stock automatically.', boostUndo: '5 undos', boostHam: '3 hammers',
    vipPerk: 'VIP perk', vipPerkD: '+2 undos, +1 hammer, diamonds ×1.5', packT: '👑 Royal tiles', packD: '+10 undos, +5 hammers, +200 diamonds',
    skinN: { classic: 'Classic', ocean: 'Ocean', candy: 'Candy', forest: 'Forest', neon: 'Neon', gold: 'Gold', galaxy: 'Galaxy', royal: 'Royal' },
    swipe: '👆 Swipe to move',
    rulesList: [
      ['👆', 'Swipe', 'Swipe up, down, left or right — every tile slides that way.'],
      ['➕', 'Merge', 'Two tiles with the same number merge into one: 2+2=4, 4+4=8 ... The new number is added to your score.'],
      ['🎯', 'Goal', 'Build the 2048 tile! You can keep going afterwards to beat your record.'],
      ['↩️', 'Undo', 'Takes back your last move. 3 per game (VIP — 5).'],
      ['🔨', 'Hammer', 'Removes one tile — a lifesaver when you are stuck. 1 per game (VIP — 2).'],
      ['🏆', 'Rating', 'Your best classic 4×4 score goes to the leaderboard. Every 1000 points — 1 💎, reaching 2048 — +5 💎.'],
    ],
  },
  kk: {
    tag: 'Бірдей сандарды біріктіріп, 2048-ге жетіңіз!', play: '▶ Ойнау', cont: '▶ Жалғастыру', newGame: '🔄 Жаңа ойын', best: 'Рекорд', games: 'Ойындар', maxTile: 'Ең үлкен плитка', score: 'Ұпай', bestS: 'Рекорд',
    undo: 'Кері қайтару', hammer: 'Балға', restart: 'Қайтадан', modes: { classic: '4×4 Классика', big: '5×5 Үлкен', small: '3×3 Мини' }, hammerHint: '🔨 Алып тастау үшін плитканы басыңыз', cancel: 'Бас тарту',
    reachedSub: 'Керемет! Жалғастырып, рекордты жаңартыңыз', keepOn: '▶ Жалғастыру', stuckT: 'Жүріс қалмады', stuckSub: 'Жүрісті кері қайтарыңыз немесе балғамен плитканы алып тастаңыз', finish: 'Ойынды аяқтау',
    overT: 'Ойын аяқталды', record: '🏆 Жаңа рекорд!', again: '🔁 Тағы ойнау', toMenu: 'Мәзірге', reward: 'Сыйлық', moves: 'Жүрістер', shop: 'Дүкен', look: 'Безендіру', rules: 'Ережелер', skins: 'Плиткалар', boosts: 'Күшейткіштер', using: 'Таңдалған', use: 'Таңдау', owned: 'Бар', swipe: '👆 Саусақпен сырғытыңыз',
  },
  ky: {
    tag: 'Бирдей сандарды бириктирип, 2048ге жетиңиз!', play: '▶ Ойноо', cont: '▶ Улантуу', newGame: '🔄 Жаңы оюн', best: 'Рекорд', games: 'Оюндар', maxTile: 'Эң чоң плитка', score: 'Упай', bestS: 'Рекорд',
    undo: 'Артка', hammer: 'Балка', restart: 'Кайрадан', modes: { classic: '4×4 Классика', big: '5×5 Чоң', small: '3×3 Мини' }, hammerHint: '🔨 Алып салуу үчүн плитканы басыңыз', cancel: 'Жокко чыгаруу',
    reachedSub: 'Сонун! Улантып, рекордду жаңылаңыз', keepOn: '▶ Улантуу', stuckT: 'Жүрүш калбады', stuckSub: 'Жүрүштү артка кайтарыңыз же балка менен плитканы алып салыңыз', finish: 'Оюнду бүтүрүү',
    overT: 'Оюн бүттү', record: '🏆 Жаңы рекорд!', again: '🔁 Дагы ойноо', toMenu: 'Менюга', reward: 'Сыйлык', moves: 'Жүрүштөр', shop: 'Дүкөн', look: 'Көрүнүш', rules: 'Эрежелер', skins: 'Плиткалар', boosts: 'Күчөткүчтөр', using: 'Тандалган', use: 'Тандоо', owned: 'Бар', swipe: '👆 Манжа менен жылдырыңыз',
  },
  tg: {
    tag: 'Рақамҳои якхеларо якҷоя карда, ба 2048 расед!', play: '▶ Бозӣ', cont: '▶ Идома', newGame: '🔄 Бозии нав', best: 'Рекорд', games: 'Бозиҳо', maxTile: 'Плиткаи калонтарин', score: 'Хол', bestS: 'Рекорд',
    undo: 'Бозгашт', hammer: 'Болға', restart: 'Аз нав', modes: { classic: '4×4 Классикӣ', big: '5×5 Калон', small: '3×3 Мини' }, hammerHint: '🔨 Барои тоза кардан плиткаро пахш кунед', cancel: 'Бекор',
    reachedSub: 'Офарин! Идома диҳед ва рекордро шиканед', keepOn: '▶ Идома', stuckT: 'Гардиш намонд', stuckSub: 'Гардишро баргардонед ё бо болға плиткаро тоза кунед', finish: 'Бозиро тамом кардан',
    overT: 'Бозӣ тамом шуд', record: '🏆 Рекорди нав!', again: '🔁 Боз бозӣ', toMenu: 'Ба меню', reward: 'Мукофот', moves: 'Гардишҳо', shop: 'Мағоза', look: 'Намуд', rules: 'Қоидаҳо', skins: 'Плиткаҳо', boosts: 'Тақвиятдиҳандаҳо', using: 'Интихобшуда', use: 'Интихоб', owned: 'Дорад', swipe: '👆 Бо ангушт ҳаракат диҳед',
  },
};
function T(key, vars) {
  const l = C.getLang();
  const pick = (d) => key.split('.').reduce((o, k) => (o ? o[k] : undefined), d);
  let s = pick(L[l]) ?? pick(['kk', 'ky', 'tg'].includes(l) ? L.ru : L.en) ?? pick(L.en) ?? key;
  if (vars && typeof s === 'string') for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}
export const tfT = (k, v) => T(k, v);
const st = () => C.S.g2048;
const prof = () => C.S.me?.g2048 || { best: 0, games: 0, maxTile: 0, skin: 'classic', inv: {} };

export function init(ctx) {
  C = ctx;
  C.S.g2048 = { view: 'home', game: null, mode: 'classic', sent: 0, acked: 0, over: null, shopTab: 'skins', hammer: false, wonSeen: false, pop: null, best: 0 };
  // klaviatura (kompyuterda) va barmoq bilan surish
  document.addEventListener('keydown', (e) => {
    if (!active()) return;
    const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }[e.key];
    if (k) { e.preventDefault(); move(k); }
  });
  let sx = 0, sy = 0, on = false;
  document.addEventListener('touchstart', (e) => { if (!active() || st().hammer) return; const t = e.touches[0]; sx = t.clientX; sy = t.clientY; on = true; }, { passive: true });
  document.addEventListener('touchmove', (e) => { if (active() && on) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchend', (e) => {
    if (!on) return; on = false;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });
  // sichqoncha bilan surish (kompyuter)
  let mx = null;
  document.addEventListener('pointerdown', (e) => { if (active() && e.pointerType === 'mouse' && e.target.closest?.('.tfboard')) mx = [e.clientX, e.clientY]; });
  document.addEventListener('pointerup', (e) => {
    if (!mx) return; const dx = e.clientX - mx[0], dy = e.clientY - mx[1]; mx = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });
}
export const active = () => C.S.screen === 'g2048' && st().view === 'game' && !!st().game;

function move(dir) {
  const s = st(), g = s.game;
  if (!g || g.phase !== 'play' || s.hammer) return;
  const res = g.move(dir);
  if (!res.moved) { C.haptic('light'); return; }
  s.sent++;
  C.send({ t: 'tfMove', dir, seq: s.sent });
  if (res.gained) { s.pop = { n: res.gained, at: Date.now(), k: s.sent }; C.sfx(res.gained >= 128 ? 'win' : 'step'); C.haptic(res.gained >= 256 ? 'medium' : 'light'); } else C.sfx('turn');
  if (res.reached) { s.reachedAt = Date.now(); C.sfx('win'); C.notify?.('success'); }
  C.render();
  // birlashib ketgan plitkalarni animatsiyadan keyin olib tashlash
  clearTimeout(s.cleanT); s.cleanT = setTimeout(() => { if (s.game) { s.game.last = { ...s.game.last, dead: [] }; C.render(); } }, 140);
}

export function onMsg(m) {
  const s = st();
  if (m.t === 'tfState') {
    if (m.seq != null) s.acked = Math.max(s.acked, m.seq);
    if (!m.state) { s.game = null; if (s.view === 'game') s.view = 'home'; return C.render(); }
    if (s.acked >= s.sent || !s.game) {
      const local = s.game;
      const same = local && local.score === m.state.score && local.moves === m.state.moves && JSON.stringify(local.cells) === JSON.stringify(m.state.cells);
      if (!same) s.game = Game2048.from(m.state);
      else Object.assign(local, { undos: m.state.undos, hammers: m.state.hammers, phase: m.state.phase, won: m.state.won });
      s.best = m.state.best || 0; s.mode = m.state.mode || s.mode;
      if (m.state.won) s.wonSeen = s.wonSeen || !s.reachedAt;
    }
    const r = m.res;
    if (r?.undo) { C.sfx('turn'); C.haptic('medium'); }
    if (r?.hammer != null) { s.hammer = false; C.sfx('splash'); C.haptic('heavy'); clearTimeout(s.cleanT); s.cleanT = setTimeout(() => { if (s.game) { s.game.last = { ...s.game.last, dead: [] }; C.render(); } }, 380); }
  } else if (m.t === 'tfOver') { s.over = m.rewards; s.view = 'over'; s.game = null; C.sfx(m.rewards.record || m.rewards.won ? 'win' : 'lose'); }
  else if (m.t === 'tfBought') { C.toast('✅'); C.notify(); }
  else return;
  C.render();
}

// ---------------- chizish ----------------
const skinOf = (id) => SKINS[id] || SKINS.classic;
function tileStyle(v, sk) {
  const k = Math.log2(v) - 1;
  const bg = k < sk.cols.length ? sk.cols[k] : sk.big;
  const fg = k < sk.dark ? sk.ink : sk.light;
  const glow = sk.glow ? `;box-shadow:0 0 ${Math.min(22, 6 + k * 2)}px ${bg}` : k >= 6 ? `;box-shadow:0 0 ${(k - 5) * 5}px rgba(255,220,120,.55)` : '';
  return `background:${bg};color:${fg}${glow}`;
}
function boardHtml(g, skinId, { mini = false } = {}) {
  const n = g.n, sk = skinOf(skinId);
  let cells = '';
  for (let i = 0; i < n * n; i++) cells += `<i class="tfcell" style="--r:${Math.floor(i / n)};--c:${i % n};background:${sk.cell}"></i>`;
  const last = g.last || { dead: [], born: [], merged: [] };
  const born = new Set(last.born || []), merged = new Set(last.merged || []);
  let tiles = '';
  const put = (t, i, cls = '') => {
    const r = Math.floor(i / n), c = i % n;
    const digits = String(t.v).length;
    tiles += `<div class="tft d${digits} ${cls} ${born.has(t.id) ? 'nw' : ''} ${merged.has(t.id) ? 'mg' : ''} ${sk.shine && t.v >= 128 ? 'sh' : ''}" data-k="t${t.id}" ${!mini ? `data-tf="tile" data-i="${i}"` : ''} style="--r:${r};--c:${c};${tileStyle(t.v, sk)}"><b>${t.v}</b></div>`;
  };
  for (const d of last.dead || []) put(d, d.to, d.smash ? 'dead smash' : 'dead');
  g.cells.forEach((t, i) => { if (t) put(t, i); });
  return `<div class="tfboard ${mini ? 'mini' : ''} tfs-${skinId}" style="--n:${n};background:${sk.board}">${cells}${tiles}</div>`;
}
export function demoBoard(skinId, n = 4, vals = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 0, 4, 2, 0, 8]) {
  return boardHtml({ n, cells: Array(n * n).fill(null).map((_, i) => (vals[i] ? { id: i + 1, v: vals[i] } : null)), last: null }, skinId, { mini: true });
}

export function view() {
  const s = st();
  if (s.view === 'game' && s.game) return gameView();
  if (s.view === 'over' && s.over) return overView();
  if (s.view === 'shop') return shopView();
  if (s.view === 'rules') return rulesView();
  return homeView();
}
function homeView() {
  const p = prof(), s = st();
  const going = s.game && s.game.moves > 0;
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-tf="toGames" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">${T('name')}</h1>${C.langBtn()}</div>
    <div class="pad"><div class="pkhero hero-2048"><div class="tfhero">${demoBoard(p.skin, 4, [2, 4, 8, 16, 0, 32, 64, 0, 128, 0, 256, 512, 2048, 1024, 0, 4])}</div><div class="sht">${T('name')}</div><div class="shs">${T('tag')}</div></div></div>
    <div class="pad"><div class="sstats"><div><b>👑 ${C.fmt(p.best)}</b><span>${T('best')}</span></div><div><b>${p.maxTile || '—'}</b><span>${T('maxTile')}</span></div><div><b>${p.games}</b><span>${T('games')}</span></div></div></div>
    <div class="pad" style="margin-top:12px"><div class="tfmodes">${['classic', 'big', 'small'].map((k) => `<button class="tfmode ${s.mode === k ? 'on' : ''}" data-tf="mode" data-m="${k}"><b>${T('modes.' + k)}</b><span>${T('modeNote.' + k)}</span></button>`).join('')}</div></div>
    <div class="pad col" style="gap:10px;margin-top:12px">
      ${going ? `<button class="btn gold" style="height:56px;font-size:17px" data-tf="resume">${T('cont')} · ${C.fmt(s.game.score)}</button><button class="btn" data-tf="start">${T('newGame')}</button>` : `<button class="btn gold" style="height:56px;font-size:17px" data-tf="start">${T('play')}</button>`}
    </div>
    <div class="pad" style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
      <button class="archive-btn col" style="gap:4px;padding:10px" data-tf="shop"><span style="font-size:22px">🛒</span><b style="font-size:12px">${T('shop')}</b></button>
      <button class="archive-btn col" style="gap:4px;padding:10px" data-act="lookOpen" data-game="g2048"><span style="font-size:22px">🎨</span><b style="font-size:12px">${T('look')}</b></button>
      <button class="archive-btn col" style="gap:4px;padding:10px" data-tf="rules"><span style="font-size:22px">📘</span><b style="font-size:12px">${T('rules')}</b></button>
    </div>
    <div style="flex:1;min-height:20px"></div></div>`;
}
function gameView() {
  const s = st(), g = s.game, p = prof();
  const scene = C.S.me?.scenes?.g2048 || 'classic';
  const best = Math.max(s.best || 0, s.mode === 'classic' ? g.score : 0);
  const pop = s.pop && Date.now() - s.pop.at < 700 ? `<i class="tfpop" data-k="pop${s.pop.k}">+${s.pop.n}</i>` : '';
  const undoN = g.undos + (p.inv?.undo || 0), hamN = g.hammers + (p.inv?.hammer || 0);
  const reached = s.reachedAt && !s.wonSeen ? `<div data-k="tfwin" class="overlay center-modal"><div class="sheet tfwin" style="text-align:center;align-items:center"><div class="tfwinbig">2048</div><b style="font-size:20px">${T('reached')}</b><div class="muted">${T('reachedSub')}</div>
      ${C.storyBtn('g2048', 'score', g.score)}<button class="btn gold" data-tf="keepOn">${T('keepOn')}</button></div></div>` : '';
  const stuck = g.phase === 'over' ? `<div data-k="tfstuck" class="overlay center-modal"><div class="sheet" style="text-align:center;align-items:center"><div style="font-size:44px">🧩</div><b style="font-size:19px">${T('stuckT')}</b><div class="muted" style="font-size:13px">${T('stuckSub')}</div>
      <div class="row" style="gap:8px;width:100%"><button class="btn gold grow" data-tf="undo" ${undoN ? '' : 'disabled'}>↩ ${T('undo')} · ${undoN}</button><button class="btn gold grow" data-tf="hammer" ${hamN ? '' : 'disabled'}>🔨 ${hamN}</button></div>
      <button class="btn ghost" data-tf="finish">${T('finish')}</button></div></div>` : '';
  return `<div class="screen tfscreen scene-${scene} ${s.hammer ? 'hammering' : ''}">${C.sceneFx(scene)}
    <div class="tftop"><button class="icon-btn glass" data-tf="home" aria-label="back">${C.ICON.back}</button>
      <div class="tflogo">2048<span>${T('modes.' + s.mode)}</span></div>
      <div class="tfbox"><span>${T('score')}</span><b>${C.fmt(g.score)}</b>${pop}</div><div class="tfbox"><span>${T('bestS')}</span><b>${C.fmt(best)}</b></div></div>
    <div class="tftools">
      <button class="mttool" data-tf="undo">↩<b>${undoN}</b><span>${T('undo')}</span></button>
      <button class="mttool ${s.hammer ? 'on' : ''}" data-tf="hammer">🔨<b>${hamN}</b><span>${T('hammer')}</span></button>
      <button class="mttool" data-tf="restart">🔄<span>${T('restart')}</span></button></div>
    ${s.hammer ? `<div class="tfhammer"><span>${T('hammerHint')}</span><button data-tf="hammerOff">${T('cancel')}</button></div>` : `<div class="tfswipe">${g.moves < 3 ? T('swipe') : ''}</div>`}
    <div class="tfwrap">${boardHtml(g, p.skin)}</div>
    <div style="height:12px"></div>${reached}${stuck}</div>`;
}
function overView() {
  const o = st().over;
  return `<div class="screen">
    <div class="pad sres ${o.won || o.record ? 'win' : 'lose'}"><div class="sresi">${o.won ? '🏆' : o.record ? '🥇' : '🧩'}</div><h1>${o.record ? T('record') : o.won ? T('reached') : T('overT')}</h1><div class="blscore big">${C.fmt(o.score)}</div></div>
    <div class="pad"><div class="sstats"><div><b style="color:var(--gold)">+${o.diamonds} 💎</b><span>${T('reward')}</span></div><div><b>${o.maxTile}</b><span>${T('maxTile')}</span></div><div><b>👑 ${C.fmt(o.best)}</b><span>${T('best')}</span></div></div></div>
    <div class="pad" style="margin-top:10px;text-align:center" class="muted"><span class="muted" style="font-size:12px">${T('modes.' + o.mode)} · ${T('moves')}: ${o.moves}</span></div>
    <div style="flex:1;min-height:12px"></div>
    <div class="pad col" style="gap:10px;padding-bottom:16px">${o.score > 0 ? C.storyBtn('g2048', 'score', o.score) : ''}<button class="btn gold" data-tf="start">${T('again')}</button><button class="btn" data-tf="home">${T('toMenu')}</button></div></div>`;
}
function rulesView() {
  return `<div class="screen"><div class="top-bar"><button class="icon-btn" data-tf="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">📘 ${T('name')} — ${T('rules')}</h1></div>
    <div class="pad col" style="gap:10px;margin-top:6px">${(T('rulesList') || []).map(([i, h, txt]) => `<div class="guide-card"><span>${i}</span><div><b>${h}</b><div>${txt}</div></div></div>`).join('')}</div><div style="flex:1;min-height:20px"></div></div>`;
}
export function shopBody() {
  const s = st(), me = C.S.me, p = prof();
  const cat = C.S.partyCat?.g2048 || { skins: [], boosts: [] };
  const tabs = [['skins', T('skins')], ['boosts', T('boosts')], ['stars', T('stars')]];
  let body = '';
  if (s.shopTab === 'skins') {
    body = [['std', T('tierStd')], ['med', T('tierMed')], ['vip', '👑 VIP'], ['stars', '⭐ Stars']].map(([tier, label]) => {
      const items = cat.skins.filter((x) => x.tier === tier);
      if (!items.length) return '';
      return `<div class="tierh">${label}</div>` + items.map((it) => {
        const owned = (!it.price && !it.vip && !it.stars) || (it.vip && me.vip) || (p.skins || []).includes(it.id);
        const btn = p.skin === it.id ? `<span class="btn sm inuse" style="width:auto">${T('using')}</span>`
          : owned ? `<button class="btn sm" style="width:auto" data-tf="use" data-kind="skin" data-id="${it.id}">${T('use')}</button>`
            : it.vip ? `<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="g2048">👑 VIP</button>`
              : it.stars ? `<button class="btn sm" style="width:auto" data-tf="shopTab" data-tab="stars">⭐ Stars</button>`
                : `<button class="btn sm gold" style="width:auto" data-tf="buy" data-kind="skin" data-id="${it.id}" ${me.diamonds < it.price ? 'disabled' : ''}>💎 ${it.price}</button>`;
        return `<div class="sitem"><div class="pv pkpv">${demoBoard(it.id, 2, [2, 8, 64, 2048])}</div><div class="grow"><b>${T('skinN.' + it.id)}</b>${it.vip ? ' <span class="badge-vip">VIP</span>' : ''}<div class="muted" style="font-size:12px">${owned ? T('owned') : it.price ? '💎 ' + it.price : it.vip ? 'VIP' : '⭐'}</div></div>${btn}</div>`;
      }).join('');
    }).join('');
  } else if (s.shopTab === 'boosts') {
    body = `<div class="pnote">↩🔨 ${T('boostAbout')}<br><b>${T('invN', { u: p.inv?.undo || 0, h: p.inv?.hammer || 0 })}</b></div>`
      + cat.boosts.map((b) => `<div class="sitem"><div class="pv pkpv"><span class="bigemo">${b.key === 'undo' ? '↩️' : '🔨'}</span><span class="bxn">×${b.n}</span></div><div class="grow"><b>${b.key === 'undo' ? T('boostUndo') : T('boostHam')}</b><div class="muted" style="font-size:12px">💎 ${b.price}</div></div><button class="btn sm gold" style="width:auto" data-tf="buy" data-kind="boost" data-id="${b.id}" ${me.diamonds < b.price ? 'disabled' : ''}>💎 ${b.price}</button></div>`).join('')
      + `<div class="sitem vipperk"><div class="pv pkpv"><span class="bigemo">👑</span></div><div class="grow"><b>${T('vipPerk')}</b><div class="muted" style="font-size:12px">${T('vipPerkD')}</div></div>${me.vip ? '<span class="btn sm inuse" style="width:auto">✓</span>' : '<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="g2048">👑 VIP</button>'}</div>`;
  } else {
    const pk = (C.S.packs || []).find((x) => x.id === 'tf_royal');
    body = (pk ? `<div class="sitem admiral"><div class="pv pkpv">${demoBoard('royal', 2, [2, 8, 64, 2048])}</div><div class="grow"><b>${T('packT')}</b><div class="muted" style="font-size:12px">${T('packD')}</div></div><button class="btn sm gold" style="width:auto" data-vip="tf_royal">⭐ ${pk.stars}</button></div>` : '') + `<div style="margin-top:6px">${C.gemsHtml()}</div>`;
  }
  return `<div class="chips">${tabs.map(([k, l]) => `<button class="chip ${s.shopTab === k ? 'on' : ''}" data-tf="shopTab" data-tab="${k}">${l}</button>`).join('')}</div><div class="col" style="gap:10px;margin-top:12px">${body}</div>`;
}
function shopView() {
  return `<div class="screen"><div class="top-bar"><button class="icon-btn" data-tf="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">🛒 ${T('shop')} · 2048</h1>${C.diamondPill()}</div>
    <div class="pad" style="margin-top:6px">${shopBody()}</div><div style="flex:1;min-height:20px"></div></div>`;
}
export const vipPreview = () => ['gold', 'galaxy'].map((k) => demoBoard(k, 2, [16, 128, 1024, 2048])).join('');

export function click(d) {
  const s = st();
  switch (d.tf) {
    case 'toGames': C.S.screen = 'games'; return C.render();
    case 'home': s.view = 'home'; s.hammer = false; return C.render();
    case 'mode': s.mode = d.m; C.haptic('light'); return C.render();
    case 'start': s.view = 'game'; s.over = null; s.game = null; s.sent = 0; s.acked = 0; s.hammer = false; s.reachedAt = 0; s.wonSeen = false; C.haptic('medium'); C.send({ t: 'tfStart', mode: s.mode }); return C.render();
    case 'resume': s.view = 'game'; C.send({ t: 'tfResume' }); return C.render();
    case 'restart': return C.ask ? C.ask(T('restartQ'), () => click({ tf: 'start' })) : click({ tf: 'start' });
    case 'keepOn': s.wonSeen = true; return C.render();
    case 'finish': return C.send({ t: 'tfEnd' });
    case 'undo': {
      const g = s.game; if (!g) return;
      if (g.undos + (prof().inv?.undo || 0) <= 0) { C.toast('↩ 0', true); return; }
      s.sent++; s.hammer = false; C.haptic(); return C.send({ t: 'tfUndo', seq: s.sent });
    }
    case 'hammer': {
      const g = s.game; if (!g) return;
      if (g.hammers + (prof().inv?.hammer || 0) <= 0) { C.toast('🔨 0', true); return; }
      if (g.phase === 'over') g.phase = 'play'; // tanlash uchun oynani yopamiz
      s.hammer = !s.hammer; C.haptic('light'); return C.render();
    }
    case 'hammerOff': s.hammer = false; if (s.game && !s.game.canMove()) s.game.phase = 'over'; return C.render();
    case 'tile': {
      if (!s.hammer || !s.game) return;
      const i = Number(d.i);
      s.hammer = false; s.sent++;
      C.send({ t: 'tfHammer', i, seq: s.sent });
      return C.render();
    }
    case 'shop': s.view = 'shop'; return C.render();
    case 'rules': s.view = 'rules'; return C.render();
    case 'shopTab': s.shopTab = d.tab; return C.render();
    case 'buy': return C.send({ t: 'tfBuy', kind: d.kind, id: d.id });
    case 'use': return C.send({ t: 'tfUse', kind: d.kind, id: d.id });
    default: return undefined;
  }
}
export function backTarget() {
  const s = st();
  if (C.S.screen !== 'g2048') return null;
  if (s.view !== 'home') return () => click({ tf: 'home' });
  return () => { C.S.screen = 'games'; C.render(); };
}
