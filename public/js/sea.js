// Dengiz Jangi+ — klient: o'yinlar markazi, dengiz jangi ekranlari, do'kon.
// Server hamma narsani hisoblaydi; bu yerda faqat chizish va tugmalar.

import { G2 } from './games2.js';
import { buyBtns, priceLine, GI } from './price.js';

const N = 10;
const FLEET = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];
const LETTERS = 'ABCDEFGHIJ';
let C = null; // app.js beradigan yordamchilar

// ---------------- tarjimalar ----------------
const L = {
  uz: {
    games: "Boshqa o'yinlar", gamesSub: "Olmos va VIP barcha o'yinlarda umumiy 💎👑", soon: 'Tez kunda', play: "O'ynash", isNew: 'YANGI', current: 'Hozirgi',
    tycoonSub: "Joylarni sotib oling, ijara yig'ing, raqiblarni bankrot qiling", seaSub: '1 ga 1 dengiz jangi: bomba, radar va torpeda bilan',
    allGames: "Barcha o'yinlar", onlineGames: "Onlayn o'yinlar", onlineSub: "Do'stlar bilan, guruhda yoki tasodifiy raqiblar bilan", soloGames: "Yakka o'yinlar", soloSub: "O'zing uchun — istalgan payt, internet sekin bo'lsa ham",
    matchName: "Animal Match", matchSub: "Bir xil rasmlarni ulang — 7 bosqich",
    tfSub: "Sonlarni birlashtiring va 2048 ga yeting", sdName: "Sudoku", sdSub: "Miya uchun klassik jumboq — 4 daraja",
    blastName: "Blok Master", blastSub: "Kubiklarni joylang — qator va ustunlarni o'chiring",
    boomName: 'Portla!', caravanName: 'Ludo 2', durakName: 'Durak',
    boomSub: "Portlovchi kartalar — 2–5 kishilik kulgili o'yin", caravanSub: "Klassik Ludo: 4 ta donangni uyga birinchi olib kel", durakSub: "Hammaga tanish karta o'yini — Durak",
    sea: 'Dengiz Jangi+', seaTag: "Flotingizni joylang, raqib kemalarini toping va cho'ktiring!",
    vsBot: '🤖 Bot bilan', vsBotSub: 'Mashq va test uchun — darhol boshlanadi', easy: 'Oson', normal: "O'rta", hard: 'Qiyin',
    quick: '⚡ Tezkor o\'yin', quickSub: "Onlayn raqib (10 soniyada topilmasa — bot)", friend: "👥 Do'st bilan", friendSub: 'Xona oching, havolani yuboring', byCode: '🔑 Kod bilan',
    shop: "Do'kon", rules: 'Qoidalar', rating: 'Reyting', wins: "G'alaba", gamesN: "O'yinlar", botWins: 'Botni yutish', myPowers: 'Kuchlaringiz',
    searching: 'Raqib qidirilmoqda…', cancel: 'Bekor', room: 'Xona', roomCode: 'XONA KODI', copy: 'Nusxalash', shareTg: 'Telegramda ulashish', waiting: "Do'stingiz kutilmoqda…",
    start: 'Boshlash', addBot: "Bot qo'shish", host: 'Xona egasi', leave: 'Chiqish', enterCode: 'Xona kodi', join: "Qo'shilish",
    place: 'Flotni joylang', placeHint: "Kemani bosing, keyin yangi joyni bosing. «Burish» — tanlangan kemani aylantiradi.", shuffle: '🔀 Aralashtirish', rotate: '⟳ Burish', ready: '✅ Tayyor',
    waitingEnemy: 'Raqib flotini joylamoqda…', youReady: 'Siz tayyorsiz', cantPlace: "Bu yerga sig'maydi — kemalar bir-biriga tegmasligi kerak",
    yourTurn: '🎯 Sizning navbatingiz — o\'q uzing!', enemyTurn: '⏳ Raqib nishonga olmoqda…', enemySea: 'Raqib dengizi', mySea: 'Sizning flotingiz', sec: 's',
    hitAgain: '💥 Tegdi! Yana oting', miss: '🌊 Xato', sunk: "☠️ Kema cho'kdi! Yana oting", eHit: '💥 Raqib kemangizga tegdi', eMiss: '🌊 Raqib xato qildi', eSunk: "☠️ Raqib kemangizni cho'ktirdi",
    radarFound: '📡 Radar: {n} ta kema katagi topildi', radarNone: "📡 Radar: bu hududda kema yo'q", eRadar: '📡 Raqib radar ishlatdi', bombed: '💣 Bomba portladi', torpedoed: '🚀 Torpeda yuborildi',
    pickTarget: 'Nishonni tanlang', bomb: 'Bomba', radar: 'Radar', torpedo: 'Torpeda', bombD: '2×2 maydonga zarba', radarD: "3×3 hududdagi kemalarni ko'rsatadi (navbat o'tmaydi)", torpedoD: 'Qator bo\'ylab birinchi kemagacha uchadi',
    powerHint: 'Kuch tanlandi: {p}. Raqib dengizidan nishonni bosing', torpedoHint: 'Torpeda uchun qatorni bosing',
    win: "G'alaba!", lose: "Mag'lubiyat", winSub: "Raqib floti to'liq cho'ktirildi ⚓", loseSub: "Flotingiz cho'kdi. Yana urinib ko'ring!", resignWin: 'Raqib taslim bo\'ldi', leftWin: "Raqib o'yindan chiqib ketdi",
    again: '🔁 Qayta o\'ynash', againWait: "Raqib ham «Qayta»ni bosishi kerak", againReady: 'Raqib qayta o\'ynashga tayyor!', toSea: 'Dengiz Jangi menyusi', accuracy: 'Aniqlik', shots: "O'qlar",
    resign: 'Taslim bo\'lish', resignQ: "Rostdan taslim bo'lasizmi? Bu mag'lubiyat hisoblanadi.", auto: 'avto', offline: 'oflayn', bot: 'bot',
    skins: 'Kemalar', powers: 'Kuchlar', stars: '⭐ Stars', owned: 'Sizda', use: 'Tanlash', using: 'Tanlangan', vipOnly: 'Faqat VIP', buy: 'Sotib olish', inStars: 'Stars to\'plami bilan',
    skin: { classic: 'Po\'lat', pirate: 'Qaroqchi', arctic: 'Muzyorar', desert: 'Sahro', neon: 'Neon', gold: 'Oltin', admiral: 'Admiral' },
    free: 'Bepul', perGame: "Bir o'yinda har kuchdan ko'pi bilan 2 marta. Har o'yinda 1 radar bepul, VIP'larga +1 bomba.",
    packsNote: "Olmoslar barcha o'yinlarda ishlaydi", admiral: "⚓ Admiral to'plami", admiralD: 'Admiral kemalari + 5 💣 + 5 📡 + 5 🚀',
    reward: 'Mukofot', ratingD: 'Reyting',
    rulesList: [
      ['🗺', 'Maydon', "10×10 dengiz. Har kimda 10 ta kema: 1×4, 2×3, 3×2, 4×1 katakli. Kemalar bir-biriga tegmaydi (burchak bilan ham)."],
      ['🎯', 'Otish', "Navbatingizda raqib dengizidagi katakni bosing. Tegsa — yana otasiz. Xato bo'lsa — navbat raqibga o'tadi."],
      ['☠️', 'Cho\'ktirish', "Kemaning hamma kataklariga tegsangiz, u cho'kadi va atrofi avtomatik belgilanadi (u yerda kema bo'lmaydi)."],
      ['💣', 'Bomba', '2×2 maydonga bir zarbada otadi.'],
      ['📡', 'Radar', "3×3 hududdagi kemalarni ko'rsatadi. Navbat o'tmaydi — keyin o'sha joyga otasiz."],
      ['🚀', 'Torpeda', "Tanlangan qatorning chap chetidan uchib, birinchi kemaga uriladi."],
      ['⏱', 'Vaqt', "Joylashtirishga 60 soniya, har yurishga 20 soniya. Vaqt tugasa — avtomatik otiladi."],
      ['🏆', 'G\'alaba', "Raqibning 10 ta kemasini birinchi bo'lib cho'ktirgan yutadi. Odamni yutsangiz — 15 💎 va reyting, botni — 4–10 💎."],
    ],
  },
  ru: {
    games: 'Другие игры', gamesSub: 'Алмазы и VIP общие для всех игр 💎👑', soon: 'Скоро', play: 'Играть', isNew: 'НОВОЕ', current: 'Текущая',
    tycoonSub: 'Скупайте места, собирайте аренду, разоряйте соперников', seaSub: 'Морской бой 1 на 1: бомбы, радар и торпеды',
    allGames: "Все игры", onlineGames: "Онлайн-игры", onlineSub: "С друзьями, в группе или со случайными соперниками", soloGames: "Одиночные игры", soloSub: "Для себя — в любое время",
    matchName: "Animal Match", matchSub: "Соединяйте одинаковые картинки — 7 уровней",
    tfSub: "Соединяйте числа и доберитесь до 2048", sdName: "Судоку", sdSub: "Классическая головоломка — 4 уровня",
    blastName: "Блок Мастер", blastSub: "Ставьте кубики — очищайте ряды и столбцы",
    boomName: 'Взрыв!', caravanName: 'Ludo 2', durakName: 'Дурак',
    boomSub: 'Взрывные карты — весёлая игра на 2–5 человек', caravanSub: 'Классическое Лудо: первым приведи 4 фишки домой', durakSub: 'Всем знакомая карточная игра — Дурак',
    sea: 'Морской бой+', seaTag: 'Расставьте флот, найдите и потопите корабли соперника!',
    vsBot: '🤖 С ботом', vsBotSub: 'Для тренировки и теста — сразу', easy: 'Легко', normal: 'Средне', hard: 'Сложно',
    quick: '⚡ Быстрая игра', quickSub: 'Онлайн-соперник (нет за 10 с — бот)', friend: '👥 С другом', friendSub: 'Создайте комнату и отправьте ссылку', byCode: '🔑 По коду',
    shop: 'Магазин', rules: 'Правила', rating: 'Рейтинг', wins: 'Победы', gamesN: 'Игры', botWins: 'Победы над ботом', myPowers: 'Ваши силы',
    searching: 'Ищем соперника…', cancel: 'Отмена', room: 'Комната', roomCode: 'КОД КОМНАТЫ', copy: 'Копировать', shareTg: 'Поделиться в Telegram', waiting: 'Ждём друга…',
    start: 'Начать', addBot: 'Добавить бота', host: 'Хозяин', leave: 'Выйти', enterCode: 'Код комнаты', join: 'Войти',
    place: 'Расставьте флот', placeHint: 'Нажмите на корабль, затем на новое место. «Повернуть» — вращает выбранный.', shuffle: '🔀 Перемешать', rotate: '⟳ Повернуть', ready: '✅ Готов',
    waitingEnemy: 'Соперник расставляет флот…', youReady: 'Вы готовы', cantPlace: 'Сюда не помещается — корабли не должны касаться',
    yourTurn: '🎯 Ваш ход — стреляйте!', enemyTurn: '⏳ Соперник целится…', enemySea: 'Море соперника', mySea: 'Ваш флот', sec: 'с',
    hitAgain: '💥 Попал! Стреляйте ещё', miss: '🌊 Мимо', sunk: '☠️ Корабль потоплен! Ещё выстрел', eHit: '💥 Соперник попал', eMiss: '🌊 Соперник промахнулся', eSunk: '☠️ Соперник потопил ваш корабль',
    radarFound: '📡 Радар: найдено клеток: {n}', radarNone: '📡 Радар: кораблей нет', eRadar: '📡 Соперник использовал радар', bombed: '💣 Бомба взорвалась', torpedoed: '🚀 Торпеда пущена',
    pickTarget: 'Выберите цель', bomb: 'Бомба', radar: 'Радар', torpedo: 'Торпеда', bombD: 'Удар по 2×2', radarD: 'Показывает корабли в 3×3 (ход не переходит)', torpedoD: 'Летит по ряду до первого корабля',
    powerHint: 'Выбрано: {p}. Нажмите цель в море соперника', torpedoHint: 'Нажмите ряд для торпеды',
    win: 'Победа!', lose: 'Поражение', winSub: 'Флот соперника потоплен ⚓', loseSub: 'Ваш флот потоплен. Попробуйте ещё!', resignWin: 'Соперник сдался', leftWin: 'Соперник вышел из игры',
    again: '🔁 Сыграть ещё', againWait: 'Соперник тоже должен нажать «Ещё»', againReady: 'Соперник готов сыграть ещё!', toSea: 'Меню морского боя', accuracy: 'Точность', shots: 'Выстрелы',
    resign: 'Сдаться', resignQ: 'Точно сдаться? Это засчитается как поражение.', auto: 'авто', offline: 'офлайн', bot: 'бот',
    skins: 'Корабли', powers: 'Силы', stars: '⭐ Stars', owned: 'Есть', use: 'Выбрать', using: 'Выбрано', vipOnly: 'Только VIP', buy: 'Купить', inStars: 'В наборе за Stars',
    skin: { classic: 'Сталь', pirate: 'Пиратский', arctic: 'Ледокол', desert: 'Пустыня', neon: 'Неон', gold: 'Золотой', admiral: 'Адмирал' },
    free: 'Бесплатно', perGame: 'Каждую силу — не более 2 раз за игру. 1 радар бесплатно в каждой игре, VIP +1 бомба.',
    packsNote: 'Алмазы работают во всех играх', admiral: '⚓ Набор адмирала', admiralD: 'Корабли адмирала + 5 💣 + 5 📡 + 5 🚀',
    reward: 'Награда', ratingD: 'Рейтинг',
    rulesList: [
      ['🗺', 'Поле', 'Море 10×10. У каждого 10 кораблей: 1×4, 2×3, 3×2, 4×1. Корабли не касаются друг друга (даже углами).'],
      ['🎯', 'Выстрел', 'В свой ход нажмите клетку в море соперника. Попали — стреляете ещё. Мимо — ход переходит.'],
      ['☠️', 'Потопить', 'Попали во все клетки корабля — он тонет, а клетки вокруг отмечаются автоматически.'],
      ['💣', 'Бомба', 'Бьёт сразу по площади 2×2.'],
      ['📡', 'Радар', 'Показывает корабли в зоне 3×3. Ход не переходит — потом стреляйте туда.'],
      ['🚀', 'Торпеда', 'Летит по выбранному ряду слева и бьёт в первый корабль.'],
      ['⏱', 'Время', '60 секунд на расстановку, 20 секунд на ход. Время вышло — выстрел автоматически.'],
      ['🏆', 'Победа', 'Кто первым потопит все 10 кораблей — победил. Победа над человеком — 15 💎 и рейтинг, над ботом — 4–10 💎.'],
    ],
  },
  en: {
    games: 'More games', gamesSub: 'Diamonds and VIP are shared across all games 💎👑', soon: 'Coming soon', play: 'Play', isNew: 'NEW', current: 'Current',
    tycoonSub: 'Buy places, collect rent, bankrupt your rivals', seaSub: '1v1 naval battle with bombs, radar and torpedoes',
    allGames: "All games", onlineGames: "Online games", onlineSub: "With friends, in groups or with random opponents", soloGames: "Solo games", soloSub: "Just for you — play any time",
    matchName: "Animal Match", matchSub: "Connect identical pictures — 7 levels",
    tfSub: "Merge numbers and reach 2048", sdName: "Sudoku", sdSub: "The classic brain puzzle — 4 levels",
    blastName: "Block Master", blastSub: "Place cubes — clear rows and columns",
    boomName: 'Boom!', caravanName: 'Ludo 2', durakName: 'Durak',
    boomSub: 'Exploding cards — a fun game for 2–5 players', caravanSub: 'Classic Ludo: be first to bring 4 pawns home', durakSub: 'The classic card game — Durak',
    sea: 'Sea Battle+', seaTag: 'Place your fleet, find and sink the enemy ships!',
    vsBot: '🤖 Vs bot', vsBotSub: 'For practice and testing — starts instantly', easy: 'Easy', normal: 'Medium', hard: 'Hard',
    quick: '⚡ Quick match', quickSub: 'Online rival (no one in 10 s — a bot)', friend: '👥 With a friend', friendSub: 'Create a room and send the link', byCode: '🔑 By code',
    shop: 'Shop', rules: 'Rules', rating: 'Rating', wins: 'Wins', gamesN: 'Games', botWins: 'Bot wins', myPowers: 'Your powers',
    searching: 'Looking for a rival…', cancel: 'Cancel', room: 'Room', roomCode: 'ROOM CODE', copy: 'Copy', shareTg: 'Share on Telegram', waiting: 'Waiting for your friend…',
    start: 'Start', addBot: 'Add a bot', host: 'Host', leave: 'Leave', enterCode: 'Room code', join: 'Join',
    place: 'Place your fleet', placeHint: 'Tap a ship, then tap its new spot. «Rotate» turns the selected ship.', shuffle: '🔀 Shuffle', rotate: '⟳ Rotate', ready: '✅ Ready',
    waitingEnemy: 'Rival is placing the fleet…', youReady: "You're ready", cantPlace: "It doesn't fit — ships must not touch",
    yourTurn: '🎯 Your turn — fire!', enemyTurn: '⏳ Rival is aiming…', enemySea: "Rival's sea", mySea: 'Your fleet', sec: 's',
    hitAgain: '💥 Hit! Fire again', miss: '🌊 Miss', sunk: '☠️ Ship sunk! Fire again', eHit: '💥 Rival hit your ship', eMiss: '🌊 Rival missed', eSunk: '☠️ Rival sank your ship',
    radarFound: '📡 Radar: {n} ship cells found', radarNone: '📡 Radar: no ships here', eRadar: '📡 Rival used radar', bombed: '💣 Bomb exploded', torpedoed: '🚀 Torpedo launched',
    pickTarget: 'Pick a target', bomb: 'Bomb', radar: 'Radar', torpedo: 'Torpedo', bombD: 'Hits a 2×2 area', radarD: 'Reveals ships in 3×3 (keeps your turn)', torpedoD: 'Runs along a row to the first ship',
    powerHint: '{p} selected. Tap a target in the rival sea', torpedoHint: 'Tap a row for the torpedo',
    win: 'Victory!', lose: 'Defeat', winSub: 'Rival fleet sunk ⚓', loseSub: 'Your fleet sank. Try again!', resignWin: 'Rival surrendered', leftWin: 'Rival left the game',
    again: '🔁 Play again', againWait: 'Your rival must also tap «Again»', againReady: 'Rival wants a rematch!', toSea: 'Sea Battle menu', accuracy: 'Accuracy', shots: 'Shots',
    resign: 'Surrender', resignQ: 'Surrender for real? It counts as a defeat.', auto: 'auto', offline: 'offline', bot: 'bot',
    skins: 'Ships', powers: 'Powers', stars: '⭐ Stars', owned: 'Owned', use: 'Use', using: 'In use', vipOnly: 'VIP only', buy: 'Buy', inStars: 'In the Stars pack',
    skin: { classic: 'Steel', pirate: 'Pirate', arctic: 'Icebreaker', desert: 'Desert', neon: 'Neon', gold: 'Gold', admiral: 'Admiral' },
    free: 'Free', perGame: 'Each power at most twice per game. 1 free radar every game, VIP +1 bomb.',
    packsNote: 'Diamonds work in every game', admiral: '⚓ Admiral pack', admiralD: 'Admiral ships + 5 💣 + 5 📡 + 5 🚀',
    reward: 'Reward', ratingD: 'Rating',
    rulesList: [
      ['🗺', 'Board', 'A 10×10 sea. Everyone has 10 ships: 1×4, 2×3, 3×2, 4×1. Ships never touch (not even diagonally).'],
      ['🎯', 'Firing', 'On your turn tap a cell in the rival sea. Hit — fire again. Miss — the turn passes.'],
      ['☠️', 'Sinking', 'Hit every cell of a ship and it sinks; the cells around it are marked automatically.'],
      ['💣', 'Bomb', 'Strikes a 2×2 area at once.'],
      ['📡', 'Radar', 'Reveals ships in a 3×3 area. Keeps your turn — fire there next.'],
      ['🚀', 'Torpedo', 'Runs along the chosen row from the left and hits the first ship.'],
      ['⏱', 'Time', '60 seconds to place, 20 seconds per move. Time out — an automatic shot.'],
      ['🏆', 'Victory', 'Sink all 10 enemy ships first. Beat a human — 15 💎 and rating; a bot — 4–10 💎.'],
    ],
  },
};
function T(key, vars) {
  const lang = C.getLang();
  const dict = L[lang] || C.pack('sea') || L.ru;
  let s = key.split('.').reduce((o, k) => (o ? o[k] : undefined), dict) ?? key.split('.').reduce((o, k) => (o ? o[k] : undefined), L[L[lang] ? 'uz' : 'ru']) ?? key;
  if (vars && typeof s === 'string') for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}
export const seaT = (k, v) => T(k, v);
export const vipShipsPreview = () => ['neon', 'gold'].map((id) => `<span class="vship">${skinPreview(id)}<small>${T('skin.' + id)}</small></span>`).join('');

// ---------------- holat ----------------
const st = () => C.S.sea;
export function init(ctx) {
  C = ctx;
  C.S.sea = { view: 'home', room: null, game: null, queue: false, rewards: null, level: 'normal', shopTab: 'skins', power: null, sel: null,
    ships: null, fx: [], pin: null, again: [], react: null, codeOpen: false };
  setInterval(tickClock, 250);
}
const myId = () => C.S.me?.id;
const inSea = () => !!st().room;

function tickClock() {
  const g = st().game;
  if (!g || g.phase === 'over' || C.S.screen !== 'sea') return;
  const now = Date.now() + (st().clockOff || 0);
  const left = Math.max(0, g.deadline - now);
  const total = g.phase === 'place' ? 60000 : 20000;
  const el = document.getElementById('seaT');
  if (el) el.textContent = `${Math.ceil(left / 1000)}${T('sec')}`;
  const bar = document.getElementById('seaBar');
  if (bar) bar.style.width = `${Math.min(100, (left / total) * 100)}%`;
  if (g.phase === 'battle' && g.turn === g.me && left <= 5000 && left > 0) {
    const sec = Math.ceil(left / 1000);
    if (st().lastTick !== sec) { st().lastTick = sec; C.sfx('tick'); }
  }
}

// ---------------- serverdan xabarlar ----------------
export function onMsg(m) {
  const s = st();
  switch (m.t) {
    case 'seaRoom':
      s.room = m.room;
      C.syncChat(m.room?.code || null);
      if (m.room) { C.S.screen = 'sea'; if (m.room.status === 'lobby') { s.game = null; s.rewards = null; } }
      else { s.game = null; s.rewards = null; s.ships = null; s.power = null; }
      break;
    case 'seaQueue': s.queue = !!m.on; break;
    case 'seaGame': onGame(m.state, m.events || []); break;
    case 'seaRewards': s.rewards = m.rewards; break;
    case 'seaAgain': s.again = m.ids || []; break;
    case 'seaBought': C.toast('✅'); C.notify(); break;
    case 'seaReact': s.react = { p: m.p, e: m.e, at: Date.now() }; setTimeout(() => C.render(), 2300); break;
    default: return;
  }
  C.S.screen = s.room || s.queue ? 'sea' : C.S.screen;
  C.render();
}

function onGame(state, events) {
  const s = st();
  const prev = s.game;
  s.game = state;
  s.clockOff = state.serverNow - Date.now();
  if (state.phase === 'place') {
    if (!s.ships || !prev || prev.phase !== 'place' || s.shuffled) { s.ships = state.myShips.map((x) => ({ ...x })); s.shuffled = false; }
  } else { s.ships = null; s.sel = null; }
  if (state.phase !== 'battle') s.power = null;
  if (prev?.phase === 'place' && state.phase === 'battle') { C.sfx('turn'); C.notify(); }
  if (state.phase === 'over') s.again = [];
  const me = state.me;
  const now = Date.now();
  for (const e of events) {
    if (e.k === 'shot') {
      const mine = e.p === me;
      const res = e.cells || [];
      const last = res[res.length - 1];
      for (const c of res) {
        s.fx.push({ b: mine ? 'e' : 'm', x: c.x, y: c.y, r: c.r, at: now });
        for (const [ax, ay] of c.around || []) s.fx.push({ b: mine ? 'e' : 'm', x: ax, y: ay, r: 'around', at: now });
      }
      const anySunk = res.some((c) => c.r === 'sunk'), anyHit = res.some((c) => c.r === 'hit');
      if (anySunk) { C.sfx('sunk'); if (mine) C.notify('success'); else C.notify('warning'); }
      else if (anyHit) { C.sfx('boom'); C.haptic(mine ? 'medium' : 'heavy'); }
      else C.sfx('splash');
      const pre = e.kind === 'bomb' ? T('bombed') + ' · ' : e.kind === 'torpedo' ? T('torpedoed') + ' · ' : '';
      s.pin = mine ? [anySunk ? 'good' : anyHit ? 'good' : 'info', pre + T(anySunk ? 'sunk' : anyHit ? 'hitAgain' : 'miss')]
        : [anySunk || anyHit ? 'bad' : 'info', pre + T(anySunk ? 'eSunk' : anyHit ? 'eHit' : 'eMiss')];
      if (!last) s.pin = null;
    } else if (e.k === 'radar') {
      C.sfx('radar');
      if (e.p === me) {
        s.pin = ['info', e.found?.length ? T('radarFound', { n: e.found.length }) : T('radarNone')];
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s.fx.push({ b: 'e', x: e.x + dx, y: e.y + dy, r: 'scan', at: now });
      } else s.pin = ['info', T('eRadar')];
    } else if (e.k === 'turn' && e.p === me) { C.sfx('turn'); C.notify(); }
    else if (e.k === 'over') C.sfx(e.p === me ? 'win' : 'lose');
  }
  s.fx = s.fx.filter((f) => now - f.at < 900);
  if (s.fx.length) setTimeout(() => { s.fx = s.fx.filter((f) => Date.now() - f.at < 900); }, 950);
}

// ---------------- yordamchi ----------------
const idx = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const cellsOf = (s) => Array.from({ length: s.len }, (_, k) => (s.dir === 'v' ? [s.x, s.y + k] : [s.x + k, s.y]));
function fleetOk(ships) {
  const occ = new Array(N * N).fill(-1);
  for (let i = 0; i < ships.length; i++) {
    for (const [x, y] of cellsOf(ships[i])) {
      if (!inside(x, y)) return false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (inside(nx, ny) && occ[idx(nx, ny)] !== -1 && occ[idx(nx, ny)] !== i) return false;
      }
    }
    for (const [x, y] of cellsOf(ships[i])) occ[idx(x, y)] = i;
  }
  return true;
}
// Kema kataklari uchun "bosh/dum" klasslari (yumaloq uchlar)
function shipMap(ships) {
  const m = new Map();
  ships.forEach((s, si) => cellsOf(s).forEach(([x, y], k) => {
    let cls = s.len === 1 ? 'solo' : k === 0 ? 'head' : k === s.len - 1 ? 'tail' : 'mid';
    m.set(idx(x, y), { si, cls: `${cls} ${s.dir}` });
  }));
  return m;
}
const fxFor = (b, x, y) => {
  const now = Date.now();
  const f = st().fx.filter((q) => q.b === b && q.x === x && q.y === y && now - q.at < 900).pop();
  return f ? ` fx-${f.r}` : '';
};
const skinOf = (g, i) => g.players[i]?.skin || 'classic';
const pname = (g, i) => C.esc(g.players[i]?.name || '?');

function boardHtml({ kind, g, size }) {
  // kind: 'enemy' | 'mine' | 'place'
  const labels = kind !== 'mine';
  let html = `<div class="sboard ${kind} ${size || ''}" style="--n:${labels ? 11 : 10}">`;
  if (labels) { html += '<i class="lb"></i>'; for (let x = 0; x < N; x++) html += `<i class="lb">${LETTERS[x]}</i>`; }
  if (kind === 'enemy') {
    const sunk = shipMap(g.enemySunk || []);
    const reveal = g.enemyShips ? shipMap(g.enemyShips) : null;
    const seen = new Set(g.seen || []);
    const sk = skinOf(g, 1 - g.me);
    const myTurn = g.phase === 'battle' && g.turn === g.me;
    for (let y = 0; y < N; y++) {
      html += `<i class="lb">${y + 1}</i>`;
      for (let x = 0; x < N; x++) {
        const v = g.shots[idx(x, y)];
        let cls = 'sc';
        if (v === 1) cls += ' miss';
        else if (v === 2) cls += ' hit';
        else if (v === 3) cls += ` sunk sk-${sk} ${sunk.get(idx(x, y))?.cls || ''}`;
        else if (seen.has(idx(x, y))) cls += ' seen';
        else if (reveal?.has(idx(x, y))) cls += ` ship ghost sk-${sk} ${reveal.get(idx(x, y)).cls}`;
        const can = myTurn && (st().power === 'radar' || st().power === 'torpedo' || st().power === 'bomb' || !v);
        cls += fxFor('e', x, y);
        html += can ? `<button class="${cls}" data-sea="fire" data-x="${x}" data-y="${y}" aria-label="${LETTERS[x]}${y + 1}"></button>` : `<i class="${cls}"></i>`;
      }
    }
  } else {
    const ships = kind === 'place' ? st().ships || [] : g.myShips;
    const sm = shipMap(ships);
    const sk = C.S.me?.sea?.skin || skinOf(g, g.me);
    for (let y = 0; y < N; y++) {
      if (labels) html += `<i class="lb">${y + 1}</i>`;
      for (let x = 0; x < N; x++) {
        const sh = sm.get(idx(x, y));
        const v = kind === 'mine' ? g.myHits[idx(x, y)] : 0;
        let cls = 'sc';
        if (sh) cls += ` ship sk-${sk} ${sh.cls}${kind === 'place' && st().sel === sh.si ? ' sel' : ''}`;
        if (v === 1) cls += ' miss';
        else if (v === 2) cls += ' hit';
        else if (v === 3) cls += ' hit dead';
        cls += fxFor('m', x, y);
        html += kind === 'place' ? `<button class="${cls}" data-sea="pcell" data-x="${x}" data-y="${y}"></button>` : `<i class="${cls}"></i>`;
      }
    }
  }
  return html + '</div>';
}

function fleetBar(fleet, sk) {
  return `<div class="sfleet">${fleet.map((s) => `<span class="fs ${s.sunk ? 'gone' : ''} sk-${sk}">${'<i></i>'.repeat(s.len)}</span>`).join('')}</div>`;
}

// ---------------- ekranlar ----------------
export function gamesView() {
  const me = C.S.me;
  // har bir o'yin kartasi: bosilsa o'yin ochiladi, 📘 — shu o'yinning qoidalari
  const card = (id, emoji, title, sub, opts = {}) => `<div class="gcard ${opts.soon ? 'soon' : ''} gc-${id}">
    <button class="gmain" ${opts.soon ? 'disabled' : `data-sea="${opts.act}"${opts.game ? ` data-game="${opts.game}"` : ''}`}><span class="gemo">${emoji}</span><div class="grow" style="text-align:left"><div class="gt">${title}${opts.badge ? `<span class="gbadge">${opts.badge}</span>` : ''}</div><div class="gs">${sub}</div></div></button>
    <div class="gside">${opts.soon ? `<span class="gplay">${T('soon')}</span>` : `<button class="gplay" data-sea="${opts.act}"${opts.game ? ` data-game="${opts.game}"` : ''}>${T('play')} ›</button><button class="grules" data-sea="rulesOf" data-g="${id}">📘 ${T('rules')}</button>`}</div></div>`;
  return `<div class="screen launcher">
    <div class="pad row" style="padding-top:16px;gap:10px">${C.avatar(me, 44)}<div class="grow" style="min-width:0"><div style="font-weight:800;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${C.esc(me.name)} ${me.vip ? '<span class="badge-vip">VIP</span>' : ''}</div><div class="muted" style="font-size:12px">${T('gamesSub')}</div></div>${C.langBtn()}${C.diamondPill()}</div>
    ${C.launcherBanners()}
    <div class="pad"><h1 class="h1 lch">🎮 ${T('allGames')}</h1></div>
    ${C.liveChips()}
    <div class="pad lsec"><div class="lsec-t">👥 ${T('onlineGames')}</div><div class="lsec-s">${T('onlineSub')}</div></div>
    <div class="pad col" style="gap:10px">
      ${card('tycoon', '🏙', 'Tycoon World', T('tycoonSub'), { act: 'openTycoon' })}
      ${card('caravan', '🎲', T('caravanName'), T('caravanSub'), { act: 'openCaravan' })}
      ${card('durak', '🃏', T('durakName'), T('durakSub'), { act: 'openDurak' })}
      ${card('sea', '⚓', T('sea'), T('seaSub'), { act: 'openSea' })}
      ${card('boom', '💣', T('boomName'), T('boomSub'), { act: 'openBoom' })}
      ${G2.map((g) => card(g.key, g.e, g.name(), g.mod.subT ? g.mod.subT() : '', { act: 'openG2', game: g.key, badge: T('isNew') })).join('')}
    </div>
    <div class="pad lsec"><div class="lsec-t">🎯 ${T('soloGames')}</div><div class="lsec-s">${T('soloSub')}</div></div>
    <div class="pad col" style="gap:10px">
      ${card('blast', '🧱', T('blastName'), T('blastSub'), { act: 'openBlast' })}
      ${card('match', '🐼', T('matchName'), T('matchSub'), { act: 'openMatch' })}
      ${card('g2048', '🔢', '2048', T('tfSub'), { act: 'open2048', badge: T('isNew') })}
      ${card('sudoku', '🧩', T('sdName'), T('sdSub'), { act: 'openSudoku', badge: T('isNew') })}
    </div>
    <div style="flex:1;min-height:20px"></div>
  </div>${C.nav('games')}`;
}

export function seaView() {
  const s = st();
  if (s.room) {
    if (s.room.status === 'lobby') return lobbyView();
    if (s.game?.phase === 'place') return placeView();
    if (s.game?.phase === 'battle') return battleView();
    if (s.game?.phase === 'over') return resultView();
    return `<div class="screen" style="align-items:center;justify-content:center"><div class="spinner"></div></div>`;
  }
  if (s.view === 'shop') return shopView();
  if (s.view === 'rules') return rulesView();
  return homeView();
}

function homeView() {
  const s = st(), me = C.S.me, pr = me.sea || { rating: 1000, games: 0, wins: 0, inv: {} };
  const powers = ['bomb', 'radar', 'torpedo'];
  const pe = { bomb: '💣', radar: '📡', torpedo: '🚀' };
  return `<div class="screen sea-home">
    <div class="top-bar"><button class="icon-btn" data-sea="toGames" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">${T('sea')}</h1>${C.langBtn()}</div>
    <div class="pad"><div class="seahero"><div class="waves"></div><div class="shipart">🚢</div>
      <div class="sht">${T('sea')}</div><div class="shs">${T('seaTag')}</div></div></div>
    <div class="pad"><div class="sstats">
      <div><b>${pr.rating}</b><span>${T('rating')}</span></div><div><b>${pr.wins}/${pr.games}</b><span>${T('wins')}</span></div><div><b>${pr.botWins || 0}</b><span>${T('botWins')}</span></div>
    </div></div>
    <div class="pad col" style="gap:10px;margin-top:12px">
      <div class="card" style="padding:14px">
        <div class="row" style="gap:10px"><div class="grow"><b style="font-size:16px">${T('vsBot')}</b><div class="muted" style="font-size:12px">${T('vsBotSub')}</div></div></div>
        <div class="chips" style="margin-top:10px">${['easy', 'normal', 'hard'].map((l) => `<button class="chip ${s.level === l ? 'on' : ''}" data-sea="level" data-l="${l}">${T(l)}</button>`).join('')}</div>
        <button class="btn gold" style="margin-top:10px" data-sea="bot">${T('play')} · ${T(s.level)}</button>
      </div>
      <button class="quick sea" data-sea="quick"><b>${T('quick')}</b><span style="font-size:13px;font-weight:700">${T('quickSub')}</span></button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button class="tile" data-sea="create">${C.ICON.friends}<span style="font-weight:800;font-size:15px">${T('friend')}</span><span class="muted" style="font-size:12px">${T('friendSub')}</span></button>
        <button class="tile" data-sea="codeOpen">${C.ICON.lock}<span style="font-weight:800;font-size:15px">${T('byCode')}</span><span class="muted" style="font-size:12px">${T('enterCode')}</span></button>
      </div>
      ${s.codeOpen ? `<div class="arow"><input class="ain" id="seaCode" maxlength="4" placeholder="ABCD" style="text-transform:uppercase;font-weight:800;letter-spacing:.2em;text-align:center"><button class="btn sm gold" data-sea="joinCode">${T('join')}</button></div>` : ''}
      <div class="card row" style="padding:12px 14px;gap:12px">
        <div class="grow"><div class="muted" style="font-size:12px">${T('myPowers')}</div><div style="font-weight:800;font-size:16px;margin-top:2px">${powers.map((p) => `${pe[p]} ${pr.inv?.[p] || 0}`).join('&nbsp;&nbsp; ')}</div></div>
        <button class="btn sm" style="width:auto;padding:0 12px" data-act="lookOpen" data-game="sea">🎨</button>
        <button class="btn sm gold" style="width:auto;padding:0 16px" data-sea="shop">🛒 ${T('shop')}</button>
      </div>
      <button class="archive-btn" data-sea="rules"><span style="font-size:24px">📘</span><div class="grow" style="text-align:left"><b>${T('rules')}</b></div><span class="muted">›</span></button>
    </div>
    <div style="flex:1;min-height:20px"></div>
    ${s.queue ? `<div data-k="seaq" class="overlay center-modal"><div class="sheet" style="align-items:center;text-align:center"><div class="radar-spin"></div><b style="font-size:17px">${T('searching')}</b><button class="btn" data-sea="cancelQuick">${T('cancel')}</button></div></div>` : ''}
  </div>`;
}

function lobbyView() {
  const r = st().room;
  const host = r.hostId === myId();
  const seats = [0, 1].map((i) => {
    const p = r.players[i];
    if (!p) return `<div class="seat empty"><div class="avatar" style="background:transparent;border:2px dashed var(--line)"></div><span class="muted grow">${T('waiting')}</span>${host ? `<button class="btn sm ghost" style="width:auto" data-sea="addBot">+ ${T('addBot')}</button>` : ''}</div>`;
    return `<div class="seat">${C.avatar(p, 44)}<div class="grow"><b>${C.esc(p.name)}</b> ${p.vip ? '<span class="badge-vip">VIP</span>' : ''}<div class="muted" style="font-size:12px">${p.id === r.hostId ? T('host') + ' · ' : ''}${p.rating}</div></div></div>`;
  });
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-sea="leave" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">⚓ ${T('room')}</h1><span class="lobby-chat">${C.chatBtnHtml()}</span></div>
    <div class="pad" style="margin-top:12px"><div class="code-box">
      <div class="muted" style="font-size:12px;font-weight:700">${T('roomCode')}</div>
      <div class="code">${C.esc(r.code)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn" style="height:44px;font-size:14px;background:var(--bg)" data-sea="copy">${T('copy')}</button>
        <button class="btn tg" style="height:44px;font-size:14px" data-sea="share">${T('shareTg')}</button>
      </div></div></div>
    <div class="pad col" style="gap:8px;margin-top:16px">${seats.join('')}</div>
    <div style="flex:1"></div>
    <div class="pad" style="padding-top:12px;padding-bottom:16px">
      ${host ? `<button class="btn gold" data-sea="start" ${r.players.length < 2 ? 'disabled' : ''}>${T('start')}</button>` : `<div class="muted" style="text-align:center">${T('waiting')}</div>`}
    </div>
  </div>`;
}

function headerHtml(g, title) {
  const o = 1 - g.me, op = g.players[o];
  const tag = op.isBot ? '' : op.auto ? ` · ${T('auto')}` : !op.connected ? ` · ${T('offline')}` : '';
  return `<div class="top-bar" style="padding-top:10px">
    <button class="icon-btn" data-sea="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
    <div class="grow" style="min-width:0"><div class="svs">${C.esc(g.spectator ? g.players[g.me]?.name || '' : C.S.me.name)} <span class="muted">vs</span> ${op.vip ? '👑' : ''}${pname(g, o)}<span class="muted" style="font-size:11px">${tag}</span></div><div class="muted" style="font-size:12px">${title}</div></div>
    <div class="pill" style="font-size:13px;padding:6px 10px">⏱ <span id="seaT">--</span></div>
  </div>
  <div class="pad"><div class="tbar"><i id="seaBar"></i></div></div>`;
}

function placeView() {
  const g = st().game;
  const meReady = g.players[g.me].ready;
  const opReady = g.players[1 - g.me].ready;
  const sc = C.S.me?.scenes?.sea || 'classic';
  return `<div class="screen g-sea scene-${sc}">${C.sceneFx(sc)}
    ${headerHtml(g, T('place'))}
    <div class="pad muted" style="font-size:12px;margin-top:8px">${T('placeHint')}</div>
    <div class="pad" style="margin-top:8px">${boardHtml({ kind: 'place', g })}</div>
    <div class="pad" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">
      <button class="btn" data-sea="shuffle" ${meReady ? 'disabled' : ''}>${T('shuffle')}</button>
      <button class="btn" data-sea="rotate" ${meReady || st().sel == null ? 'disabled' : ''}>${T('rotate')}</button>
    </div>
    <div class="pad" style="margin-top:10px">
      ${meReady ? `<div class="pnote" style="text-align:center">✅ ${T('youReady')} · ${opReady ? '' : T('waitingEnemy')}</div>` : `<button class="btn gold" data-sea="ready">${T('ready')}</button>`}
    </div>
    <div style="flex:1;min-height:12px"></div>
    ${menuSheet()}
  </div>`;
}

function battleView() {
  const s = st(), g = s.game;
  const myTurn = g.turn === g.me;
  const P = g.powers || {}, U = g.used || {};
  const pe = { bomb: '💣', radar: '📡', torpedo: '🚀' };
  const pbtn = (p) => {
    const n = P[p] || 0;
    const dis = !myTurn || n <= 0 || (U[p] || 0) >= g.maxUse;
    return `<button class="pwr ${s.power === p ? 'on' : ''}" data-sea="power" data-p="${p}" ${dis ? 'disabled' : ''} title="${T(p + 'D')}"><span>${pe[p]}</span><b>${n}</b><small>${T(p)}</small></button>`;
  };
  const pin = s.power ? ['info', s.power === 'torpedo' ? T('torpedoHint') : T('powerHint', { p: pe[s.power] + ' ' + T(s.power) })] : s.pin;
  const react = s.react && Date.now() - s.react.at < 2200 ? `<div class="sreact ${s.react.p === g.me ? 'mine' : ''}">${s.react.e}</div>` : '';
  const sc = C.S.me?.scenes?.sea || 'classic';
  return `<div class="screen g-sea scene-${sc}" style="padding-bottom:8px">${C.sceneFx(sc)}
    ${headerHtml(g, myTurn ? T('yourTurn') : T('enemyTurn'))}
    <div class="pad"><div class="spin ${pin ? pin[0] : 'info'} ${myTurn ? 'my' : ''}">${pin ? pin[1] : myTurn ? T('yourTurn') : T('enemyTurn')}</div></div>
    <div class="pad" style="margin-top:6px;position:relative">
      <div class="row" style="justify-content:space-between;margin-bottom:4px"><b style="font-size:13px">🎯 ${T('enemySea')}</b>${fleetBar(g.fleet, skinOf(g, 1 - g.me))}</div>
      <div class="${myTurn ? 'aim' : 'wait'}">${boardHtml({ kind: 'enemy', g })}</div>${react}
    </div>
    <div class="pad pwrs">${['bomb', 'radar', 'torpedo'].map(pbtn).join('')}</div>
    <div class="pad row" style="gap:12px;align-items:flex-start;margin-top:8px">
      <div style="width:46%">${boardHtml({ kind: 'mine', g, size: 'mini' })}</div>
      <div class="grow col" style="gap:8px">
        <b style="font-size:13px">🛡 ${T('mySea')}</b>${fleetBar(g.myFleet, C.S.me?.sea?.skin || 'classic')}
        <div class="sreacts">${['👍', '😂', '😮', '😡', '🔥'].map((e) => `<button data-sea="react" data-e="${e}">${e}</button>`).join('')}${C.chatBtnHtml()}</div>
      </div>
    </div>
    ${menuSheet()}
  </div>`;
}

function menuSheet() {
  if (!st().menu) return '';
  return `<div data-k="seamenu" class="overlay" data-sea="menuClose"><div class="sheet"><div class="grab"></div>
    <button class="mitem" data-sea="rulesIn"><span>📘</span>${T('rules')}</button>
    <button class="mitem" data-sea="resign" style="color:#FF7A7E"><span>🏳️</span>${T('resign')}</button>
    <button class="btn" data-sea="menuClose">${C.t('close')}</button></div></div>`;
}

function resultView() {
  const s = st(), g = s.game, r = s.rewards;
  const win = g.winner === g.me;
  const mine = g.players[g.me];
  const acc = mine.shots ? Math.round((mine.hits / mine.shots) * 100) : 0;
  const sub = win ? (g.reason === 'resign' ? T('resignWin') : g.reason === 'left' ? T('leftWin') : T('winSub')) : T('loseSub');
  const op = g.players[1 - g.me];
  const againTxt = !op.isBot && s.again.length ? (s.again.includes(myId()) ? T('againWait') : T('againReady')) : '';
  return `<div class="screen">
    <div class="pad sres ${win ? 'win' : 'lose'}"><div class="sresi">${win ? '🏆' : '⚓'}</div><h1>${win ? T('win') : T('lose')}</h1><div class="muted">${sub}</div></div>
    <div class="pad"><div class="sstats">
      <div><b style="color:var(--gold)">+${r?.diamonds ?? 0} 💎</b><span>${T('reward')}</span></div>
      <div><b>${r?.rating ? (r.rating > 0 ? '+' : '') + r.rating : '—'}</b><span>${T('ratingD')}</span></div>
      <div><b>${acc}%</b><span>${T('accuracy')} · ${mine.shots}</span></div></div></div>
    <div class="pad" style="margin-top:12px"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b style="font-size:13px">${T('enemySea')} — ${pname(g, 1 - g.me)}</b></div>${boardHtml({ kind: 'enemy', g })}</div>
    <div style="flex:1;min-height:12px"></div>
    <div class="pad col" style="gap:10px;padding-bottom:16px">
      ${againTxt ? `<div class="pnote" style="text-align:center">${againTxt}</div>` : ''}
      ${win ? C.storyBtn('sea', 'win') : ''}
      <button class="btn gold" data-sea="again">${T('again')}</button>
      <button class="btn" data-sea="leave">${T('toSea')}</button>
    </div>
  </div>`;
}

function rulesView() {
  const back = st().rulesFrom === 'game' ? 'rulesBack' : 'home';
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-sea="${back}" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">📘 ${T('rules')}</h1></div>
    <div class="pad col" style="gap:10px;margin-top:6px">${T('rulesList').map(([i, h, txt]) => `<div class="guide-card"><span>${i}</span><div><b>${h}</b><div>${txt}</div></div></div>`).join('')}</div>
    <div style="flex:1;min-height:20px"></div></div>`;
}

function skinPreview(id) {
  return `<span class="fs sk-${id} big"><i class="head h"></i><i class="mid h"></i><i class="mid h"></i><i class="tail h"></i></span>`;
}

export function shopBody() {
  const s = st(), me = C.S.me, cat = C.S.seaCat || { skins: [], items: [] };
  const pr = me.sea || { skins: [], inv: {}, skin: 'classic' };
  const tabs = [['skins', T('skins')], ['powers', T('powers')], ['stars', T('stars')]];
  let body = '';
  if (s.shopTab === 'skins') {
    body = cat.skins.map((it) => {
      const owned = it.price === 0 && !it.vip && !it.stars || (it.vip && me.vip) || (pr.skins || []).includes(it.id);
      const on = pr.skin === it.id;
      const btn = on ? `<span class="btn sm inuse" style="width:auto">${T('using')}</span>`
        : owned ? `<button class="btn sm" style="width:auto" data-sea="useSkin" data-id="${it.id}">${T('use')}</button>`
          : it.vip ? buyBtns(me, it, `data-sea="buy" data-id="${it.id}"`, `data-act="vipAll" data-game="sea"`)
            : it.stars ? `<button class="btn sm" style="width:auto" data-sea="shopTab" data-tab="stars">⭐ ${T('inStars')}</button>`
              : buyBtns(me, it, `data-sea="buy" data-id="${it.id}"`);
      return `<div class="sitem">${skinPreview(it.id)}<div class="grow"><b>${T('skin.' + it.id)}</b>${it.vip ? ' <span class="badge-vip">VIP</span>' : ''}<div class="muted" style="font-size:12px">${owned ? T('owned') : it.price || it.vip ? priceLine(it) : it.stars ? '⭐' : T('free')}</div></div>${btn}</div>`;
    }).join('');
  } else if (s.shopTab === 'powers') {
    const pe = { bomb: '💣', radar: '📡', torpedo: '🚀' };
    body = `<div class="pnote">${T('perGame')}</div>` + cat.items.map((it) => {
      const p = it.power || it.id;
      return `<div class="sitem"><span class="pemo">${pe[p]}${it.n > 1 ? `<small>×${it.n}</small>` : ''}</span><div class="grow"><b>${T(p)}${it.n > 1 ? ' ×' + it.n : ''}</b><div class="muted" style="font-size:12px">${T(p + 'D')} · ${T('owned')}: ${pr.inv?.[p] || 0}</div></div>
        <button class="btn sm gold" style="width:auto" data-sea="buy" data-id="${it.id}" ${me.diamonds < it.price ? 'disabled' : ''}>${GI} ${it.price}</button></div>`;
    }).join('');
  } else {
    const packs = C.S.packs || [];
    const adm = packs.find((p) => p.id === 'sea_admiral');
    body = (adm ? `<div class="sitem admiral">${skinPreview('admiral')}<div class="grow"><b>${T('admiral')}</b><div class="muted" style="font-size:12px">${T('admiralD')}</div></div><button class="btn sm gold" style="width:auto" data-vip="sea_admiral">⭐ ${adm.stars}</button></div>` : '')
      + `<div style="margin-top:6px">${C.gemsHtml()}</div>`;
  }
  return `<div class="chips">${tabs.map(([k, l]) => `<button class="chip ${s.shopTab === k ? 'on' : ''}" data-sea="shopTab" data-tab="${k}">${l}</button>`).join('')}</div>
    <div class="col" style="gap:10px;margin-top:12px">${body}</div>`;
}

function shopView() {
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-sea="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">🛒 ${T('shop')}</h1>${C.diamondPill()}</div>
    <div class="pad" style="margin-top:6px">${shopBody()}</div>
    <div style="flex:1;min-height:20px"></div></div>`;
}

// ---------------- tugmalar ----------------
export function click(d) {
  const s = st();
  const g = s.game;
  switch (d.sea) {
    case 'openSea': C.S.screen = 'sea'; s.view = 'home'; return C.render();
    case 'openTycoon': C.S.screen = 'home'; return C.render();
    case 'openDurak': C.S.screen = 'durak'; C.S.durak.view = 'home'; return C.render();
    case 'openBoom': C.S.screen = 'boom'; C.S.boom.view = 'home'; return C.render();
    case 'openCaravan': C.S.screen = 'caravan'; C.S.caravan.view = 'home'; return C.render();
    case 'openG2': if (C.S[d.game]) { C.S.screen = d.game; C.S[d.game].view = 'home'; } return C.render();
    case 'openBlast': C.S.screen = 'blast'; C.S.blast.view = 'home'; return C.render();
    case 'openMatch': C.S.screen = 'match'; C.S.match.view = 'home'; return C.render();
    case 'open2048': C.S.screen = 'g2048'; C.S.g2048.view = C.S.g2048.game?.moves ? 'home' : 'home'; return C.render();
    case 'openSudoku': C.S.screen = 'sudoku'; C.S.sudoku.view = 'home'; return C.render();
    case 'rulesOf':
      if (d.g === 'tycoon') { C.S.screen = 'guide'; return C.render(); }
      if (d.g === 'sea') { C.S.screen = 'sea'; s.view = 'rules'; s.rulesFrom = 'games'; return C.render(); }
      if (d.g === 'durak') { C.S.screen = 'durak'; C.S.durak.view = 'rules'; return C.render(); }
      if (d.g === 'match') { C.S.screen = 'match'; C.S.match.view = 'rules'; return C.render(); }
      if (d.g === 'g2048') { C.S.screen = 'g2048'; C.S.g2048.view = 'rules'; return C.render(); }
      if (d.g === 'sudoku') { C.S.screen = 'sudoku'; C.S.sudoku.view = 'rules'; return C.render(); }
      if (d.g === 'blast') { C.S.screen = 'blast'; C.S.blast.view = 'rules'; return C.render(); }
      if (d.g === 'boom' || d.g === 'caravan' || G2.some((g) => g.key === d.g)) { C.S.screen = d.g; C.S[d.g].view = 'rules'; return C.render(); }
      return;
    case 'toGames': C.S.screen = 'games'; return C.render();
    case 'home': s.view = 'home'; return C.render();
    case 'shop': s.view = 'shop'; return C.render();
    case 'shopTab': s.shopTab = d.tab; return C.render();
    case 'rules': s.view = 'rules'; s.rulesFrom = 'home'; return C.render();
    case 'rulesIn': s.menu = false; s.rulesOpen = true; return C.render();
    case 'rulesBack': s.rulesOpen = false; return C.render();
    case 'level': s.level = d.l; return C.render();
    case 'bot': C.haptic('medium'); return C.send({ t: 'seaBot', level: s.level });
    case 'quick': C.haptic(); s.queue = true; C.render(); return C.send({ t: 'seaQuick' });
    case 'cancelQuick': s.queue = false; C.render(); return C.send({ t: 'seaCancel' });
    case 'create': return C.send({ t: 'seaCreate' });
    case 'codeOpen': s.codeOpen = !s.codeOpen; C.render(); return document.getElementById('seaCode')?.focus();
    case 'joinCode': {
      const v = (document.getElementById('seaCode')?.value || '').toUpperCase().trim();
      if (!/^[A-Z0-9]{4}$/.test(v)) return C.toast(C.t('errors.room_not_found'), true);
      s.codeOpen = false; return C.send({ t: 'seaJoin', code: v });
    }
    case 'leave': s.room = null; s.game = null; s.rewards = null; s.view = 'home'; C.send({ t: 'seaLeave' }); C.syncChat(null); return C.render();
    case 'copy': try { navigator.clipboard.writeText(s.room.code); C.toast(C.t('copied')); } catch { /* */ } return;
    case 'share': {
      const url = C.shareLink('sea_' + s.room.code);
      return C.shareRich('sea', s.room.code, url, `⚓ ${T('sea')} — ${s.room.code}`);
    }
    case 'addBot': return C.send({ t: 'seaAddBot' });
    case 'start': return C.send({ t: 'seaStart' });
    case 'menu': s.menu = true; return C.render();
    case 'menuClose': if (d.self && !d.selfHit) return; s.menu = false; return C.render();
    case 'resign': s.menu = false; return C.ask(T('resignQ'), () => C.send({ t: 'seaResign' }));
    case 'again': C.haptic(); return C.send({ t: 'seaRematch' });
    case 'react': return C.send({ t: 'seaReact', e: d.e });
    case 'buy': return C.send({ t: 'seaBuy', id: d.id, cur: d.cur });
    case 'useSkin': return C.send({ t: 'seaSkin', id: d.id });
    // joylashtirish
    case 'shuffle': s.shuffled = true; s.sel = null; C.haptic(); C.sfx('splash'); return C.send({ t: 'seaShuffle' });
    case 'rotate': return rotateSel();
    case 'pcell': return placeTap(Number(d.x), Number(d.y));
    case 'ready': C.haptic('medium'); return C.send({ t: 'seaReady', ships: s.ships });
    // jang
    case 'power': {
      s.power = s.power === d.p ? null : d.p;
      C.haptic(); return C.render();
    }
    case 'fire': {
      if (!g || g.phase !== 'battle' || g.turn !== g.me) return;
      const x = Number(d.x), y = Number(d.y);
      C.haptic('medium');
      if (s.power) { const p = s.power; s.power = null; C.render(); return C.send({ t: 'seaPower', p, x, y }); }
      C.sfx('fire');
      return C.send({ t: 'seaFire', x, y });
    }
    default: return;
  }
}

function placeTap(x, y) {
  const s = st();
  if (!s.ships || s.game?.players[s.game.me].ready) return;
  const sm = shipMap(s.ships);
  const here = sm.get(idx(x, y));
  if (here && (s.sel == null || here.si !== s.sel)) { s.sel = here.si; C.haptic(); return C.render(); }
  if (s.sel == null) return;
  const ship = s.ships[s.sel];
  // tanlangan kemaning o'zini yana bosish — burish
  if (here && here.si === s.sel) return rotateSel();
  const cand = { ...ship, x, y };
  // chegaradan chiqsa — ichkariga suramiz
  if (cand.dir === 'h') cand.x = Math.min(cand.x, N - cand.len); else cand.y = Math.min(cand.y, N - cand.len);
  const next = s.ships.map((sh, i) => (i === s.sel ? cand : sh));
  if (!fleetOk(next)) { C.toast(T('cantPlace'), true); C.haptic('rigid'); return; }
  s.ships = next;
  C.sfx('step');
  C.send({ t: 'seaFleet', ships: s.ships });
  return C.render();
}

function rotateSel() {
  const s = st();
  if (s.sel == null || !s.ships) return;
  const ship = s.ships[s.sel];
  if (ship.len === 1) return;
  const dir = ship.dir === 'h' ? 'v' : 'h';
  // avval joyida, sig'masa — yaqin joylarga surib ko'ramiz
  const tries = [];
  for (let d = 0; d < ship.len; d++) tries.push([0, -d], [-d, 0], [0, d], [d, 0]);
  for (const [dx, dy] of tries) {
    const cand = { ...ship, dir, x: ship.x + dx, y: ship.y + dy };
    const next = s.ships.map((sh, i) => (i === s.sel ? cand : sh));
    if (fleetOk(next)) { s.ships = next; C.sfx('step'); C.send({ t: 'seaFleet', ships: s.ships }); return C.render(); }
  }
  C.toast(T('cantPlace'), true);
}

export function rulesOverlay() { return st().rulesOpen ? `<div class="sea-rules-ov">${rulesView().replace('data-sea="home"', 'data-sea="rulesBack"')}</div>` : ''; }
export function active() { return inSea(); }
export function backTarget() {
  const s = st();
  if (s.room) return null;
  if (C.S.screen === 'sea' && s.view !== 'home') return () => { s.view = 'home'; C.render(); };
  if (C.S.screen === 'sea') return () => { C.S.screen = 'games'; C.render(); };
  return null;
}
