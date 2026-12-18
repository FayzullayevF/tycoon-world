// Karvon — klient: sahro yo'li bo'ylab tuyalar poygasi (2–4 kishi). Umumiy qismlar gamekit.js da.
import { makeGame } from './gamekit.js';

const TRACK = 40, HOME = 43;
const OASES = [2, 12, 22, 32];
const START = [7, 17, 27, 37];
const SEAT_COL = ['#E5484D', '#2BC48A', '#F5B942', '#4FB3E8'];
const SEAT_NAME_KEY = ['red', 'green', 'yellow', 'blue'];
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

// 11×11 maydon: perimetr katagi → [qator, ustun]
function cellRC(i) {
  if (i < 10) return [0, i];
  if (i < 20) return [i - 10, 10];
  if (i < 30) return [10, 10 - (i - 20)];
  return [10 - (i - 30), 0];
}
// o'yinchi yo'lagi (markazga), k = 0..3
function laneRC(seat, k) {
  return [[1 + k, 5], [5, 9 - k], [9 - k, 5], [5, 1 + k]][seat];
}
// baza (burchak ichida 2×2)
function baseRC(seat, ci) {
  const b = [[1, 7], [7, 7], [7, 1], [1, 1]][seat];
  return [b[0] + (ci >> 1) + (ci === 2 ? 0 : 0), b[1] + (ci & 1) + (ci === 2 ? 0.5 : 0)];
}
function posRC(seat, pos, ci) {
  if (pos < 0) return baseRC(seat, ci);
  if (pos >= HOME) return [5, 5];
  if (pos <= TRACK - 2) return cellRC((START[seat] + pos) % TRACK);
  return laneRC(seat, pos - (TRACK - 1));
}

const L = {
  uz: {
    name: 'Karvon', tag: "Tuyalaringizni karvonsaroyga birinchi bo'lib olib keling", skins: 'Tuyalar', dice: 'Zar',
    roll: '🎲 Zar tashlash', reroll: '🎲 Qayta tashlash ({n})', pickCamel: 'Yuradigan tuyani bosing', needSix: 'Tuyani chiqarish uchun 6 kerak', home: 'Karvonsaroy', homeN: '🏁 {n}/3',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} {v} tuyasini bazaga qaytardi!', evHome: '🏁 {p} tuyasi karvonsaroyga yetdi!', evNoMove: '{p}: yurish yo\'q', evThree6: '{p}: uch marta 6 — navbat o\'tdi', evAgain: '🎲 Yana tashlaysiz!', capturedYou: '😱 {p} tuyangizni bazaga qaytardi',
    skinN: { classic: 'Klassik', desert: 'Sahro', silk: 'Ipak yo\'li', ikat: 'Atlas', gold: 'Oltin', snow: 'Qorli', sultan: 'Sulton' },
    dieN: { classic: 'Oq zar', wood: 'Yog\'och', ruby: 'Yoqut', gold: 'Oltin', crystal: 'Billur' },
    boostAbout: "Zaxiradagi har bir «qayta tashlash» keyingi o'yinda bir marta yoqmagan zarni qayta tashlash imkonini beradi.", boostN: '{n} ta qayta tashlash', vipPerkD: "Har o'yinda 1 ta bepul qayta tashlash",
    packT: '👑 Sulton karvoni', packD: 'Sulton tuyalari + 5 qayta tashlash + 200 olmos',
    rulesList: [
      ['🎯', 'Maqsad', "3 ta tuyangizni sahro yo'li bo'ylab aylantirib, markazdagi 🕌 karvonsaroyga birinchi bo'lib olib kiring."],
      ['🎲', 'Zar', "Navbatingizda zar tashlang va qaysi tuya yurishini tanlang. Bazadan chiqish uchun 6 kerak. 6 tushsa — yana tashlaysiz (uch marta 6 — navbat o'tadi)."],
      ['⚔️', 'Urish', "Raqib tuyasi turgan katakka aniq tushsangiz, u bazaga qaytadi va siz yana tashlaysiz."],
      ['🌴', 'Xavfsiz joylar', "🌴 Vohalar va har bir o'yinchining boshlanish katagi xavfsiz — u yerda urib bo'lmaydi. O'z yo'lagingizga kirgan tuya ham xavfsiz."],
      ['🏁', 'Karvonsaroy', "Karvonsaroyga faqat aniq son bilan kiriladi. Kirgan har bir tuya uchun yana bir tashlash beriladi."],
      ['⏱', 'Vaqt', "Zar tashlashga 15, yurishga 20 soniya. Vaqt tugasa — avtomatik. Ikki marta qatorasiga o'tkazib yuborsangiz, avto rejim yoqiladi."],
    ],
  },
  ru: {
    name: 'Караван', tag: 'Первым приведите своих верблюдов в караван-сарай', skins: 'Верблюды', dice: 'Кубик',
    roll: '🎲 Бросить кубик', reroll: '🎲 Перебросить ({n})', pickCamel: 'Нажмите на верблюда, который пойдёт', needSix: 'Чтобы вывести верблюда, нужна 6', home: 'Караван-сарай', homeN: '🏁 {n}/3',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} отправил верблюда {v} на базу!', evHome: '🏁 Верблюд {p} дошёл до караван-сарая!', evNoMove: '{p}: нет хода', evThree6: '{p}: три шестёрки — ход переходит', evAgain: '🎲 Бросаете ещё раз!', capturedYou: '😱 {p} отправил вашего верблюда на базу',
    skinN: { classic: 'Классика', desert: 'Пустыня', silk: 'Шёлковый путь', ikat: 'Икат', gold: 'Золото', snow: 'Снежный', sultan: 'Султан' },
    dieN: { classic: 'Белый кубик', wood: 'Дерево', ruby: 'Рубин', gold: 'Золото', crystal: 'Хрусталь' },
    boostAbout: 'Каждый переброс из запаса в следующей игре позволит один раз перебросить неудачный кубик.', boostN: '{n} перебросов', vipPerkD: 'Один бесплатный переброс в каждой игре',
    packT: '👑 Караван султана', packD: 'Верблюды султана + 5 перебросов + 200 алмазов',
    rulesList: [
      ['🎯', 'Цель', 'Провести 3 верблюдов по пустынной тропе и первым завести их в 🕌 караван-сарай в центре.'],
      ['🎲', 'Кубик', 'В свой ход бросьте кубик и выберите верблюда. Чтобы выйти с базы, нужна 6. Выпала 6 — бросаете ещё (три шестёрки подряд — ход переходит).'],
      ['⚔️', 'Сбить', 'Встали точно на клетку соперника — его верблюд возвращается на базу, а вы бросаете ещё раз.'],
      ['🌴', 'Безопасно', '🌴 Оазисы и стартовые клетки безопасны — там сбить нельзя. Верблюд на своей дорожке тоже в безопасности.'],
      ['🏁', 'Караван-сарай', 'Войти можно только точным числом. За каждого вошедшего верблюда — ещё один бросок.'],
      ['⏱', 'Время', '15 секунд на бросок и 20 на ход. Время вышло — автоматически. Два пропуска подряд включают авто-режим.'],
    ],
  },
  en: {
    name: 'Caravan', tag: 'Be the first to bring your camels to the caravanserai', skins: 'Camels', dice: 'Die',
    roll: '🎲 Roll the die', reroll: '🎲 Re-roll ({n})', pickCamel: 'Tap the camel to move', needSix: 'You need a 6 to leave the base', home: 'Caravanserai', homeN: '🏁 {n}/3',
    evRoll: '{p}: 🎲 {d}', evCapture: "⚔️ {p} sent {v}'s camel back to base!", evHome: "🏁 {p}'s camel reached the caravanserai!", evNoMove: '{p}: no move', evThree6: '{p}: three 6s — turn passes', evAgain: '🎲 Roll again!', capturedYou: '😱 {p} sent your camel back to base',
    skinN: { classic: 'Classic', desert: 'Desert', silk: 'Silk Road', ikat: 'Ikat', gold: 'Gold', snow: 'Snowy', sultan: 'Sultan' },
    dieN: { classic: 'White die', wood: 'Wood', ruby: 'Ruby', gold: 'Gold', crystal: 'Crystal' },
    boostAbout: 'Each re-roll in stock lets you re-roll a bad die once in your next game.', boostN: '{n} re-rolls', vipPerkD: 'One free re-roll every game',
    packT: "👑 Sultan's caravan", packD: 'Sultan camels + 5 re-rolls + 200 diamonds',
    rulesList: [
      ['🎯', 'Goal', 'Lead your 3 camels around the desert trail and be the first to bring them into the 🕌 caravanserai in the centre.'],
      ['🎲', 'The die', 'Roll on your turn and pick a camel to move. You need a 6 to leave the base. Roll a 6 and you go again (three 6s in a row pass the turn).'],
      ['⚔️', 'Capture', "Land exactly on an opponent's camel and it goes back to base — and you roll again."],
      ['🌴', 'Safe spots', '🌴 Oases and every start square are safe — no captures there. A camel in its own lane is safe too.'],
      ['🏁', 'Caravanserai', 'You can only enter with an exact roll. Each camel that gets home earns another roll.'],
      ['⏱', 'Time', '15 seconds to roll and 20 to move. When time runs out it happens automatically. Two timeouts in a row switch on auto mode.'],
    ],
  },
  kk: {
    name: 'Керуен', tag: 'Түйелеріңізді керуен-сарайға бірінші жеткізіңіз', skins: 'Түйелер', dice: 'Сүйек',
    roll: '🎲 Сүйек тастау', reroll: '🎲 Қайта тастау ({n})', pickCamel: 'Жүретін түйені басыңыз', needSix: 'Түйені шығару үшін 6 керек', home: 'Керуен-сарай', homeN: '🏁 {n}/3',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} {v} түйесін базаға қайтарды!', evHome: '🏁 {p} түйесі керуен-сарайға жетті!', evNoMove: '{p}: жүріс жоқ', evThree6: '{p}: үш рет 6 — кезек өтті', evAgain: '🎲 Тағы тастайсыз!', capturedYou: '😱 {p} түйеңізді базаға қайтарды',
    skinN: { classic: 'Классика', desert: 'Шөл', silk: 'Жібек жолы', ikat: 'Атлас', gold: 'Алтын', snow: 'Қарлы', sultan: 'Сұлтан' },
    dieN: { classic: 'Ақ сүйек', wood: 'Ағаш', ruby: 'Лағыл', gold: 'Алтын', crystal: 'Хрусталь' },
    boostAbout: 'Қордағы әр қайта тастау келесі ойында сәтсіз сүйекті бір рет қайта тастауға мүмкіндік береді.', boostN: '{n} қайта тастау', vipPerkD: 'Әр ойында 1 тегін қайта тастау',
    packT: '👑 Сұлтан керуені', packD: 'Сұлтан түйелері + 5 қайта тастау + 200 алмаз',
    rulesList: [
      ['🎯', 'Мақсат', '3 түйеңізді шөл жолымен айналдырып, ортадағы 🕌 керуен-сарайға бірінші кіргізіңіз.'],
      ['🎲', 'Сүйек', 'Кезегіңізде сүйек тастап, жүретін түйені таңдаңыз. Базадан шығу үшін 6 керек. 6 түссе — тағы тастайсыз.'],
      ['⚔️', 'Соғу', 'Қарсылас түйесінің торына дәл түссеңіз, ол базаға қайтады және сіз тағы тастайсыз.'],
      ['🌴', 'Қауіпсіз', '🌴 Оазистер мен бастау торлары қауіпсіз. Өз жолағындағы түйе де қауіпсіз.'],
      ['🏁', 'Керуен-сарай', 'Тек дәл санмен кіресіз. Кірген әр түйе үшін тағы бір тастау.'],
      ['⏱', 'Уақыт', 'Тастауға 15, жүруге 20 секунд. Уақыт бітсе — автоматты. Қатарынан екі рет өткізсеңіз, авто режим қосылады.'],
    ],
  },
  ky: {
    name: 'Кербен', tag: 'Төөлөрүңүздү кербен-сарайга биринчи жеткириңиз', skins: 'Төөлөр', dice: 'Сөөк',
    roll: '🎲 Сөөк ыргытуу', reroll: '🎲 Кайра ыргытуу ({n})', pickCamel: 'Жүрө турган төөнү басыңыз', needSix: 'Төөнү чыгаруу үчүн 6 керек', home: 'Кербен-сарай', homeN: '🏁 {n}/3',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} {v} төөсүн базага кайтарды!', evHome: '🏁 {p} төөсү кербен-сарайга жетти!', evNoMove: '{p}: жүрүш жок', evThree6: '{p}: үч жолу 6 — кезек өттү', evAgain: '🎲 Дагы ыргытасыз!', capturedYou: '😱 {p} төөңүздү базага кайтарды',
    skinN: { classic: 'Классика', desert: 'Чөл', silk: 'Жибек жолу', ikat: 'Атлас', gold: 'Алтын', snow: 'Карлуу', sultan: 'Султан' },
    dieN: { classic: 'Ак сөөк', wood: 'Жыгач', ruby: 'Рубин', gold: 'Алтын', crystal: 'Хрусталь' },
    boostAbout: 'Запастагы ар бир кайра ыргытуу кийинки оюнда ийгиликсиз сөөктү бир жолу кайра ыргытууга мүмкүндүк берет.', boostN: '{n} кайра ыргытуу', vipPerkD: 'Ар оюнда 1 акысыз кайра ыргытуу',
    packT: '👑 Султан кербени', packD: 'Султан төөлөрү + 5 кайра ыргытуу + 200 алмаз',
    rulesList: [
      ['🎯', 'Максат', '3 төөңүздү чөл жолу менен айландырып, ортодогу 🕌 кербен-сарайга биринчи киргизиңиз.'],
      ['🎲', 'Сөөк', 'Кезегиңизде сөөк ыргытып, жүрө турган төөнү тандаңыз. Базадан чыгуу үчүн 6 керек. 6 түшсө — дагы ыргытасыз.'],
      ['⚔️', 'Уруу', 'Атаандаштын төөсү турган клеткага так түшсөңүз, ал базага кайтат жана сиз дагы ыргытасыз.'],
      ['🌴', 'Коопсуз', '🌴 Оазистер жана баштоо клеткалары коопсуз. Өз жолундагы төө да коопсуз.'],
      ['🏁', 'Кербен-сарай', 'Так сан менен гана кирүүгө болот. Кирген ар бир төө үчүн дагы бир ыргытуу.'],
      ['⏱', 'Убакыт', 'Ыргытууга 15, жүрүүгө 20 секунд. Убакыт бүтсө — автоматтык. Катары менен эки жолу өткөрсөңүз, авто режим күйөт.'],
    ],
  },
  tg: {
    name: 'Корвон', tag: 'Шутуронатонро аввалин шуда ба корвонсарой расонед', skins: 'Шутурон', dice: 'Мӯҳра',
    roll: '🎲 Партофтани мӯҳра', reroll: '🎲 Аз нав партофтан ({n})', pickCamel: 'Шутуреро, ки мегузарад, пахш кунед', needSix: 'Барои баровардани шутур 6 лозим аст', home: 'Корвонсарой', homeN: '🏁 {n}/3',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} шутури {v}-ро ба база баргардонд!', evHome: '🏁 Шутури {p} ба корвонсарой расид!', evNoMove: '{p}: роҳ нест', evThree6: '{p}: се бор 6 — навбат гузашт', evAgain: '🎲 Боз мепартоед!', capturedYou: '😱 {p} шутури шуморо ба база баргардонд',
    skinN: { classic: 'Классикӣ', desert: 'Биёбон', silk: 'Роҳи абрешим', ikat: 'Атлас', gold: 'Тилло', snow: 'Барфӣ', sultan: 'Султон' },
    dieN: { classic: 'Мӯҳраи сафед', wood: 'Чӯбин', ruby: 'Лаъл', gold: 'Тилло', crystal: 'Булӯр' },
    boostAbout: 'Ҳар аз нав партофтани захиравӣ дар бозии навбатӣ имкон медиҳад мӯҳраи бадро як бор аз нав партоед.', boostN: '{n} аз нав партофтан', vipPerkD: 'Дар ҳар бозӣ 1 аз нав партофтани ройгон',
    packT: '👑 Корвони султон', packD: 'Шутурони султон + 5 аз нав партофтан + 200 алмос',
    rulesList: [
      ['🎯', 'Мақсад', '3 шутуратонро аз роҳи биёбон гузаронда, аввалин шуда ба 🕌 корвонсарой дар марказ дароред.'],
      ['🎲', 'Мӯҳра', 'Дар навбататон мӯҳра партоед ва шутурро интихоб кунед. Барои баромадан аз база 6 лозим. 6 афтад — боз мепартоед.'],
      ['⚔️', 'Задан', 'Агар дақиқ ба хонаи шутури рақиб афтед, он ба база бармегардад ва шумо боз мепартоед.'],
      ['🌴', 'Ҷойҳои бехатар', '🌴 Воҳаҳо ва хонаҳои оғоз бехатаранд. Шутур дар роҳчаи худ низ бехатар аст.'],
      ['🏁', 'Корвонсарой', 'Танҳо бо адади дақиқ дохил мешавед. Барои ҳар шутури дохилшуда боз як партофтан.'],
      ['⏱', 'Вақт', 'Барои партофтан 15, барои гузаштан 20 сония. Вақт тамом шавад — худкор. Ду бор паси ҳам гузаронед, реҷаи авто фаъол мешавад.'],
    ],
  },
};

const dieHtml = (n, skin = 'classic', cls = '') => `<div class="cvdie dd-${skin} ${cls}">${Array.from({ length: 9 }, (_, i) => `<i class="${n && PIPS[n].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`;
const camelHtml = (seat, skin, cls = '', attrs = '', style = '') => `<span class="camel cs-${skin} ${cls}" style="--sc:${SEAT_COL[seat]};${style}" ${attrs}><span>🐪</span>${skin === 'sultan' ? '<i class="crown">👑</i>' : ''}</span>`;

const game = makeGame({
  key: 'caravan', prefix: 'cv', attr: 'cv', emoji: '🐪', maxN: 4, L, loseIcon: '🏜️', boostKey: 'reroll', boostIcon: '🎲', packId: 'caravan_sultan',
  reactions: ['👍', '😂', '😮', '😡', '🔥', '🐪'],
  kinds: [
    { kind: 'skin', plural: 'skins', tab: 'skins', preview: (api, id) => camelHtml(0, id, 'big') + camelHtml(3, id, 'big') },
    { kind: 'die', plural: 'dice', tab: 'dice', preview: (api, id) => dieHtml(5, id, 'mini') },
  ],
  heroHtml: (api) => `<div class="cvhero">${camelHtml(0, api.C.S.me?.caravan?.skin || 'classic', 'big')}${camelHtml(1, api.C.S.me?.caravan?.skin || 'classic', 'big')}${camelHtml(3, api.C.S.me?.caravan?.skin || 'classic', 'big')}<span class="cvmosque">🕌</span>${dieHtml(6, api.C.S.me?.caravan?.die || 'classic', 'mini')}</div>`,
  rulesDemo: (api) => `<div class="dkrulesdemo">${dieHtml(6, api.C.S.me?.caravan?.die || 'classic', 'mini')}<span>→</span>${camelHtml(0, 'classic', 'big')}<span>→</span><span style="font-size:30px">🌴</span><span>→</span><span style="font-size:30px">🕌</span></div>`,
  packPreview: () => camelHtml(2, 'sultan', 'big'),
  resultTag: (api, p) => `<span class="muted" style="font-size:12px">🏁 ${p.home}/3</span>`,
  onGame(api, g, events) {
    const { C, T, st } = api;
    const s = st(), me = g.me;
    const nm = (i) => (i === me ? T('you') : C.esc(g.players[i]?.name || '?'));
    for (const e of events) {
      if (e.k === 'roll') { C.sfx('dice'); s.rolled = { d: e.d, at: Date.now() }; s.pin = ['info', T('evRoll', { p: nm(e.p), d: e.d })]; }
      else if (e.k === 'move') { C.sfx(e.p === me ? 'step' : 'step'); s.moved = { p: e.p, c: e.c, at: Date.now() }; }
      else if (e.k === 'capture') { C.sfx('boom'); if (e.victim === me) { s.pin = ['bad', T('capturedYou', { p: nm(e.p) })]; C.notify('warning'); } else s.pin = ['good', T('evCapture', { p: nm(e.p), v: nm(e.victim) })]; }
      else if (e.k === 'home') { C.sfx('win'); s.pin = ['good', T('evHome', { p: nm(e.p) })]; }
      else if (e.k === 'nomove') s.pin = ['info', T('evNoMove', { p: nm(e.p) }) + (g.players[e.p] && e.p === me ? ' · ' + T('needSix') : '')];
      else if (e.k === 'three6') s.pin = ['bad', T('evThree6', { p: nm(e.p) })];
      else if (e.k === 'again' && e.p === me) s.pin = ['good', T('evAgain')];
      else if (e.k === 'over') C.sfx(e.winner === me ? 'win' : 'lose');
    }
  },
  gameView(api) {
    const { C, T, st } = api;
    const s = st(), g = s.game, me = g.me;
    const myTurn = g.cur === me && g.phase !== 'over';
    const dieSkin = C.S.me?.caravan?.die || 'classic';
    // maydon kataklari
    const cells = [];
    for (let i = 0; i < TRACK; i++) {
      const [r, c] = cellRC(i);
      const st0 = START.indexOf(i);
      const seatUsed = st0 >= 0 && g.players.some((p) => p.seat === st0);
      cells.push(`<i class="cvc ${OASES.includes(i) ? 'oasis' : ''} ${seatUsed ? 'start' : ''}" style="grid-row:${r + 1};grid-column:${c + 1};${seatUsed ? `--sc:${SEAT_COL[st0]}` : ''}">${OASES.includes(i) ? '🌴' : ''}</i>`);
    }
    for (const p of g.players) for (let k = 0; k < 4; k++) { const [r, c] = laneRC(p.seat, k); cells.push(`<i class="cvc lane" style="grid-row:${r + 1};grid-column:${c + 1};--sc:${SEAT_COL[p.seat]}"></i>`); }
    for (const p of g.players) { const [r, c] = baseRC(p.seat, 0); cells.push(`<i class="cvbase" style="grid-row:${r + 1} / span 2;grid-column:${c + 1} / span 2;--sc:${SEAT_COL[p.seat]}"></i>`); }
    cells.push(`<i class="cvhome" style="grid-row:6;grid-column:6">🕌</i>`);
    // tuyalar (bir katakda bir nechta bo'lsa — biroz suriladi)
    const occupancy = {};
    const camels = [];
    g.players.forEach((p, pi) => p.camels.forEach((pos, ci) => {
      const [r, c] = posRC(p.seat, pos, ci);
      const key = `${r},${c}`;
      const k = (occupancy[key] = (occupancy[key] || 0) + 1) - 1;
      const movable = pi === me && myTurn && g.phase === 'move' && g.movable.includes(ci);
      const justMoved = s.moved && s.moved.p === pi && s.moved.c === ci && Date.now() - s.moved.at < 700;
      const skin = pi === me ? (C.S.me?.caravan?.skin || p.skin || 'classic') : (p.skin || 'classic');
      camels.push(camelHtml(p.seat, skin, `tok ${movable ? 'mv' : ''} ${pos >= HOME ? 'athome' : ''} ${justMoved ? 'hop' : ''} ${p.out ? 'gone' : ''}`,
        movable ? `data-cv="move" data-c="${ci}"` : '', `--r:${r};--c:${c};--o:${k}`));
    }));
    // yura oladigan tuyalar uchun borish joyi (raqam bilan) ko'rsatiladi
    if (myTurn && g.phase === 'move' && g.die) {
      const P0 = g.players[me];
      for (const ci of g.movable) {
        const from = P0.camels[ci];
        const to = from < 0 ? 0 : from + g.die;
        const [r, c] = posRC(P0.seat, to, ci);
        camels.push(`<i class="cvdest" style="--r:${r};--c:${c};--sc:${SEAT_COL[P0.seat]}">${from < 0 ? '↗' : '+' + g.die}</i>`);
      }
    }
    const pl = g.players.map((p, i) => `<div class="cvpl ${i === g.cur ? 'cur' : ''} ${p.out ? 'dead' : ''}" style="--sc:${SEAT_COL[p.seat]}"><div class="avring ${i === g.cur ? 'on' : ''}">${C.avatar(i === me ? { name: C.S.me.name, photo_url: C.S.me.photo_url, vip: C.S.me.vip } : p, 30)}</div><div class="grow" style="min-width:0"><b>${C.esc(i === me ? T('you') : p.name)}</b><span>${T('homeN', { n: p.home })}${p.auto ? ' · ' + T('auto') : ''}</span></div></div>`).join('');
    const rolling = s.rolled && Date.now() - s.rolled.at < 600;
    const die = g.die || g.lastRoll?.d || null;
    const status = myTurn ? (g.phase === 'roll' ? ['my', T('yourTurn')] : ['my', T('pickCamel')]) : ['info', T('turnOf', { p: C.esc(g.players[g.cur]?.name || '') })];
    const pin = s.pin ? `<div class="bmpin ${s.pin[0]}">${s.pin[1]}</div>` : '';
    const btns = [];
    if (myTurn && g.phase === 'roll') btns.push(`<button class="btn3d orange cvroll" data-cv="roll">${T('roll')}</button>`);
    if (g.canReroll) btns.push(`<button class="btn3d green" data-cv="reroll">${T('reroll', { n: g.rerolls })}</button>`);
    return `<div class="dktop">
        <button class="icon-btn glass" data-cv="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
        <div class="dkchips"><span>🐪 ${T('name')}</span>${s.room?.set?.stake ? `<span>🪙 ${s.room.set.stake}</span>` : ''}</div>
        <span class="pill glass" style="font-size:13px;padding:6px 10px">⏱ <span class="pkclock">--</span></span>
      </div>
      <div class="cvplayers">${pl}</div>
      <div class="cvboardwrap"><div class="cvboard">${cells.join('')}${camels.join('')}</div></div>
      <div class="cvctrl">
        <div class="cvdiebox ${myTurn && g.phase === 'roll' ? 'live' : ''}" ${myTurn && g.phase === 'roll' ? 'data-cv="roll"' : ''}>${dieHtml(die, (g.lastRoll?.p ?? g.cur) === me ? dieSkin : 'classic', rolling ? 'spin' : '')}${die ? `<b class="cvdn">${die}</b>` : ''}</div>
        <div class="grow col" style="gap:6px;min-width:0"><div class="dkstatus ${status[0]}">${status[1]}</div>${pin}</div>
      </div>
      <div class="dkacts">${btns.join('')}</div>
      <div class="dkbarline"><i id="cvBar"></i></div>`;
  },
  click(api, d) {
    const { C, send } = api;
    switch (d.cv) {
      case 'roll': C.haptic('medium'); return send('Act', { a: 'roll' });
      case 'reroll': C.haptic('medium'); return send('Act', { a: 'reroll' });
      case 'move': C.haptic('medium'); return send('Act', { a: 'move', c: Number(d.c) });
      default: return undefined;
    }
  },
});
void SEAT_NAME_KEY;

export const { init, onMsg, view, click, active, backTarget, shopBody } = game;
export const cvT = (k, v) => game.T(k, v);
export const vipCaravanPreview = () => `${camelHtml(0, 'gold', 'big')}${camelHtml(1, 'snow', 'big')}${dieHtml(6, 'gold', 'mini')}${dieHtml(5, 'crystal', 'mini')}`;
