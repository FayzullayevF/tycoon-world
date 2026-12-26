// Karvon — klient: sahro yo'li bo'ylab tuyalar poygasi (2–4 kishi). Umumiy qismlar gamekit.js da.
import { makeGame } from './gamekit.js';
import { TRACK, HOME, OASES, START, BOARDS, layoutOf, cellRC, laneRC, baseRC, posRC, ludoSvg } from './caravanboard.js';

const SEAT_COL = ['#E5484D', '#2BC48A', '#F5B942', '#4FB3E8'];
const SEAT_NAME_KEY = ['red', 'green', 'yellow', 'blue'];
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

const STEP_MS = 130;  // bitta katakka yurish
const SMOKE_MS = 1300; // VIP izi qancha turadi
const SPIN_MS = 650;   // zar aylanishi
const SHOW_MS = 2000;  // tushgan son tashlagan o'yinchi yonida shuncha turadi
// zar aylanayotganda ekran yangilanib turadi (yuzlar almashadi)
function spinTicks(api, ms = SHOW_MS + 50) {
  const t0 = Date.now();
  clearInterval(spinTicks.t);
  spinTicks.t = setInterval(() => { api.C.render(); if (Date.now() - t0 > ms) clearInterval(spinTicks.t); }, 75);
}

const L = {
  uz: {
    name: 'Ludo 2', tag: "Tuyalaringizni karvonsaroyga birinchi bo'lib olib keling", skins: 'Tuyalar', dice: 'Zar',
    roll: '🎲 Zar tashlash', reroll: '🎲 Qayta tashlash ({n})', pickCamel: 'Yuradigan tuyani bosing', needSix: 'Tuyani chiqarish uchun 6 kerak', home: 'Karvonsaroy', homeN: '🏁 {n}/4',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} {v} tuyasini bazaga qaytardi!', evHome: '🏁 {p} tuyasi karvonsaroyga yetdi!', evNoMove: '{p}: yurish yo\'q', evThree6: '{p}: uch marta 6 — navbat o\'tdi', evAgain: '🎲 Yana tashlaysiz!', capturedYou: '😱 {p} tuyangizni bazaga qaytardi',
    tapDie: 'Navbatingiz — zarni bosing 🎲', autoGo: "⚡ Yagona yurish — o'zi yuryapti", boards: 'Stollar', boardT: "Stol ko'rinishi", boardN: { classic: 'Sahro', ludo: 'Ludo', neon: 'Tungi', garden: "Bog'" },
    skinN: { shadow: 'Qora', classic: 'Klassik', desert: 'Sahro', silk: 'Ipak yo\'li', ikat: 'Atlas', gold: 'Oltin', snow: 'Qorli', sultan: 'Sulton' },
    dieN: { shadow: 'Qora', classic: 'Oq zar', wood: 'Yog\'och', ruby: 'Yoqut', gold: 'Oltin', crystal: 'Billur' },
    boostAbout: "Zaxiradagi har bir «qayta tashlash» keyingi o'yinda bir marta yoqmagan zarni qayta tashlash imkonini beradi.", boostN: '{n} ta qayta tashlash', vipPerkD: "Har o'yinda 1 ta bepul qayta tashlash",
    packT: '👑 Sulton karvoni', packD: 'Sulton tuyalari + 5 qayta tashlash + 200 olmos',
    rulesList: [
      ['🎯', 'Maqsad', "4 ta tuyangizni sahro yo'li bo'ylab aylantirib, markazdagi 🕌 karvonsaroyga birinchi bo'lib olib kiring."],
      ['🎲', 'Zar', "Navbatingizda zar tashlang va qaysi tuya yurishini tanlang. Bazadan chiqish uchun 6 kerak — 6 tushsa, yo'lda nechta tuya bo'lishidan qat'i nazar, yangisini chiqarish mumkin. 6 tushsa — yana tashlaysiz (uch marta 6 — navbat o'tadi)."],
      ['⚔️', 'Urish', "Raqib tuyasi turgan katakka aniq tushsangiz, u bazaga qaytadi va siz yana tashlaysiz."],
      ['🌴', 'Xavfsiz joylar', "🌴 Vohalar va har bir o'yinchining boshlanish katagi xavfsiz — u yerda urib bo'lmaydi. O'z yo'lagingizga kirgan tuya ham xavfsiz."],
      ['🏁', 'Karvonsaroy', "Karvonsaroyga faqat aniq son bilan kiriladi. Kirgan har bir tuya uchun yana bir tashlash beriladi."],
      ['⏱', 'Vaqt', "Zar tashlashga 15, yurishga 20 soniya. Vaqt tugasa — avtomatik. Ikki marta qatorasiga o'tkazib yuborsangiz, avto rejim yoqiladi."],
    ],
  },
  ru: {
    name: 'Ludo 2', tag: 'Первым приведите своих верблюдов в караван-сарай', skins: 'Верблюды', dice: 'Кубик',
    roll: '🎲 Бросить кубик', reroll: '🎲 Перебросить ({n})', pickCamel: 'Нажмите на верблюда, который пойдёт', needSix: 'Чтобы вывести верблюда, нужна 6', home: 'Караван-сарай', homeN: '🏁 {n}/4',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} отправил верблюда {v} на базу!', evHome: '🏁 Верблюд {p} дошёл до караван-сарая!', evNoMove: '{p}: нет хода', evThree6: '{p}: три шестёрки — ход переходит', evAgain: '🎲 Бросаете ещё раз!', capturedYou: '😱 {p} отправил вашего верблюда на базу',
    tapDie: 'Ваш ход — нажмите на кубик 🎲', autoGo: '⚡ Единственный ход — выполняется сам', boards: 'Столы', boardT: "Вид стола", boardN: { classic: 'Пустыня', ludo: 'Лудо', neon: 'Ночь', garden: 'Сад' },
    skinN: { shadow: 'Чёрный', classic: 'Классика', desert: 'Пустыня', silk: 'Шёлковый путь', ikat: 'Икат', gold: 'Золото', snow: 'Снежный', sultan: 'Султан' },
    dieN: { shadow: 'Чёрный', classic: 'Белый кубик', wood: 'Дерево', ruby: 'Рубин', gold: 'Золото', crystal: 'Хрусталь' },
    boostAbout: 'Каждый переброс из запаса в следующей игре позволит один раз перебросить неудачный кубик.', boostN: '{n} перебросов', vipPerkD: 'Один бесплатный переброс в каждой игре',
    packT: '👑 Караван султана', packD: 'Верблюды султана + 5 перебросов + 200 алмазов',
    rulesList: [
      ['🎯', 'Цель', 'Провести 4 верблюдов по пустынной тропе и первым завести их в 🕌 караван-сарай в центре.'],
      ['🎲', 'Кубик', 'В свой ход бросьте кубик и выберите верблюда. Чтобы выйти с базы, нужна 6. Выпала 6 — бросаете ещё (три шестёрки подряд — ход переходит).'],
      ['⚔️', 'Сбить', 'Встали точно на клетку соперника — его верблюд возвращается на базу, а вы бросаете ещё раз.'],
      ['🌴', 'Безопасно', '🌴 Оазисы и стартовые клетки безопасны — там сбить нельзя. Верблюд на своей дорожке тоже в безопасности.'],
      ['🏁', 'Караван-сарай', 'Войти можно только точным числом. За каждого вошедшего верблюда — ещё один бросок.'],
      ['⏱', 'Время', '15 секунд на бросок и 20 на ход. Время вышло — автоматически. Два пропуска подряд включают авто-режим.'],
    ],
  },
  en: {
    name: 'Ludo 2', tag: 'Be the first to bring your camels to the caravanserai', skins: 'Camels', dice: 'Die',
    roll: '🎲 Roll the die', reroll: '🎲 Re-roll ({n})', pickCamel: 'Tap the camel to move', needSix: 'You need a 6 to leave the base', home: 'Caravanserai', homeN: '🏁 {n}/4',
    evRoll: '{p}: 🎲 {d}', evCapture: "⚔️ {p} sent {v}'s camel back to base!", evHome: "🏁 {p}'s camel reached the caravanserai!", evNoMove: '{p}: no move', evThree6: '{p}: three 6s — turn passes', evAgain: '🎲 Roll again!', capturedYou: '😱 {p} sent your camel back to base',
    tapDie: 'Your turn — tap the die 🎲', autoGo: '⚡ Only one move — playing it for you', boards: 'Tables', boardT: "Table style", boardN: { classic: 'Desert', ludo: 'Ludo', neon: 'Night', garden: 'Garden' },
    skinN: { shadow: 'Black', classic: 'Classic', desert: 'Desert', silk: 'Silk Road', ikat: 'Ikat', gold: 'Gold', snow: 'Snowy', sultan: 'Sultan' },
    dieN: { shadow: 'Black', classic: 'White die', wood: 'Wood', ruby: 'Ruby', gold: 'Gold', crystal: 'Crystal' },
    boostAbout: 'Each re-roll in stock lets you re-roll a bad die once in your next game.', boostN: '{n} re-rolls', vipPerkD: 'One free re-roll every game',
    packT: "👑 Sultan's caravan", packD: 'Sultan camels + 5 re-rolls + 200 diamonds',
    rulesList: [
      ['🎯', 'Goal', 'Lead your 4 camels around the desert trail and be the first to bring them into the 🕌 caravanserai in the centre.'],
      ['🎲', 'The die', 'Roll on your turn and pick a camel to move. You need a 6 to leave the base. Roll a 6 and you go again (three 6s in a row pass the turn).'],
      ['⚔️', 'Capture', "Land exactly on an opponent's camel and it goes back to base — and you roll again."],
      ['🌴', 'Safe spots', '🌴 Oases and every start square are safe — no captures there. A camel in its own lane is safe too.'],
      ['🏁', 'Caravanserai', 'You can only enter with an exact roll. Each camel that gets home earns another roll.'],
      ['⏱', 'Time', '15 seconds to roll and 20 to move. When time runs out it happens automatically. Two timeouts in a row switch on auto mode.'],
    ],
  },
  kk: {
    name: 'Ludo 2', tag: 'Түйелеріңізді керуен-сарайға бірінші жеткізіңіз', skins: 'Түйелер', dice: 'Сүйек',
    roll: '🎲 Сүйек тастау', reroll: '🎲 Қайта тастау ({n})', pickCamel: 'Жүретін түйені басыңыз', needSix: 'Түйені шығару үшін 6 керек', home: 'Керуен-сарай', homeN: '🏁 {n}/4',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} {v} түйесін базаға қайтарды!', evHome: '🏁 {p} түйесі керуен-сарайға жетті!', evNoMove: '{p}: жүріс жоқ', evThree6: '{p}: үш рет 6 — кезек өтті', evAgain: '🎲 Тағы тастайсыз!', capturedYou: '😱 {p} түйеңізді базаға қайтарды',
    tapDie: 'Кезегіңіз — сүйекті басыңыз 🎲', autoGo: '⚡ Жалғыз жүріс — өзі жүреді', boards: 'Үстелдер', boardT: "Үстел түрі", boardN: { classic: 'Шөл', ludo: 'Лудо', neon: 'Түнгі', garden: 'Бақ' },
    skinN: { shadow: 'Қара', classic: 'Классика', desert: 'Шөл', silk: 'Жібек жолы', ikat: 'Атлас', gold: 'Алтын', snow: 'Қарлы', sultan: 'Сұлтан' },
    dieN: { shadow: 'Қара', classic: 'Ақ сүйек', wood: 'Ағаш', ruby: 'Лағыл', gold: 'Алтын', crystal: 'Хрусталь' },
    boostAbout: 'Қордағы әр қайта тастау келесі ойында сәтсіз сүйекті бір рет қайта тастауға мүмкіндік береді.', boostN: '{n} қайта тастау', vipPerkD: 'Әр ойында 1 тегін қайта тастау',
    packT: '👑 Сұлтан керуені', packD: 'Сұлтан түйелері + 5 қайта тастау + 200 алмаз',
    rulesList: [
      ['🎯', 'Мақсат', '4 түйеңізді шөл жолымен айналдырып, ортадағы 🕌 керуен-сарайға бірінші кіргізіңіз.'],
      ['🎲', 'Сүйек', 'Кезегіңізде сүйек тастап, жүретін түйені таңдаңыз. Базадан шығу үшін 6 керек. 6 түссе — тағы тастайсыз.'],
      ['⚔️', 'Соғу', 'Қарсылас түйесінің торына дәл түссеңіз, ол базаға қайтады және сіз тағы тастайсыз.'],
      ['🌴', 'Қауіпсіз', '🌴 Оазистер мен бастау торлары қауіпсіз. Өз жолағындағы түйе де қауіпсіз.'],
      ['🏁', 'Керуен-сарай', 'Тек дәл санмен кіресіз. Кірген әр түйе үшін тағы бір тастау.'],
      ['⏱', 'Уақыт', 'Тастауға 15, жүруге 20 секунд. Уақыт бітсе — автоматты. Қатарынан екі рет өткізсеңіз, авто режим қосылады.'],
    ],
  },
  ky: {
    name: 'Ludo 2', tag: 'Төөлөрүңүздү кербен-сарайга биринчи жеткириңиз', skins: 'Төөлөр', dice: 'Сөөк',
    roll: '🎲 Сөөк ыргытуу', reroll: '🎲 Кайра ыргытуу ({n})', pickCamel: 'Жүрө турган төөнү басыңыз', needSix: 'Төөнү чыгаруу үчүн 6 керек', home: 'Кербен-сарай', homeN: '🏁 {n}/4',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} {v} төөсүн базага кайтарды!', evHome: '🏁 {p} төөсү кербен-сарайга жетти!', evNoMove: '{p}: жүрүш жок', evThree6: '{p}: үч жолу 6 — кезек өттү', evAgain: '🎲 Дагы ыргытасыз!', capturedYou: '😱 {p} төөңүздү базага кайтарды',
    tapDie: 'Кезегиңиз — сөөктү басыңыз 🎲', autoGo: '⚡ Жалгыз жүрүш — өзү жүрөт', boards: 'Столдор', boardT: "Стол көрүнүшү", boardN: { classic: 'Чөл', ludo: 'Лудо', neon: 'Түнкү', garden: 'Бак' },
    skinN: { shadow: 'Кара', classic: 'Классика', desert: 'Чөл', silk: 'Жибек жолу', ikat: 'Атлас', gold: 'Алтын', snow: 'Карлуу', sultan: 'Султан' },
    dieN: { shadow: 'Кара', classic: 'Ак сөөк', wood: 'Жыгач', ruby: 'Рубин', gold: 'Алтын', crystal: 'Хрусталь' },
    boostAbout: 'Запастагы ар бир кайра ыргытуу кийинки оюнда ийгиликсиз сөөктү бир жолу кайра ыргытууга мүмкүндүк берет.', boostN: '{n} кайра ыргытуу', vipPerkD: 'Ар оюнда 1 акысыз кайра ыргытуу',
    packT: '👑 Султан кербени', packD: 'Султан төөлөрү + 5 кайра ыргытуу + 200 алмаз',
    rulesList: [
      ['🎯', 'Максат', '4 төөңүздү чөл жолу менен айландырып, ортодогу 🕌 кербен-сарайга биринчи киргизиңиз.'],
      ['🎲', 'Сөөк', 'Кезегиңизде сөөк ыргытып, жүрө турган төөнү тандаңыз. Базадан чыгуу үчүн 6 керек. 6 түшсө — дагы ыргытасыз.'],
      ['⚔️', 'Уруу', 'Атаандаштын төөсү турган клеткага так түшсөңүз, ал базага кайтат жана сиз дагы ыргытасыз.'],
      ['🌴', 'Коопсуз', '🌴 Оазистер жана баштоо клеткалары коопсуз. Өз жолундагы төө да коопсуз.'],
      ['🏁', 'Кербен-сарай', 'Так сан менен гана кирүүгө болот. Кирген ар бир төө үчүн дагы бир ыргытуу.'],
      ['⏱', 'Убакыт', 'Ыргытууга 15, жүрүүгө 20 секунд. Убакыт бүтсө — автоматтык. Катары менен эки жолу өткөрсөңүз, авто режим күйөт.'],
    ],
  },
  tg: {
    name: 'Ludo 2', tag: 'Шутуронатонро аввалин шуда ба корвонсарой расонед', skins: 'Шутурон', dice: 'Мӯҳра',
    roll: '🎲 Партофтани мӯҳра', reroll: '🎲 Аз нав партофтан ({n})', pickCamel: 'Шутуреро, ки мегузарад, пахш кунед', needSix: 'Барои баровардани шутур 6 лозим аст', home: 'Корвонсарой', homeN: '🏁 {n}/4',
    evRoll: '{p}: 🎲 {d}', evCapture: '⚔️ {p} шутури {v}-ро ба база баргардонд!', evHome: '🏁 Шутури {p} ба корвонсарой расид!', evNoMove: '{p}: роҳ нест', evThree6: '{p}: се бор 6 — навбат гузашт', evAgain: '🎲 Боз мепартоед!', capturedYou: '😱 {p} шутури шуморо ба база баргардонд',
    tapDie: 'Навбати шумо — мӯҳраро пахш кунед 🎲', autoGo: '⚡ Ягона гашт — худаш мегузарад', boards: 'Мизҳо', boardT: "Намуди миз", boardN: { classic: 'Биёбон', ludo: 'Лудо', neon: 'Шабона', garden: 'Боғ' },
    skinN: { shadow: 'Сиёҳ', classic: 'Классикӣ', desert: 'Биёбон', silk: 'Роҳи абрешим', ikat: 'Атлас', gold: 'Тилло', snow: 'Барфӣ', sultan: 'Султон' },
    dieN: { shadow: 'Сиёҳ', classic: 'Мӯҳраи сафед', wood: 'Чӯбин', ruby: 'Лаъл', gold: 'Тилло', crystal: 'Булӯр' },
    boostAbout: 'Ҳар аз нав партофтани захиравӣ дар бозии навбатӣ имкон медиҳад мӯҳраи бадро як бор аз нав партоед.', boostN: '{n} аз нав партофтан', vipPerkD: 'Дар ҳар бозӣ 1 аз нав партофтани ройгон',
    packT: '👑 Корвони султон', packD: 'Шутурони султон + 5 аз нав партофтан + 200 алмос',
    rulesList: [
      ['🎯', 'Мақсад', '4 шутуратонро аз роҳи биёбон гузаронда, аввалин шуда ба 🕌 корвонсарой дар марказ дароред.'],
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

// tanlangan stol: server profilida saqlanadi (cvUse), har kim o'zi uchun tanlaydi
const boardOf = (C) => (BOARDS.includes(C.S.me?.caravan?.board) ? C.S.me.caravan.board : 'classic');
const miniBoard = (id) => (layoutOf(id) === 'ludo' ? `<span class="cvmini ludo ${id}">${ludoSvg(SEAT_COL, [0, 1, 2, 3])}</span>` : `<span class="cvmini ${id}"><i></i><b>🕌</b></span>`);
const boardPick = (api) => `<div class="cvboards">${BOARDS.map((id) => `<button class="${boardOf(api.C) === id ? 'on' : ''}" data-cv="board" data-id="${id}">${miniBoard(id)}<span>${api.T('boardN.' + id)}</span></button>`).join('')}</div>`;

// Tuya karvonsaroyga yetganda: oddiy o'yinchiga — kichik uchqunlar, VIP — portlash/salut (≈0.9 s)
function burst(api, p, ci) {
  const layer = document.querySelector('.cvfx');
  if (!layer) return;
  const [r, c] = posRC(p.seat, HOME, ci, layoutOf(boardOf(api.C)));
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

// Tuya katakma-katak yuradi; VIP o'yinchining orqasida iz (tutun) qoladi
const walks = new Map(); // "o'yinchi-tuya" -> { at: hozir ko'rsatiladigan qadam, hold?: urilgan tuya kutyapti }
function puff(api, p, pos, ci) {
  const layer = document.querySelector('.cvfx');
  if (!layer) return;
  const [r, c] = posRC(p.seat, pos, ci, layoutOf(boardOf(api.C)));
  const el = document.createElement('i');
  el.className = `cvpuff tr-${p.skin}`;
  el.style.cssText = `--r:${r};--c:${c};--sc:${SEAT_COL[p.seat]}`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), SMOKE_MS);
}
function walk(api, g, e) {
  const p = g.players[e.p], key = `${e.p}-${e.c}`;
  const path = e.from < 0 ? [0] : Array.from({ length: e.to - e.from }, (_, i) => e.from + 1 + i);
  const w = { at: e.from };
  walks.get(key)?.stop?.();
  walks.set(key, w);
  // urilgan tuya yurayotgan tuya yetib kelguncha joyida turadi
  let vk = null;
  if (e.cap) {
    const v = g.players[e.cap.p];
    const abs = (START[p.seat] + e.to) % TRACK;
    vk = `${e.cap.p}-${e.cap.c}`;
    walks.get(vk)?.stop?.();
    walks.set(vk, { at: (abs - START[v.seat] + TRACK) % TRACK });
  }
  const end = () => { if (walks.get(key) === w) walks.delete(key); if (vk) walks.delete(vk); if (e.to >= HOME && !w.stopped) burst(api, p, e.c); };
  const step = () => {
    if (!path.length) { end(); return api.C.render(); }
    if (p.vip && w.at >= 0) puff(api, p, w.at, e.c);
    w.at = path.shift();
    api.C.sfx('step');
    api.C.render();
    w.timer = setTimeout(step, STEP_MS);
  };
  w.stop = () => { clearTimeout(w.timer); w.stopped = true; end(); };
  step();
}

const game = makeGame({
  key: 'caravan', prefix: 'cv', attr: 'cv', emoji: '🐪', maxN: 4, L, loseIcon: '🏜️', boostKey: 'reroll', boostIcon: '🎲', packId: 'caravan_sultan',
  reactions: ['👍', '😂', '😮', '😡', '🔥', '🐪'],
  kinds: [
    { kind: 'board', plural: 'boards', tab: 'boards', preview: (api, id) => miniBoard(id) },
    { kind: 'skin', plural: 'skins', tab: 'skins', preview: (api, id) => camelHtml(0, id, 'big') + camelHtml(3, id, 'big') },
    { kind: 'die', plural: 'dice', tab: 'dice', preview: (api, id) => dieHtml(5, id, 'mini') },
  ],
  heroHtml: (api) => `<div class="cvhero">${camelHtml(0, api.C.S.me?.caravan?.skin || 'classic', 'big')}${camelHtml(1, api.C.S.me?.caravan?.skin || 'classic', 'big')}${camelHtml(3, api.C.S.me?.caravan?.skin || 'classic', 'big')}<span class="cvmosque">🕌</span>${dieHtml(6, api.C.S.me?.caravan?.die || 'classic', 'mini')}</div>`,
  homeExtra: (api) => `<div class="setrow"><span>${api.T('boardT')}</span></div>${boardPick(api)}`,
  menuExtra: (api) => boardPick(api),
  rulesDemo: (api) => `<div class="dkrulesdemo">${dieHtml(6, api.C.S.me?.caravan?.die || 'classic', 'mini')}<span>→</span>${camelHtml(0, 'classic', 'big')}<span>→</span><span style="font-size:30px">🌴</span><span>→</span><span style="font-size:30px">🕌</span></div>`,
  packPreview: () => camelHtml(2, 'sultan', 'big'),
  resultTag: (api, p) => `<span class="muted" style="font-size:12px">🏁 ${p.home}/4</span>`,
  onGame(api, g, events) {
    const { C, T, st } = api;
    const s = st(), me = g.me;
    const nm = (i) => (i === me && !g.spectator ? T('you') : C.esc(g.players[i]?.name || '?'));
    for (const e of events) {
      if (e.k === 'roll') { C.sfx('dice'); (s.lastBy ||= {})[e.p] = e.d; s.rolled = { d: e.d, at: Date.now(), p: e.p }; (s.recBy ||= {})[e.p] = { d: e.d, at: Date.now() }; spinTicks(api); }
      else if (e.k === 'move') walk(api, g, e);
      else if (e.k === 'capture') { C.sfx('boom'); if (e.victim === me) { s.pin = ['bad', T('capturedYou', { p: nm(e.p) })]; C.notify('warning'); } else s.pin = ['good', T('evCapture', { p: nm(e.p), v: nm(e.victim) })]; }
      else if (e.k === 'home') { C.sfx('win'); s.pin = ['good', T('evHome', { p: nm(e.p) })]; }
      else if (e.k === 'three6') setTimeout(() => { s.pin = ['bad', T('evThree6', { p: nm(e.p) })]; C.render(); }, SPIN_MS);
      else if (e.k === 'again' && e.p === me) s.pin = ['good', T('evAgain')];
      else if (e.k === 'over') C.sfx(e.winner === me ? 'win' : 'lose');
    }
  },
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
    const board = boardOf(C), lay = layoutOf(board), ludo = lay === 'ludo';
    const scene = C.S.me?.scenes?.caravan || 'classic';
    const dieOf = (i) => (i === me ? C.S.me?.caravan?.die : g.players[i]?.die) || 'classic';
    // maydon kataklari
    const cells = [];
    if (ludo) cells.push(ludoSvg(SEAT_COL, g.players.map((p) => p.seat), ['snow', 'newyear'].includes(scene)), '<i class="cvhome">🕌</i>');
    else {
    for (let i = 0; i < TRACK; i++) {
      const [r, c] = cellRC(i);
      const st0 = START.indexOf(i);
      const seatUsed = st0 >= 0 && g.players.some((p) => p.seat === st0);
      cells.push(`<i class="cvc ${OASES.includes(i) ? 'oasis' : ''} ${seatUsed ? 'start' : ''}" style="grid-row:${r + 1};grid-column:${c + 1};${seatUsed ? `--sc:${SEAT_COL[st0]}` : ''}">${OASES.includes(i) ? '🌴' : ''}</i>`);
    }
    for (const p of g.players) for (let k = 0; k < 4; k++) { const [r, c] = laneRC(p.seat, k); cells.push(`<i class="cvc lane" style="grid-row:${r + 1};grid-column:${c + 1};--sc:${SEAT_COL[p.seat]}"></i>`); }
    for (const p of g.players) { const [r, c] = baseRC(p.seat, 0); cells.push(`<i class="cvbase" style="grid-row:${r + 1} / span 2;grid-column:${c + 1} / span 2;--sc:${SEAT_COL[p.seat]}"></i>`); }
    cells.push(`<i class="cvhome" style="grid-row:6;grid-column:6">🕌</i>`);
    }
    // tuyalar (bir katakda bir nechta bo'lsa — biroz suriladi)
    const occupancy = {};
    const camels = [];
    g.players.forEach((p, pi) => p.camels.forEach((real, ci) => {
      const w = walks.get(`${pi}-${ci}`);
      const pos = w ? w.at : real; // yurayotgan bo'lsa — oraliq katak
      const [r, c] = posRC(p.seat, pos, ci, lay);
      const key = `${r},${c}`;
      const k = (occupancy[key] = (occupancy[key] || 0) + 1) - 1;
      const movable = pi === me && myTurn && g.phase === 'move' && !g.autoMove && g.movable.includes(ci);
      const skin = pi === me ? (C.S.me?.caravan?.skin || p.skin || 'classic') : (p.skin || 'classic');
      camels.push(camelHtml(p.seat, skin, `tok ${movable ? 'mv' : ''} ${pos >= HOME ? 'athome' : ''} ${w ? 'walk' : ''} ${ludo ? 'pin' : ''} ${p.out ? 'gone' : ''}`,
        movable ? `data-cv="move" data-c="${ci}"` : '', `--r:${r};--c:${c};--o:${k}`));
    }));
    // yura oladigan tuyalar uchun borish joyi (raqam bilan) ko'rsatiladi
    if (myTurn && g.phase === 'move' && g.die && !g.autoMove) {
      const P0 = g.players[me];
      for (const ci of g.movable) {
        const from = P0.camels[ci];
        const to = from < 0 ? 0 : from + g.die;
        const [r, c] = posRC(P0.seat, to, ci, lay);
        camels.push(`<i class="cvdest" style="--r:${r};--c:${c};--sc:${SEAT_COL[P0.seat]}">${from < 0 ? '↗' : '+' + g.die}</i>`);
      }
    }
    const card = (p, i) => `<div class="cvpl ${i === shownCur ? 'cur' : ''} ${p.out ? 'dead' : ''}" style="--sc:${SEAT_COL[p.seat]}"><div class="avring ${i === shownCur ? 'on' : ''}">${C.avatar(i === me && !g.spectator ? { name: C.S.me.name, photo_url: C.S.me.photo_url, vip: C.S.me.vip } : p, 30)}</div><div class="grow" style="min-width:0"><b>${C.esc(i === me && !g.spectator ? T('you') : p.name)}</b><span>${T('homeN', { n: p.home })}${p.auto ? ' · ' + T('auto') : ''}</span></div></div>`;
    // Zar: bosilganda aylanadi (yuzlari almashib turadi) va tushgan son bilan to'xtaydi.
    // Natija tashlagan o'yinchi yonida ~1.5 s ko'rinib turadi (navbat o'tib ketsa ham), boshqalarning zari qimirlamaydi.
    const spinFace = 1 + (Math.floor(now / 75) % 6);
    const canRoll = g.cur === me && g.phase === 'roll' && !tapSpin;
    const idleI = g.phase === 'roll' ? g.cur : g.lastRoll?.p ?? g.cur;
    const corner = (seat) => {
      const i = g.players.findIndex((p) => p.seat === seat);
      if (i < 0) return '<div class="cvcor"></div>';
      let inner = '';
      const rec = recOf(i), recSpin = rec && now - rec.at < SPIN_MS;
      const mineSpin = i === me && tapSpin;
      const live = canRoll && i === me && !hold;
      if (mineSpin) inner = dieHtml(spinFace, dieOf(i), 'mid tumble');
      else if (rec && !live) inner = dieHtml(recSpin ? spinFace : rec.d, dieOf(i), `mid ${recSpin ? 'tumble' : 'land'}`);
      else if (live) inner = dieHtml(s.lastBy?.[me] || 6, dieOf(i), 'mid');
      else if (!rec && !hold && i === idleI) inner = dieHtml(g.lastRoll?.p === i ? g.lastRoll.d : (s.lastBy?.[i] || 6), dieOf(i), 'mid idle');
      return `<div class="cvcor s${seat}">${card(g.players[i], i)}<div class="cvslot ${live ? 'live' : ''} ${i === me ? 'mine' : ''}" ${live ? 'data-cv="roll"' : ''}>${inner}${live ? '<em class="cvtap">👆</em>' : ''}</div></div>`;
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
      <div class="cvboardwrap"><div class="cvboard ${lay} ${board}" data-k="${board}">${cells.join('')}<div class="cvfx" data-keep></div>${camels.join('')}</div></div>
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
export const vipCaravanPreview = () => `${camelHtml(3, 'shadow', 'big')}${camelHtml(0, 'gold', 'big')}${camelHtml(1, 'snow', 'big')}${dieHtml(6, 'shadow', 'mini')}${dieHtml(6, 'gold', 'mini')}${dieHtml(5, 'crystal', 'mini')}`;
