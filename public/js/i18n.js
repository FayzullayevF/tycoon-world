// 3 til: o'zbek, rus, ingliz
const D = {
  uz: {
    tagline: "Shaharlarni sotib ol, ijara yig', raqiblarni bankrot qil",
    map: 'Xarita', change: "O'zgartirish", quick: "TEZKOR O'YIN", quickSub: "2–4 o'yinchi · ~15 daqiqa",
    friends: "Do'stlar bilan", friendsSub: 'Xona ochib, link yubor', byCode: 'Kod bilan', byCodeSub: 'Masalan: K7Q2',
    vipBanner: "VIP — 6 kishilik xona, skinlar", from: 'Oyiga {n} Stars', see: "Ko'rish",
    navPlay: "O'yin", navShop: "Do'kon", navTop: 'Reyting', navProfile: 'Profil',
    chooseMap: 'Xarita tanlash', mapHint: "Har davlat — 3 shahar, 12 ta mashhur joy. Narxlar hamma xaritada bir xil.",
    placesOn: '{m} xaritasidagi joylar', transport: 'transport', pickMap: 'Shu xaritani tanlash',
    room: 'Xona', roomCode: 'XONA KODI', copy: 'Nusxalash', copied: 'Nusxalandi', shareTg: 'Telegramda ulashish',
    players: "O'yinchilar", host: 'Xona egasi', emptySeat: "Bo'sh joy", addBot: "+ Bot qo'shish",
    settings: 'Sozlamalar', startMoney: "Boshlang'ich pul", gameTime: "O'yin vaqti", turnTime: 'Yurish vaqti',
    min: 'daqiqa', sec: 'soniya', start: 'Boshlash', need2: "Kamida 2 o'yinchi kerak", waitHost: 'Xona egasi boshlashini kuting',
    leave: 'Chiqish', searching: 'Raqib qidirilmoqda…', searchingSub: "Hech kim topilmasa, botlar bilan boshlaymiz", cancel: 'Bekor qilish',
    enterCode: 'Xona kodini kiriting', join: 'Kirish',
    turnOf: 'Navbat:', you: 'Siz', roll: 'TASHLASH', endTurn: 'Yakunlash', secLeft: '{n} soniya qoldi',
    endHint: "Mulklarim'dan uy qurishingiz mumkin", pay50: "50 to'lash", useCard: 'Kartani ishlatish', inJail: 'Siz turmadasiz — dubl tashlang',
    myProps: 'Mulklarim', reaction: 'Reaksiya', resign: "Taslim bo'lish", resignQ: "Rostdan taslim bo'lasizmi?",
    landed: "Siz <b>{c}</b>'ga tushdingiz — egasi yo'q", rent: 'Ijara', fullGroup: "Guruh to'liq (2/2)", h1: '1 uy bilan', h2: '2 uy bilan',
    hotel: 'Mehmonxona', houseMortgage: 'Uy narxi {h} · Garov {m}', youHave: 'Sizda: {n}', skip: "O'tkazish", buyFor: 'Sotib olish · {n}',
    autoSkip: "30 soniyada tanlamasangiz — avtomatik o'tkaziladi", owner: 'Egasi', noOwner: "Egasi yo'q", mortgaged: 'Garovda',
    railRent: '1 ta: 25 · 2 ta: 50 · 3 ta: 100 · 4 ta: 200', houses: '{n} uy', build: '+ Uy {n}', sellH: 'Sotish +{n}',
    mortgage: 'Garov +{n}', unmortgage: 'Qaytarish −{n}', noProps: "Hali mulkingiz yo'q", close: 'Yopish',
    win: "G'alaba!", gameOver: "O'yin tugadi", place: '{n}-o\'rin', winnerLine: '{n} — eng boy magnat', byTime: 'Vaqt tugadi', byLast: 'Raqiblar bankrot bo\'ldi',
    worth: 'Boylik {n}', bankruptL: 'Bankrot', diamonds: 'Olmos', newRating: 'Yangi reyting', rematch: 'Revansh', shareResult: 'Natijani ulashish', home: 'Bosh sahifa',
    shop: "Do'kon", vipTitle: 'VIP Magnat', vipF1: '— Barcha skinlar', vipF2: '— 6 kishilik xona + "Dunyo" xaritasi',
    vipF3: '— Sevimli rang, VIP reaksiyalar', vipF4: '— Har kuni +30 olmos, profilda VIP belgi', month1: '1 oy', month3: '3 oy · tejamkor',
    vipActive: 'VIP faol: {d} gacha', vipForever: 'VIP faol (admin)', skins: 'Figuralar', inUse: 'Ishlatilmoqda', use: 'Ishlatish',
    vipOr: 'VIP · yoki {n}', top: 'Reyting', topSub: "Eng kuchli magnatlar", profile: 'Profil', games: "O'yinlar", wins: "G'alabalar",
    winRate: "G'alaba %", bestStreak: 'Eng uzun seriya', language: 'Til', favColor: 'Sevimli rang', favColorHint: "O'yin boshida shu rang sizga beriladi (agar boshqa VIP olmagan bo'lsa).",
    rating: 'Reyting', bot: 'Bot', offline: 'oflayn', autoPlay: 'avto', connecting: 'Ulanmoqda…', reconnect: 'Qayta ulanmoqda…',
    shareText: "Tycoon World'da men bilan o'yna! Xona kodi: {c}", shareWin: "Tycoon World'da {p}-o'rinni oldim! 🎲",
    vipNeed: 'Bu VIP uchun', diamondsNeed: 'Olmos yetarli emas', paid: "To'lov qabul qilindi!",
    cells: { start: 'START', jail: 'TURMA', free: 'DAM OLISH', gotojail: 'TURMAGA', gotojail2: 'BOR', chance: 'Imkoniyat', tax: 'Soliq' },
    ev: {
      buy: '{p} {c}ni sotib oldi (−{a})', rent: "{p} {to}ga {a} ijara to'ladi ({c})", start: '{p} START: +{a}', tax: "{p} soliq to'ladi −{a}",
      jail: '{p} turmaga tushdi', jailOut: '{p} turmadan chiqdi', build: '{p} {c}da uy qurdi', bankrupt: '{p} bankrot bo\'ldi!',
      skip: "{p} {c}ni o'tkazdi", mortgage: '{p} {c}ni garovga qo\'ydi (+{a})', unmortgage: '{p} {c}ni garovdan qaytardi', sellHouse: '{p} {c}dagi uyni sotdi (+{a})',
      roll: '{p}: {d}', auto: '{p} avtomatik rejimga o\'tdi', card: '{p}: «{card}»', payCard: "{p} to'ladi −{a}", getCard: '{p} oldi +{a}',
      resign: "{p} taslim bo'ldi",
    },
    cards: {
      dividend: 'Dividend: +150', fine: 'Jarima: −100', gostart: "START'ga bor", jail: 'Turmaga bor', back3: '3 katak orqaga',
      rail: 'Eng yaqin transportga bor', collect: 'Har biridan 30 ol', payeach: "Har biriga 30 ber", jailfree: 'Turmadan bepul chiqish kartasi',
      repairs: "Ta'mir: har uy uchun −25", lottery: 'Lotereya: +100', go21: '{c21} ga bor', go13: '{c13} ga bor', audit: 'Soliq tekshiruvi: −50',
      investor: 'Investor: +200', fwd3: '3 katak oldinga',
    },
    errors: {
      room_not_found: 'Xona topilmadi', room_full: "Xona to'la", room_started: "O'yin allaqachon boshlangan", need_players: "Kamida 2 o'yinchi kerak",
      need_vip: 'Bu VIP uchun', no_diamonds: 'Olmos yetarli emas', money: 'Pul yetarli emas', nd_bad_move: "Bunday yurish mumkin emas", ck_bad_move: "Bunday yurish mumkin emas", ch_bad_move: "Bunday yurish mumkin emas", mf_same_save: "Shifokor bir odamni ketma-ket ikki kecha qutqara olmaydi", un_bad: "Bu kartani hozir tashlab bo'lmaydi", not_your_turn: 'Hozir sizning navbatingiz emas',
      cant_build: "Bu yerga qurib bo'lmaydi", has_houses: 'Avval guruhdagi uylarni soting', payments_off: "To'lov hozircha ishlamayapti", auth: 'Telegram orqali kiring',
      kicked: 'Sizni xonadan chiqarishdi',
    },
  },
  ru: {
    tagline: 'Покупай города, собирай аренду, разоряй соперников',
    map: 'Карта', change: 'Изменить', quick: 'БЫСТРАЯ ИГРА', quickSub: '2–4 игрока · ~15 минут',
    friends: 'С друзьями', friendsSub: 'Создай комнату и отправь ссылку', byCode: 'По коду', byCodeSub: 'Например: K7Q2',
    vipBanner: 'VIP — комнаты на 6, скины', from: '{n} Stars в месяц', see: 'Смотреть',
    navPlay: 'Игра', navShop: 'Магазин', navTop: 'Рейтинг', navProfile: 'Профиль',
    chooseMap: 'Выбор карты', mapHint: 'В каждой стране 3 города и 12 мест. Цены на всех картах одинаковые.',
    placesOn: 'Места на карте «{m}»', transport: 'транспорт', pickMap: 'Выбрать эту карту',
    room: 'Комната', roomCode: 'КОД КОМНАТЫ', copy: 'Копировать', copied: 'Скопировано', shareTg: 'Поделиться в Telegram',
    players: 'Игроки', host: 'Хозяин', emptySeat: 'Свободно', addBot: '+ Добавить бота',
    settings: 'Настройки', startMoney: 'Стартовые деньги', gameTime: 'Время игры', turnTime: 'Время хода',
    min: 'мин', sec: 'сек', start: 'Начать', need2: 'Нужно минимум 2 игрока', waitHost: 'Ждём, пока хозяин начнёт',
    leave: 'Выйти', searching: 'Ищем соперников…', searchingSub: 'Если никого нет — начнём с ботами', cancel: 'Отмена',
    enterCode: 'Введите код комнаты', join: 'Войти',
    turnOf: 'Ходит:', you: 'Вы', roll: 'БРОСИТЬ', endTurn: 'Завершить', secLeft: 'Осталось {n} сек',
    endHint: 'Можно строить дома в «Моё имущество»', pay50: 'Заплатить 50', useCard: 'Использовать карту', inJail: 'Вы в тюрьме — выбросьте дубль',
    myProps: 'Имущество', reaction: 'Реакция', resign: 'Сдаться', resignQ: 'Точно сдаться?',
    landed: 'Вы попали на <b>{c}</b> — у него нет владельца', rent: 'Аренда', fullGroup: 'Вся группа (2/2)', h1: 'С 1 домом', h2: 'С 2 домами',
    hotel: 'Отель', houseMortgage: 'Дом {h} · Залог {m}', youHave: 'У вас: {n}', skip: 'Пропустить', buyFor: 'Купить · {n}',
    autoSkip: 'Если не выбрать за 30 сек — пропуск', owner: 'Владелец', noOwner: 'Нет владельца', mortgaged: 'В залоге',
    railRent: '1: 25 · 2: 50 · 3: 100 · 4: 200', houses: '{n} дом.', build: '+ Дом {n}', sellH: 'Продать +{n}',
    mortgage: 'Залог +{n}', unmortgage: 'Выкупить −{n}', noProps: 'У вас пока нет имущества', close: 'Закрыть',
    win: 'Победа!', gameOver: 'Игра окончена', place: '{n} место', winnerLine: '{n} — самый богатый магнат', byTime: 'Время вышло', byLast: 'Соперники обанкротились',
    worth: 'Капитал {n}', bankruptL: 'Банкрот', diamonds: 'Алмазы', newRating: 'Новый рейтинг', rematch: 'Реванш', shareResult: 'Поделиться', home: 'На главную',
    shop: 'Магазин', vipTitle: 'VIP Магнат', vipF1: '— Все скины', vipF2: '— Комнаты на 6 + карта «Столицы мира»',
    vipF3: '— Любимый цвет, VIP-реакции', vipF4: '— +30 алмазов в день, значок VIP', month1: '1 месяц', month3: '3 месяца · выгодно',
    vipActive: 'VIP до {d}', vipForever: 'VIP активен (админ)', skins: 'Фишки', inUse: 'Используется', use: 'Выбрать',
    vipOr: 'VIP · или {n}', top: 'Рейтинг', topSub: 'Сильнейшие магнаты', profile: 'Профиль', games: 'Игры', wins: 'Победы',
    winRate: 'Побед %', bestStreak: 'Лучшая серия', language: 'Язык', favColor: 'Любимый цвет', favColorHint: 'Этот цвет достанется вам в начале игры (если его не занял другой VIP).',
    rating: 'Рейтинг', bot: 'Бот', offline: 'офлайн', autoPlay: 'авто', connecting: 'Подключение…', reconnect: 'Переподключение…',
    shareText: 'Сыграй со мной в Tycoon World! Код комнаты: {c}', shareWin: 'Я занял {p} место в Tycoon World! 🎲',
    vipNeed: 'Только для VIP', diamondsNeed: 'Не хватает алмазов', paid: 'Оплата получена!',
    cells: { start: 'СТАРТ', jail: 'ТЮРЬМА', free: 'ОТДЫХ', gotojail: 'В', gotojail2: 'ТЮРЬМУ', chance: 'Шанс', tax: 'Налог' },
    ev: {
      buy: '{p} купил {c} (−{a})', rent: '{p} заплатил {to} аренду {a} ({c})', start: '{p} СТАРТ: +{a}', tax: '{p} заплатил налог −{a}',
      jail: '{p} попал в тюрьму', jailOut: '{p} вышел из тюрьмы', build: '{p} построил дом: {c}', bankrupt: '{p} обанкротился!',
      skip: '{p} пропустил {c}', mortgage: '{p} заложил {c} (+{a})', unmortgage: '{p} выкупил {c}', sellHouse: '{p} продал дом: {c} (+{a})',
      roll: '{p}: {d}', auto: '{p} переведён в авторежим', card: '{p}: «{card}»', payCard: '{p} заплатил −{a}', getCard: '{p} получил +{a}',
      resign: '{p} сдался',
    },
    cards: {
      dividend: 'Дивиденды: +150', fine: 'Штраф: −100', gostart: 'Идите на СТАРТ', jail: 'Идите в тюрьму', back3: 'Назад на 3 клетки',
      rail: 'К ближайшему транспорту', collect: 'Получите по 30 с каждого', payeach: 'Заплатите каждому по 30', jailfree: 'Бесплатный выход из тюрьмы',
      repairs: 'Ремонт: −25 за каждый дом', lottery: 'Лотерея: +100', go21: 'Идите на {c21}', go13: 'Идите на {c13}', audit: 'Налоговая проверка: −50',
      investor: 'Инвестор: +200', fwd3: 'Вперёд на 3 клетки',
    },
    errors: {
      room_not_found: 'Комната не найдена', room_full: 'Комната заполнена', room_started: 'Игра уже началась', need_players: 'Нужно минимум 2 игрока',
      need_vip: 'Только для VIP', no_diamonds: 'Не хватает алмазов', money: 'Не хватает денег', nd_bad_move: 'Так ходить нельзя', ck_bad_move: 'Так ходить нельзя', ch_bad_move: 'Так ходить нельзя', mf_same_save: "Доктор не может спасать одного и того же две ночи подряд", un_bad: 'Эту карту сейчас нельзя сыграть', not_your_turn: 'Сейчас не ваш ход',
      cant_build: 'Здесь нельзя строить', has_houses: 'Сначала продайте дома в группе', payments_off: 'Оплата временно недоступна', auth: 'Откройте через Telegram',
      kicked: 'Вас удалили из комнаты',
    },
  },
  en: {
    tagline: 'Buy cities, collect rent, bankrupt your rivals',
    map: 'Map', change: 'Change', quick: 'QUICK GAME', quickSub: '2–4 players · ~15 min',
    friends: 'With friends', friendsSub: 'Open a room, send the link', byCode: 'By code', byCodeSub: 'e.g. K7Q2',
    vipBanner: 'VIP — 6-player rooms, skins', from: '{n} Stars / month', see: 'View',
    navPlay: 'Play', navShop: 'Shop', navTop: 'Top', navProfile: 'Profile',
    chooseMap: 'Choose a map', mapHint: 'Each country has 3 cities and 12 landmarks. Prices are the same on every map.',
    placesOn: 'Places on the {m} map', transport: 'transport', pickMap: 'Choose this map',
    room: 'Room', roomCode: 'ROOM CODE', copy: 'Copy', copied: 'Copied', shareTg: 'Share in Telegram',
    players: 'Players', host: 'Host', emptySeat: 'Empty seat', addBot: '+ Add bot',
    settings: 'Settings', startMoney: 'Starting money', gameTime: 'Game time', turnTime: 'Turn time',
    min: 'min', sec: 'sec', start: 'Start', need2: 'At least 2 players needed', waitHost: 'Waiting for the host to start',
    leave: 'Leave', searching: 'Looking for rivals…', searchingSub: "If nobody shows up, we'll start with bots", cancel: 'Cancel',
    enterCode: 'Enter room code', join: 'Join',
    turnOf: 'Turn:', you: 'You', roll: 'ROLL', endTurn: 'End turn', secLeft: '{n} s left',
    endHint: 'You can build houses in My property', pay50: 'Pay 50', useCard: 'Use card', inJail: "You're in jail — roll doubles",
    myProps: 'My property', reaction: 'React', resign: 'Resign', resignQ: 'Really resign?',
    landed: 'You landed on <b>{c}</b> — no owner', rent: 'Rent', fullGroup: 'Full group (2/2)', h1: 'With 1 house', h2: 'With 2 houses',
    hotel: 'Hotel', houseMortgage: 'House {h} · Mortgage {m}', youHave: 'You have: {n}', skip: 'Skip', buyFor: 'Buy · {n}',
    autoSkip: 'Skipped automatically after 30 s', owner: 'Owner', noOwner: 'No owner', mortgaged: 'Mortgaged',
    railRent: '1: 25 · 2: 50 · 3: 100 · 4: 200', houses: '{n} house', build: '+ House {n}', sellH: 'Sell +{n}',
    mortgage: 'Mortgage +{n}', unmortgage: 'Redeem −{n}', noProps: 'No property yet', close: 'Close',
    win: 'Victory!', gameOver: 'Game over', place: '#{n}', winnerLine: '{n} — the richest tycoon', byTime: "Time's up", byLast: 'Rivals went bankrupt',
    worth: 'Worth {n}', bankruptL: 'Bankrupt', diamonds: 'Diamonds', newRating: 'New rating', rematch: 'Rematch', shareResult: 'Share result', home: 'Home',
    shop: 'Shop', vipTitle: 'VIP Tycoon', vipF1: '— All skins', vipF2: '— 6-player rooms + World map',
    vipF3: '— Favorite color, VIP reactions', vipF4: '— +30 diamonds daily, VIP badge', month1: '1 month', month3: '3 months · save',
    vipActive: 'VIP until {d}', vipForever: 'VIP active (admin)', skins: 'Pieces', inUse: 'In use', use: 'Use',
    vipOr: 'VIP · or {n}', top: 'Leaderboard', topSub: 'Strongest tycoons', profile: 'Profile', games: 'Games', wins: 'Wins',
    winRate: 'Win rate', bestStreak: 'Best streak', language: 'Language', favColor: 'Favorite color', favColorHint: 'You get this color at game start (unless another VIP took it).',
    rating: 'Rating', bot: 'Bot', offline: 'offline', autoPlay: 'auto', connecting: 'Connecting…', reconnect: 'Reconnecting…',
    shareText: 'Play Tycoon World with me! Room code: {c}', shareWin: 'I took #{p} in Tycoon World! 🎲',
    vipNeed: 'VIP only', diamondsNeed: 'Not enough diamonds', paid: 'Payment received!',
    cells: { start: 'START', jail: 'JAIL', free: 'REST', gotojail: 'GO TO', gotojail2: 'JAIL', chance: 'Chance', tax: 'Tax' },
    ev: {
      buy: '{p} bought {c} (−{a})', rent: '{p} paid {to} {a} rent ({c})', start: '{p} START: +{a}', tax: '{p} paid tax −{a}',
      jail: '{p} went to jail', jailOut: '{p} left jail', build: '{p} built a house on {c}', bankrupt: '{p} went bankrupt!',
      skip: '{p} skipped {c}', mortgage: '{p} mortgaged {c} (+{a})', unmortgage: '{p} redeemed {c}', sellHouse: '{p} sold a house on {c} (+{a})',
      roll: '{p}: {d}', auto: '{p} switched to auto-play', card: '{p}: “{card}”', payCard: '{p} paid −{a}', getCard: '{p} got +{a}',
      resign: '{p} resigned',
    },
    cards: {
      dividend: 'Dividend: +150', fine: 'Fine: −100', gostart: 'Go to START', jail: 'Go to jail', back3: 'Go back 3 spaces',
      rail: 'Go to the nearest transport', collect: 'Collect 30 from everyone', payeach: 'Pay everyone 30', jailfree: 'Get out of jail free',
      repairs: 'Repairs: −25 per house', lottery: 'Lottery: +100', go21: 'Go to {c21}', go13: 'Go to {c13}', audit: 'Tax audit: −50',
      investor: 'Investor: +200', fwd3: 'Move forward 3',
    },
    errors: {
      room_not_found: 'Room not found', room_full: 'Room is full', room_started: 'Game already started', need_players: 'At least 2 players needed',
      need_vip: 'VIP only', no_diamonds: 'Not enough diamonds', money: 'Not enough money', nd_bad_move: "That move isn't allowed", ck_bad_move: "That move isn't allowed", ch_bad_move: "That move isn't allowed", mf_same_save: "The doctor can't save the same person two nights in a row", un_bad: "You can't play that card now", not_your_turn: 'Not your turn',
      cant_build: "Can't build here", has_houses: 'Sell the houses in this group first', payments_off: 'Payments unavailable right now', auth: 'Open via Telegram',
      kicked: 'You were removed from the room',
    },
  },
};

const EXTRA = {
  uz: {
    navTasks: 'Bonuslar', tasks: 'Bonuslar', dailyTitle: 'Kunlik bonus', dayN: '{n}-kun', claim: 'Olish', claimed: 'Olindi', vipX2: 'VIP ×2',
    dailyHint: "Har kuni kiring — mukofot oshib boradi. 1 kun o'tkazib yuborsangiz, 1-kundan boshlanadi.",
    wheel: "Omad g'ildiragi", spin: 'AYLANTIRISH', spinsLeft: 'Bugun: {n} ta urinish', noSpins: 'Ertaga yana keling', vipMoreSpins: "VIP — kuniga 2 marta",
    prizeDiamonds: '+{n} olmos!', prizeVip: '{d} kunlik VIP!', prizeSkin: 'Yangi figura: {s}!',
    quests: 'Kunlik vazifalar', questReset: "Har kuni yangilanadi",
    q: { play2: "2 ta o'yin o'yna", play3: "3 ta o'yin o'yna", win1: "1 marta g'alaba qozon", buy5: '5 ta joy sotib ol', build3: '3 ta uy qur', rent500: "500 ijara yig'", friends1: "Do'stlar xonasida o'yna", top2: "Top-2 ga kir" },
    invite: "Do'stni taklif qil", inviteSub: 'Ikkalangizga +{n} olmos', inviteText: "Tycoon World'da shaharlarni sotib olamiz! Qo'shil, +100 olmos sovg'a 🎁", refs: 'Taklif qilganlar: {n}', inviteBtn: 'Taklif qilish',
    badgesTitle: 'Nishonlar', newBadge: 'Yangi nishon!', badgeReward: 'Har nishon uchun +{n} olmos',
    b: {
      first_game: "Birinchi o'yin", first_win: "Birinchi g'alaba", games10: "10 ta o'yin", games100: "100 ta o'yin", wins10: "10 g'alaba", wins50: "50 g'alaba",
      streak3: "3 ketma-ket g'alaba", monopoly: "To'liq guruh", hotel: 'Mehmonxona egasi', rails4: 'Transport qiroli', tycoon: 'Magnat (5 000)',
      bankrupter: 'Bankrot qiluvchi', rent1000: "1 000 ijara", friends: "Do'stlar bilan", vip: 'VIP',
    },
    lg: { bronze: 'Bronza', silver: 'Kumush', gold: 'Oltin', platinum: 'Platina', diamond: 'Olmos' },
    league: 'Liga', overall: 'Umumiy', weeklyTab: 'Haftalik', weeklyHint: "Hafta oxirida top-3: {a} · {b} · {c} olmos", yourRank: "Sizning o'rningiz: {n}", pts: 'ochko',
    boardStyle: 'Stol dizayni', premiumBoard: 'Premium', standardBoard: 'Standart',
    vipF5: '— Premium stol: joylarning rasmlari, yorug\' izlar, animatsiyalar', premiumPreview: "Premium stolni ko'rish", premiumTitle: 'Premium stol',
    premiumTeaser: "Premium stolda o'ynab ko'ring: rasmlar, izlar va animatsiyalar", vipMapLocked: 'Bu xarita VIP uchun',
    doubles: 'DUBL!', passStart: 'START +200', rentPaid: '{p} → {to}: −{a}', landedOn: '{p} → {c}', boughtIt: 'sotib oldi!', yourTurn: 'Sizning navbatingiz!',
    toastKeys: { refJoined: "Do'stingiz qo'shildi! +{n} olmos", giftVip: "Sizga {days} kunlik VIP sovg'a qilindi! 🎁", giftDiamonds: "Sizga {n} olmos sovg'a qilindi! 🎁", weeklyPrize: "Haftalik reyting: {place}-o'rin! +{n} olmos 🏆" },
    adminPanel: 'Admin panel',
  },
  ru: {
    navTasks: 'Бонусы', tasks: 'Бонусы', dailyTitle: 'Ежедневный бонус', dayN: 'День {n}', claim: 'Забрать', claimed: 'Получено', vipX2: 'VIP ×2',
    dailyHint: 'Заходите каждый день — награда растёт. Пропустите день — начнёте с 1-го.',
    wheel: 'Колесо удачи', spin: 'КРУТИТЬ', spinsLeft: 'Сегодня: {n} попыт.', noSpins: 'Приходите завтра', vipMoreSpins: 'VIP — 2 раза в день',
    prizeDiamonds: '+{n} алмазов!', prizeVip: 'VIP на {d} дн.!', prizeSkin: 'Новая фишка: {s}!',
    quests: 'Задания дня', questReset: 'Обновляются каждый день',
    q: { play2: 'Сыграйте 2 игры', play3: 'Сыграйте 3 игры', win1: 'Победите 1 раз', buy5: 'Купите 5 мест', build3: 'Постройте 3 дома', rent500: 'Соберите 500 аренды', friends1: 'Сыграйте с друзьями', top2: 'Займите топ-2' },
    invite: 'Пригласи друга', inviteSub: 'Вам обоим +{n} алмазов', inviteText: 'Скупаем города в Tycoon World! Присоединяйся, +100 алмазов в подарок 🎁', refs: 'Приглашено: {n}', inviteBtn: 'Пригласить',
    badgesTitle: 'Значки', newBadge: 'Новый значок!', badgeReward: '+{n} алмазов за каждый значок',
    b: {
      first_game: 'Первая игра', first_win: 'Первая победа', games10: '10 игр', games100: '100 игр', wins10: '10 побед', wins50: '50 побед',
      streak3: '3 победы подряд', monopoly: 'Вся группа', hotel: 'Владелец отеля', rails4: 'Король транспорта', tycoon: 'Магнат (5 000)',
      bankrupter: 'Разоритель', rent1000: '1 000 аренды', friends: 'С друзьями', vip: 'VIP',
    },
    lg: { bronze: 'Бронза', silver: 'Серебро', gold: 'Золото', platinum: 'Платина', diamond: 'Алмаз' },
    league: 'Лига', overall: 'Общий', weeklyTab: 'Неделя', weeklyHint: 'В конце недели топ-3: {a} · {b} · {c} алмазов', yourRank: 'Ваше место: {n}', pts: 'очк.',
    boardStyle: 'Дизайн стола', premiumBoard: 'Премиум', standardBoard: 'Стандарт',
    vipF5: '— Премиум-стол: фото мест, светящиеся следы, анимации', premiumPreview: 'Посмотреть премиум-стол', premiumTitle: 'Премиум-стол',
    premiumTeaser: 'Попробуйте премиум-стол: фото, следы и анимации', vipMapLocked: 'Эта карта для VIP',
    doubles: 'ДУБЛЬ!', passStart: 'СТАРТ +200', rentPaid: '{p} → {to}: −{a}', landedOn: '{p} → {c}', boughtIt: 'купил!', yourTurn: 'Ваш ход!',
    toastKeys: { refJoined: 'Ваш друг присоединился! +{n} алмазов', giftVip: 'Вам подарили VIP на {days} дн.! 🎁', giftDiamonds: 'Вам подарили {n} алмазов! 🎁', weeklyPrize: 'Недельный рейтинг: {place} место! +{n} алмазов 🏆' },
    adminPanel: 'Админ-панель',
  },
  en: {
    navTasks: 'Bonuses', tasks: 'Bonuses', dailyTitle: 'Daily bonus', dayN: 'Day {n}', claim: 'Claim', claimed: 'Claimed', vipX2: 'VIP ×2',
    dailyHint: 'Come back every day — rewards grow. Miss a day and you restart at day 1.',
    wheel: 'Lucky wheel', spin: 'SPIN', spinsLeft: 'Today: {n} spin(s)', noSpins: 'Come back tomorrow', vipMoreSpins: 'VIP — 2 spins a day',
    prizeDiamonds: '+{n} diamonds!', prizeVip: '{d}-day VIP!', prizeSkin: 'New piece: {s}!',
    quests: 'Daily quests', questReset: 'Refreshed every day',
    q: { play2: 'Play 2 games', play3: 'Play 3 games', win1: 'Win 1 game', buy5: 'Buy 5 places', build3: 'Build 3 houses', rent500: 'Collect 500 rent', friends1: 'Play with friends', top2: 'Finish top-2' },
    invite: 'Invite a friend', inviteSub: '+{n} diamonds for both of you', inviteText: "Let's buy cities in Tycoon World! Join and get 100 diamonds 🎁", refs: 'Invited: {n}', inviteBtn: 'Invite',
    badgesTitle: 'Badges', newBadge: 'New badge!', badgeReward: '+{n} diamonds per badge',
    b: {
      first_game: 'First game', first_win: 'First win', games10: '10 games', games100: '100 games', wins10: '10 wins', wins50: '50 wins',
      streak3: '3 wins in a row', monopoly: 'Full group', hotel: 'Hotel owner', rails4: 'Transport king', tycoon: 'Tycoon (5,000)',
      bankrupter: 'Bankrupter', rent1000: '1,000 rent', friends: 'With friends', vip: 'VIP',
    },
    lg: { bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum', diamond: 'Diamond' },
    league: 'League', overall: 'Overall', weeklyTab: 'Weekly', weeklyHint: 'Weekly top-3 get {a} · {b} · {c} diamonds', yourRank: 'Your rank: {n}', pts: 'pts',
    boardStyle: 'Board style', premiumBoard: 'Premium', standardBoard: 'Standard',
    vipF5: '— Premium board: landmark photos, glowing trails, animations', premiumPreview: 'Preview premium board', premiumTitle: 'Premium board',
    premiumTeaser: 'Try the premium board: photos, trails and animations', vipMapLocked: 'This map is VIP only',
    doubles: 'DOUBLES!', passStart: 'START +200', rentPaid: '{p} → {to}: −{a}', landedOn: '{p} → {c}', boughtIt: 'bought it!', yourTurn: 'Your turn!',
    toastKeys: { refJoined: 'Your friend joined! +{n} diamonds', giftVip: 'You got {days} days of VIP! 🎁', giftDiamonds: 'You got {n} diamonds! 🎁', weeklyPrize: 'Weekly rank #{place}! +{n} diamonds 🏆' },
    adminPanel: 'Admin panel',
  },
};
const ERR_EXTRA = {
  uz: { banned: 'Hisobingiz bloklangan', no_spins: 'Bugungi urinishlar tugadi', forbidden: "Ruxsat yo'q", admin_error: 'Admin xatosi', not_found: 'Topilmadi' },
  ru: { banned: 'Ваш аккаунт заблокирован', no_spins: 'Попытки на сегодня закончились', forbidden: 'Нет доступа', admin_error: 'Ошибка', not_found: 'Не найдено' },
  en: { banned: 'Your account is blocked', no_spins: 'No spins left today', forbidden: 'Forbidden', admin_error: 'Admin error', not_found: 'Not found' },
};
for (const l of Object.keys(D)) { Object.assign(D[l], EXTRA[l]); Object.assign(D[l].errors, ERR_EXTRA[l]); }

const EXTRA3 = {
  uz: {
    settings2: 'Sozlamalar', fontSize: "Shrift o'lchami", fs: { s: 'Kichik', m: "O'rta", l: 'Katta' }, appTheme: 'Ilova mavzusi',
    uiT: { night: 'Tun', ocean: 'Okean', royal: 'Qirollik oltini', amethyst: 'Ametist' }, haptics: 'Vibratsiya', on: 'Yoqilgan', off: "O'chirilgan",
    tabVip: 'VIP', tabSkins: 'Figuralar', tabDice: 'Zarlar', tabThemes: 'Stollar', tabBoost: 'Boosterlar',
    skinN: { classic: 'Klassik', car: 'Mashina', plane: 'Samolyot', ship: 'Kema', tower: 'Minora', crown: 'Toj', rocket: 'Raketa', gem: 'Olmos' },
    diceN: { classic: 'Klassik', ruby: 'Yoqut', emerald: 'Zumrad', gold: 'Oltin', neon: 'Neon', galaxy: 'Galaktika' },
    themeN: { classic: 'Klassik', night: 'Tungi shahar', casino: 'Kazino', sunset: 'Shom', gold: 'Oltin premium', neon: 'Neon premium' },
    boostN: { shield: 'Qalqon', jailfree: 'Turmadan ozod' },
    boostD: { shield: "O'yinda 1 marta ijara to'lamaysiz", jailfree: "O'yinni «turmadan bepul chiqish» kartasi bilan boshlaysiz" },
    inv: 'Sizda: {n}', equipOn: "O'yinda ishlatish: yoqilgan", equipOff: "O'yinda ishlatish: o'chiq", buy: 'Sotib olish', vipOnly: 'Faqat VIP',
    vipForDiamonds: 'Olmosga VIP', vipDays: '{d} kunlik VIP', premiumTag: 'Rasmli', ownedAll: "VIP'da barcha bezaklar tekin",
    didYouKnow: 'Bilasizmi?', shieldUsed: '🛡 {p} qalqon ishlatdi — ijara to\'lanmadi', boughtOk: 'Sotib olindi!', notOwned: 'Avval sotib oling',
    myLand: 'Mening hududim', props: 'mulk',
  },
  ru: {
    settings2: 'Настройки', fontSize: 'Размер шрифта', fs: { s: 'Мелкий', m: 'Средний', l: 'Крупный' }, appTheme: 'Тема приложения',
    uiT: { night: 'Ночь', ocean: 'Океан', royal: 'Королевское золото', amethyst: 'Аметист' }, haptics: 'Вибрация', on: 'Вкл', off: 'Выкл',
    tabVip: 'VIP', tabSkins: 'Фишки', tabDice: 'Кубики', tabThemes: 'Столы', tabBoost: 'Бустеры',
    skinN: { classic: 'Классика', car: 'Машина', plane: 'Самолёт', ship: 'Корабль', tower: 'Минарет', crown: 'Корона', rocket: 'Ракета', gem: 'Алмаз' },
    diceN: { classic: 'Классика', ruby: 'Рубин', emerald: 'Изумруд', gold: 'Золото', neon: 'Неон', galaxy: 'Галактика' },
    themeN: { classic: 'Классика', night: 'Ночной город', casino: 'Казино', sunset: 'Закат', gold: 'Золотой премиум', neon: 'Неон премиум' },
    boostN: { shield: 'Щит', jailfree: 'Свобода' },
    boostD: { shield: 'Один раз за игру не платите аренду', jailfree: 'Начинаете игру с картой «выход из тюрьмы»' },
    inv: 'У вас: {n}', equipOn: 'Использовать в игре: вкл', equipOff: 'Использовать в игре: выкл', buy: 'Купить', vipOnly: 'Только VIP',
    vipForDiamonds: 'VIP за алмазы', vipDays: 'VIP на {d} дн.', premiumTag: 'С фото', ownedAll: 'С VIP все украшения бесплатно',
    didYouKnow: 'А вы знали?', shieldUsed: '🛡 {p} использовал щит — аренда не уплачена', boughtOk: 'Куплено!', notOwned: 'Сначала купите',
    myLand: 'Моя территория', props: 'имущ.',
  },
  en: {
    settings2: 'Settings', fontSize: 'Font size', fs: { s: 'Small', m: 'Medium', l: 'Large' }, appTheme: 'App theme',
    uiT: { night: 'Night', ocean: 'Ocean', royal: 'Royal gold', amethyst: 'Amethyst' }, haptics: 'Vibration', on: 'On', off: 'Off',
    tabVip: 'VIP', tabSkins: 'Pieces', tabDice: 'Dice', tabThemes: 'Boards', tabBoost: 'Boosters',
    skinN: { classic: 'Classic', car: 'Car', plane: 'Plane', ship: 'Ship', tower: 'Minaret', crown: 'Crown', rocket: 'Rocket', gem: 'Diamond' },
    diceN: { classic: 'Classic', ruby: 'Ruby', emerald: 'Emerald', gold: 'Gold', neon: 'Neon', galaxy: 'Galaxy' },
    themeN: { classic: 'Classic', night: 'Night city', casino: 'Casino', sunset: 'Sunset', gold: 'Gold premium', neon: 'Neon premium' },
    boostN: { shield: 'Shield', jailfree: 'Jail pass' },
    boostD: { shield: 'Skip paying rent once per game', jailfree: 'Start the game with a get-out-of-jail card' },
    inv: 'You have: {n}', equipOn: 'Use in game: on', equipOff: 'Use in game: off', buy: 'Buy', vipOnly: 'VIP only',
    vipForDiamonds: 'VIP for diamonds', vipDays: '{d}-day VIP', premiumTag: 'Photos', ownedAll: 'VIP unlocks all cosmetics',
    didYouKnow: 'Did you know?', shieldUsed: '🛡 {p} used a shield — no rent paid', boughtOk: 'Purchased!', notOwned: 'Buy it first',
    myLand: 'My land', props: 'props',
  },
};
for (const l of Object.keys(D)) { Object.assign(D[l], EXTRA3[l]); D[l].errors.not_owned = EXTRA3[l].notOwned; }

const EXTRA4 = {
  uz: { chat: 'Chat', chatPh: 'Xabar yozing…', chatEmpty: "Hali xabar yo'q. Birinchi bo'lib yozing! 👋", chatQuick: ['Salom! 👋', 'Omad! 🍀', 'Zo\'r yurish! 🔥', 'Voy 😂', 'Tezroq! ⏳', 'GG 🤝'] },
  ru: { chat: 'Чат', chatPh: 'Напишите сообщение…', chatEmpty: 'Сообщений пока нет. Напишите первым! 👋', chatQuick: ['Привет! 👋', 'Удачи! 🍀', 'Отличный ход! 🔥', 'Ого 😂', 'Быстрее! ⏳', 'GG 🤝'] },
  en: { chat: 'Chat', chatPh: 'Type a message…', chatEmpty: 'No messages yet. Say hi first! 👋', chatQuick: ['Hi! 👋', 'Good luck! 🍀', 'Nice move! 🔥', 'Wow 😂', 'Hurry up! ⏳', 'GG 🤝'] },
};
for (const l of Object.keys(D)) { Object.assign(D[l], EXTRA4[l]); D[l].errors.chat_slow = { uz: 'Biroz sekinroq 🙂', ru: 'Чуть помедленнее 🙂', en: 'Slow down a bit 🙂' }[l]; }

const EXTRA5 = {
  uz: { menu: 'Menyu', history: "O'yin tarixi", historyEmpty: "Hali hech narsa bo'lmadi", archive: "O'yin arxivi", archiveSub: "Har bir o'yiningiz: kod, natija va to'liq tarix", noGames: "Hali o'yinlar yo'q. Birinchi o'yiningizni o'ynang! 🎲", minS: 'daq', noLog: "Bu o'yinning tarixi saqlanmagan", gameCode: "O'yin kodi", allEvents: 'Barcha hodisalar', more: "Yana ko'rsatish", inGroup: 'Guruh' },
  ru: { menu: 'Меню', history: 'История игры', historyEmpty: 'Пока ничего не произошло', archive: 'Архив игр', archiveSub: 'Каждая ваша игра: код, результат и полная история', noGames: 'Игр пока нет. Сыграйте первую! 🎲', minS: 'мин', noLog: 'История этой игры не сохранилась', gameCode: 'Код игры', allEvents: 'Все события', more: 'Показать ещё', inGroup: 'Группа' },
  en: { menu: 'Menu', history: 'Game history', historyEmpty: 'Nothing has happened yet', archive: 'Game archive', archiveSub: 'Every game you played: code, result and full history', noGames: 'No games yet. Play your first one! 🎲', minS: 'min', noLog: 'History of this game was not saved', gameCode: 'Game code', allEvents: 'All events', more: 'Show more', inGroup: 'Group' },
};
for (const l of Object.keys(D)) Object.assign(D[l], EXTRA5[l]);

const EXTRA6 = {
  uz: {
    lvl: 'Daraja', upgrade: '⬆️ Yangilash', upgradeCost: '⬆️ Yangilash · {n}', maxLevel: '🏨 Maksimal daraja',
    rentNow: 'Hozirgi ijara: {n}', rentNext: 'Keyingisi: {n}', needGroupHotel: '🏨 Mehmonxona uchun guruhning ikkala joyi kerak ({a} + {b})',
    mortgageQ: "Garovga qo'yish:\n+{n} pul olasiz.\n\nLekin garovdagi joydan IJARA OLMAYSIZ. Keyin qaytarib olish −{r} turadi.\n\nDavom etasizmi?",
    mortgageInfo: "🏦 Garov: pul kerak bo'lganda joyni bankka vaqtincha topshirasiz (+{n}). Qaytarib olish −{r}.",
    mortgagedInfo: "🏦 Garovda — bu joydan ijara kelmaydi. Qaytarib oling: −{r}",
    notYourTurnBuild: "Yangilash faqat o'z navbatingizda", howTo: "Qanday o'ynaladi?", howToSub: "2 daqiqada o'rganing",
    errHotel: "Mehmonxona uchun guruhning ikkala joyi ham sizniki bo'lishi kerak",
    pin: {
      youPaid: '💸 Siz {to}ga {a} ijara to\'ladingiz · {c}', paidYou: '💰 {p} sizga {a} ijara to\'ladi · {c}', rent: '💸 {p} → {to}: {a} ijara · {c}',
      youBought: '🏛 Siz {c}ni sotib oldingiz (−{a})', bought: '🏛 {p} {c}ni sotib oldi', youStart: '🏁 START: sizga +{a}',
      youTax: '💸 Soliq: siz −{a} to\'ladingiz', youJail: '🔒 Siz turmaga tushdingiz', jail: '🔒 {p} turmaga tushdi',
      youBuild: '⬆️ Siz {c}ni yangiladingiz ({h}-daraja)', build: '⬆️ {p} {c}ni yangiladi ({h}-daraja)', bankrupt: '💥 {p} bankrot bo\'ldi!',
      youShield: '🛡 Qalqon sizni qutqardi — ijara to\'lanmadi', youCard: '🎲 Sizga karta: {card}', youMortgage: '🏦 Siz {c}ni garovga qo\'ydingiz (+{a})', youGot: '💰 Sizga +{a}', youPaidCard: '💸 Siz −{a} to\'ladingiz',
    },
    guide: [
      ['🎯', 'Maqsad', "Raqiblarni bankrot qiling yoki o'yin vaqti (5–30 daqiqa) tugaganda eng BOY bo'ling. Boylik = pul + joylaringiz + uylaringiz."],
      ['🎲', 'Yurish', "Navbatingizda TASHLASH tugmasini bosing — figurangiz kubikdagi son qadar yuradi. Dubl (4+4) tushsa, yana tashlaysiz."],
      ['🏛', 'Sotib olish', "Hech kimniki bo'lmagan joyga tushsangiz — sotib oling! Joy sizning rangingizga bo'yaladi."],
      ['💰', 'Ijara', "Raqib sizning joyingizga tushsa, sizga ijara to'laydi. Siz raqibnikiga tushsangiz — siz to'laysiz."],
      ['⬆️', 'Yangilash', "Istalgan payt (navbatingiz bo'lmasa ham) «Mulklarim» yoki joyni bosing → «Yangilash». Har daraja ijarani ko'paytiradi: ×5 → ×15 → 🏨 ×30. Mehmonxona uchun guruhning ikkala joyi kerak."],
      ['🎨', 'Guruh', "Bir rangdagi 2 ta joy sizda bo'lsa — ijara ×2 va mehmonxona qurish ochiladi."],
      ['🏦', 'Garov', "Pul tugasa, joyni garovga qo'yib narxining yarmini olasiz. Lekin u joydan ijara kelmaydi. Keyin 55% ga qaytarib olasiz. Bilmasdan bosmang!"],
      ['🔒', 'Turma', "«Turmaga bor»ga tushsangiz yoki 3 dubl tashlasangiz — turmaga ketasiz. 50 to'lab yoki dubl tashlab chiqasiz."],
      ['💡', 'Maslahat', "Boshida ko'p sotib oling, keyin eng ko'p tushiladigan joylarni yangilang. 150–200 pul zaxira qoldiring."],
    ],
  },
  ru: {
    lvl: 'Уровень', upgrade: '⬆️ Улучшить', upgradeCost: '⬆️ Улучшить · {n}', maxLevel: '🏨 Максимальный уровень',
    rentNow: 'Аренда сейчас: {n}', rentNext: 'Следующая: {n}', needGroupHotel: '🏨 Для отеля нужны оба места группы ({a} + {b})',
    mortgageQ: 'Заложить место:\nвы получите +{n}.\n\nНо с заложенного места вы НЕ получаете аренду. Выкуп потом −{r}.\n\nПродолжить?',
    mortgageInfo: '🏦 Залог: когда нужны деньги, временно отдаёте место банку (+{n}). Выкуп −{r}.',
    mortgagedInfo: '🏦 В залоге — аренды нет. Выкупить: −{r}',
    notYourTurnBuild: 'Улучшать можно только в свой ход', howTo: 'Как играть?', howToSub: 'Научитесь за 2 минуты',
    errHotel: 'Для отеля нужны оба места группы',
    pin: {
      youPaid: '💸 Вы заплатили {to} {a} аренды · {c}', paidYou: '💰 {p} заплатил вам {a} аренды · {c}', rent: '💸 {p} → {to}: {a} аренды · {c}',
      youBought: '🏛 Вы купили {c} (−{a})', bought: '🏛 {p} купил {c}', youStart: '🏁 СТАРТ: вам +{a}',
      youTax: '💸 Налог: вы заплатили −{a}', youJail: '🔒 Вы попали в тюрьму', jail: '🔒 {p} попал в тюрьму',
      youBuild: '⬆️ Вы улучшили {c} (ур. {h})', build: '⬆️ {p} улучшил {c} (ур. {h})', bankrupt: '💥 {p} обанкротился!',
      youShield: '🛡 Щит спас вас — аренда не уплачена', youCard: '🎲 Ваша карточка: {card}', youMortgage: '🏦 Вы заложили {c} (+{a})', youGot: '💰 Вам +{a}', youPaidCard: '💸 Вы заплатили −{a}',
    },
    guide: [
      ['🎯', 'Цель', 'Разорите соперников или будьте самым БОГАТЫМ, когда истечёт время игры (5–30 минут). Капитал = деньги + места + дома.'],
      ['🎲', 'Ход', 'В свой ход нажмите БРОСИТЬ — фишка пройдёт столько клеток, сколько выпало. Дубль (4+4) — бросаете ещё раз.'],
      ['🏛', 'Покупка', 'Попали на ничьё место — покупайте! Клетка окрасится в ваш цвет.'],
      ['💰', 'Аренда', 'Соперник на вашем месте платит вам аренду. Вы на чужом — платите вы.'],
      ['⬆️', 'Улучшение', 'В любой момент (даже не в свой ход) «Имущество» или нажмите на место → «Улучшить». Каждый уровень увеличивает аренду: ×5 → ×15 → 🏨 ×30. Для отеля нужны оба места группы.'],
      ['🎨', 'Группа', 'Оба места одного цвета у вас — аренда ×2 и открывается отель.'],
      ['🏦', 'Залог', 'Нет денег — заложите место и получите половину цены. Но аренды с него не будет. Выкуп — 55%. Не нажимайте случайно!'],
      ['🔒', 'Тюрьма', 'Клетка «В тюрьму» или 3 дубля подряд — тюрьма. Выход: заплатить 50 или выбросить дубль.'],
      ['💡', 'Совет', 'В начале покупайте больше, потом улучшайте места, куда чаще попадают. Держите 150–200 в запасе.'],
    ],
  },
  en: {
    lvl: 'Level', upgrade: '⬆️ Upgrade', upgradeCost: '⬆️ Upgrade · {n}', maxLevel: '🏨 Max level',
    rentNow: 'Rent now: {n}', rentNext: 'Next: {n}', needGroupHotel: '🏨 A hotel needs both places of the group ({a} + {b})',
    mortgageQ: "Mortgage this place:\nyou get +{n}.\n\nBut you get NO rent from a mortgaged place. Redeeming later costs −{r}.\n\nContinue?",
    mortgageInfo: '🏦 Mortgage: when you need cash, hand the place to the bank for a while (+{n}). Redeem for −{r}.',
    mortgagedInfo: '🏦 Mortgaged — no rent. Redeem: −{r}',
    notYourTurnBuild: 'You can only upgrade on your turn', howTo: 'How to play?', howToSub: 'Learn in 2 minutes',
    errHotel: 'A hotel needs both places of the group',
    pin: {
      youPaid: '💸 You paid {to} {a} rent · {c}', paidYou: '💰 {p} paid you {a} rent · {c}', rent: '💸 {p} → {to}: {a} rent · {c}',
      youBought: '🏛 You bought {c} (−{a})', bought: '🏛 {p} bought {c}', youStart: '🏁 START: +{a} for you',
      youTax: '💸 Tax: you paid −{a}', youJail: '🔒 You went to jail', jail: '🔒 {p} went to jail',
      youBuild: '⬆️ You upgraded {c} (lvl {h})', build: '⬆️ {p} upgraded {c} (lvl {h})', bankrupt: '💥 {p} went bankrupt!',
      youShield: '🛡 Your shield saved you — no rent paid', youCard: '🎲 Your card: {card}', youMortgage: '🏦 You mortgaged {c} (+{a})', youGot: '💰 +{a} for you', youPaidCard: '💸 You paid −{a}',
    },
    guide: [
      ['🎯', 'Goal', 'Bankrupt your rivals, or be the RICHEST when the game time (5–30 min) is up. Wealth = cash + places + houses.'],
      ['🎲', 'Moving', 'On your turn tap ROLL — your piece moves as many spaces as the dice show. Doubles (4+4) — roll again.'],
      ['🏛', 'Buying', "Landed on a free place? Buy it! The space turns your colour."],
      ['💰', 'Rent', "A rival on your place pays you rent. You on theirs — you pay."],
      ['⬆️', 'Upgrading', 'Any time (even off-turn) open «My property» or tap the place → «Upgrade». Each level multiplies rent: ×5 → ×15 → 🏨 ×30. A hotel needs both places of the group.'],
      ['🎨', 'Groups', 'Own both places of one colour — rent ×2 and hotels unlock.'],
      ['🏦', 'Mortgage', "Out of cash? Mortgage a place for half its price. But it earns no rent. Redeem it later for 55%. Don't tap it by accident!"],
      ['🔒', 'Jail', '«Go to jail» space or 3 doubles in a row — jail. Get out by paying 50 or rolling doubles.'],
      ['💡', 'Tip', 'Buy a lot early, then upgrade the places people land on most. Keep 150–200 in reserve.'],
    ],
  },
};
for (const l of Object.keys(D)) { Object.assign(D[l], EXTRA6[l]); D[l].errors.hotel_group = EXTRA6[l].errHotel; }

// v7: savdo, auksion, ovozlar
const EXTRA7 = {
  uz: {
    offerBuy: '{p}ga sotib olish taklifini yuborish', noTradeHouses: "Bu joyda uy bor — uyli joylar savdoga chiqmaydi",
    minHost: "O'yin vaqtini siz tanlaysiz. Boshqalar 👍 bilan o'z variantini taklif qiladi.", minVote: "Vaqtni xona egasi tanlaydi — o'zingiz xohlaganini bosing, u 👍 ni ko'radi.",
    minShort: "qisqa o'yinda olmos va haftalik ochko kamroq",
    trade: 'Savdo', tradeTitle: '🤝 Savdo', tradeWith: '🤝 {p} bilan savdo', tradePick: 'Kim bilan savdolashasiz?',
    youGive: 'Siz berasiz', youGet: 'Siz olasiz', money: 'Pul', noTradeCells: "Almashtirsa bo'ladigan joy yo'q (uyli joylar savdoga chiqmaydi)",
    tradeSend: 'Taklif yuborish', tradeCounterSend: 'Qarshi taklif yuborish', tradeUnfair: "❌ Juda adolatsiz — bunday savdo mumkin emas",
    tradeWarn: '⚠️ Bir tomonga ancha foydali', tradeFair: '✅ Teng savdo', tradeEmpty: "Kamida bitta joy tanlang",
    tradeOnlyTurn: "Savdo taklifini faqat o'z navbatingizda yuborasiz", completes: '🎨 guruhingizni to\'ldiradi',
    tradeIn: '🤝 {p} sizga savdo taklif qilmoqda', tradeInCounter: '🤝 {p} qarshi taklif yubordi',
    accept: 'Qabul', reject: 'Rad', counter: 'Qarshi taklif', tradeWait: '🤝 {p} javobini kutyapmiz', tradeView: "Ko'rish",
    tradeWatch: '🤝 {p} va {to} savdolashmoqda', cancel: 'Bekor', nothing: '—',
    auction: '🔨 Auksion', auctionSub: "Joyni hech kim olmadi — eng ko'p taklif qilgan oladi!", auBid: 'Eng yuqori taklif',
    auNone: "Hali taklif yo'q", auStart: "boshlang'ich narx 10", auLeader: 'Siz yetakchisiz 👑', auPass: 'Pas', auPrice: 'Asl narxi {n}',
    sound: 'Ovozlar', sfxPack: "Ovoz to'plami", sfx: { classic: 'Klassik', gold: '✨ Oltin' },
    pin: {
      auction: '🔨 Auksion: {c} — kim ko\'p beradi?', youAuction: '🔨 Siz {c}ni auksionda {a} ga yutdingiz!', auctionWon: '🔨 {p} {c}ni auksionda {a} ga oldi',
      auctionNone: '🔨 {c} — auksionda hech kim olmadi', tradeIn: '🤝 {p} sizga savdo taklif qildi', tradeOk: '🤝 Savdo bo\'ldi: {p} ↔ {to}',
      tradeRej: '🙅 {to} taklifingizni rad etdi', tradeTimeout: '⌛ Savdo taklifi vaqti tugadi',
    },
    ev: { auctionWon: '🔨 {p} {c}ni auksionda {a} ga oldi', tradeOk: '🤝 {p} va {to} savdo qildi' },
    errors: {
      trade_unfair: "Savdo juda adolatsiz — rad etildi", trade_busy: 'Hozir boshqa savdo ketmoqda', trade_limit: 'Bu navbatda savdo takliflari tugadi',
      trade_cells: "Bu joylarni almashtirib bo'lmaydi", trade_money: "Raqibda shuncha pul yo'q", trade_empty: 'Kamida bitta joy tanlang',
      trade_bad: "Savdo mumkin emas", no_trade: 'Savdo taklifi endi yo\'q', bid_low: 'Taklif juda kam', bid_top: 'Siz allaqachon yetakchisiz',
    },
    guideMore: [
      ['🤝', 'Savdo', "O'z navbatingizda 🤝 tugmasini bosing: raqib bilan joy va pul almashing. Guruhni to'ldirish uchun eng yaxshi yo'l! Raqib qabul qiladi, rad etadi yoki qarshi taklif yuboradi."],
      ['🔨', 'Auksion', "Kimdir joyni sotib olmasa — hamma uchun 9 soniyalik auksion boshlanadi. +10/+50/+100 bosing, kim ko'p bersa joy o'shaniki. Arzonga olish imkoniyati!"],
    ],
  },
  ru: {
    offerBuy: 'Предложить {p} продать', noTradeHouses: 'На этом месте есть дома — такие места не обмениваются',
    minHost: 'Время игры выбираете вы. Остальные предлагают свой вариант 👍.', minVote: 'Время выбирает хозяин комнаты — нажмите свой вариант, он увидит 👍.',
    minShort: 'в короткой игре меньше алмазов и недельных очков',
    trade: 'Обмен', tradeTitle: '🤝 Обмен', tradeWith: '🤝 Обмен с {p}', tradePick: 'С кем меняемся?',
    youGive: 'Вы отдаёте', youGet: 'Вы получаете', money: 'Деньги', noTradeCells: 'Нет мест для обмена (места с домами не обмениваются)',
    tradeSend: 'Отправить предложение', tradeCounterSend: 'Отправить встречное', tradeUnfair: '❌ Слишком неравный обмен — нельзя',
    tradeWarn: '⚠️ Сильно выгодно одной стороне', tradeFair: '✅ Равный обмен', tradeEmpty: 'Выберите хотя бы одно место',
    tradeOnlyTurn: 'Предложить обмен можно только в свой ход', completes: '🎨 завершит вашу группу',
    tradeIn: '🤝 {p} предлагает вам обмен', tradeInCounter: '🤝 {p} прислал встречное предложение',
    accept: 'Принять', reject: 'Отказать', counter: 'Встречное', tradeWait: '🤝 Ждём ответ {p}', tradeView: 'Открыть',
    tradeWatch: '🤝 {p} и {to} торгуются', cancel: 'Отмена', nothing: '—',
    auction: '🔨 Аукцион', auctionSub: 'Место никто не купил — заберёт тот, кто больше предложит!', auBid: 'Лучшая ставка',
    auNone: 'Ставок пока нет', auStart: 'стартовая цена 10', auLeader: 'Вы лидируете 👑', auPass: 'Пас', auPrice: 'Цена {n}',
    sound: 'Звуки', sfxPack: 'Набор звуков', sfx: { classic: 'Классика', gold: '✨ Золотой' },
    pin: {
      auction: '🔨 Аукцион: {c} — кто больше?', youAuction: '🔨 Вы выиграли {c} на аукционе за {a}!', auctionWon: '🔨 {p} купил {c} на аукционе за {a}',
      auctionNone: '🔨 {c} — на аукционе никто не купил', tradeIn: '🤝 {p} предлагает вам обмен', tradeOk: '🤝 Обмен состоялся: {p} ↔ {to}',
      tradeRej: '🙅 {to} отказал в обмене', tradeTimeout: '⌛ Время на обмен вышло',
    },
    ev: { auctionWon: '🔨 {p} купил {c} на аукционе за {a}', tradeOk: '🤝 {p} и {to} совершили обмен' },
    errors: {
      trade_unfair: 'Слишком неравный обмен — отклонён', trade_busy: 'Сейчас идёт другой обмен', trade_limit: 'Лимит предложений на этот ход',
      trade_cells: 'Эти места нельзя обменять', trade_money: 'У соперника нет столько денег', trade_empty: 'Выберите хотя бы одно место',
      trade_bad: 'Обмен невозможен', no_trade: 'Предложения уже нет', bid_low: 'Слишком маленькая ставка', bid_top: 'Вы уже лидируете',
    },
    guideMore: [
      ['🤝', 'Обмен', 'В свой ход нажмите 🤝: меняйтесь местами и деньгами с соперником. Лучший способ собрать группу! Соперник принимает, отказывает или делает встречное предложение.'],
      ['🔨', 'Аукцион', 'Если место не купили — начинается аукцион на 9 секунд для всех. Жмите +10/+50/+100, кто больше — того и место. Шанс купить дёшево!'],
    ],
  },
  en: {
    offerBuy: 'Offer {p} to sell it', noTradeHouses: "This place has houses — places with houses can't be traded",
    minHost: 'You choose the game length. Others suggest theirs with 👍.', minVote: 'The host picks the length — tap yours and they will see a 👍.',
    minShort: 'short games give fewer diamonds and weekly points',
    trade: 'Trade', tradeTitle: '🤝 Trade', tradeWith: '🤝 Trade with {p}', tradePick: 'Who do you want to trade with?',
    youGive: 'You give', youGet: 'You get', money: 'Cash', noTradeCells: 'No places to trade (places with houses can\'t be traded)',
    tradeSend: 'Send offer', tradeCounterSend: 'Send counter-offer', tradeUnfair: '❌ Far too unequal — not allowed',
    tradeWarn: '⚠️ Heavily favours one side', tradeFair: '✅ Fair trade', tradeEmpty: 'Pick at least one place',
    tradeOnlyTurn: 'You can offer a trade only on your turn', completes: '🎨 completes your group',
    tradeIn: '🤝 {p} offers you a trade', tradeInCounter: '🤝 {p} sent a counter-offer',
    accept: 'Accept', reject: 'Decline', counter: 'Counter', tradeWait: '🤝 Waiting for {p}', tradeView: 'View',
    tradeWatch: '🤝 {p} and {to} are trading', cancel: 'Cancel', nothing: '—',
    auction: '🔨 Auction', auctionSub: 'Nobody bought it — the highest bid wins!', auBid: 'Highest bid',
    auNone: 'No bids yet', auStart: 'starting price 10', auLeader: "You're leading 👑", auPass: 'Pass', auPrice: 'Price {n}',
    sound: 'Sounds', sfxPack: 'Sound pack', sfx: { classic: 'Classic', gold: '✨ Gold' },
    pin: {
      auction: '🔨 Auction: {c} — who bids more?', youAuction: '🔨 You won {c} at auction for {a}!', auctionWon: '🔨 {p} won {c} at auction for {a}',
      auctionNone: '🔨 {c} — nobody won the auction', tradeIn: '🤝 {p} offers you a trade', tradeOk: '🤝 Trade done: {p} ↔ {to}',
      tradeRej: '🙅 {to} declined your offer', tradeTimeout: '⌛ Trade offer expired',
    },
    ev: { auctionWon: '🔨 {p} won {c} at auction for {a}', tradeOk: '🤝 {p} and {to} traded' },
    errors: {
      trade_unfair: 'Trade is far too unequal — rejected', trade_busy: 'Another trade is in progress', trade_limit: 'No more trade offers this turn',
      trade_cells: "These places can't be traded", trade_money: "Your rival doesn't have that much cash", trade_empty: 'Pick at least one place',
      trade_bad: 'Trade not possible', no_trade: 'The offer is gone', bid_low: 'Bid too low', bid_top: "You're already leading",
    },
    guideMore: [
      ['🤝', 'Trade', 'On your turn tap 🤝: swap places and cash with a rival. The best way to complete a group! They accept, decline or counter.'],
      ['🔨', 'Auction', "If nobody buys a place, a 9-second auction starts for everyone. Tap +10/+50/+100 — highest bid gets it. A chance to buy cheap!"],
    ],
  },
};
for (const l of Object.keys(D)) {
  const x = EXTRA7[l];
  for (const k of ['pin', 'ev', 'errors']) D[l][k] = { ...(D[l][k] || {}), ...x[k] };
  const { pin, ev, errors, guideMore, ...rest } = x;
  Object.assign(D[l], rest);
  // savdo va auksionni qo'llanmaga "Maslahat"dan oldin qo'shamiz
  const g = D[l].guide.slice();
  g.splice(g.length - 1, 0, ...guideMore);
  D[l].guide = g;
}

// v8: o'yinlar markazi, Dengiz Jangi+
const EXTRA8 = {
  uz: { gemsTab: 'Olmos', realGems: 'haqiqiy olmos', gemsNote: "Bu yerdagi 💎 — haqiqiy olmos: faqat Stars bilan olinadi va hamma o'yinlarda istalgan bezakni (VIP bezaklarni ham) olishga ishlaydi. Oltin chiziqli olmos esa o'yin olmosi — o'ynab yig'iladi.",
    errors: { sea_fleet: "Kemalar noto'g'ri joylashgan", sea_shot: 'Bu katakka allaqachon otilgan', sea_power: "Bu kuch qolmagan", sea_stars: "Faqat Stars to'plami bilan", no_gems: "💎 Haqiqiy olmos yetarli emas — Stars bilan to'ldiring", payments_off: "To'lov hozircha ishlamayapti" } },
  ru: { gemsTab: 'Алмазы', realGems: 'настоящие алмазы', gemsNote: '💎 здесь — настоящие алмазы: покупаются только за Stars и подходят для любого оформления во всех играх (и VIP). Алмаз с золотым контуром — игровой, его зарабатывают в играх.',
    errors: { sea_fleet: 'Корабли расставлены неверно', sea_shot: 'Сюда уже стреляли', sea_power: 'Эта сила закончилась', sea_stars: 'Только в наборе за Stars', no_gems: '💎 Не хватает настоящих алмазов — пополните за Stars' } },
  en: { gemsTab: 'Diamonds', realGems: 'real diamonds', gemsNote: '💎 here are real diamonds: bought only with Stars and usable for any cosmetic in every game (VIP too). The gold-outline diamond is the game diamond you earn by playing.',
    errors: { sea_fleet: 'Invalid ship placement', sea_shot: 'Already fired there', sea_power: 'No such power left', sea_stars: 'Only in the Stars pack', no_gems: '💎 Not enough real diamonds — top up with Stars' } },
};
EXTRA8.uz.errors = { ...EXTRA8.uz.errors, dk_card: "Bunday karta sizda yo'q", dk_cant: "Hozir bunday qilib bo'lmaydi", dk_beat: "Bu karta bilan urib bo'lmaydi" };
EXTRA8.ru.errors = { ...EXTRA8.ru.errors, dk_card: 'У вас нет такой карты', dk_cant: 'Сейчас так нельзя', dk_beat: 'Этой картой не побить' };
EXTRA8.en.errors = { ...EXTRA8.en.errors, dk_card: "You don't have that card", dk_cant: "You can't do that now", dk_beat: "That card can't beat it" };
for (const l of Object.keys(D)) { const { errors, ...rest } = EXTRA8[l]; Object.assign(D[l], rest); D[l].errors = { ...D[l].errors, ...errors }; }

// v9: xona ko'rinishlari (mavsumiy) va o'yinlar bo'yicha reyting
const EXTRA9 = {
  uz: { look: "Xona ko'rinishi", lookSub: "Standart va O'rta — hamma uchun. Premium (qishki, Yangi yil) — faqat VIP ❄️", tierStd: 'Standart', tierMed: "O'rta", tierVip: 'Premium · VIP',
    sceneN: { classic: 'Klassik', slate: 'Kulrang tun', aurora: "Shimol shafag'i", sunset: 'Shom', snow: 'Qishki kecha', newyear: 'Yangi yil' }, ratingBy: "O'yin bo'yicha reyting", noRated: "Hali hech kim o'ynamagan — birinchi bo'ling!", gamesW: "{w} g'alaba / {g} o'yin" },
  ru: { look: 'Оформление комнаты', lookSub: 'Стандарт и Средний — для всех. Премиум (зима, Новый год) — только VIP ❄️', tierStd: 'Стандарт', tierMed: 'Средний', tierVip: 'Премиум · VIP',
    sceneN: { classic: 'Классика', slate: 'Серая ночь', aurora: 'Северное сияние', sunset: 'Закат', snow: 'Зимняя ночь', newyear: 'Новый год' }, ratingBy: 'Рейтинг по играм', noRated: 'Пока никто не играл — будьте первым!', gamesW: '{w} побед / {g} игр' },
  en: { look: 'Room look', lookSub: 'Standard and Medium — for everyone. Premium (winter, New Year) — VIP only ❄️', tierStd: 'Standard', tierMed: 'Medium', tierVip: 'Premium · VIP',
    sceneN: { classic: 'Classic', slate: 'Grey night', aurora: 'Northern lights', sunset: 'Sunset', snow: 'Winter night', newyear: 'New Year' }, ratingBy: 'Rating by game', noRated: 'No one has played yet — be the first!', gamesW: '{w} wins / {g} games' },
};
for (const l of Object.keys(D)) Object.assign(D[l], EXTRA9[l]);
D.uz.errors.dk_coins = 'Tanga yetmaydi — stavkani kamaytiring yoki bepul tanga oling';
D.ru.errors.dk_coins = 'Не хватает монет — уменьшите ставку или возьмите бесплатные';
D.en.errors.dk_coins = 'Not enough coins — lower the stake or get free coins';

// v10: umumiy VIP oynasi (har o'yinda nima ochiladi) va reytingdagi doimiy qator
const EXTRA10 = {
  uz: { vipAllT: "👑 VIP — barcha o'yinlarda bitta obuna", vipAllS: "VIP olsangiz, quyidagilarning hammasi birdaniga ochiladi:", vipHere: 'Siz ochmoqchi bo\'lgan', vipGeneral: "Hamma o'yinlarda",
    vipT: ["Premium stol: joylar rasmlari, yorug' izlar", "Barcha 13 xarita: Dubay, Nyu-York, Parij…", "6 kishilik xonalar, barcha figuralar va zarlar", 'Sevimli rang va VIP reaksiyalar'],
    vipD: ['2 ta VIP karta: Qishki oltin va Qora oltin', 'Tungi oltin stol va qishki xonalar', 'Oltin avatar halqasi va toj', "Har o'yinda olmos ×1.5"],
    vipB: ["VIP karta orqalari: Oltin va Neon", "VIP bombalar: Atom va Mushak", "Har o'yinda +1 «Kelajak» kartasi bepul", "Har o'yinda olmos ×1.5"],
    vipC: ["Qora tuya, qora zar va yurganda orqasidan tutun", "VIP tuyalar: Qora, Oltin va Qorli", "VIP zarlar: Qora, Oltin va Billur", "Har o'yinda 1 ta bepul qayta tashlash", "Har o'yinda olmos ×1.5"],
    vipK: ["VIP kubiklar: Oltin va Muz", "Har o'yinda 4 ta qutqaruv (oddiyda 3 ta)", "Qishki VIP maydonlar", "Olmos ×1.5"],
    vipM: ["VIP plitkalar: Oltin va Ayoz", "VIP to'plamlar: Sehrli olam va Yangi yil", "+2 maslahat, +1 aralashtirish, har bosqichga +20 soniya", "Olmos ×1.5"],
    vipTf: ["VIP plitkalar: Oltin va Galaktika", "+2 ortga qaytarish va +1 bolg'a har o'yinda", "Olmos ×1.5"],
    vipSd: ["VIP mavzular: Oltin va Sakura", "+2 maslahat va 1 ta qo'shimcha xato imkoni", "Olmos ×1.5"],
    vipS: ['Neon va Oltin kemalar', "Har o'yinda +1 bepul bomba", 'Qishki va Yangi yil dengizi', 'Olmos ×1.5'],
    vipG: ["Kunlik bonus ×2 va kuniga 2 marta g'ildirak", "Qishki va Yangi yil ko'rinishlari", 'Profilda VIP belgi'],
    vipBuy1: '1 oy · {n} ⭐', vipBuy3: '3 oy · {n} ⭐', vipActiveAll: 'Sizda VIP faol — hammasi ochiq ✨', myRankBar: "Siz: {n}-o'rin · {r} ball", notRanked: "Siz hali reytingda yo'qsiz — bir o'yin o'ynang!", myWeekly: 'Bu hafta: {r} ochko' },
  ru: { vipAllT: '👑 VIP — одна подписка на все игры', vipAllS: 'С VIP открывается всё это сразу:', vipHere: 'То, что вы хотели открыть', vipGeneral: 'Во всех играх',
    vipT: ['Премиум-стол: фото мест, светящиеся следы', 'Все 13 карт: Дубай, Нью-Йорк, Париж…', 'Комнаты на 6, все фишки и кубики', 'Любимый цвет и VIP-реакции'],
    vipD: ['2 VIP-колоды: Зимнее золото и Чёрное золото', 'Стол «Ночное золото» и зимние комнаты', 'Золотое кольцо аватара и корона', 'Алмазы ×1.5 за каждую игру'],
    vipB: ["VIP-рубашки: Золото и Неон", "VIP-бомбы: Атом и Фейерверк", "+1 карта «Будущее» бесплатно в каждой игре", "Алмазы ×1.5 за каждую игру"],
    vipC: ["Чёрный верблюд, чёрный кубик и дым за ним при ходе", "VIP-верблюды: Чёрный, Золото и Снежный", "VIP-кубики: Чёрный, Золото и Хрусталь", "1 бесплатный переброс в каждой игре", "Алмазы ×1.5 за каждую игру"],
    vipK: ["VIP-кубики: Золото и Лёд", "4 спасения в каждой игре (обычно 3)", "Зимние VIP-поля", "Алмазы ×1.5"],
    vipM: ["VIP-плитки: Золото и Мороз", "VIP-наборы: Волшебный мир и Новый год", "+2 подсказки, +1 перемешивание, +20 секунд на уровень", "Алмазы ×1.5"],
    vipTf: ["VIP-плитки: Золото и Галактика", "+2 отмены и +1 молоток в каждой игре", "Алмазы ×1.5"],
    vipSd: ["VIP-темы: Золото и Сакура", "+2 подсказки и +1 право на ошибку", "Алмазы ×1.5"],
    vipS: ['Корабли Неон и Золото', '+1 бесплатная бомба в каждой игре', 'Зимнее и новогоднее море', 'Алмазы ×1.5'],
    vipG: ['Ежедневный бонус ×2 и 2 вращения колеса', 'Зимнее и новогоднее оформление', 'Значок VIP в профиле'],
    vipBuy1: '1 месяц · {n} ⭐', vipBuy3: '3 месяца · {n} ⭐', vipActiveAll: 'VIP активен — всё открыто ✨', myRankBar: 'Вы: {n} место · {r} очк.', notRanked: 'Вас пока нет в рейтинге — сыграйте партию!', myWeekly: 'На этой неделе: {r} очк.' },
  en: { vipAllT: '👑 VIP — one subscription for every game', vipAllS: 'With VIP all of this unlocks at once:', vipHere: 'What you wanted to unlock', vipGeneral: 'In every game',
    vipT: ['Premium board: landmark photos, glowing trails', 'All 13 maps: Dubai, New York, Paris…', '6-player rooms, all tokens and dice', 'Favourite colour and VIP reactions'],
    vipD: ['2 VIP decks: Winter gold and Black gold', 'Night-gold table and winter rooms', 'Gold avatar ring and crown', 'Diamonds ×1.5 every game'],
    vipB: ["VIP card backs: Gold and Neon", "VIP bombs: Nuke and Firework", "A free «Future» card every game", "Diamonds ×1.5 every game"],
    vipC: ["Black camel, black die and a smoke trail as it moves", "VIP camels: Black, Gold and Snowy", "VIP dice: Black, Gold and Crystal", "One free re-roll every game", "Diamonds ×1.5 every game"],
    vipK: ["VIP cubes: Gold and Ice", "4 rescues every game (normally 3)", "Winter VIP boards", "Diamonds ×1.5"],
    vipM: ["VIP tiles: Gold and Frost", "VIP sets: Fantasy and New Year", "+2 hints, +1 shuffle, +20 seconds per level", "Diamonds ×1.5"],
    vipTf: ["VIP tiles: Gold and Galaxy", "+2 undos and +1 hammer every game", "Diamonds ×1.5"],
    vipSd: ["VIP themes: Gold and Sakura", "+2 hints and 1 extra mistake allowed", "Diamonds ×1.5"],
    vipS: ['Neon and Gold ships', '+1 free bomb every game', 'Winter and New Year sea', 'Diamonds ×1.5'],
    vipG: ['Daily bonus ×2 and 2 wheel spins a day', 'Winter and New Year looks', 'VIP badge on your profile'],
    vipBuy1: '1 month · {n} ⭐', vipBuy3: '3 months · {n} ⭐', vipActiveAll: 'VIP is active — everything is unlocked ✨', myRankBar: 'You: #{n} · {r} pts', notRanked: "You're not ranked yet — play a game!", myWeekly: 'This week: {r} pts' },
};
for (const l of Object.keys(D)) Object.assign(D[l], EXTRA10[l]);
const EXTRA11 = {
  uz: { gemsN: "{n} olmos", gemsCustom: "O'zingiz kiriting", gemsMin: "Kamida {n} olmos · har 100 olmos = {s} ⭐", gemsBuy: "Sotib olish", gemsPh: "Olmos soni", gemsLow: "Kamida {n} olmos kiriting", shopAll: "Bitta do'kon — barcha o'yinlar uchun", shopPacks: "⭐ To'plamlar", shopSub: "Tycoon World buyumlari" },
  ru: { gemsN: "{n} алмазов", gemsCustom: "Своё количество", gemsMin: "Минимум {n} алмазов · каждые 100 алмазов = {s} ⭐", gemsBuy: "Купить", gemsPh: "Сколько алмазов", gemsLow: "Введите минимум {n} алмазов", shopAll: "Один магазин — для всех игр", shopPacks: "⭐ Наборы", shopSub: "Предметы Tycoon World" },
  en: { gemsN: "{n} diamonds", gemsCustom: "Enter your own amount", gemsMin: "Minimum {n} diamonds · every 100 diamonds = {s} ⭐", gemsBuy: "Buy", gemsPh: "Number of diamonds", gemsLow: "Enter at least {n} diamonds", shopAll: "One shop for every game", shopPacks: "⭐ Packs", shopSub: "Tycoon World items" },
};
for (const l of Object.keys(D)) Object.assign(D[l], EXTRA11[l]);

// v12: nishonlar barcha o'yinlar bo'yicha + hammasi uchun VIP sovg'a
const EXTRA12 = {
 "uz": {
  "b": {
   "all7": "Hamma 7 o'yin",
   "match_lvl3": "3-bosqich",
   "match_games20": "20 ta o'yin",
   "match_all": "Hammasi tozalandi",
   "blast_1000": "1 000 ochko",
   "blast_lines100": "100 qator",
   "blast_5000": "5 000 ochko",
   "durak_win1": "Birinchi g'alaba",
   "durak_win10": "10 g'alaba",
   "durak_games50": "50 ta o'yin",
   "sea_win1": "Birinchi g'alaba",
   "sea_streak3": "3 ketma-ket g'alaba",
   "sea_win10": "10 g'alaba",
   "boom_win1": "Birinchi g'alaba",
   "boom_win10": "10 g'alaba",
   "caravan_win1": "Birinchi g'alaba",
   "caravan_win10": "10 g'alaba"
  },
  "bg": {
   "all": "🌍 Umumiy · barcha o'yinlar",
   "tycoon": "🏙 Tycoon World",
   "match": "🐼 Animal Match",
   "blast": "🧱 Blok Master",
   "durak": "🃏 Durak",
   "sea": "⚓ Dengiz Jangi+",
   "boom": "💣 Portla!",
   "caravan": "🐪 Ludo 2"
  },
  "badgeGoal": "Hammasini yig'ing — {d} kunlik VIP 👑 sovg'a",
  "badgeGoalDone": "✅ Hamma nishon yig'ilgan — VIP sovg'asi berildi",
  "badgeVipGift": "👑 Hamma nishon yig'ildi! {d} kunlik VIP yoqildi"
 },
 "ru": {
  "b": {
   "all7": "Все 7 игр",
   "match_lvl3": "3-й уровень",
   "match_games20": "20 игр",
   "match_all": "Всё пройдено",
   "blast_1000": "1 000 очков",
   "blast_lines100": "100 линий",
   "blast_5000": "5 000 очков",
   "durak_win1": "Первая победа",
   "durak_win10": "10 побед",
   "durak_games50": "50 игр",
   "sea_win1": "Первая победа",
   "sea_streak3": "3 победы подряд",
   "sea_win10": "10 побед",
   "boom_win1": "Первая победа",
   "boom_win10": "10 побед",
   "caravan_win1": "Первая победа",
   "caravan_win10": "10 побед"
  },
  "bg": {
   "all": "🌍 Общие · все игры",
   "tycoon": "🏙 Tycoon World",
   "match": "🐼 Animal Match",
   "blast": "🧱 Блок Мастер",
   "durak": "🃏 Дурак",
   "sea": "⚓ Морской бой+",
   "boom": "💣 Взрыв!",
   "caravan": "🐪 Ludo 2"
  },
  "badgeGoal": "Собери все — VIP на {d} день 👑 в подарок",
  "badgeGoalDone": "✅ Все значки собраны — VIP-подарок получен",
  "badgeVipGift": "👑 Все значки собраны! Включён VIP на {d} день"
 },
 "en": {
  "b": {
   "all7": "All 7 games",
   "match_lvl3": "Level 3",
   "match_games20": "20 games",
   "match_all": "All cleared",
   "blast_1000": "1,000 points",
   "blast_lines100": "100 lines",
   "blast_5000": "5,000 points",
   "durak_win1": "First win",
   "durak_win10": "10 wins",
   "durak_games50": "50 games",
   "sea_win1": "First win",
   "sea_streak3": "3 wins in a row",
   "sea_win10": "10 wins",
   "boom_win1": "First win",
   "boom_win10": "10 wins",
   "caravan_win1": "First win",
   "caravan_win10": "10 wins"
  },
  "bg": {
   "all": "🌍 General · all games",
   "tycoon": "🏙 Tycoon World",
   "match": "🐼 Animal Match",
   "blast": "🧱 Block Master",
   "durak": "🃏 Durak",
   "sea": "⚓ Sea Battle+",
   "boom": "💣 Boom!",
   "caravan": "🐪 Ludo 2"
  },
  "badgeGoal": "Collect them all — {d}-day VIP 👑 as a gift",
  "badgeGoalDone": "✅ All badges collected — VIP gift received",
  "badgeVipGift": "👑 All badges collected! {d}-day VIP is on"
 }
};
for (const l of Object.keys(EXTRA12)) { const x = EXTRA12[l]; D[l].b = { ...(D[l].b || {}), ...x.b }; D[l].bg = x.bg; D[l].badgeGoal = x.badgeGoal; D[l].badgeGoalDone = x.badgeGoalDone; D[l].badgeVipGift = x.badgeVipGift; }

// v13: 2048 va Sudoku nishonlari
const EXTRA13 = {"uz": {"b": {"all7": "Hamma 9 o'yin", "tf_512": "512 plitka", "tf_2048": "2048 plitka", "tf_10k": "10 000 ochko", "sd_first": "Birinchi yechim", "sd_hard": "Qiyin jumboq", "sd_wins20": "20 ta yechim"}, "bg": {"g2048": "🔢 2048", "sudoku": "🧩 Sudoku"}}, "ru": {"b": {"all7": "Все 9 игр", "tf_512": "Плитка 512", "tf_2048": "Плитка 2048", "tf_10k": "10 000 очков", "sd_first": "Первое решение", "sd_hard": "Сложная головоломка", "sd_wins20": "20 решений"}, "bg": {"g2048": "🔢 2048", "sudoku": "🧩 Судоку"}}, "en": {"b": {"all7": "All 9 games", "tf_512": "512 tile", "tf_2048": "2048 tile", "tf_10k": "10,000 points", "sd_first": "First solve", "sd_hard": "Hard puzzle", "sd_wins20": "20 solves"}, "bg": {"g2048": "🔢 2048", "sudoku": "🧩 Sudoku"}}};
for (const l of Object.keys(EXTRA13)) { D[l].b = { ...(D[l].b || {}), ...EXTRA13[l].b }; D[l].bg = { ...(D[l].bg || {}), ...EXTRA13[l].bg }; }
// v14: turnir tomosha rejimi
const EXTRA14 = { uz: { watching: 'Tomosha rejimi', exitWatch: 'Chiqish' }, ru: { watching: 'Режим просмотра', exitWatch: 'Выйти' }, en: { watching: 'Watching', exitWatch: 'Exit' } };
for (const l of Object.keys(EXTRA14)) Object.assign(D[l], EXTRA14[l]);

// Qo'shimcha tillar (qozoq, qirg'iz, tojik) alohida faylda — faqat kerak bo'lganda yuklanadi (ilova yengil qoladi)
export const LANGS = [
  { id: 'uz', flag: 'uz', label: "O'zbekcha" }, { id: 'ru', flag: 'ru', label: 'Русский' }, { id: 'en', flag: 'gb', label: 'English' },
  { id: 'kk', flag: 'kz', label: 'Қазақша' }, { id: 'ky', flag: 'kg', label: 'Кыргызча' }, { id: 'tg', flag: 'tj', label: 'Тоҷикӣ' },
];
const EXTRA_LANGS = ['kk', 'ky', 'tg'];
const PACK = {};
const merge = (base, over) => {
  const out = Array.isArray(base) ? base.slice() : { ...base };
  for (const [k, v] of Object.entries(over || {})) out[k] = v && typeof v === 'object' && !Array.isArray(v) && base?.[k] && typeof base[k] === 'object' ? merge(base[k], v) : v;
  return out;
};
// Telegram yoki brauzer tilidan bizning tillardan birini tanlash
export function pickLang(code) {
  const c = String(code || '').toLowerCase();
  for (const l of ['uz', 'ru', 'en', 'kk', 'ky', 'tg']) if (c.startsWith(l)) return l;
  if (/^(uk|be)/.test(c)) return 'ru';
  return c ? 'en' : 'uz';
}
// Qo'shimcha til faylini yuklash; yetishmagan kalitlar ruschadan olinadi
export async function loadLang(l) {
  l = pickLang(l);
  if (EXTRA_LANGS.includes(l) && !D[l]) {
    try {
      const m = (await import(`./lang/${l}.js`)).default;
      PACK[l] = m;
      D[l] = merge(D.ru, m.app);
    } catch (e) { console.error('[lang]', e); l = 'ru'; }
  }
  lang = l;
  return l;
}
// sea / facts / maps bo'limlari uchun qo'shimcha tarjimalar
export function pack(ns) { return PACK[lang]?.[ns]; }

let lang = 'uz';
export function setLang(l) { const p = pickLang(l); lang = D[p] ? p : EXTRA_LANGS.includes(p) ? 'ru' : 'en'; return lang; }
export function getLang() { return lang; }
export function tRaw(key) { return key.split('.').reduce((o, k) => (o ? o[k] : undefined), D[lang]) ?? key.split('.').reduce((o, k) => (o ? o[k] : undefined), D.uz); }
export function t(key, vars) {
  let s = key.split('.').reduce((o, k) => (o ? o[k] : undefined), D[lang]);
  if (s == null) s = key.split('.').reduce((o, k) => (o ? o[k] : undefined), D.uz) ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}
