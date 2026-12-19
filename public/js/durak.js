// Durak — klient: menyu, xona, karta stoli, do'kon, qoidalar (6 tilda).
import { cardSvg } from './cards.js';
let C = null;
const SUIT = ['♠', '♥', '♦', '♣'];
const RANK = { 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };

// ---------------- tarjimalar ----------------
const L = {
  uz: {
    stake: 'Stavka', deck: 'Koloda', cardsN: '{n} karta', mode: 'Turi', podkidnoy: 'Podkidnoy', perevodnoy: 'Perevodnoy', priv: 'Maxfiy', privHint: 'Faqat havola/kod bilan kiriladi',
    playOnline: "▶ O'ynash", playOnlineSub: "Mos stol topiladi yoki yangisi ochiladi", tables: 'Onlayn stollar', noTables: "Hozir ochiq stol yo'q — birinchi bo'lib oching!", free0: 'Bepul',
    coins: 'Tangalar', freeCoins: '+500 bepul', coinsNote: "🪙 Tangalar faqat o'yin uchun: sotib olinmaydi va olmosga almashmaydi. Tugasa — kuniga bir marta +500 bepul.",
    fill: '🤖 Botlar bilan boshlash', waitFull: "Stol to'lishini kutamiz: {n}/{m}", noTrPod: "Bu stol Podkidnoy — o'tkazish yo'q. O'tkazish uchun sozlamalarda «↻ Perevodnoy» ni tanlang", noTrBeat: "Karta urilgandan keyin o'tkazib bo'lmaydi", noTrFew: "{p}da karta kam — o'tkazib bo'lmaydi", noTrMax: "Stolda 6 ta karta — endi o'tkazib bo'lmaydi", transferHint: "Perevodnoy: xuddi shu qiymatli kartani tashlasangiz, hujum keyingi o'yinchiga o'tadi",
    evTransfer: "{p} kartani {to}ga o'tkazdi ↪", transfer: "↪ O'tkazish", stakeRes: 'Tangalar', face: 'Karta yuzi', faceN: { classic: 'Klassik', blue: "Klassik ko'k", elegant: 'Oltin hoshiya', four: '4 rang (katta)', frost: 'Qishki oltin', royal: 'Qora oltin' },
    tierStd: 'Standart', tierMed: "O'rta", tierVip: 'Premium · VIP', settingsT: 'Stol sozlamalari', join2: "O'tirish",
    name: 'Durak', tag: "Hammaga tanish karta o'yini — oxirida kartasi qolgan «durak» bo'ladi!",
    vsBot: '🤖 Bot bilan', vsBotSub: "Mashq va test uchun — darhol boshlanadi", players: "O'yinchilar", easy: 'Oson', normal: "O'rta", hard: 'Qiyin', play: "O'ynash",
    quick: "⚡ Tezkor o'yin", quickSub: '1 ga 1 onlayn (10 soniyada topilmasa — bot)', friend: "👥 Do'stlar bilan", friendSub: '2–4 kishi, havola yuboring', byCode: '🔑 Kod bilan', enterCode: 'Xona kodi', join: "Qo'shilish",
    shop: "Do'kon", rules: 'Qoidalar', rating: 'Reyting', wins: "G'alaba", duraks: 'Durak bo\'ldi', searching: 'Raqib qidirilmoqda…', cancel: 'Bekor',
    room: 'Xona', roomCode: 'XONA KODI', copy: 'Nusxalash', shareTg: 'Telegramda ulashish', waiting: "O'yinchi kutilmoqda…", addBot: "Bot qo'shish", start: 'Boshlash', need2: "Kamida 2 o'yinchi kerak", host: 'Xona egasi', waitHost: 'Xona egasi boshlashini kutamiz',
    trump: 'Kozir', deck: 'Koloda', discard: 'Bito', you: 'Siz',
    attackYou: '⚔️ Sizning hujumingiz — karta tashlang', attackMore: "Yana tashlaysizmi? Yo'q bo'lsa — «Bito»", defendYou: "🛡 Himoyalaning: kartangizni tanlab, uriladigan kartani bosing",
    takeMore: "{p} olmoqda — yana karta qo'shishingiz mumkin", waitAttack: '⏳ {p} hujum qilmoqda…', waitDefend: '⏳ {p} himoyalanmoqda…', waitPass: '⏳ Boshqalar qaror qilmoqda…', youTake: "Siz kartalarni olyapsiz…",
    bito: '✅ Bito', take: '🫳 Olaman', enough: '✋ Bas', pickTarget: 'Endi uriladigan kartani bosing', cantBeat: 'Bu karta bilan urib bo\'lmaydi', cantThrow: "Bu kartani tashlab bo'lmaydi",
    attacker: 'hujum', defender: 'himoya', passed: 'bas', out: "chiqdi", auto: 'avto', offline: 'oflayn',
    evTook: "{p} kartalarni oldi (+{n})", evBito: 'Bito! {p} himoyalandi', evOut: "{p} chiqdi — {n}-o'rin 🎉", evTake: '{p}: «Olaman»',
    win: "G'alaba!", winSub: "Siz birinchi bo'lib chiqdingiz 🎉", safe: 'Durak emassiz 😅', safeSub: "Kartangiz tugadi — durak bo'lmadingiz", lose: 'Siz durak bo\'ldingiz 🃏', loseSub: "Oxirida kartangiz qoldi. Yana urinib ko'ring!", draw: 'Durang', drawSub: "Oxirgi kartalar bir vaqtda tugadi",
    places: "Natijalar", durakTag: 'DURAK', again: "🔁 Qayta o'ynash", againWait: "Boshqalar ham «Qayta»ni bosishi kerak", againReady: "Kimdir qayta o'ynashni xohlayapti!", toMenu: 'Durak menyusi', reward: 'Mukofot', ratingD: 'Reyting',
    resign: "Taslim bo'lish", resignQ: "Rostdan taslim bo'lasizmi? Siz durak bo'lasiz.", menu: 'Menyu', close: 'Yopish',
    backs: 'Karta orqasi', tables: 'Stol', stars: '⭐ Stars', using: 'Tanlangan', use: 'Tanlash', vipOnly: 'Faqat VIP', inStars: "Stars to'plami bilan", owned: 'Sizda', free: 'Bepul',
    backN: { classic: 'Klassik', red: 'Qizil', green: 'Yashil', ikat: 'Atlas', gold: 'Oltin', neon: 'Neon', royal: 'Qirollik' },
    tableN: { green: 'Yashil movut', blue: "Ko'k", wine: 'Bordo', night: 'Tungi oltin', royal: 'Qirollik' },
    royal: "👑 Qirollik to'plami", royalD: 'Qirollik kartalari + stol + 300 💎', packsNote: "Olmoslar barcha o'yinlarda ishlaydi",
    rulesList: [
      ['🃏', 'Kartalar', "36 ta karta: 6 dan Tuzgacha (6, 7, 8, 9, 10, Valet, Dama, Qirol, Tuz). Har kimga 6 tadan beriladi."],
      ['👑', 'Kozir', "Kolodaning ostidagi ochiq karta — kozir masti. Kozir har qanday oddiy kartani uradi."],
      ['⚔️', 'Hujum', "Hujumchi bitta karta tashlaydi. Keyin stoldagi kartalar bilan bir xil qiymatli (masalan, yana 8) kartalarni qo'shib tashlash mumkin."],
      ['🛡', 'Himoya', "Himoyachi har bir kartani uradi: shu mastning kattarog'i bilan yoki kozir bilan. Uchun: o'z kartangizni tanlab, stoldagi kartani bosing."],
      ['🫳', 'Olaman', "Ura olmasangiz — «Olaman»: stoldagi hamma kartalar sizga o'tadi va siz navbatni o'tkazib yuborasiz."],
      ['✅', 'Bito', "Hammasi urilsa, hujumchi «Bito» bosadi: kartalar chiqib ketadi, endi himoyachi hujum qiladi."],
      ['🔄', "To'ldirish", "Har raunddan keyin kartasi 6 tadan kam bo'lganlar kolodadan oladi: avval hujumchi, oxirida himoyachi."],
      ['🏆', 'Kim yutadi', "Koloda tugagach, kartasini birinchi tugatgan yutadi. Oxirida kartasi qolgan — DURAK!"],
      ['↪', 'Perevodnoy (o\'tkazish)', "Perevodnoy turida himoyachi hali hech narsa urmagan bo'lsa, xuddi shu qiymatli kartani tashlab hujumni keyingi o'yinchiga o'tkazadi. Masalan, sizga ♥6 tashlansa va sizda ♣6 bo'lsa — uni yoniga qo'yasiz, endi raqib ikkala kartani urishi kerak."],
      ['🎴', 'Koloda', "24 karta (9 dan Tuzgacha) — tez o'yin, 36 karta — klassik, 52 karta (2 dan Tuzgacha) — 6 kishigacha uzun o'yin."],
      ['🪙', 'Stavka', "Stolda stavka bo'lsa, har kim shuncha tanga tikadi. Durak o'z stavkasini yo'qotadi va u qolganlarga bo'linadi. Tangalar faqat o'yin uchun."],
      ['💡', 'Maslahat', "Kozirlarni oxirgacha saqlang, kichik kartalardan qutuling. Raqib nechta karta olayotganini kuzating."],
    ],
  },
  ru: {
    stake: 'Ставка', deck: 'Колода', cardsN: '{n} карт', mode: 'Вид', podkidnoy: 'Подкидной', perevodnoy: 'Переводной', priv: 'Приватный', privHint: 'Вход только по ссылке/коду',
    playOnline: '▶ Играть', playOnlineSub: 'Найдём подходящий стол или откроем новый', tables: 'Онлайн-столы', noTables: 'Сейчас открытых столов нет — откройте первым!', free0: 'Бесплатно',
    coins: 'Монеты', freeCoins: '+500 бесплатно', coinsNote: '🪙 Монеты только для игры: их нельзя купить и обменять на алмазы. Закончились — раз в день +500 бесплатно.',
    fill: '🤖 Начать с ботами', waitFull: 'Ждём, пока стол заполнится: {n}/{m}', noTrPod: 'Этот стол — Подкидной, переводить нельзя. Для перевода выберите «↻ Переводной» в настройках', noTrBeat: 'После того как вы отбились, переводить нельзя', noTrFew: 'У {p} мало карт — перевести нельзя', noTrMax: 'На столе уже 6 карт — перевести нельзя', transferHint: 'Переводной: положите карту того же достоинства — атака перейдёт к следующему',
    evTransfer: '{p} перевёл на {to} ↪', transfer: '↪ Перевести', stakeRes: 'Монеты', face: 'Лицо карт', faceN: { classic: 'Классика', blue: 'Классика синяя', elegant: 'Золотая рамка', four: '4 цвета (крупные)', frost: 'Зимнее золото', royal: 'Чёрное золото' },
    tierStd: 'Стандарт', tierMed: 'Средний', tierVip: 'Премиум · VIP', settingsT: 'Настройки стола', join2: 'Сесть',
    name: 'Дурак', tag: 'Всем знакомая карточная игра — у кого останутся карты, тот «дурак»!',
    vsBot: '🤖 С ботами', vsBotSub: 'Для тренировки и теста — сразу', players: 'Игроки', easy: 'Легко', normal: 'Средне', hard: 'Сложно', play: 'Играть',
    quick: '⚡ Быстрая игра', quickSub: '1 на 1 онлайн (нет за 10 с — бот)', friend: '👥 С друзьями', friendSub: '2–4 игрока, отправьте ссылку', byCode: '🔑 По коду', enterCode: 'Код комнаты', join: 'Войти',
    shop: 'Магазин', rules: 'Правила', rating: 'Рейтинг', wins: 'Победы', duraks: 'Был дураком', searching: 'Ищем соперника…', cancel: 'Отмена',
    room: 'Комната', roomCode: 'КОД КОМНАТЫ', copy: 'Копировать', shareTg: 'Поделиться в Telegram', waiting: 'Ждём игрока…', addBot: 'Добавить бота', start: 'Начать', need2: 'Нужно минимум 2 игрока', host: 'Хозяин', waitHost: 'Ждём, пока хозяин начнёт',
    trump: 'Козырь', deck: 'Колода', discard: 'Бито', you: 'Вы',
    attackYou: '⚔️ Ваш ход — подкиньте карту', attackMore: 'Подкинете ещё? Если нет — «Бито»', defendYou: '🛡 Отбивайтесь: выберите карту и нажмите на карту на столе',
    takeMore: '{p} берёт — можно подкинуть ещё', waitAttack: '⏳ {p} ходит…', waitDefend: '⏳ {p} отбивается…', waitPass: '⏳ Остальные решают…', youTake: 'Вы забираете карты…',
    bito: '✅ Бито', take: '🫳 Беру', enough: '✋ Хватит', pickTarget: 'Теперь нажмите карту, которую бьёте', cantBeat: 'Этой картой не побить', cantThrow: 'Эту карту нельзя подкинуть',
    attacker: 'ход', defender: 'защита', passed: 'пас', out: 'вышел', auto: 'авто', offline: 'офлайн',
    evTook: '{p} забрал карты (+{n})', evBito: 'Бито! {p} отбился', evOut: '{p} вышел — {n} место 🎉', evTake: '{p}: «Беру»',
    win: 'Победа!', winSub: 'Вы вышли первым 🎉', safe: 'Вы не дурак 😅', safeSub: 'Карты закончились — вы не дурак', lose: 'Вы дурак 🃏', loseSub: 'В конце у вас остались карты. Попробуйте ещё!', draw: 'Ничья', drawSub: 'Последние карты закончились одновременно',
    places: 'Итоги', durakTag: 'ДУРАК', again: '🔁 Сыграть ещё', againWait: 'Остальные тоже должны нажать «Ещё»', againReady: 'Кто-то хочет сыграть ещё!', toMenu: 'Меню Дурака', reward: 'Награда', ratingD: 'Рейтинг',
    resign: 'Сдаться', resignQ: 'Точно сдаться? Вы станете дураком.', menu: 'Меню', close: 'Закрыть',
    backs: 'Рубашка', tables: 'Стол', stars: '⭐ Stars', using: 'Выбрано', use: 'Выбрать', vipOnly: 'Только VIP', inStars: 'В наборе за Stars', owned: 'Есть', free: 'Бесплатно',
    backN: { classic: 'Классика', red: 'Красная', green: 'Зелёная', ikat: 'Атлас', gold: 'Золотая', neon: 'Неон', royal: 'Королевская' },
    tableN: { green: 'Зелёное сукно', blue: 'Синий', wine: 'Бордо', night: 'Ночное золото', royal: 'Королевский' },
    royal: '👑 Королевский набор', royalD: 'Королевские карты + стол + 300 💎', packsNote: 'Алмазы работают во всех играх',
    rulesList: [
      ['🃏', 'Карты', '36 карт: от шестёрки до туза (6, 7, 8, 9, 10, валет, дама, король, туз). Каждому раздают по 6.'],
      ['👑', 'Козырь', 'Открытая карта под колодой — козырная масть. Козырь бьёт любую обычную карту.'],
      ['⚔️', 'Ход', 'Атакующий кладёт карту. Потом можно подкидывать карты того же достоинства, что уже есть на столе (например, ещё восьмёрку).'],
      ['🛡', 'Защита', 'Защитник бьёт каждую карту: старшей той же масти или козырем. Как бить: выберите свою карту и нажмите на карту на столе.'],
      ['🫳', 'Беру', 'Нечем бить — «Беру»: все карты со стола уходят вам, и вы пропускаете ход.'],
      ['✅', 'Бито', 'Всё побито — атакующий жмёт «Бито»: карты уходят, теперь ходит защитник.'],
      ['🔄', 'Добор', 'После каждого раунда у кого меньше 6 карт — добирают из колоды: сначала атакующий, защитник последним.'],
      ['🏆', 'Кто выиграл', 'Когда колода кончилась, первый, кто избавился от карт, — победитель. У кого карты остались — ДУРАК!'],
      ['↪', 'Переводной', 'В переводном, пока защитник ничего не побил, он может положить карту того же достоинства и перевести атаку на следующего. Например, вам кинули ♥6, а у вас есть ♣6 — кладёте рядом, и сопернику нужно отбить обе.'],
      ['🎴', 'Колода', '24 карты (от девятки до туза) — быстрая игра, 36 — классика, 52 (от двойки до туза) — долгая игра до 6 человек.'],
      ['🪙', 'Ставка', 'Если на столе ставка, каждый ставит столько монет. Дурак теряет свою ставку, и она делится между остальными. Монеты — только для игры.'],
      ['💡', 'Совет', 'Берегите козыри до конца, избавляйтесь от мелких карт. Следите, какие карты забирает соперник.'],
    ],
  },
  en: {
    stake: 'Stake', deck: 'Deck', cardsN: '{n} cards', mode: 'Mode', podkidnoy: 'Throw-in', perevodnoy: 'Transfer', priv: 'Private', privHint: 'Join only by link/code',
    playOnline: '▶ Play', playOnlineSub: "We'll find a matching table or open a new one", tables: 'Online tables', noTables: 'No open tables right now — open the first one!', free0: 'Free',
    coins: 'Coins', freeCoins: '+500 free', coinsNote: "🪙 Coins are only for play: they can't be bought or exchanged for diamonds. Out of coins — +500 free once a day.",
    fill: '🤖 Start with bots', waitFull: 'Waiting for the table to fill: {n}/{m}', noTrPod: "This is a Throw-in table — no transfers. Choose «↻ Transfer» in the settings to play with transfers", noTrBeat: "You can't transfer after beating a card", noTrFew: "{p} has too few cards — can't transfer", noTrMax: "6 cards on the table — can't transfer", transferHint: 'Transfer: play a card of the same rank and the attack passes to the next player',
    evTransfer: '{p} transferred to {to} ↪', transfer: '↪ Transfer', stakeRes: 'Coins', face: 'Card faces', faceN: { classic: 'Classic', blue: 'Classic blue', elegant: 'Gold frame', four: '4-colour (jumbo)', frost: 'Winter gold', royal: 'Black gold' },
    tierStd: 'Standard', tierMed: 'Medium', tierVip: 'Premium · VIP', settingsT: 'Table settings', join2: 'Sit',
    name: 'Durak', tag: 'The classic card game — whoever is left holding cards is the «durak» (fool)!',
    vsBot: '🤖 Vs bots', vsBotSub: 'For practice and testing — starts instantly', players: 'Players', easy: 'Easy', normal: 'Medium', hard: 'Hard', play: 'Play',
    quick: '⚡ Quick match', quickSub: '1v1 online (no one in 10 s — a bot)', friend: '👥 With friends', friendSub: '2–4 players, send the link', byCode: '🔑 By code', enterCode: 'Room code', join: 'Join',
    shop: 'Shop', rules: 'Rules', rating: 'Rating', wins: 'Wins', duraks: 'Times durak', searching: 'Looking for a rival…', cancel: 'Cancel',
    room: 'Room', roomCode: 'ROOM CODE', copy: 'Copy', shareTg: 'Share on Telegram', waiting: 'Waiting for a player…', addBot: 'Add a bot', start: 'Start', need2: 'At least 2 players needed', host: 'Host', waitHost: 'Waiting for the host to start',
    trump: 'Trump', deck: 'Deck', discard: 'Discard', you: 'You',
    attackYou: '⚔️ Your attack — play a card', attackMore: 'Add more? If not — «Done»', defendYou: '🛡 Defend: pick your card, then tap the card on the table',
    takeMore: '{p} is taking — you can add more', waitAttack: '⏳ {p} is attacking…', waitDefend: '⏳ {p} is defending…', waitPass: '⏳ Others are deciding…', youTake: "You're taking the cards…",
    bito: '✅ Done', take: '🫳 Take', enough: '✋ Enough', pickTarget: 'Now tap the card you want to beat', cantBeat: "That card can't beat it", cantThrow: "You can't add this card",
    attacker: 'attack', defender: 'defend', passed: 'pass', out: 'out', auto: 'auto', offline: 'offline',
    evTook: '{p} took the cards (+{n})', evBito: 'Done! {p} defended', evOut: '{p} is out — place {n} 🎉', evTake: '{p}: «Take»',
    win: 'Victory!', winSub: 'You were the first to get rid of your cards 🎉', safe: "You're not the durak 😅", safeSub: 'Your cards ran out — you are safe', lose: "You're the durak 🃏", loseSub: 'You were left holding cards. Try again!', draw: 'Draw', drawSub: 'The last cards ran out at the same time',
    places: 'Results', durakTag: 'DURAK', again: '🔁 Play again', againWait: 'Others must also tap «Again»', againReady: 'Someone wants a rematch!', toMenu: 'Durak menu', reward: 'Reward', ratingD: 'Rating',
    resign: 'Surrender', resignQ: 'Surrender for real? You will be the durak.', menu: 'Menu', close: 'Close',
    backs: 'Card backs', tables: 'Table', stars: '⭐ Stars', using: 'In use', use: 'Use', vipOnly: 'VIP only', inStars: 'In the Stars pack', owned: 'Owned', free: 'Free',
    backN: { classic: 'Classic', red: 'Red', green: 'Green', ikat: 'Ikat', gold: 'Gold', neon: 'Neon', royal: 'Royal' },
    tableN: { green: 'Green felt', blue: 'Blue', wine: 'Burgundy', night: 'Night gold', royal: 'Royal' },
    royal: '👑 Royal pack', royalD: 'Royal card backs + table + 300 💎', packsNote: 'Diamonds work in every game',
    rulesList: [
      ['🃏', 'Cards', '36 cards from Six to Ace (6, 7, 8, 9, 10, Jack, Queen, King, Ace). Everyone gets 6.'],
      ['👑', 'Trump', 'The face-up card under the deck sets the trump suit. A trump beats any ordinary card.'],
      ['⚔️', 'Attack', 'The attacker plays a card. Then anyone attacking may add cards of a rank already on the table (e.g. another Eight).'],
      ['🛡', 'Defence', 'The defender beats each card with a higher card of the same suit or with a trump. How: pick your card, then tap the card on the table.'],
      ['🫳', 'Take', "Can't beat it — tap «Take»: all cards on the table go to you and you skip your turn."],
      ['✅', 'Done', 'Everything beaten — the attacker taps «Done»: the cards leave and the defender attacks next.'],
      ['🔄', 'Refill', 'After every round, players with fewer than 6 cards draw from the deck: attacker first, defender last.'],
      ['🏆', 'Winning', 'Once the deck is empty, the first to run out of cards wins. Whoever is left holding cards is the DURAK!'],
      ['↪', 'Transfer mode', "In Transfer mode, before beating anything, the defender may play a card of the same rank and pass the attack to the next player. E.g. you get ♥6 and hold ♣6 — put it next to it, and now your rival must beat both."],
      ['🎴', 'Deck', '24 cards (Nine to Ace) — a quick game, 36 — classic, 52 (Two to Ace) — a long game for up to 6 players.'],
      ['🪙', 'Stake', "If the table has a stake, everyone puts in that many coins. The durak loses their stake, which is split among the others. Coins are only for play."],
      ['💡', 'Tip', 'Save your trumps for the end and dump low cards first. Watch which cards your rival picks up.'],
    ],
  },
  kk: {
    stake: 'Ставка', deck: 'Колода', cardsN: '{n} карта', mode: 'Түрі', podkidnoy: 'Подкидной', perevodnoy: 'Переводной', priv: 'Жабық', privHint: 'Тек сілтеме/код арқылы кіреді',
    playOnline: '▶ Ойнау', playOnlineSub: 'Сәйкес үстел табылады немесе жаңасы ашылады', tables: 'Онлайн үстелдер', noTables: 'Қазір ашық үстел жоқ — бірінші болып ашыңыз!', free0: 'Тегін',
    coins: 'Тиындар', freeCoins: '+500 тегін', coinsNote: '🪙 Тиындар тек ойын үшін: сатып алынбайды және алмазға айырбасталмайды. Бітсе — күніне бір рет +500 тегін.',
    fill: '🤖 Боттармен бастау', waitFull: 'Үстелдің толуын күтудеміз: {n}/{m}', noTrPod: 'Бұл үстел — Подкидной, аударуға болмайды. «↻ Переводной» түрін таңдаңыз', noTrBeat: 'Жапқаннан кейін аударуға болмайды', noTrFew: '{p} ойыншысында карта аз — аударуға болмайды', noTrMax: 'Үстелде 6 карта — аударуға болмайды', transferHint: 'Переводной: дәл сондай мәндегі карта тастасаңыз, шабуыл келесі ойыншыға өтеді',
    evTransfer: '{p} {to} ойыншысына аударды ↪', transfer: '↪ Аудару', stakeRes: 'Тиындар', face: 'Карта беті', faceN: { classic: 'Классика', blue: 'Көк классика', elegant: 'Алтын жиек', four: '4 түс (ірі)', frost: 'Қысқы алтын', royal: 'Қара алтын' },
    tierStd: 'Стандарт', tierMed: 'Орташа', tierVip: 'Премиум · VIP', settingsT: 'Үстел баптаулары', join2: 'Отыру',
    name: 'Дурак', tag: 'Бәріне таныс карта ойыны — соңында картасы қалған «дурак» болады!',
    vsBot: '🤖 Боттармен', vsBotSub: 'Жаттығу мен тест үшін — бірден басталады', players: 'Ойыншылар', easy: 'Оңай', normal: 'Орташа', hard: 'Қиын', play: 'Ойнау',
    quick: '⚡ Жылдам ойын', quickSub: '1-ге 1 онлайн (10 с ішінде табылмаса — бот)', friend: '👥 Достармен', friendSub: '2–4 адам, сілтеме жіберіңіз', byCode: '🔑 Код арқылы', enterCode: 'Бөлме коды', join: 'Кіру',
    shop: 'Дүкен', rules: 'Ережелер', rating: 'Рейтинг', wins: 'Жеңіс', duraks: 'Дурак болды', searching: 'Қарсылас ізделуде…', cancel: 'Бас тарту',
    room: 'Бөлме', roomCode: 'БӨЛМЕ КОДЫ', copy: 'Көшіру', shareTg: 'Telegram-да бөлісу', waiting: 'Ойыншы күтілуде…', addBot: 'Бот қосу', start: 'Бастау', need2: 'Кемінде 2 ойыншы керек', host: 'Бөлме иесі', waitHost: 'Бөлме иесінің бастауын күтудеміз',
    trump: 'Козырь', deck: 'Колода', discard: 'Бито', you: 'Сіз',
    attackYou: '⚔️ Сіздің жүрісіңіз — карта тастаңыз', attackMore: 'Тағы тастайсыз ба? Жоқ болса — «Бито»', defendYou: '🛡 Қорғаныңыз: картаңызды таңдап, үстелдегі картаны басыңыз',
    takeMore: '{p} алып жатыр — тағы тастауға болады', waitAttack: '⏳ {p} жүріп жатыр…', waitDefend: '⏳ {p} қорғанып жатыр…', waitPass: '⏳ Басқалар шешіп жатыр…', youTake: 'Сіз карталарды алып жатырсыз…',
    bito: '✅ Бито', take: '🫳 Аламын', enough: '✋ Болды', pickTarget: 'Енді жабатын картаны басыңыз', cantBeat: 'Бұл картамен жабуға болмайды', cantThrow: 'Бұл картаны тастауға болмайды',
    attacker: 'жүріс', defender: 'қорғаныс', passed: 'пас', out: 'шықты', auto: 'авто', offline: 'офлайн',
    evTook: '{p} карталарды алды (+{n})', evBito: 'Бито! {p} қорғанды', evOut: '{p} шықты — {n}-орын 🎉', evTake: '{p}: «Аламын»',
    win: 'Жеңіс!', winSub: 'Сіз бірінші болып шықтыңыз 🎉', safe: 'Сіз дурак емессіз 😅', safeSub: 'Карталарыңыз бітті — дурак болмадыңыз', lose: 'Сіз дурак болдыңыз 🃏', loseSub: 'Соңында картаңыз қалды. Тағы байқап көріңіз!', draw: 'Тең', drawSub: 'Соңғы карталар бір мезетте бітті',
    places: 'Нәтижелер', durakTag: 'ДУРАК', again: '🔁 Қайта ойнау', againWait: 'Басқалар да «Қайта» басуы керек', againReady: 'Біреу қайта ойнағысы келеді!', toMenu: 'Дурак мәзірі', reward: 'Сыйлық', ratingD: 'Рейтинг',
    resign: 'Берілу', resignQ: 'Расымен берілесіз бе? Сіз дурак боласыз.', menu: 'Мәзір', close: 'Жабу',
    backs: 'Карта сырты', tables: 'Үстел', stars: '⭐ Stars', using: 'Таңдалған', use: 'Таңдау', vipOnly: 'Тек VIP', inStars: 'Stars жиынтығымен', owned: 'Сізде', free: 'Тегін',
    backN: { classic: 'Классика', red: 'Қызыл', green: 'Жасыл', ikat: 'Атлас', gold: 'Алтын', neon: 'Неон', royal: 'Патшалық' },
    tableN: { green: 'Жасыл мауыт', blue: 'Көк', wine: 'Бордо', night: 'Түнгі алтын', royal: 'Патшалық' },
    royal: '👑 Патшалық жиынтық', royalD: 'Патшалық карталар + үстел + 300 💎', packsNote: 'Алмаздар барлық ойында жұмыс істейді',
    rulesList: [
      ['🃏', 'Карталар', '36 карта: алтылықтан тұзға дейін (6, 7, 8, 9, 10, валет, мәтке, король, тұз). Әркімге 6-дан таратылады.'],
      ['👑', 'Козырь', 'Колода астындағы ашық карта — козырь масты. Козырь кез келген қарапайым картаны жабады.'],
      ['⚔️', 'Жүріс', 'Шабуылдаушы бір карта тастайды. Кейін үстелдегі карталармен бірдей мәндегі карталарды қосып тастауға болады (мысалы, тағы сегіздік).'],
      ['🛡', 'Қорғаныс', 'Қорғанушы әр картаны жабады: сол мастың үлкенімен немесе козырьмен. Қалай: өз картаңызды таңдап, үстелдегі картаны басыңыз.'],
      ['🫳', 'Аламын', 'Жаба алмасаңыз — «Аламын»: үстелдегі барлық карталар сізге өтеді, жүрісті өткізесіз.'],
      ['✅', 'Бито', 'Бәрі жабылса, шабуылдаушы «Бито» басады: карталар шығады, енді қорғанушы жүреді.'],
      ['🔄', 'Толықтыру', 'Әр раундтан кейін картасы 6-дан аз ойыншылар колодадан алады: алдымен шабуылдаушы, соңында қорғанушы.'],
      ['🏆', 'Кім жеңеді', 'Колода біткен соң, картасын бірінші бітірген жеңеді. Соңында картасы қалған — ДУРАК!'],
      ['↪', 'Переводной', 'Переводной түрінде қорғанушы ештеңе жаппаған болса, дәл сондай мәндегі карта тастап, шабуылды келесі ойыншыға аудара алады. Мысалы, сізге ♥6 тасталды, сізде ♣6 бар — қасына қоясыз, енді қарсылас екеуін де жабуы керек.'],
      ['🎴', 'Колода', '24 карта (тоғыздықтан тұзға дейін) — жылдам ойын, 36 — классика, 52 (екіліктен тұзға дейін) — 6 адамға дейін ұзақ ойын.'],
      ['🪙', 'Ставка', 'Үстелде ставка болса, әркім сонша тиын қояды. Дурак өз ставкасын жоғалтады, ол қалғандарға бөлінеді. Тиындар тек ойын үшін.'],
      ['💡', 'Кеңес', 'Козырьлерді соңына дейін сақтаңыз, кіші карталардан құтылыңыз. Қарсылас қандай карта алғанын бақылаңыз.'],
    ],
  },
  ky: {
    stake: 'Ставка', deck: 'Колода', cardsN: '{n} карта', mode: 'Түрү', podkidnoy: 'Подкидной', perevodnoy: 'Переводной', priv: 'Жабык', privHint: 'Шилтеме/код менен гана кирет',
    playOnline: '▶ Ойноо', playOnlineSub: 'Ылайыктуу стол табылат же жаңысы ачылат', tables: 'Онлайн столдор', noTables: 'Азыр ачык стол жок — биринчи болуп ачыңыз!', free0: 'Акысыз',
    coins: 'Тыйындар', freeCoins: '+500 акысыз', coinsNote: '🪙 Тыйындар оюн үчүн гана: сатылбайт жана алмазга алмашылбайт. Бүтсө — күнүнө бир жолу +500 акысыз.',
    fill: '🤖 Боттор менен баштоо', waitFull: 'Стол толушун күтөбүз: {n}/{m}', noTrPod: 'Бул стол — Подкидной, которууга болбойт. «↻ Переводной» түрүн тандаңыз', noTrBeat: 'Жапкандан кийин которууга болбойт', noTrFew: '{p} оюнчусунда карта аз — которууга болбойт', noTrMax: 'Столдо 6 карта — которууга болбойт', transferHint: 'Переводной: ошондой маанидеги карта таштасаңыз, чабуул кийинки оюнчуга өтөт',
    evTransfer: '{p} {to} оюнчусуна которду ↪', transfer: '↪ Которуу', stakeRes: 'Тыйындар', face: 'Картанын бети', faceN: { classic: 'Классика', blue: 'Көк классика', elegant: 'Алтын жээк', four: '4 түс (ири)', frost: 'Кышкы алтын', royal: 'Кара алтын' },
    tierStd: 'Стандарт', tierMed: 'Орточо', tierVip: 'Премиум · VIP', settingsT: 'Стол жөндөөлөрү', join2: 'Отуруу',
    name: 'Дурак', tag: 'Баарына тааныш карта оюну — акырында картасы калган «дурак» болот!',
    vsBot: '🤖 Боттор менен', vsBotSub: 'Машыгуу жана тест үчүн — дароо башталат', players: 'Оюнчулар', easy: 'Оңой', normal: 'Орточо', hard: 'Кыйын', play: 'Ойноо',
    quick: '⚡ Тез оюн', quickSub: '1ге 1 онлайн (10 с ичинде табылбаса — бот)', friend: '👥 Достор менен', friendSub: '2–4 киши, шилтеме жөнөтүңүз', byCode: '🔑 Код менен', enterCode: 'Бөлмө коду', join: 'Кирүү',
    shop: 'Дүкөн', rules: 'Эрежелер', rating: 'Рейтинг', wins: 'Жеңиш', duraks: 'Дурак болду', searching: 'Атаандаш изделүүдө…', cancel: 'Жокко чыгаруу',
    room: 'Бөлмө', roomCode: 'БӨЛМӨ КОДУ', copy: 'Көчүрүү', shareTg: 'Telegram аркылуу бөлүшүү', waiting: 'Оюнчу күтүлүүдө…', addBot: 'Бот кошуу', start: 'Баштоо', need2: 'Жок дегенде 2 оюнчу керек', host: 'Бөлмө ээси', waitHost: 'Бөлмө ээси баштаганын күтөбүз',
    trump: 'Козырь', deck: 'Колода', discard: 'Бито', you: 'Сиз',
    attackYou: '⚔️ Сиздин жүрүш — карта таштаңыз', attackMore: 'Дагы ташайсызбы? Жок болсо — «Бито»', defendYou: '🛡 Коргонуңуз: картаңызды тандап, столдогу картаны басыңыз',
    takeMore: '{p} алып жатат — дагы таштасаңыз болот', waitAttack: '⏳ {p} жүрүп жатат…', waitDefend: '⏳ {p} коргонуп жатат…', waitPass: '⏳ Башкалар чечип жатат…', youTake: 'Сиз карталарды алып жатасыз…',
    bito: '✅ Бито', take: '🫳 Алам', enough: '✋ Болду', pickTarget: 'Эми жабыла турган картаны басыңыз', cantBeat: 'Бул карта менен жабууга болбойт', cantThrow: 'Бул картаны таштоого болбойт',
    attacker: 'жүрүш', defender: 'коргонуу', passed: 'пас', out: 'чыкты', auto: 'авто', offline: 'офлайн',
    evTook: '{p} карталарды алды (+{n})', evBito: 'Бито! {p} коргонду', evOut: '{p} чыкты — {n}-орун 🎉', evTake: '{p}: «Алам»',
    win: 'Жеңиш!', winSub: 'Сиз биринчи болуп чыктыңыз 🎉', safe: 'Сиз дурак эмессиз 😅', safeSub: 'Карталарыңыз бүттү — дурак болгон жоксуз', lose: 'Сиз дурак болдуңуз 🃏', loseSub: 'Акырында картаңыз калды. Дагы аракет кылыңыз!', draw: 'Тең', drawSub: 'Акыркы карталар бир убакта бүттү',
    places: 'Жыйынтыктар', durakTag: 'ДУРАК', again: '🔁 Кайра ойноо', againWait: 'Башкалар да «Кайра» басышы керек', againReady: 'Кимдир бирөө кайра ойногусу келет!', toMenu: 'Дурак менюсу', reward: 'Сыйлык', ratingD: 'Рейтинг',
    resign: 'Багынуу', resignQ: 'Чын эле багынасызбы? Сиз дурак болосуз.', menu: 'Меню', close: 'Жабуу',
    backs: 'Картанын сырты', tables: 'Стол', stars: '⭐ Stars', using: 'Тандалган', use: 'Тандоо', vipOnly: 'VIP гана', inStars: 'Stars топтому менен', owned: 'Сизде', free: 'Акысыз',
    backN: { classic: 'Классика', red: 'Кызыл', green: 'Жашыл', ikat: 'Атлас', gold: 'Алтын', neon: 'Неон', royal: 'Падышалык' },
    tableN: { green: 'Жашыл мовут', blue: 'Көк', wine: 'Бордо', night: 'Түнкү алтын', royal: 'Падышалык' },
    royal: '👑 Падышалык топтом', royalD: 'Падышалык карталар + стол + 300 💎', packsNote: 'Алмаздар бардык оюндарда иштейт',
    rulesList: [
      ['🃏', 'Карталар', '36 карта: алтоодон тузга чейин (6, 7, 8, 9, 10, валет, дама, король, туз). Ар бирине 6дан таратылат.'],
      ['👑', 'Козырь', 'Колоданын астындагы ачык карта — козырь масты. Козырь каалаган жөнөкөй картаны жабат.'],
      ['⚔️', 'Жүрүш', 'Чабуулчу бир карта таштайт. Анан столдогу карталар менен бирдей маанидеги карталарды кошуп таштаса болот (мисалы, дагы сегиз).'],
      ['🛡', 'Коргонуу', 'Коргонуучу ар бир картаны жабат: ошол мастын чоңураагы же козырь менен. Кантип: өз картаңызды тандап, столдогу картаны басыңыз.'],
      ['🫳', 'Алам', 'Жаба албасаңыз — «Алам»: столдогу бардык карталар сизге өтөт жана жүрүштү өткөрүп жибересиз.'],
      ['✅', 'Бито', 'Баары жабылса, чабуулчу «Бито» басат: карталар чыгат, эми коргонуучу жүрөт.'],
      ['🔄', 'Толуктоо', 'Ар бир раунддан кийин картасы 6дан аз болгондор колодадан алат: адегенде чабуулчу, акырында коргонуучу.'],
      ['🏆', 'Ким жеңет', 'Колода бүткөндөн кийин картасын биринчи бүтүргөн жеңет. Акырында картасы калган — ДУРАК!'],
      ['↪', 'Переводной', 'Переводной түрүндө коргонуучу эч нерсе жаба элек болсо, ошондой маанидеги карта ташап, чабуулду кийинки оюнчуга которот. Мисалы, сизге ♥6 ташталды, сизде ♣6 бар — жанына коёсуз, эми атаандаш экөөн тең жабышы керек.'],
      ['🎴', 'Колода', '24 карта (тогуздан тузга чейин) — тез оюн, 36 — классика, 52 (экиден тузга чейин) — 6 кишиге чейин узун оюн.'],
      ['🪙', 'Ставка', 'Столдо ставка болсо, ар ким ошончо тыйын коёт. Дурак өз ставкасын жоготот, ал калгандарга бөлүнөт. Тыйындар оюн үчүн гана.'],
      ['💡', 'Кеңеш', 'Козырьлерди акырына чейин сактаңыз, кичине карталардан кутулуңуз. Атаандаш кайсы карталарды алганын байкаңыз.'],
    ],
  },
  tg: {
    stake: 'Нарх', deck: 'Колода', cardsN: '{n} корт', mode: 'Намуд', podkidnoy: 'Подкидной', perevodnoy: 'Переводной', priv: 'Пӯшида', privHint: 'Танҳо бо истинод/рамз ворид мешаванд',
    playOnline: '▶ Бозӣ', playOnlineSub: 'Мизи мувофиқ ёфт мешавад ё нав кушода мешавад', tables: 'Мизҳои онлайн', noTables: 'Ҳоло мизи кушода нест — аввалин шуда кушоед!', free0: 'Ройгон',
    coins: 'Тангаҳо', freeCoins: '+500 ройгон', coinsNote: '🪙 Тангаҳо танҳо барои бозӣ: харида намешаванд ва ба алмос иваз намешаванд. Тамом шавад — рӯзе як бор +500 ройгон.',
    fill: '🤖 Бо ботҳо оғоз', waitFull: 'Интизори пур шудани миз: {n}/{m}', noTrPod: 'Ин миз — Подкидной, гузарондан мумкин нест. «↻ Переводной»-ро интихоб кунед', noTrBeat: 'Пас аз задан гузарондан мумкин нест', noTrFew: 'Дар {p} корт кам аст — гузарондан мумкин нест', noTrMax: 'Дар миз 6 корт — гузарондан мумкин нест', transferHint: 'Переводной: корти ҳамон қиматро партоед — ҳамла ба бозингари навбатӣ мегузарад',
    evTransfer: '{p} ба {to} гузаронд ↪', transfer: '↪ Гузарондан', stakeRes: 'Тангаҳо', face: 'Рӯи корт', faceN: { classic: 'Классикӣ', blue: 'Классикии кабуд', elegant: 'Ҳошияи тиллоӣ', four: '4 ранг (калон)', frost: 'Тиллои зимистона', royal: 'Тиллои сиёҳ' },
    tierStd: 'Стандарт', tierMed: 'Миёна', tierVip: 'Премиум · VIP', settingsT: 'Танзимоти миз', join2: 'Нишастан',
    name: 'Дурак', tag: 'Бозии кортии ба ҳама шинос — касе ки охир корт дорад, «дурак» мешавад!',
    vsBot: '🤖 Бо ботҳо', vsBotSub: 'Барои машқ ва санҷиш — фавран оғоз мешавад', players: 'Бозингарон', easy: 'Осон', normal: 'Миёна', hard: 'Душвор', play: 'Бозӣ',
    quick: '⚡ Бозии тез', quickSub: '1 ба 1 онлайн (дар 10 сон ёфт нашавад — бот)', friend: '👥 Бо дӯстон', friendSub: '2–4 нафар, истинод фиристед', byCode: '🔑 Бо рамз', enterCode: 'Рамзи утоқ', join: 'Ворид шудан',
    shop: 'Мағоза', rules: 'Қоидаҳо', rating: 'Рейтинг', wins: 'Ғалаба', duraks: 'Дурак шуд', searching: 'Ҷустуҷӯи рақиб…', cancel: 'Бекор кардан',
    room: 'Утоқ', roomCode: 'РАМЗИ УТОҚ', copy: 'Нусха гирифтан', shareTg: 'Дар Telegram мубодила', waiting: 'Интизори бозингар…', addBot: 'Илова кардани бот', start: 'Оғоз', need2: 'Ҳадди ақал 2 бозингар лозим', host: 'Соҳиби утоқ', waitHost: 'Интизори оғози соҳиби утоқ',
    trump: 'Козир', deck: 'Колода', discard: 'Бито', you: 'Шумо',
    attackYou: '⚔️ Гашти шумо — корт партоед', attackMore: 'Боз мепартоед? Агар не — «Бито»', defendYou: '🛡 Муҳофизат кунед: корти худро интихоб карда, корти рӯи мизро пахш кунед',
    takeMore: '{p} мегирад — боз корт илова кардан мумкин', waitAttack: '⏳ {p} гашт мекунад…', waitDefend: '⏳ {p} муҳофизат мекунад…', waitPass: '⏳ Дигарон қарор медиҳанд…', youTake: 'Шумо кортҳоро мегиред…',
    bito: '✅ Бито', take: '🫳 Мегирам', enough: '✋ Бас', pickTarget: 'Акнун корте, ки мезанед, пахш кунед', cantBeat: 'Бо ин корт задан мумкин нест', cantThrow: 'Ин кортро партофтан мумкин нест',
    attacker: 'гашт', defender: 'муҳофиз', passed: 'пас', out: 'баромад', auto: 'авто', offline: 'офлайн',
    evTook: '{p} кортҳоро гирифт (+{n})', evBito: 'Бито! {p} муҳофизат кард', evOut: '{p} баромад — ҷои {n} 🎉', evTake: '{p}: «Мегирам»',
    win: 'Ғалаба!', winSub: 'Шумо аввалин шуда баромадед 🎉', safe: 'Шумо дурак нестед 😅', safeSub: 'Кортҳоятон тамом шуд — дурак нашудед', lose: 'Шумо дурак шудед 🃏', loseSub: 'Дар охир корт доштед. Боз кӯшиш кунед!', draw: 'Мусовӣ', drawSub: 'Кортҳои охирин якбора тамом шуданд',
    places: 'Натиҷаҳо', durakTag: 'ДУРАК', again: '🔁 Боз бозӣ', againWait: 'Дигарон ҳам бояд «Боз»-ро пахш кунанд', againReady: 'Касе мехоҳад боз бозӣ кунад!', toMenu: 'Менюи Дурак', reward: 'Мукофот', ratingD: 'Рейтинг',
    resign: 'Таслим шудан', resignQ: 'Дар ҳақиқат таслим мешавед? Шумо дурак мешавед.', menu: 'Меню', close: 'Пӯшидан',
    backs: 'Пушти корт', tables: 'Миз', stars: '⭐ Stars', using: 'Интихобшуда', use: 'Интихоб', vipOnly: 'Танҳо VIP', inStars: 'Дар маҷмӯаи Stars', owned: 'Дар шумо', free: 'Ройгон',
    backN: { classic: 'Классикӣ', red: 'Сурх', green: 'Сабз', ikat: 'Атлас', gold: 'Тиллоӣ', neon: 'Неон', royal: 'Шоҳона' },
    tableN: { green: 'Мовути сабз', blue: 'Кабуд', wine: 'Бордо', night: 'Тиллои шабона', royal: 'Шоҳона' },
    royal: '👑 Маҷмӯаи шоҳона', royalD: 'Кортҳои шоҳона + миз + 300 💎', packsNote: 'Алмосҳо дар ҳамаи бозиҳо кор мекунанд',
    rulesList: [
      ['🃏', 'Кортҳо', '36 корт: аз шашта то туз (6, 7, 8, 9, 10, валет, модка, шоҳ, туз). Ба ҳар кас 6-тоӣ медиҳанд.'],
      ['👑', 'Козир', 'Корти кушода дар зери колода — масти козир. Козир ҳар корти оддиро мезанад.'],
      ['⚔️', 'Гашт', 'Ҳамлакунанда як корт мепартояд. Баъд кортҳои ҳамон қимат, ки дар миз ҳаст, илова кардан мумкин (масалан, боз ҳаштӣ).'],
      ['🛡', 'Муҳофизат', 'Муҳофиз ҳар кортро мезанад: бо калонтари ҳамон маст ё бо козир. Чӣ тавр: корти худро интихоб карда, корти рӯи мизро пахш кунед.'],
      ['🫳', 'Мегирам', 'Задан натавонед — «Мегирам»: ҳамаи кортҳои миз ба шумо мегузаранд ва гаштро аз даст медиҳед.'],
      ['✅', 'Бито', 'Ҳама зада шавад, ҳамлакунанда «Бито»-ро пахш мекунад: кортҳо мераванд, акнун муҳофиз гашт мекунад.'],
      ['🔄', 'Пур кардан', 'Пас аз ҳар давр, касоне ки камтар аз 6 корт доранд, аз колода мегиранд: аввал ҳамлакунанда, охир муҳофиз.'],
      ['🏆', 'Кӣ мебарад', 'Вақте колода тамом шуд, касе ки аввал кортҳояшро тамом кунад, ғолиб аст. Касе ки корт дорад — ДУРАК!'],
      ['↪', 'Переводной', 'Дар намуди переводной, то вақте ки муҳофиз чизе назадааст, ӯ метавонад корти ҳамон қиматро гузошта, ҳамларо ба навбатӣ гузаронад. Масалан, ба шумо ♥6 партофтанд, шумо ♣6 доред — паҳлӯяш мегузоред ва акнун рақиб бояд ҳардуро занад.'],
      ['🎴', 'Колода', '24 корт (аз нӯҳта то туз) — бозии тез, 36 — классикӣ, 52 (аз дута то туз) — бозии дароз то 6 нафар.'],
      ['🪙', 'Нарх', 'Агар дар миз нарх бошад, ҳар кас ҳамон қадар танга мегузорад. Дурак нархи худро аз даст медиҳад ва он байни дигарон тақсим мешавад. Тангаҳо танҳо барои бозӣ.'],
      ['💡', 'Маслиҳат', 'Козирҳоро то охир нигоҳ доред, аз кортҳои хурд халос шавед. Бинед, ки рақиб кадом кортҳоро мегирад.'],
    ],
  },
};
function T(key, vars) {
  const d = L[C.getLang()] || L.ru;
  let s = key.split('.').reduce((o, k) => (o ? o[k] : undefined), d) ?? key.split('.').reduce((o, k) => (o ? o[k] : undefined), L.ru) ?? key;
  if (vars && typeof s === 'string') for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}
export const dkT = (k, v) => T(k, v);
export const vipCardsPreview = () => ['frost', 'royal'].map((f) => `${cardHtml({ s: 1, r: 13 }, '', '', f)}${cardHtml({ s: 0, r: 14 }, '', '', f)}`).join('');
export const faceSample = (f) => `<span class="fsample">${cardHtml({ s: 1, r: 13 }, '', '', f)}${cardHtml({ s: 0, r: 14 }, '', '', f)}</span>`;
export const FACES = [['classic', 'std'], ['blue', 'std'], ['elegant', 'med'], ['four', 'med'], ['frost', 'vip'], ['royal', 'vip']];

// ---------------- holat ----------------
const st = () => C.S.durak;
export function init(ctx) {
  C = ctx;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('tw_dkset') || '{}'); } catch { /* */ }
  C.S.durak = { view: 'home', room: null, game: null, queue: false, rewards: null, level: 'normal', shopTab: 'faces', sel: null, pin: null, again: [], codeOpen: false, menu: false,
    set: { stake: 0, deck: 36, n: 2, mode: 'podkidnoy', priv: false, ...saved }, tables: null, watching: false };
  setInterval(tickClock, 250);
}
const myId = () => C.S.me?.id;
export const active = () => !!st().room;

function tickClock() {
  const g = st().game;
  if (!g || g.phase === 'over' || C.S.screen !== 'durak') return;
  const left = Math.max(0, g.deadline - (Date.now() + (st().clockOff || 0)));
  const el = document.getElementById('dkT');
  if (el) el.textContent = `${Math.ceil(left / 1000)}`;
  const bar = document.getElementById('dkBar');
  if (bar) bar.style.width = `${Math.min(100, (left / 30000) * 100)}%`;
  if (g.waiting?.includes(g.me) && left <= 5000 && left > 0) {
    const sec = Math.ceil(left / 1000);
    if (st().lastTick !== sec) { st().lastTick = sec; C.sfx('tick'); }
  }
}

export function onMsg(m) {
  const s = st();
  switch (m.t) {
    case 'dkTables': s.tables = m.list || []; break;
    case 'dkRoom':
      s.room = m.room;
      C.syncChat(m.room?.code || null);
      if (m.room) { C.S.screen = 'durak'; if (m.room.status === 'lobby') { s.game = null; s.rewards = null; } }
      else { s.game = null; s.rewards = null; s.sel = null; }
      break;
    case 'dkQueue': s.queue = !!m.on; break;
    case 'dkGame': onGame(m.state, m.events || []); break;
    case 'dkRewards': s.rewards = m.rewards; break;
    case 'dkAgain': s.again = m.ids || []; break;
    case 'dkBought': C.toast('✅'); C.notify(); break;
    case 'dkReact': s.react = { p: m.p, e: m.e, at: Date.now() }; setTimeout(() => C.render(), 2300); break;
    default: return;
  }
  if (s.room || s.queue) C.S.screen = 'durak';
  C.render();
}

function onGame(state, events) {
  const s = st();
  const prev = s.game;
  s.game = state;
  s.clockOff = state.serverNow - Date.now();
  if (state.phase === 'over') s.again = [];
  // tanlangan karta qo'lda qolmagan bo'lsa — bekor
  if (s.sel && !state.hand.some((c) => c.s === s.sel.s && c.r === s.sel.r)) s.sel = null;
  const me = state.me;
  const nm = (i) => (i === me && !state.spectator ? T('you') : C.esc(state.players[i]?.name || '?'));
  for (const e of events) {
    if (e.k === 'throw') C.sfx(e.p === me ? 'card' : 'step');
    else if (e.k === 'beat') C.sfx('bid');
    else if (e.k === 'transfer') { s.pin = ['info', T('evTransfer', { p: nm(e.p), to: nm(e.to) })]; C.sfx('trade'); }
    else if (e.k === 'take') { s.pin = ['info', T('evTake', { p: nm(e.p) })]; C.sfx('no'); }
    else if (e.k === 'took') { s.pin = [e.p === me ? 'bad' : 'good', T('evTook', { p: nm(e.p), n: e.n })]; if (e.p === me) C.notify('warning'); }
    else if (e.k === 'bito') { s.pin = ['good', T('evBito', { p: nm(e.p) })]; C.sfx('splash'); }
    else if (e.k === 'out') { s.pin = ['good', T('evOut', { p: nm(e.p), n: e.place })]; if (e.p === me) C.sfx('win'); }
    else if (e.k === 'over') C.sfx(e.durak === me ? 'lose' : 'win');
  }
  const myTurnNow = state.waiting?.includes(me);
  const wasMine = prev?.waiting?.includes(me);
  if (myTurnNow && !wasMine && state.phase !== 'over') { C.sfx('turn'); C.haptic('light'); }
}

// ---------------- karta chizish ----------------
const red = (c) => c.s === 1 || c.s === 2;
const faceOf = () => C.S.me?.durak?.face || 'classic';
// ruscha/qozoqcha/qirg'izcha/tojikchada kartalar В Д К Т, o'zbek/inglizda J Q K A
const letters = () => (['ru', 'kk', 'ky', 'tg'].includes(C.getLang()) ? 'cyr' : 'lat');
function cardHtml(c, cls = '', attrs = '', face) {
  return `<div class="dc svgc ${cls}" ${attrs}>${cardSvg(c, face || faceOf(), letters())}</div>`;
}
const backHtml = (skin, cls = '') => `<div class="dc back bk-${skin} ${cls}"></div>`;

// klientdagi tekshiruv (server baribir tekshiradi)
function canThrow(g, c) {
  const me = g.me, p = g.players[me];
  if (g.phase !== 'attack' || me === g.defender || p.out || p.passed) return false;
  if (g.table.length >= g.limit) return false;
  const unb = g.table.filter((t) => !t.d).length;
  if (unb >= g.players[g.defender].cards) return false;
  if (!g.table.length) return me === g.attacker;
  if (!g.taking && unb && false) return false;
  return g.table.some((t) => t.a.r === c.r || t.d?.r === c.r);
}
const beats = (g, d, a) => (d.s === a.s && d.r > a.r) || (d.s === g.trump && a.s !== g.trump);
function canTransfer(g, c) {
  if (g.mode !== 'perevodnoy' || g.me !== g.defender || g.taking || !g.table.length) return false;
  if (g.table.some((t) => t.d || t.a.r !== c.r)) return false;
  const n = g.players.length;
  let nd = g.me;
  for (let k = 1; k <= n; k++) { const j = (g.me + k) % n; if (!g.players[j].out) { nd = j; break; } }
  return nd !== g.me && g.table.length + 1 <= 6 && g.players[nd].cards >= g.table.length + 1;
}
// Bir xil qiymatli karta bosilganda o'tkazish nima uchun bo'lmasligini aytamiz (aks holda "urib bo'lmaydi" chalg'itadi)
function noTransferWhy(g, c) {
  if (g.me !== g.defender || g.taking || !g.table.length || !g.table.some((t) => !t.d && t.a.r === c.r)) return null;
  if (g.mode !== 'perevodnoy') return T('noTrPod');
  if (g.table.some((t) => t.d)) return T('noTrBeat');
  if (g.table.some((t) => t.a.r !== c.r)) return null;
  if (g.table.length + 1 > 6) return T('noTrMax');
  const n = g.players.length;
  for (let k = 1; k <= n; k++) { const j = (g.me + k) % n; if (!g.players[j].out) return g.players[j].cards < g.table.length + 1 ? T('noTrFew', { p: g.players[j].name }) : null; }
  return null;
}
function canDefendWith(g, c) {
  if (g.me !== g.defender || g.taking) return false;
  return canTransfer(g, c) || g.table.some((t) => !t.d && beats(g, c, t.a));
}

// ---------------- ekranlar ----------------
export function view() {
  const s = st();
  if (s.room) {
    if (s.room.status === 'lobby') return lobbyView();
    if (s.game?.phase === 'over') return resultView();
    if (s.game) return gameView();
    return `<div class="screen" style="align-items:center;justify-content:center"><div class="spinner"></div></div>`;
  }
  if (s.view === 'shop') return shopView();
  if (s.view === 'rules') return rulesView();
  return homeView();
}

const MAXP = { 24: 3, 36: 5, 52: 6 };
const fmtK = (n) => (n >= 1000 ? `${n / 1000}K` : String(n));
function setChips(key, vals, label) {
  const s = st();
  return `<div class="setrow"><span>${T(key)}</span><div class="chips">${vals.map(([v, l]) => `<button class="chip ${s.set[key === 'deck' ? 'deck' : key] === v ? 'on' : ''}" data-dk="set" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
}
function tableCard(tb) {
  const seats = Array.from({ length: tb.max }, (_, i) => {
    const p = tb.players[i];
    return p ? `<span class="tseat" title="${C.esc(p.name)}">${C.avatar(p, 26)}</span>` : '<span class="tseat empty">+</span>';
  }).join('');
  return `<button class="dktb" data-dk="joinT" data-code="${tb.code}">
    <div class="dktb-felt"><b>${tb.set.deck}</b><i>${tb.set.mode === 'perevodnoy' ? '↻' : '⇄'}</i></div>
    <div class="grow" style="text-align:left;min-width:0"><div style="font-weight:800;font-size:14px">${tb.set.stake ? `🪙 ${fmtK(tb.set.stake)}` : T('free0')} · ${T(tb.set.mode)}</div><div class="tseats">${seats}</div></div>
    <span class="gplay">${T('join2')} ›</span></button>`;
}
function homeView() {
  const s = st(), me = C.S.me, pr = me.durak || { rating: 1000, games: 0, wins: 0, duraks: 0, coins: 1000 };
  if (!s.watching) { s.watching = true; C.send({ t: 'dkTables' }); }
  const set = s.set;
  const maxN = MAXP[set.deck];
  if (set.n > maxN) set.n = maxN;
  const coins = pr.coins ?? 1000;
  return `<div class="screen dkhome">
    <div class="top-bar"><button class="icon-btn" data-dk="toGames" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">${T('name')}</h1>${C.langBtn()}</div>
    <div class="pad"><div class="dkhero tb-${pr.table || 'green'}"><div class="fan">${cardHtml({ s: 1, r: 14 })}${cardHtml({ s: 0, r: 13 })}${cardHtml({ s: 2, r: 12 })}</div>
      <div class="sht">${T('name')}</div><div class="shs">${T('tag')}</div></div></div>
    <div class="pad"><div class="sstats">
      <div><b>🪙 ${fmtK(coins)}</b><span>${T('coins')}${coins < 300 && !pr.freeToday ? ` · <a data-dk="freeCoins" style="color:var(--gold);font-weight:800">${T('freeCoins')}</a>` : ''}</span></div>
      <div><b>${pr.rating}</b><span>${T('rating')}</span></div><div><b>${pr.wins}/${pr.games}</b><span>${T('wins')}</span></div>
    </div></div>
    <div class="pad" style="margin-top:12px"><div class="card dkset">
      <b style="font-size:15px">⚙️ ${T('settingsT')}</b>
      ${setChips('stake', [0, 100, 500, 1000, 5000, 10000].map((v) => [v, v ? '🪙 ' + fmtK(v) : T('free0')]))}
      ${setChips('deck', [[24, '24'], [36, '36'], [52, '52']])}
      ${setChips('n', [2, 3, 4, 5, 6].filter((n) => n <= maxN).map((n) => [n, String(n)]))}
      ${setChips('mode', [['podkidnoy', '⇄ ' + T('podkidnoy')], ['perevodnoy', '↻ ' + T('perevodnoy')]])}
      <div class="setrow"><span>🔒 ${T('priv')}</span><div class="chips"><button class="chip ${set.priv ? 'on' : ''}" data-dk="priv">${set.priv ? '✓ ' + T('priv') : T('privHint')}</button></div></div>
      <button class="btn gold" style="margin-top:10px;height:56px;flex-direction:column;gap:0" data-dk="playOnline"><span style="font-size:17px">${T('playOnline')}</span><small style="font-size:11px;font-weight:700">${set.priv ? T('friendSub') : T('playOnlineSub')}</small></button>
      <div class="row" style="gap:8px;margin-top:10px"><div class="chips grow">${['easy', 'normal', 'hard'].map((l) => `<button class="chip ${s.level === l ? 'on' : ''}" data-dk="level" data-l="${l}">${T(l)}</button>`).join('')}</div>
        <button class="btn sm" style="width:auto;padding:0 14px" data-dk="bot">${T('vsBot')}</button></div>
    </div></div>
    <div class="pad row" style="margin-top:16px;justify-content:space-between"><b style="font-size:15px">🟢 ${T('tables')}</b><button class="btn sm ghost" style="width:auto" data-dk="codeOpen">${T('byCode')}</button></div>
    ${s.codeOpen ? `<div class="pad arow" style="margin-top:8px"><input class="ain" id="dkCode" maxlength="4" placeholder="ABCD" style="text-transform:uppercase;font-weight:800;letter-spacing:.2em;text-align:center"><button class="btn sm gold" data-dk="joinCode">${T('join')}</button></div>` : ''}
    <div class="pad col" style="gap:8px;margin-top:8px">${s.tables == null ? '<div class="spinner" style="margin:10px auto"></div>' : s.tables.length ? s.tables.map(tableCard).join('') : `<div class="muted" style="font-size:13px;text-align:center;padding:12px">${T('noTables')}</div>`}</div>
    <div class="pad" style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
      <button class="archive-btn col" style="gap:4px;padding:10px" data-dk="shop"><span style="font-size:22px">🛒</span><b style="font-size:12px">${T('shop')}</b></button>
      <button class="archive-btn col" style="gap:4px;padding:10px" data-dk="look"><span style="font-size:22px">🎨</span><b style="font-size:12px">${T('face')}</b></button>
      <button class="archive-btn col" style="gap:4px;padding:10px" data-dk="rules"><span style="font-size:22px">📘</span><b style="font-size:12px">${T('rules')}</b></button>
    </div>
    <div class="pad muted" style="font-size:11px;margin-top:10px">${T('coinsNote')}</div>
    <div style="flex:1;min-height:20px"></div>
    ${s.queue ? `<div data-k="dkq" class="overlay center-modal"><div class="sheet" style="align-items:center;text-align:center"><div class="radar-spin"></div><b style="font-size:17px">${T('searching')}</b><button class="btn" data-dk="cancelQuick">${T('cancel')}</button></div></div>` : ''}
  </div>`;
}

function lobbyView() {
  const r = st().room;
  const host = r.hostId === myId();
  const seats = Array.from({ length: r.max }, (_, i) => {
    const p = r.players[i];
    if (!p) return `<div class="seat empty"><div class="avatar" style="background:transparent;border:2px dashed var(--line)"></div><span class="muted grow">${T('waiting')}</span>${host ? `<button class="btn sm ghost" style="width:auto" data-dk="addBot">+ ${T('addBot')}</button>` : ''}</div>`;
    return `<div class="seat">${C.avatar(p, 44)}<div class="grow"><b>${C.esc(p.name)}</b> ${p.vip ? '<span class="badge-vip">VIP</span>' : ''}${p.isBot ? ' 🤖' : ''}<div class="muted" style="font-size:12px">${p.id === r.hostId ? T('host') + ' · ' : ''}${p.rating}</div></div>${host && p.id !== myId() ? `<button class="icon-btn" data-dk="kick" data-id="${C.esc(p.id)}" aria-label="kick">${C.ICON.close}</button>` : ''}</div>`;
  });
  const set = r.set || {};
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-dk="leave" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">🃏 ${T('room')}</h1><span class="lobby-chat">${C.chatBtnHtml()}</span></div>
    <div class="pad"><div class="dkinfo"><span>🪙 ${set.stake ? fmtK(set.stake) : T('free0')}</span><span>🎴 ${set.deck}</span><span>${set.mode === 'perevodnoy' ? '↻' : '⇄'} ${T(set.mode || 'podkidnoy')}</span><span>👥 ${r.players.length}/${r.max}</span>${set.priv ? '<span>🔒</span>' : ''}</div></div>
    <div class="pad" style="margin-top:12px"><div class="code-box">
      <div class="muted" style="font-size:12px;font-weight:700">${T('roomCode')}</div><div class="code">${C.esc(r.code)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn" style="height:44px;font-size:14px;background:var(--bg)" data-dk="copy">${T('copy')}</button>
        <button class="btn tg" style="height:44px;font-size:14px" data-dk="share">${T('shareTg')}</button></div></div></div>
    <div class="pad muted" style="text-align:center;font-size:13px;margin-top:12px">⏳ ${T('waitFull', { n: r.players.length, m: r.max })}</div>
    <div class="pad col" style="gap:8px;margin-top:10px">${seats.join('')}</div>
    <div style="flex:1"></div>
    <div class="pad col" style="padding-top:12px;padding-bottom:16px;gap:8px">
      ${host ? `<button class="btn gold" data-dk="fill">${T('fill')}</button>${r.players.length >= 2 ? `<button class="btn" data-dk="start">${T('start')} (${r.players.length})</button>` : ''}` : `<div class="muted" style="text-align:center">${T('waitHost')}</div>`}
    </div></div>`;
}

function statusLine(g) {
  const me = g.me, nm = (i) => C.esc(g.players[i]?.name || '?');
  const unb = g.table.filter((t) => !t.d).length;
  const p = g.players[me];
  if (p.out) return ['info', '🏁'];
  if (me === g.defender) {
    if (!g.table.length) return ['info', T('waitAttack', { p: nm(g.attacker) })];
    if (g.taking) return ['bad', T('youTake')];
    if (unb) return ['my', st().sel ? T('pickTarget') : g.mode === 'perevodnoy' && !g.table.some((t) => t.d) ? T('defendYou') + ' · ↪' : T('defendYou')];
    return ['info', T('waitPass')];
  }
  if (!g.table.length) return me === g.attacker ? ['my', T('attackYou')] : ['info', T('waitAttack', { p: nm(g.attacker) })];
  if (g.taking) return p.passed ? ['info', T('waitPass')] : ['my', T('takeMore', { p: nm(g.defender) })];
  if (unb) return ['info', T('waitDefend', { p: nm(g.defender) })];
  return p.passed ? ['info', T('waitPass')] : ['my', T('attackMore')];
}

// avatar + vaqt halqasi (navbat kelganda halqa kamayib boradi)
function avatarRing(p, g, i, size = 46) {
  const waiting = g.waiting?.includes(i) && g.phase !== 'over';
  const now = Date.now() + (st().clockOff || 0);
  const total = g.taking ? 8000 : 30000;
  const left = Math.max(0, g.deadline - now);
  const el = Math.min(total, total - left);
  const ring = waiting ? `<svg class="tring" data-k="${g.deadline}-${i}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" pathLength="100" style="animation-duration:${total}ms;animation-delay:-${el}ms"/></svg>` : '';
  return `<span class="dav ${p.vip ? 'vipav' : ''} ${waiting ? 'waiting' : ''}" style="--s:${size}px">${C.avatar(p, size)}${ring}${p.vip ? '<i class="vcrown">👑</i>' : ''}</span>`;
}
function pileHtml(n, skin) {
  // bito — o'ng tomonda yopiq kartalar uyumi (har xil burchakda)
  const k = Math.min(10, Math.ceil(n / 3));
  return Array.from({ length: k }, (_, i) => backHtml(skin, 'pilec').replace('class="dc', `style="--rot:${((i * 37) % 50) - 25}deg;--dx:${((i * 13) % 9) - 4}px;--dy:${((i * 7) % 9) - 4}px" class="dc`)).join('');
}
function gameView() {
  const s = st(), g = s.game, me = g.me;
  const pr = C.S.me?.durak || {};
  const back = pr.back || 'classic';
  const others = g.players.map((p, i) => ({ ...p, i })).filter((p) => p.i !== me);
  const opp = others.map((p) => {
    const role = p.i === g.attacker ? `<span class="role att">⚔️</span>` : p.i === g.defender ? `<span class="role def">🛡</span>` : '';
    const tag = p.out ? `<span class="role out">🏁 ${p.place}</span>` : p.passed && g.table.length ? `<span class="role">✋</span>` : p.auto ? `<span class="role">${T('auto')}</span>` : !p.connected && !p.isBot ? `<span class="role">${T('offline')}</span>` : '';
    const n = Math.min(p.cards, 9);
    const fan = Array.from({ length: n }, (_, k) => backHtml(p.skin, '').replace('class="dc', `style="--k:${k - (n - 1) / 2}" class="dc mini`)).join('');
    return `<div class="opp"><div class="ofan">${fan}</div>${avatarRing(p, g, p.i, 44)}<div class="oname">${C.esc(p.name)}</div><div class="obadges"><b class="ocnt">${p.cards}</b>${role}${tag}</div></div>`;
  }).join('');
  const amDef = me === g.defender;
  const sel = s.sel;
  const unb = g.table.filter((t) => !t.d).length;
  const pairs = g.table.map((t, i) => `<div class="pair" ${amDef && !t.d ? `data-dk="slot" data-i="${i}"` : ''}>${cardHtml(t.a, 'ta')}${t.d ? cardHtml(t.d, 'td') : ''}</div>`).join('');
  const deck = `<div class="dkdeck">${g.trumpCard ? cardHtml(g.trumpCard, 'trumpc') : `<span class="trumpsym ${g.trump === 1 || g.trump === 2 ? 'red' : ''}">${SUIT[g.trump]}</span>`}${g.deck > 1 ? backHtml(back, 'stack s3') + backHtml(back, 'stack s2') + backHtml(back, 'stack') : ''}${g.deck ? `<span class="dn">${g.deck}</span>` : ''}</div>`;
  const pile = `<div class="dkpile">${pileHtml(g.discard, back)}${g.discard ? `<span class="dn">${g.discard}</span>` : ''}</div>`;
  const hand = g.hand.map((c, k) => {
    const on = sel && sel.s === c.s && sel.r === c.r;
    const n = g.hand.length;
    return cardHtml(c, `hc ${on ? 'sel' : ''}`, `data-dk="card" data-s="${c.s}" data-r="${c.r}" style="--k:${k - (n - 1) / 2};--n:${n}"`);
  }).join('');
  const P = g.players[me];
  const btns = [];
  if (amDef && !g.taking && unb && g.phase === 'attack') btns.push(`<button class="btn3d orange" data-dk="take">${T('take')}</button>`);
  if (!amDef && g.table.length && !P.passed && !P.out && (g.taking || !unb)) btns.push(`<button class="btn3d green" data-dk="pass">${g.taking ? T('enough') : T('bito')}</button>`);
  const [kind, txt] = statusLine(g);
  const react = s.react && Date.now() - s.react.at < 2200 ? `<div class="sreact ${s.react.p === me ? 'mine' : ''}">${s.react.e}</div>` : '';
  const scene = C.S.me?.scenes?.durak || 'classic';
  const set = s.room?.set || {};
  const quick = (C.tRaw('chatQuick') || []).slice(0, 4);
  return `<div class="screen dkscreen tb-${pr.table || 'green'} scene-${scene}">${C.sceneFx(scene)}
    <div class="dktop">
      <button class="icon-btn glass" data-dk="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
      <div class="dkchips"><span>🪙 ${set.stake ? fmtK(set.stake) : T('free0')}</span><span>🎴 ${g.deckSize}</span><span>${g.mode === 'perevodnoy' ? '↻ ' + T('perevodnoy') : '⇄ ' + T('podkidnoy')}</span><span class="${g.trump === 1 || g.trump === 2 ? 'redt' : ''}">${T('trump')} ${SUIT[g.trump]}</span></div>
      <span class="pill glass" style="font-size:13px;padding:6px 10px">⏱ <span id="dkT">--</span></span>
    </div>
    <div class="opps" style="--o:${others.length}">${opp}</div>
    <div class="dktable">
      ${deck}${pile}
      <div class="pairs" style="--np:${Math.max(1, g.table.length)}">${pairs}</div>
      <div class="dkstatus ${kind}">${txt}</div>
      <div class="dkacts">${btns.join('')}</div>
      ${react}
    </div>
    <div class="myrow">${avatarRing(g.spectator ? P : { ...P, name: C.S.me.name, photo_url: C.S.me.photo_url, vip: C.S.me.vip }, g, me, 34)}<b>${g.spectator ? C.esc(P.name) : T('you')}</b>${me === g.attacker ? `<span class="role att">⚔️ ${T('attacker')}</span>` : amDef ? `<span class="role def">🛡 ${T('defender')}</span>` : ''}<span class="grow"></span><span class="muted" style="font-size:12px">${g.spectator ? P.cards : g.hand.length} 🂠</span></div>
    <div class="hand" style="--n:${g.hand.length}">${hand}</div>
    <div class="dkbar">
      <div class="dkreacts">${['👍', '😂', '😮', '😡', '🔥', '🃏'].map((e) => `<button data-dk="react" data-e="${e}">${e}</button>`).join('')}${C.chatBtnHtml()}</div>
      <div class="dkquick">${quick.map((q) => `<button data-dk="say" data-q="${C.esc(q)}">${C.esc(q)}</button>`).join('')}</div>
    </div>
    ${s.menu ? `<div data-k="dkmenu" class="overlay" data-dk="menuClose"><div class="sheet"><div class="grab"></div>
      <button class="mitem" data-dk="rulesIn"><span>📘</span>${T('rules')}</button>
      <button class="mitem" data-act="lookOpen" data-game="durak"><span>🎨</span>${T('face')}</button>
      <button class="mitem" data-dk="resign" style="color:#FF7A7E"><span>🏳️</span>${T('resign')}</button>
      <button class="btn" data-dk="menuClose">${T('close')}</button></div></div>` : ''}
    ${s.rulesOpen ? `<div class="sea-rules-ov">${rulesView(true)}</div>` : ''}
  </div>`;
}

function resultView() {
  const s = st(), g = s.game, r = s.rewards, me = g.me;
  const amDurak = g.durak === me;
  const first = g.players[me].place === 1 && !amDurak;
  const [icon, title, sub] = g.durak == null ? ['🤝', T('draw'), T('drawSub')] : amDurak ? ['🃏', T('lose'), T('loseSub')] : first ? ['🏆', T('win'), T('winSub')] : ['😅', T('safe'), T('safeSub')];
  const order = g.players.map((p, i) => ({ ...p, i })).sort((a, b) => (a.i === g.durak) - (b.i === g.durak) || (a.place || 9) - (b.place || 9));
  const humans = g.players.filter((p) => !p.isBot).length;
  const againTxt = humans > 1 && s.again.length ? (s.again.includes(myId()) ? T('againWait') : T('againReady')) : '';
  return `<div class="screen">
    <div class="pad sres ${amDurak ? 'lose' : 'win'}"><div class="sresi">${icon}</div><h1>${title}</h1><div class="muted">${sub}</div></div>
    <div class="pad"><div class="sstats">
      <div><b style="color:var(--gold)">+${r?.diamonds ?? 0} 💎</b><span>${T('reward')}</span></div>
      <div><b>${r?.rating ? (r.rating > 0 ? '+' : '') + r.rating : '—'}</b><span>${T('ratingD')}</span></div>
      <div><b>${r?.coins ? (r.coins > 0 ? '+' : '') + r.coins + ' 🪙' : g.players[me].place || '—'}</b><span>${r?.coins ? T('stakeRes') : T('places')}</span></div></div></div>
    <div class="pad col" style="gap:8px;margin-top:12px">${order.map((p) => `<div class="seat ${p.i === me ? 'meseat' : ''}"><b style="width:22px;text-align:center">${p.i === g.durak ? '🃏' : p.place || '—'}</b><div class="grow"><b>${C.esc(p.i === me && !g.spectator ? T('you') : p.name)}</b>${p.isBot ? ' 🤖' : ''}</div>${p.i === g.durak ? `<span class="badge-vip" style="background:#E5484D;color:#fff">${T('durakTag')}</span>` : ''}</div>`).join('')}</div>
    <div style="flex:1;min-height:12px"></div>
    <div class="pad col" style="gap:10px;padding-bottom:16px">
      ${againTxt ? `<div class="pnote" style="text-align:center">${againTxt}</div>` : ''}
      ${first ? C.storyBtn('durak', 'win') : ''}
      <button class="btn gold" data-dk="again">${T('again')}</button>
      <button class="btn" data-dk="leave">${T('toMenu')}</button>
    </div></div>`;
}

function rulesView(inGame) {
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-dk="${inGame ? 'rulesBack' : 'home'}" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">📘 ${T('name')} — ${T('rules')}</h1></div>
    <div class="pad"><div class="dkrulesdemo">${cardHtml({ s: 0, r: 8 })}<span>→</span>${cardHtml({ s: 0, r: 12 })}<span>·</span>${cardHtml({ s: 1, r: 14 })}<span>→</span>${cardHtml({ s: 3, r: 6 }, 'trumpy')}</div></div>
    <div class="pad col" style="gap:10px;margin-top:6px">${T('rulesList').map(([i, h, txt]) => `<div class="guide-card"><span>${i}</span><div><b>${h}</b><div>${txt}</div></div></div>`).join('')}</div>
    <div style="flex:1;min-height:20px"></div></div>`;
}

export function shopBody() {
  const s = st(), me = C.S.me, cat = C.S.dkCat || { backs: [], tables: [] };
  const pr = me.durak || { backs: [], tables: [], back: 'classic', table: 'green' };
  const tabs = [['faces', T('face')], ['backs', T('backs')], ['tables', T('tables')], ['stars', T('stars')]];
  const item = (kind, it) => {
    const ownedList = kind === 'back' ? pr.backs : pr.tables;
    const owned = (!it.price && !it.vip && !it.stars) || (it.vip && me.vip) || (ownedList || []).includes(it.id);
    const on = (kind === 'back' ? pr.back : pr.table) === it.id;
    const btn = on ? `<span class="btn sm inuse" style="width:auto">${T('using')}</span>`
      : owned ? `<button class="btn sm" style="width:auto" data-dk="use" data-kind="${kind}" data-id="${it.id}">${T('use')}</button>`
        : it.vip ? `<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="durak">👑 ${T('vipOnly')}</button>`
          : it.stars ? `<button class="btn sm" style="width:auto" data-dk="shopTab" data-tab="stars">⭐ ${T('inStars')}</button>`
            : `<button class="btn sm gold" style="width:auto" data-dk="buy" data-kind="${kind}" data-id="${it.id}" ${me.diamonds < it.price ? 'disabled' : ''}>💎 ${it.price}</button>`;
    const prev = kind === 'back' ? `<div class="pv">${backHtml(it.id, '')}</div>` : `<div class="pv tbpv tb-${it.id}"></div>`;
    return `<div class="sitem">${prev}<div class="grow"><b>${T((kind === 'back' ? 'backN.' : 'tableN.') + it.id)}</b>${it.vip ? ' <span class="badge-vip">VIP</span>' : ''}<div class="muted" style="font-size:12px">${owned ? T('owned') : it.price ? '💎 ' + it.price : it.vip ? T('vipOnly') : '⭐'}</div></div>${btn}</div>`;
  };
  let body;
  if (s.shopTab === 'faces') {
    const cur = pr.face || 'classic';
    body = FACES.map(([f, tier]) => {
      const lock = tier === 'vip' && !me.vip;
      const btn = cur === f ? `<span class="btn sm inuse" style="width:auto">${T('using')}</span>`
        : lock ? `<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="durak">👑 ${T('vipOnly')}</button>`
          : `<button class="btn sm" style="width:auto" data-act="setFace" data-id="${f}">${T('use')}</button>`;
      return `<div class="sitem faceitem"><div class="pv fpv">${faceSample(f)}</div><div class="grow"><b>${T('faceN.' + f)}</b>${tier === 'vip' ? ' <span class="badge-vip">VIP</span>' : ''}</div>${btn}</div>`;
    }).join('');
  } else if (s.shopTab === 'backs') body = cat.backs.map((it) => item('back', it)).join('');
  else if (s.shopTab === 'tables') body = cat.tables.map((it) => item('table', it)).join('');
  else {
    const packs = C.S.packs || [];
    const roy = packs.find((p) => p.id === 'durak_royal');
    body = (roy ? `<div class="sitem admiral"><div class="pv">${backHtml('royal')}</div><div class="grow"><b>${T('royal')}</b><div class="muted" style="font-size:12px">${T('royalD')}</div></div><button class="btn sm gold" style="width:auto" data-vip="durak_royal">⭐ ${roy.stars}</button></div>` : '')
      + `<div style="margin-top:6px">${C.gemsHtml()}</div>`;
  }
  return `<div class="chips">${tabs.map(([k, l]) => `<button class="chip ${s.shopTab === k ? 'on' : ''}" data-dk="shopTab" data-tab="${k}">${l}</button>`).join('')}</div>
    <div class="col" style="gap:10px;margin-top:12px">${body}</div>`;
}

function shopView() {
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-dk="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">🛒 ${T('shop')}</h1>${C.diamondPill()}</div>
    <div class="pad" style="margin-top:6px">${shopBody()}</div>
    <div style="flex:1;min-height:20px"></div></div>`;
}

// ---------------- tugmalar ----------------
export function click(d) {
  const s = st(), g = s.game;
  switch (d.dk) {
    case 'open': C.S.screen = 'durak'; s.view = 'home'; return C.render();
    case 'toGames': C.S.screen = 'games'; if (s.watching) { s.watching = false; C.send({ t: 'dkUnwatch' }); } return C.render();
    case 'set': {
      const k = d.k, v = k === 'mode' ? d.v : Number(d.v);
      s.set = { ...s.set, [k]: v };
      if (k === 'deck' && s.set.n > MAXP[v]) s.set.n = MAXP[v];
      try { localStorage.setItem('tw_dkset', JSON.stringify(s.set)); } catch { /* */ }
      C.haptic(); return C.render();
    }
    case 'priv': s.set = { ...s.set, priv: !s.set.priv }; try { localStorage.setItem('tw_dkset', JSON.stringify(s.set)); } catch { /* */ } return C.render();
    case 'playOnline': C.haptic('medium'); return C.send(s.set.priv ? { t: 'dkCreate', set: s.set } : { t: 'dkPlay', set: s.set });
    case 'joinT': C.haptic(); return C.send({ t: 'dkJoin', code: d.code });
    case 'fill': return C.send({ t: 'dkFill' });
    case 'freeCoins': return C.send({ t: 'dkFreeCoins' });
    case 'look': return C.openLook('durak');
    case 'home': s.view = 'home'; return C.render();
    case 'shop': s.view = 'shop'; return C.render();
    case 'shopTab': s.shopTab = d.tab; return C.render();
    case 'rules': s.view = 'rules'; return C.render();
    case 'rulesIn': s.menu = false; s.rulesOpen = true; return C.render();
    case 'rulesBack': s.rulesOpen = false; return C.render();
    case 'level': s.level = d.l; return C.render();
    case 'n': s.n = Number(d.n); return C.render();
    case 'bot': C.haptic('medium'); return C.send({ t: 'dkBot', level: s.level, set: s.set });
    case 'quick': s.queue = true; C.render(); return C.send({ t: 'dkQuick' });
    case 'cancelQuick': s.queue = false; C.render(); return C.send({ t: 'dkCancel' });
    case 'create': return C.send({ t: 'dkCreate' });
    case 'codeOpen': s.codeOpen = !s.codeOpen; C.render(); return document.getElementById('dkCode')?.focus();
    case 'joinCode': {
      const v = (document.getElementById('dkCode')?.value || '').toUpperCase().trim();
      if (!/^[A-Z0-9]{4}$/.test(v)) return C.toast(C.t('errors.room_not_found'), true);
      s.codeOpen = false; return C.send({ t: 'dkJoin', code: v });
    }
    case 'leave': s.room = null; s.game = null; s.rewards = null; s.view = 'home'; s.watching = false; C.send({ t: 'dkLeave' }); C.syncChat(null); return C.render();
    case 'copy': try { navigator.clipboard.writeText(s.room.code); C.toast(C.t('copied')); } catch { /* */ } return;
    case 'share': return C.shareRich('durak', s.room.code, C.shareLink('dk_' + s.room.code), `🃏 ${T('name')} — ${s.room.code}`);
    case 'addBot': return C.send({ t: 'dkAddBot' });
    case 'kick': return C.send({ t: 'dkKick', id: d.id });
    case 'start': return C.send({ t: 'dkStart' });
    case 'menu': s.menu = true; return C.render();
    case 'menuClose': s.menu = false; return C.render();
    case 'resign': s.menu = false; return C.ask(T('resignQ'), () => C.send({ t: 'dkResign' }));
    case 'again': C.haptic(); return C.send({ t: 'dkRematch' });
    case 'react': return C.send({ t: 'dkReact', e: d.e });
    case 'say': C.haptic(); return C.send({ t: 'chat', text: d.q });
    case 'buy': return C.send({ t: 'dkBuy', kind: d.kind, id: d.id });
    case 'use': return C.send({ t: 'dkUse', kind: d.kind, id: d.id });
    case 'take': C.haptic('medium'); s.sel = null; return C.send({ t: 'dkTake' });
    case 'pass': C.haptic(); return C.send({ t: 'dkPass' });
    case 'card': {
      if (!g || g.phase !== 'attack') return;
      const c = { s: Number(d.s), r: Number(d.r) };
      if (g.me === g.defender) {
        if (!canDefendWith(g, c)) { C.toast(noTransferWhy(g, c) || T('cantBeat'), true); return; }
        if (canTransfer(g, c)) { s.sel = null; C.haptic('medium'); return C.send({ t: 'dkTransfer', c }); }
        // urilishi mumkin bo'lgan yagona karta bo'lsa — darhol uramiz
        const targets = g.table.map((t, i) => ({ t, i })).filter(({ t }) => !t.d && beats(g, c, t.a));
        if (targets.length === 1) { s.sel = null; C.haptic('medium'); return C.send({ t: 'dkBeat', slot: targets[0].i, c }); }
        s.sel = s.sel && s.sel.s === c.s && s.sel.r === c.r ? null : c;
        C.haptic(); return C.render();
      }
      if (!canThrow(g, c)) { C.toast(T('cantThrow'), true); return; }
      C.haptic('medium');
      return C.send({ t: 'dkThrow', c });
    }
    case 'slot': {
      if (!g || !s.sel) return;
      const t = g.table[Number(d.i)];
      if (!t || t.d || !beats(g, s.sel, t.a)) { C.toast(T('cantBeat'), true); return; }
      const c = s.sel; s.sel = null; C.haptic('medium');
      return C.send({ t: 'dkBeat', slot: Number(d.i), c });
    }
    default: return;
  }
}

export function backTarget() {
  const s = st();
  if (s.room) return null;
  if (C.S.screen === 'durak' && s.view !== 'home') return () => { s.view = 'home'; C.render(); };
  if (C.S.screen === 'durak') return () => { C.S.screen = 'games'; C.render(); };
  return null;
}
