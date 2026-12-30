// Portla! — klient: portlovchi kartalar o'yini (2–5 kishi). Umumiy qismlar gamekit.js da.
import { makeGame } from './gamekit.js';

const ICON = { defuse: '🧯', skip: '⏭️', attack: '⚔️', future: '🔮', shuffle: '🔀', steal: '🧲', reverse: '🔄', bomb: '💣' };
const BOMB_EMO = { classic: '💣', dynamite: '🧨', cherry: '🍒', nuke: '☢️', firework: '🎆' };

const L = {
  uz: {
    name: 'Portla!', tag: "Bomba chiqmasin! Oxirgi qolgan — g'olib", backs: 'Karta orqasi', bombs: 'Bomba',
    c: { defuse: 'Zararsizlantirish', skip: "O'tkazish", attack: 'Hujum', future: 'Kelajak', shuffle: 'Aralashtirish', steal: 'Tortib olish', reverse: 'Teskari', bomb: 'Bomba' },
    d: { defuse: 'Bomba chiqsa — sizni qutqaradi', skip: 'Karta olmasdan navbatni tugatish', attack: "Karta olmaysiz, keyingi o'yinchi 2 marta oladi", future: 'Kolodaning ustki 3 kartasini ko\'rish', shuffle: 'Kolodani aralashtirish', steal: "Tanlangan o'yinchidan tasodifiy karta olish", reverse: "Yo'nalishni o'zgartirib, navbatni tugatish", bomb: 'Zararsizlantirish bo\'lmasa — portlaysiz' },
    draw: '🂠 Karta olish', play: "O'ynash", deckN: 'Kolodada {n}', risk: 'Xavf {p}%', peekT: '🔮 Kolodaning usti:', knownT: '👁 Siz bilasiz: eng ustida {k}', turnsX: '×{n} navbat',
    pickTarget: '🧲 Kimdan karta olasiz? O\'yinchini bosing', defuseT: '🧯 Bomba zararsizlantirildi! Uni kolodaga qayerga qo\'yasiz?', posTop: 'Eng ustiga', pos2: '2-o\'ringa', pos3: '3-o\'ringa', posBottom: 'Eng tagiga', posRand: '🎲 Tasodifiy',
    evBoom: '💥 {p} portladi!', evDefused: '🧯 {p} bombani zararsizlantirdi', evAttack: '⚔️ {p} hujum qildi — {to} 2 marta oladi', evSteal: '🧲 {p} {to} dan karta oldi', evSkip: '⏭️ {p} navbatni o\'tkazdi', evShuffle: '🔀 {p} kolodani aralashtirdi', evFuture: '🔮 {p} kelajakni ko\'rdi', evReverse: '🔄 {p} yo\'nalishni o\'zgartirdi', evPlaced: '🤫 {p} bombani kolodaga qaytardi',
    youDrew: 'Siz oldingiz: {c}', stolen: '🧲 {p} sizdan «{c}» kartasini oldi', youStole: '🧲 Siz oldingiz: {c}', selectCard: 'Karta tanlang yoki koloda ustidan oling', waitTurn: '{p} navbati…', outTag: '💥 portladi', boomBig: 'PORTLADI!',
    backN: { classic: 'Klassik', mint: 'Yalpiz', fire: 'Olov', candy: 'Konfet', ocean: 'Okean', gold: 'Oltin', neon: 'Neon', cosmic: 'Kosmik' },
    bombN: { classic: 'Klassik bomba', dynamite: 'Dinamit', cherry: 'Gilos-bomba', nuke: 'Atom', firework: 'Mushak' },
    boostAbout: "Zaxiradagi har bir zararsizlantirish keyingi o'yinda qo'lingizga qo'shimcha 1 ta bo'lib tushadi.", boostN: '{n} ta zararsizlantirish', vipPerkD: "Har o'yinda +1 «Kelajak» kartasi bepul",
    packT: "🌌 Kosmik to'plam", packD: 'Kosmik karta orqasi + 5 zararsizlantirish + 200 olmos',
    rulesList: [
      ['🎯', 'Maqsad', "Bomba chiqarmasdan oxirigacha qolish. Portlagan o'yinchi chiqadi, oxirgi qolgan — g'olib."],
      ['🂠', 'Navbat', "Navbatingizda istagancha harakat kartasini o'ynang, keyin koloda ustidan 1 ta karta oling — navbat tugaydi."],
      ['💣', 'Bomba', "Bomba chiqsa va qo'lingizda 🧯 Zararsizlantirish bo'lsa — qutulasiz va bombani kolodaga xohlagan joyga yashirincha qaytarasiz. Bo'lmasa — portlaysiz."],
      ['⚔️', 'Hujum va o\'tkazish', "⏭️ O'tkazish — karta olmay navbatni tugatadi. ⚔️ Hujum — siz olmaysiz, keyingi o'yinchi 2 marta oladi. 🔄 Teskari — yo'nalish o'zgaradi."],
      ['🔮', 'Ayyorlik', "🔮 Kelajak — ustki 3 kartani ko'rasiz. 🔀 Aralashtirish — kolodani aralashtiradi. 🧲 Tortib olish — raqibdan tasodifiy karta."],
      ['⏱', 'Vaqt', "Har navbatga 25 soniya. Vaqt tugasa — avtomatik karta olinadi. Ikki marta qatorasiga o'tkazib yuborsangiz, avto rejim yoqiladi."],
    ],
  },
  ru: {
    name: 'Взрыв!', tag: 'Не вытяни бомбу! Последний оставшийся — победитель', backs: 'Рубашка', bombs: 'Бомба',
    c: { defuse: 'Обезвредить', skip: 'Пропуск', attack: 'Атака', future: 'Будущее', shuffle: 'Перемешать', steal: 'Отнять', reverse: 'Разворот', bomb: 'Бомба' },
    d: { defuse: 'Спасает, если вытянули бомбу', skip: 'Закончить ход, не беря карту', attack: 'Вы не берёте, следующий берёт 2 раза', future: 'Посмотреть 3 верхние карты', shuffle: 'Перемешать колоду', steal: 'Взять случайную карту у игрока', reverse: 'Сменить направление и закончить ход', bomb: 'Без обезвреживания — вы взрываетесь' },
    draw: '🂠 Взять карту', play: 'Сыграть', deckN: 'В колоде {n}', risk: 'Риск {p}%', peekT: '🔮 Верх колоды:', knownT: '👁 Вы знаете: сверху {k}', turnsX: '×{n} хода',
    pickTarget: '🧲 У кого взять карту? Нажмите на игрока', defuseT: '🧯 Бомба обезврежена! Куда вернуть её в колоду?', posTop: 'Наверх', pos2: '2-й сверху', pos3: '3-й сверху', posBottom: 'Вниз', posRand: '🎲 Случайно',
    evBoom: '💥 {p} взорвался!', evDefused: '🧯 {p} обезвредил бомбу', evAttack: '⚔️ {p} атакует — {to} берёт 2 раза', evSteal: '🧲 {p} взял карту у {to}', evSkip: '⏭️ {p} пропустил ход', evShuffle: '🔀 {p} перемешал колоду', evFuture: '🔮 {p} заглянул в будущее', evReverse: '🔄 {p} сменил направление', evPlaced: '🤫 {p} вернул бомбу в колоду',
    youDrew: 'Вы взяли: {c}', stolen: '🧲 {p} забрал у вас «{c}»', youStole: '🧲 Вы взяли: {c}', selectCard: 'Выберите карту или возьмите из колоды', waitTurn: 'Ход: {p}…', outTag: '💥 взорвался', boomBig: 'БАБАХ!',
    backN: { classic: 'Классика', mint: 'Мята', fire: 'Огонь', candy: 'Конфета', ocean: 'Океан', gold: 'Золото', neon: 'Неон', cosmic: 'Космос' },
    bombN: { classic: 'Классическая бомба', dynamite: 'Динамит', cherry: 'Вишня-бомба', nuke: 'Атом', firework: 'Фейерверк' },
    boostAbout: 'Каждое обезвреживание из запаса добавится вам в руку в следующей игре.', boostN: '{n} обезвреживаний', vipPerkD: 'В каждой игре +1 карта «Будущее» бесплатно',
    packT: '🌌 Космический набор', packD: 'Космическая рубашка + 5 обезвреживаний + 200 алмазов',
    rulesList: [
      ['🎯', 'Цель', 'Продержаться и не вытянуть бомбу. Взорвавшийся выбывает, последний оставшийся — победитель.'],
      ['🂠', 'Ход', 'В свой ход сыграйте сколько угодно карт действий, затем возьмите 1 карту из колоды — ход окончен.'],
      ['💣', 'Бомба', 'Если вытянули бомбу и есть 🧯 Обезвредить — вы спасены и тайно кладёте бомбу обратно в любое место колоды. Иначе — взрыв.'],
      ['⚔️', 'Атака и пропуск', '⏭️ Пропуск — закончить ход без карты. ⚔️ Атака — вы не берёте, следующий берёт 2 раза. 🔄 Разворот — меняет направление.'],
      ['🔮', 'Хитрости', '🔮 Будущее — видите 3 верхние карты. 🔀 Перемешать — тасует колоду. 🧲 Отнять — случайная карта у соперника.'],
      ['⏱', 'Время', 'На ход 25 секунд. Время вышло — карта берётся автоматически. Два пропуска подряд включают авто-режим.'],
    ],
  },
  en: {
    name: 'Boom!', tag: "Don't draw the bomb! Last one standing wins", backs: 'Card back', bombs: 'Bomb',
    c: { defuse: 'Defuse', skip: 'Skip', attack: 'Attack', future: 'Future', shuffle: 'Shuffle', steal: 'Steal', reverse: 'Reverse', bomb: 'Bomb' },
    d: { defuse: 'Saves you when you draw a bomb', skip: 'End your turn without drawing', attack: "You don't draw; the next player draws twice", future: 'See the top 3 cards', shuffle: 'Shuffle the deck', steal: 'Take a random card from a player', reverse: 'Reverse the order and end your turn', bomb: 'Without a defuse — you explode' },
    draw: '🂠 Draw a card', play: 'Play', deckN: '{n} in deck', risk: 'Risk {p}%', peekT: '🔮 Top of the deck:', knownT: '👁 You know: {k} is on top', turnsX: '×{n} turns',
    pickTarget: '🧲 Steal from whom? Tap a player', defuseT: '🧯 Bomb defused! Where do you put it back?', posTop: 'Top', pos2: '2nd from top', pos3: '3rd from top', posBottom: 'Bottom', posRand: '🎲 Random',
    evBoom: '💥 {p} exploded!', evDefused: '🧯 {p} defused a bomb', evAttack: '⚔️ {p} attacks — {to} draws twice', evSteal: '🧲 {p} stole a card from {to}', evSkip: '⏭️ {p} skipped', evShuffle: '🔀 {p} shuffled the deck', evFuture: '🔮 {p} saw the future', evReverse: '🔄 {p} reversed the order', evPlaced: '🤫 {p} hid the bomb in the deck',
    youDrew: 'You drew: {c}', stolen: '🧲 {p} took your «{c}»', youStole: '🧲 You got: {c}', selectCard: 'Pick a card or draw from the deck', waitTurn: "{p}'s turn…", outTag: '💥 exploded', boomBig: 'BOOM!',
    backN: { classic: 'Classic', mint: 'Mint', fire: 'Fire', candy: 'Candy', ocean: 'Ocean', gold: 'Gold', neon: 'Neon', cosmic: 'Cosmic' },
    bombN: { classic: 'Classic bomb', dynamite: 'Dynamite', cherry: 'Cherry bomb', nuke: 'Nuke', firework: 'Firework' },
    boostAbout: 'Each defuse in stock is added to your hand in your next game.', boostN: '{n} defuses', vipPerkD: 'A free «Future» card every game',
    packT: '🌌 Cosmic pack', packD: 'Cosmic card back + 5 defuses + 200 diamonds',
    rulesList: [
      ['🎯', 'Goal', "Don't draw a bomb. Exploded players are out; the last one standing wins."],
      ['🂠', 'Your turn', 'Play as many action cards as you like, then draw 1 card from the deck — your turn ends.'],
      ['💣', 'The bomb', 'Draw a bomb while holding 🧯 Defuse and you survive, secretly putting the bomb back anywhere in the deck. Otherwise — boom.'],
      ['⚔️', 'Attack and skip', "⏭️ Skip ends your turn without drawing. ⚔️ Attack — you don't draw, the next player draws twice. 🔄 Reverse flips the order."],
      ['🔮', 'Tricks', '🔮 Future shows the top 3 cards. 🔀 Shuffle mixes the deck. 🧲 Steal takes a random card from an opponent.'],
      ['⏱', 'Time', 'Each turn has 25 seconds. When time runs out a card is drawn for you. Two timeouts in a row switch on auto mode.'],
    ],
  },
  kk: {
    name: 'Жарылыс!', tag: 'Бомбаны тартпа! Соңғы қалған — жеңімпаз', backs: 'Карта сырты', bombs: 'Бомба',
    c: { defuse: 'Залалсыздандыру', skip: 'Өткізу', attack: 'Шабуыл', future: 'Болашақ', shuffle: 'Араластыру', steal: 'Тартып алу', reverse: 'Кері', bomb: 'Бомба' },
    d: { defuse: 'Бомба шықса — құтқарады', skip: 'Карта алмай жүрісті аяқтау', attack: 'Сіз алмайсыз, келесі ойыншы 2 рет алады', future: 'Үстіңгі 3 картаны көру', shuffle: 'Колоданы араластыру', steal: 'Ойыншыдан кездейсоқ карта алу', reverse: 'Бағытты өзгертіп, жүрісті аяқтау', bomb: 'Залалсыздандыру болмаса — жарыласыз' },
    draw: '🂠 Карта алу', play: 'Ойнау', deckN: 'Колодада {n}', risk: 'Қауіп {p}%', peekT: '🔮 Колоданың үсті:', knownT: '👁 Сіз білесіз: үстінде {k}', turnsX: '×{n} жүріс',
    pickTarget: '🧲 Кімнен аласыз? Ойыншыны басыңыз', defuseT: '🧯 Бомба залалсыздандырылды! Колодаға қайда қоясыз?', posTop: 'Ең үстіне', pos2: '2-орынға', pos3: '3-орынға', posBottom: 'Ең астына', posRand: '🎲 Кездейсоқ',
    evBoom: '💥 {p} жарылды!', evDefused: '🧯 {p} бомбаны залалсыздандырды', evAttack: '⚔️ {p} шабуылдады — {to} 2 рет алады', evSteal: '🧲 {p} {to}-дан карта алды', evSkip: '⏭️ {p} жүрісті өткізді', evShuffle: '🔀 {p} колоданы араластырды', evFuture: '🔮 {p} болашақты көрді', evReverse: '🔄 {p} бағытты өзгертті', evPlaced: '🤫 {p} бомбаны колодаға қайтарды',
    youDrew: 'Сіз алдыңыз: {c}', stolen: '🧲 {p} сізден «{c}» алды', youStole: '🧲 Сіз алдыңыз: {c}', selectCard: 'Карта таңдаңыз немесе колодадан алыңыз', waitTurn: '{p} кезегі…', outTag: '💥 жарылды', boomBig: 'ЖАРЫЛДЫ!',
    backN: { classic: 'Классика', mint: 'Жалбыз', fire: 'От', candy: 'Кәмпит', ocean: 'Мұхит', gold: 'Алтын', neon: 'Неон', cosmic: 'Ғарыш' },
    bombN: { classic: 'Классикалық бомба', dynamite: 'Динамит', cherry: 'Шие-бомба', nuke: 'Атом', firework: 'Отшашу' },
    boostAbout: 'Қордағы әр залалсыздандыру келесі ойында қолыңызға қосылады.', boostN: '{n} залалсыздандыру', vipPerkD: 'Әр ойында +1 «Болашақ» картасы тегін',
    packT: '🌌 Ғарыш жиынтығы', packD: 'Ғарыш карта сырты + 5 залалсыздандыру + 200 алмаз',
    rulesList: [
      ['🎯', 'Мақсат', 'Бомба тартпай соңына дейін қалу. Жарылған шығады, соңғы қалған — жеңімпаз.'],
      ['🂠', 'Жүріс', 'Кезегіңізде қалағанша әрекет картасын ойнап, соңында колодадан 1 карта аласыз — жүріс аяқталады.'],
      ['💣', 'Бомба', 'Бомба шығып, қолыңызда 🧯 Залалсыздандыру болса — құтыласыз және бомбаны колодаға жасырын қайтарасыз. Болмаса — жарыласыз.'],
      ['⚔️', 'Шабуыл', '⏭️ Өткізу — карта алмай жүрісті аяқтайды. ⚔️ Шабуыл — келесі ойыншы 2 рет алады. 🔄 Кері — бағыт өзгереді.'],
      ['🔮', 'Айла', '🔮 Болашақ — үстіңгі 3 карта. 🔀 Араластыру — колоданы араластырады. 🧲 Тартып алу — қарсыластан кездейсоқ карта.'],
      ['⏱', 'Уақыт', 'Әр жүріске 25 секунд. Уақыт бітсе — карта автоматты алынады. Қатарынан екі рет өткізсеңіз, авто режим қосылады.'],
    ],
  },
  ky: {
    name: 'Жарылуу!', tag: 'Бомбаны тартпа! Акыркы калган — жеңүүчү', backs: 'Карта сырты', bombs: 'Бомба',
    c: { defuse: 'Зыянсыздандыруу', skip: 'Өткөрүү', attack: 'Чабуул', future: 'Келечек', shuffle: 'Аралаштыруу', steal: 'Тартып алуу', reverse: 'Тескери', bomb: 'Бомба' },
    d: { defuse: 'Бомба чыкса — куткарат', skip: 'Карта албай жүрүштү бүтүрүү', attack: 'Сиз албайсыз, кийинки оюнчу 2 жолу алат', future: 'Үстүңкү 3 картаны көрүү', shuffle: 'Колоданы аралаштыруу', steal: 'Оюнчудан кокус карта алуу', reverse: 'Багытты өзгөртүп, жүрүштү бүтүрүү', bomb: 'Зыянсыздандыруу болбосо — жарыласыз' },
    draw: '🂠 Карта алуу', play: 'Ойноо', deckN: 'Колодада {n}', risk: 'Коркунуч {p}%', peekT: '🔮 Колоданын үстү:', knownT: '👁 Сиз билесиз: үстүндө {k}', turnsX: '×{n} жүрүш',
    pickTarget: '🧲 Кимден аласыз? Оюнчуну басыңыз', defuseT: '🧯 Бомба зыянсыздандырылды! Колодага кайда коёсуз?', posTop: 'Эң үстүнө', pos2: '2-орунга', pos3: '3-орунга', posBottom: 'Эң астына', posRand: '🎲 Кокус',
    evBoom: '💥 {p} жарылды!', evDefused: '🧯 {p} бомбаны зыянсыздандырды', evAttack: '⚔️ {p} чабуул койду — {to} 2 жолу алат', evSteal: '🧲 {p} {to}дан карта алды', evSkip: '⏭️ {p} жүрүштү өткөрдү', evShuffle: '🔀 {p} колоданы аралаштырды', evFuture: '🔮 {p} келечекти көрдү', evReverse: '🔄 {p} багытты өзгөрттү', evPlaced: '🤫 {p} бомбаны колодага кайтарды',
    youDrew: 'Сиз алдыңыз: {c}', stolen: '🧲 {p} сизден «{c}» алды', youStole: '🧲 Сиз алдыңыз: {c}', selectCard: 'Карта тандаңыз же колодадан алыңыз', waitTurn: '{p} кезеги…', outTag: '💥 жарылды', boomBig: 'ЖАРЫЛДЫ!',
    backN: { classic: 'Классика', mint: 'Жалбыз', fire: 'От', candy: 'Конфет', ocean: 'Океан', gold: 'Алтын', neon: 'Неон', cosmic: 'Космос' },
    bombN: { classic: 'Классикалык бомба', dynamite: 'Динамит', cherry: 'Алча-бомба', nuke: 'Атом', firework: 'Фейерверк' },
    boostAbout: 'Запастагы ар бир зыянсыздандыруу кийинки оюнда колуңузга кошулат.', boostN: '{n} зыянсыздандыруу', vipPerkD: 'Ар оюнда +1 «Келечек» картасы акысыз',
    packT: '🌌 Космос топтому', packD: 'Космос карта сырты + 5 зыянсыздандыруу + 200 алмаз',
    rulesList: [
      ['🎯', 'Максат', 'Бомба тартпай акырына чейин калуу. Жарылган чыгат, акыркы калган — жеңүүчү.'],
      ['🂠', 'Жүрүш', 'Кезегиңизде каалаганча аракет картасын ойноп, акырында колодадан 1 карта аласыз — жүрүш бүтөт.'],
      ['💣', 'Бомба', 'Бомба чыгып, колуңузда 🧯 Зыянсыздандыруу болсо — кутуласыз жана бомбаны колодага жашыруун кайтарасыз. Болбосо — жарыласыз.'],
      ['⚔️', 'Чабуул', '⏭️ Өткөрүү — карта албай жүрүштү бүтүрөт. ⚔️ Чабуул — кийинки оюнчу 2 жолу алат. 🔄 Тескери — багыт өзгөрөт.'],
      ['🔮', 'Айла', '🔮 Келечек — үстүңкү 3 карта. 🔀 Аралаштыруу — колоданы аралаштырат. 🧲 Тартып алуу — атаандаштан кокус карта.'],
      ['⏱', 'Убакыт', 'Ар жүрүшкө 25 секунд. Убакыт бүтсө — карта автоматтык алынат. Катары менен эки жолу өткөрсөңүз, авто режим күйөт.'],
    ],
  },
  tg: {
    name: 'Таркиш!', tag: 'Бомбаро накаш! Охирин мондагӣ — ғолиб', backs: 'Пушти корт', bombs: 'Бомба',
    c: { defuse: 'Безарар кардан', skip: 'Гузаштан', attack: 'Ҳамла', future: 'Оянда', shuffle: 'Омехтан', steal: 'Кашида гирифтан', reverse: 'Баръакс', bomb: 'Бомба' },
    d: { defuse: 'Агар бомба барояд — шуморо наҷот медиҳад', skip: 'Навбатро бе гирифтани корт анҷом додан', attack: 'Шумо намегиред, бозингари навбатӣ 2 бор мегирад', future: '3 корти болоиро дидан', shuffle: 'Омехтани дастаи корт', steal: 'Аз бозингар корти тасодуфӣ гирифтан', reverse: 'Самтро иваз карда, навбатро анҷом додан', bomb: 'Бе безараркунӣ — метаркед' },
    draw: '🂠 Корт гирифтан', play: 'Бозӣ', deckN: 'Дар даста {n}', risk: 'Хатар {p}%', peekT: '🔮 Болои даста:', knownT: '👁 Шумо медонед: дар боло {k}', turnsX: '×{n} навбат',
    pickTarget: '🧲 Аз кӣ мегиред? Бозингарро пахш кунед', defuseT: '🧯 Бомба безарар шуд! Онро ба куҷои даста мегузоред?', posTop: 'Ба боло', pos2: 'Ҷои 2-юм', pos3: 'Ҷои 3-юм', posBottom: 'Ба поён', posRand: '🎲 Тасодуфӣ',
    evBoom: '💥 {p} таркид!', evDefused: '🧯 {p} бомбаро безарар кард', evAttack: '⚔️ {p} ҳамла кард — {to} 2 бор мегирад', evSteal: '🧲 {p} аз {to} корт гирифт', evSkip: '⏭️ {p} навбатро гузаронд', evShuffle: '🔀 {p} дастаро омехт', evFuture: '🔮 {p} ояндаро дид', evReverse: '🔄 {p} самтро иваз кард', evPlaced: '🤫 {p} бомбаро ба даста баргардонд',
    youDrew: 'Шумо гирифтед: {c}', stolen: '🧲 {p} аз шумо «{c}»-ро гирифт', youStole: '🧲 Шумо гирифтед: {c}', selectCard: 'Корт интихоб кунед ё аз даста гиред', waitTurn: 'Навбати {p}…', outTag: '💥 таркид', boomBig: 'ТАРКИД!',
    backN: { classic: 'Классикӣ', mint: 'Наъно', fire: 'Оташ', candy: 'Қанд', ocean: 'Уқёнус', gold: 'Тилло', neon: 'Неон', cosmic: 'Кайҳонӣ' },
    bombN: { classic: 'Бомбаи классикӣ', dynamite: 'Динамит', cherry: 'Олуболу-бомба', nuke: 'Атомӣ', firework: 'Мушак' },
    boostAbout: 'Ҳар безараркунии захиравӣ дар бозии навбатӣ ба дасти шумо илова мешавад.', boostN: '{n} безараркунӣ', vipPerkD: 'Дар ҳар бозӣ +1 корти «Оянда» ройгон',
    packT: '🌌 Маҷмӯаи кайҳонӣ', packD: 'Пушти корти кайҳонӣ + 5 безараркунӣ + 200 алмос',
    rulesList: [
      ['🎯', 'Мақсад', 'Бе кашидани бомба то охир мондан. Таркида мебарояд, охирин мондагӣ — ғолиб.'],
      ['🂠', 'Навбат', 'Дар навбататон чанд корти амал хоҳед бозӣ кунед, баъд аз даста 1 корт гиред — навбат тамом.'],
      ['💣', 'Бомба', 'Агар бомба барояд ва 🧯 Безарар кардан дошта бошед — наҷот меёбед ва бомбаро пинҳонӣ ба даста бармегардонед. Вагарна — метаркед.'],
      ['⚔️', 'Ҳамла', '⏭️ Гузаштан — навбатро бе корт анҷом медиҳад. ⚔️ Ҳамла — бозингари навбатӣ 2 бор мегирад. 🔄 Баръакс — самт иваз мешавад.'],
      ['🔮', 'Ҳила', '🔮 Оянда — 3 корти болоӣ. 🔀 Омехтан — дастаро омехта мекунад. 🧲 Кашида гирифтан — корти тасодуфӣ аз рақиб.'],
      ['⏱', 'Вақт', 'Ба ҳар навбат 25 сония. Вақт тамом шавад — корт худкор гирифта мешавад. Ду бор паси ҳам гузаронед, реҷаи авто фаъол мешавад.'],
    ],
  },
};

const ACT = ['skip', 'attack', 'future', 'shuffle', 'steal', 'reverse'];
const bombEmo = (C) => BOMB_EMO[C.S.me?.boom?.bomb] || '💣';
function cardHtml(api, k, cls = '', attrs = '') {
  const { T, C } = api;
  const ic = k === 'bomb' ? bombEmo(C) : ICON[k];
  return `<div class="bmc k-${k} ${cls}" ${attrs}><span class="bmi">${ic}</span><b>${T('c.' + k)}</b></div>`;
}
const backHtml = (skin, cls = '') => `<div class="bmc back bmb-${skin} ${cls}"><span>💣</span></div>`;

const game = makeGame({
  key: 'boom', prefix: 'bm', attr: 'bm', emoji: '💣', maxN: 5, L, loseIcon: '💥', boostKey: 'defuse', boostIcon: '🧯', packId: 'boom_cosmic',
  reactions: ['👍', '😂', '😮', '😡', '🔥', '💣'],
  kinds: [
    { kind: 'back', plural: 'backs', tab: 'backs', preview: (api, id) => backHtml(id, 'mini') },
    { kind: 'bomb', plural: 'bombs', tab: 'bombs', preview: (api, id) => `<span class="bigemo">${BOMB_EMO[id]}</span>` },
  ],
  heroHtml: (api) => `<div class="fan">${cardHtml(api, 'defuse')}${cardHtml(api, 'bomb')}${cardHtml(api, 'future')}</div>`,
  rulesDemo: (api) => `<div class="dkrulesdemo bmdemo">${cardHtml(api, 'future')}<span>→</span>${cardHtml(api, 'bomb')}<span>+</span>${cardHtml(api, 'defuse')}<span>=</span><b style="font-size:28px">😅</b></div>`,
  packPreview: () => backHtml('cosmic', 'mini'),
  resultTag: (api, p) => (p.out && !p.resigned ? `<span class="badge-vip" style="background:#E5484D;color:#fff">${api.T('outTag')}</span>` : ''),
  onGame(api, g, events, prev) {
    const { C, T, st } = api;
    const s = st();
    const me = g.me;
    const nm = (i) => (i === me && !g.spectator ? T('you') : C.esc(g.players[i]?.name || '?'));
    for (const e of events) {
      if (e.k === 'play') {
        C.sfx(e.p === me ? 'card' : 'step');
        const key = { skip: 'evSkip', attack: 'evAttack', future: 'evFuture', shuffle: 'evShuffle', steal: 'evSteal', reverse: 'evReverse' }[e.c];
        const to = e.c === 'attack' ? nm(g.cur) : e.to != null ? nm(e.to) : '';
        if (key && e.c !== 'steal') s.pin = ['info', T(key, { p: nm(e.p), to })];
      } else if (e.k === 'stole') {
        if (e.from === me) { s.pin = ['bad', T('stolen', { p: nm(e.p), c: T('c.' + e.c) })]; C.notify('warning'); } else if (e.p === me) s.pin = ['good', T('youStole', { c: T('c.' + e.c) })];
        else s.pin = ['info', T('evSteal', { p: nm(e.p), to: nm(e.from) })];
      } else if (e.k === 'draw') { C.sfx('step'); if (e.p === me && e.c) s.pin = ['info', T('youDrew', { c: T('c.' + e.c) })]; }
      else if (e.k === 'bomb') { C.sfx('boom'); C.haptic('heavy'); s.fx = { k: 'bomb', p: e.p, at: Date.now() }; }
      else if (e.k === 'defused') { s.pin = ['good', T('evDefused', { p: nm(e.p) })]; C.sfx('splash'); s.fx = { k: 'defused', p: e.p, at: Date.now() }; }
      else if (e.k === 'placed') { if (e.p !== me) s.pin = ['info', T('evPlaced', { p: nm(e.p) })]; }
      else if (e.k === 'boom') { s.pin = ['bad', T('evBoom', { p: nm(e.p) })]; C.sfx(e.p === me ? 'lose' : 'boom'); s.fx = { k: 'boom', p: e.p, at: Date.now() }; if (e.p === me) C.notify('error'); }
      else if (e.k === 'over') C.sfx(e.winner === me ? 'win' : 'lose');
    }
    if (s.fx) setTimeout(() => { if (s.fx && Date.now() - s.fx.at >= 1500) { s.fx = null; C.render(); } }, 1600);
    if (g.cur !== me || g.phase !== 'play') { s.sel = null; s.stealing = false; }
    if (s.sel != null && !g.hand.some((c) => c.id === s.sel)) s.sel = null;
    void prev;
  },
  gameView(api) {
    const { C, T, st } = api;
    const s = st(), g = s.game, me = g.me;
    const back = C.S.me?.boom?.back || 'classic';
    const myTurn = g.cur === me && g.phase !== 'over';
    const others = g.players.map((p, i) => ({ ...p, i })).filter((p) => p.i !== me);
    const canSteal = s.stealing && myTurn && g.phase === 'play';
    const opp = others.map((p) => {
      const cur = p.i === g.cur;
      const n = Math.min(p.cards, 7);
      const fan = p.out ? '' : Array.from({ length: n }, (_, k) => backHtml(p.skin || 'classic', 'mini').replace('class="bmc', `style="--k:${k - (n - 1) / 2}" class="bmc`)).join('');
      const tag = p.out ? `<span class="role out">💥</span>` : p.auto ? `<span class="role">${T('auto')}</span>` : !p.connected && !p.isBot ? `<span class="role">${T('offline')}</span>` : '';
      const stealable = canSteal && !p.out && p.cards > 0;
      return `<div class="opp bmopp ${cur ? 'cur' : ''} ${p.out ? 'dead' : ''} ${stealable ? 'target' : ''}" ${stealable ? `data-bm="stealFrom" data-i="${p.i}"` : ''}>
        <div class="ofan">${fan}</div><div class="avring ${cur ? 'on' : ''}">${C.avatar(p, 44)}</div><div class="oname">${C.esc(p.name)}</div><div class="obadges"><b class="ocnt">${p.cards}</b>${tag}</div></div>`;
    }).join('');
    const risk = g.deck ? Math.round((g.bombs / g.deck) * 100) : 0;
    const top = g.top ? cardHtml(api, g.top, 'pile') : `<div class="bmc empty"></div>`;
    const deckBtn = myTurn && g.phase === 'play';
    const deck = `<button class="bmdeck ${deckBtn ? 'live' : ''}" ${deckBtn ? 'data-bm="draw"' : 'disabled'}>${g.deck > 2 ? backHtml(back, 'st3') : ''}${g.deck > 1 ? backHtml(back, 'st2') : ''}${g.deck ? backHtml(back, 'st1') : ''}<span class="dn">${g.deck}</span></button>`;
    const peek = g.peek ? `<div class="bmpeek"><span>${T('peekT')}</span><div>${g.peek.map((k, i) => cardHtml(api, k, 'tiny', `style="--i:${i}"`)).join('')}</div></div>`
      : g.known && g.known[0] && g.known[0] !== '?' ? `<div class="bmpeek known">${T('knownT', { k: T('c.' + g.known[0]) })}</div>` : '';
    const fx = s.fx && Date.now() - s.fx.at < 1500 ? (s.fx.k === 'boom' ? `<div class="bmfx boom"><span>💥</span><b>${T('boomBig')}</b></div>` : s.fx.k === 'bomb' ? `<div class="bmfx bomb"><span>${bombEmo(C)}</span></div>` : `<div class="bmfx defused"><span>🧯</span></div>`) : '';
    const status = g.phase === 'defuse' && myTurn ? ['my', T('defuseT')] : canSteal ? ['my', T('pickTarget')] : myTurn ? ['my', T('yourTurn') + (g.turns > 1 ? ' ' + T('turnsX', { n: g.turns }) : '')] : ['info', T('waitTurn', { p: C.esc(g.players[g.cur]?.name || '') }) + (g.turns > 1 ? ' ' + T('turnsX', { n: g.turns }) : '')];
    const pin = s.pin ? `<div class="bmpin ${s.pin[0]}">${s.pin[1]}</div>` : '';
    const selCard = g.hand.find((c) => c.id === s.sel);
    const hand = g.hand.map((c, k) => {
      const n = g.hand.length;
      const playable = myTurn && g.phase === 'play' && ACT.includes(c.k);
      return cardHtml(api, c.k, `hc ${s.sel === c.id ? 'sel' : ''} ${playable ? 'can' : ''}`, `data-bm="card" data-id="${c.id}" style="--k:${k - (n - 1) / 2};--n:${n}"`);
    }).join('');
    const P = g.players[me];
    const btns = [];
    if (selCard && myTurn && g.phase === 'play') btns.push(`<button class="btn3d green" data-bm="playSel">${ICON[selCard.k]} ${T('play')}</button>`);
    if (deckBtn) btns.push(`<button class="btn3d orange" data-bm="draw">${T('draw')}</button>`);
    const defuse = g.phase === 'defuse' && myTurn ? `<div data-k="bmdef" class="overlay center-modal"><div class="sheet" style="text-align:center;align-items:center">
        <div style="font-size:46px">🧯${bombEmo(C)}</div><b style="font-size:16px">${T('defuseT')}</b>
        <div class="bmpos">${[['0', T('posTop')], ['1', T('pos2')], ['2', T('pos3')], ['-1', T('posBottom')], ['rand', T('posRand')]].map(([v, l]) => `<button class="btn ${v === 'rand' ? 'gold' : ''}" data-bm="place" data-pos="${v}" ${v !== 'rand' && v !== '-1' && Number(v) > g.deck ? 'disabled' : ''}>${l}</button>`).join('')}</div>
        <div class="muted" style="font-size:12px">⏱ <span class="pkclock">--</span></div></div></div>` : '';
    return `<div class="dktop">
        <button class="icon-btn glass" data-bm="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
        <div class="dkchips"><span>${bombEmo(C)} ${g.bombs}</span><span>🂠 ${g.deck}</span><span class="${risk >= 40 ? 'redt' : ''}">${T('risk', { p: risk })}</span><span>${g.dir > 0 ? '↻' : '↺'}</span></div>
        <span class="pill glass" style="font-size:13px;padding:6px 10px">⏱ <span class="pkclock">--</span></span>
      </div>
      <div class="opps" style="--o:${others.length}">${opp}</div>
      <div class="bmtable">
        <div class="bmcenter">${deck}<div class="bmpile">${top}</div></div>
        ${peek}
        <div class="dkstatus ${status[0]}">${status[1]}</div>
        ${pin}
        <div class="dkacts">${btns.join('')}</div>
        ${fx}
      </div>
      <div class="myrow"><div class="avring ${myTurn ? 'on' : ''}">${C.avatar(g.spectator ? P : { name: C.S.me.name, photo_url: C.S.me.photo_url, vip: C.S.me.vip }, 34)}</div><b>${g.spectator ? C.esc(P.name) : T('you')}</b>${g.turns > 1 && myTurn ? `<span class="role att">${T('turnsX', { n: g.turns })}</span>` : ''}${P.out ? `<span class="role out">💥</span>` : ''}<span class="grow"></span><span class="muted" style="font-size:12px">${selCard ? C.esc(T('d.' + selCard.k)) : myTurn ? T('selectCard') : ''}</span></div>
      <div class="hand bmhand" style="--n:${g.hand.length}">${hand}</div>
      <div class="dkbarline"><i id="bmBar"></i></div>
      ${defuse}`;
  },
  click(api, d) {
    const { C, st, send, T } = api;
    const s = st(), g = s.game;
    switch (d.bm) {
      case 'card': {
        if (!g) return;
        const id = Number(d.id);
        const c = g.hand.find((x) => x.id === id);
        if (!c) return;
        // karta haqida qisqa ma'lumot doim ko'rinadi; navbat bo'lsa tanlanadi
        s.sel = s.sel === id ? null : id;
        s.stealing = false;
        C.haptic(); return C.render();
      }
      case 'playSel': {
        if (!g || s.sel == null) return;
        const c = g.hand.find((x) => x.id === s.sel);
        if (!c || !ACT.includes(c.k)) { C.toast(T('d.' + (c?.k || 'defuse')), true); return; }
        if (c.k === 'steal') {
          const targets = g.players.map((p, i) => ({ p, i })).filter(({ p, i }) => i !== g.me && !p.out && p.cards > 0);
          if (targets.length === 1) { s.sel = null; C.haptic('medium'); return send('Act', { a: 'play', c: c.id, to: targets[0].i }); }
          s.stealing = true; return C.render();
        }
        s.sel = null; C.haptic('medium');
        return send('Act', { a: 'play', c: c.id });
      }
      case 'stealFrom': {
        const c = g?.hand.find((x) => x.id === s.sel && x.k === 'steal');
        if (!c) { s.stealing = false; return C.render(); }
        s.sel = null; s.stealing = false; C.haptic('medium');
        return send('Act', { a: 'play', c: c.id, to: Number(d.i) });
      }
      case 'draw': s.sel = null; s.stealing = false; C.haptic('medium'); return send('Act', { a: 'draw' });
      case 'place': C.haptic('medium'); return send('Act', { a: 'place', pos: d.pos === 'rand' ? 'rand' : Number(d.pos) });
      default: return undefined;
    }
  },
});

export const { init, onMsg, view, click, active, backTarget, shopBody } = game;
export const bmT = (k, v) => game.T(k, v);
export const vipBoomPreview = () => `${backHtml('gold', 'mini')}${backHtml('neon', 'mini')}<span class="bigemo">☢️</span><span class="bigemo">🎆</span>`;
