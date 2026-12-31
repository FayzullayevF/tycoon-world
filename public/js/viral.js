import { GI } from './price.js';
// Tekin reklama uchun ilova ichidagi "virus" funksiyalar:
//  1) G'alaba / rekorddan keyin "Story'ga joylash" (Telegram shareToStory)
//  2) O'yinlar ro'yxatida "Do'stingni chaqir — ikkalangizga +100 💎" banneri
//  3) "Bosh ekranga qo'shish" taklifi (Telegram addToHomeScreen)
let C;
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* */ } } };

const D = {
  uz: {
    nyT: 'Yangi yil muborak! 🎄', nyS: "2027-yil omad, quvonch va katta g'alabalar olib kelsin! Sovg'angiz hisobingizga tushdi:", nyBtn: "🎮 O'ynashni boshlash", nyW: "2027-da har kuni shu yerda kutamiz 🥂",
    wT: 'Xush kelibsiz, {name}! 👋', wS: "Birinchi o'yiningiz uchun sizni sovg'a kutyapti", wGift: "+{n} 💎 sovg'a", wPick: "Bittasini bosing — raqib darhol topiladi:", wAll: "Hamma o'yinlar", wLater: 'Keyinroq',
    fbT: "Birinchi o'yin — +{n} 💎", fbS: "Bittasini tanlang, bir necha daqiqada tugaydi", fgT: 'Tabriklaymiz! 🎉', fgS: "Birinchi o'yiningiz uchun sovg'a hisobingizga tushdi", fgBtn: "Yana o'ynash", fgOk: 'Rahmat!',
    qQuiz: 'Viktorina', qQuizS: '≈2 daq · bilim', qDurak: 'Durak', qDurakS: '≈4 daq · klassika', qLudo: 'Ludo', qLudoS: "≈8 daq · omad", qCk: 'Shashka', qCkS: '≈5 daq · aql', qNow: '⚡ Darhol',
    liveOn: "{n} onlayn", liveGames: "{n} o'yin ketyapti", liveToday: "bugun {n} o'yin",
    grT: "Guruhimizga qo'shiling!", grD: "Guruhda o'ynash qulayroq: /game yozasiz, o'yinni tanlaysiz va raqib shu yerning o'zida topiladi.", grGo: "Guruhga kirish", grLater: "Keyinroq",
    story: "📸 Story'ga joylash", send: "📤 Do'stlarga yuborish",
    score: "{e} {g}da {v} ochko to'pladim! Rekordimni yengib ko'r 👇", win: "🏆 {g}da g'alaba qozondim! Meni yenga olasanmi? 👇",
    play: "O'ynash", inv: "🎁 Do'stingni chaqir", invSub: 'Ikkalangizga +{n} 💎 · Taklif qilganlar: {r}', invBtn: 'Chaqirish',
    home: "📲 Bosh ekranga qo'shish", homeSub: "Tycoon World bir bosishda ochiladi", homeBtn: "Qo'shish", homeOk: "✅ Bosh ekranga qo'shildi!",
  },
  ru: {
    nyT: 'С Новым годом! 🎄', nyS: 'Пусть 2027-й принесёт удачу, радость и большие победы! Подарок уже на вашем счёте:', nyBtn: '🎮 Начать играть', nyW: 'Ждём вас здесь каждый день в 2027-м 🥂',
    wT: 'Добро пожаловать, {name}! 👋', wS: 'За первую игру вас ждёт подарок', wGift: '+{n} 💎 в подарок', wPick: 'Нажмите на любую — соперник найдётся сразу:', wAll: 'Все игры', wLater: 'Позже',
    fbT: 'Первая игра — +{n} 💎', fbS: 'Выберите любую, займёт пару минут', fgT: 'Поздравляем! 🎉', fgS: 'Подарок за первую игру уже на вашем счёте', fgBtn: 'Сыграть ещё', fgOk: 'Спасибо!',
    qQuiz: 'Викторина', qQuizS: '≈2 мин · знания', qDurak: 'Дурак', qDurakS: '≈4 мин · классика', qLudo: 'Лудо', qLudoS: '≈8 мин · удача', qCk: 'Шашки', qCkS: '≈5 мин · ум', qNow: '⚡ Сразу',
    liveOn: "{n} онлайн", liveGames: "идёт игр: {n}", liveToday: "сегодня игр: {n}",
    grT: "Вступайте в нашу группу!", grD: "В группе играть удобнее: пишете /game, выбираете игру, и соперник находится прямо там.", grGo: "Вступить в группу", grLater: "Позже",
    story: '📸 Выложить в Story', send: '📤 Отправить друзьям',
    score: '{e} Набрал {v} очков в {g}! Побей мой рекорд 👇', win: '🏆 Я победил в {g}! Сможешь обыграть меня? 👇',
    play: 'Играть', inv: '🎁 Пригласи друга', invSub: 'Вам обоим +{n} 💎 · Приглашено: {r}', invBtn: 'Позвать',
    home: '📲 Добавить на главный экран', homeSub: 'Tycoon World будет открываться в одно касание', homeBtn: 'Добавить', homeOk: '✅ Добавлено на главный экран!',
  },
  en: {
    nyT: 'Happy New Year! 🎄', nyS: 'May 2027 bring luck, joy and big wins! Your gift is already in your balance:', nyBtn: '🎮 Start playing', nyW: "We'll be waiting for you here every day in 2027 🥂",
    wT: 'Welcome, {name}! 👋', wS: 'A gift is waiting for your first game', wGift: '+{n} 💎 gift', wPick: 'Tap any one — an opponent is found instantly:', wAll: 'All games', wLater: 'Later',
    fbT: 'First game — +{n} 💎', fbS: 'Pick one, it only takes a few minutes', fgT: 'Congratulations! 🎉', fgS: 'Your first-game gift is already in your balance', fgBtn: 'Play again', fgOk: 'Thanks!',
    qQuiz: 'Quiz', qQuizS: '≈2 min · knowledge', qDurak: 'Durak', qDurakS: '≈4 min · classic', qLudo: 'Ludo', qLudoS: '≈8 min · luck', qCk: 'Checkers', qCkS: '≈5 min · brains', qNow: '⚡ Instantly',
    liveOn: "{n} online", liveGames: "{n} games on now", liveToday: "{n} games today",
    grT: "Join our group!", grD: "Playing in the group is easier: type /game, pick a game, and find opponents right there.", grGo: "Join the group", grLater: "Later",
    story: '📸 Post to Story', send: '📤 Send to friends',
    score: '{e} I scored {v} in {g}! Beat my record 👇', win: '🏆 I won in {g}! Can you beat me? 👇',
    play: 'Play', inv: '🎁 Invite a friend', invSub: '+{n} 💎 for both of you · Invited: {r}', invBtn: 'Invite',
    home: '📲 Add to Home Screen', homeSub: 'Open Tycoon World with one tap', homeBtn: 'Add', homeOk: '✅ Added to Home Screen!',
  },
  kk: {
    liveOn: "{n} онлайн", liveGames: "қазір {n} ойын", liveToday: "бүгін {n} ойын",
    grT: "Тобымызға қосылыңыз!", grD: "Топта ойнау ыңғайлырақ: /game деп жазып, ойынды таңдайсыз, қарсылас сол жерде табылады.", grGo: "Топқа кіру", grLater: "Кейінірек",
    story: '📸 Story-ге салу', send: '📤 Достарға жіберу',
    score: '{e} {g} ойынында {v} ұпай жинадым! Рекордымды жеңіп көр 👇', win: '🏆 {g} ойынында жеңдім! Мені жеңе аласың ба? 👇',
    play: 'Ойнау', inv: '🎁 Досыңды шақыр', invSub: 'Екеуіңізге +{n} 💎 · Шақырылды: {r}', invBtn: 'Шақыру',
    home: '📲 Басты экранға қосу', homeSub: 'Tycoon World бір басумен ашылады', homeBtn: 'Қосу', homeOk: '✅ Басты экранға қосылды!',
  },
  ky: {
    liveOn: "{n} онлайн", liveGames: "азыр {n} оюн", liveToday: "бүгүн {n} оюн",
    grT: "Тобубузга кошулуңуз!", grD: "Топто ойноо ыңгайлуураак: /game деп жазып, оюнду тандайсыз, атаандаш ошол жерден табылат.", grGo: "Топко кирүү", grLater: "Кийинчерээк",
    story: '📸 Story-ге жайгаштыруу', send: '📤 Досторго жөнөтүү',
    score: '{e} {g} оюнунда {v} упай топтодум! Рекордумду жеңип көр 👇', win: '🏆 {g} оюнунда жеңдим! Мени жеңе аласыңбы? 👇',
    play: 'Ойноо', inv: '🎁 Досуңду чакыр', invSub: 'Экөөңүзгө +{n} 💎 · Чакырылды: {r}', invBtn: 'Чакыруу',
    home: '📲 Башкы экранга кошуу', homeSub: 'Tycoon World бир басуу менен ачылат', homeBtn: 'Кошуу', homeOk: '✅ Башкы экранга кошулду!',
  },
  tg: {
    liveOn: "{n} онлайн", liveGames: "ҳозир {n} бозӣ", liveToday: "имрӯз {n} бозӣ",
    grT: "Ба гурӯҳи мо ҳамроҳ шавед!", grD: "Дар гурӯҳ бозӣ кардан қулайтар аст: /game нависед, бозиро интихоб кунед ва рақиб ҳамон ҷо ёфт мешавад.", grGo: "Ба гурӯҳ даромадан", grLater: "Баъдтар",
    story: '📸 Ба Story гузоштан', send: '📤 Ба дӯстон фиристодан',
    score: '{e} Дар {g} {v} хол ҷамъ кардам! Рекорди маро шикан 👇', win: '🏆 Дар {g} ғалаба кардам! Маро мағлуб карда метавонӣ? 👇',
    play: 'Бозӣ', inv: '🎁 Дӯстатро даъват кун', invSub: 'Ба ҳардуи шумо +{n} 💎 · Даъват шуд: {r}', invBtn: 'Даъват',
    home: '📲 Ба экрани асосӣ илова кардан', homeSub: 'Tycoon World бо як зер кушода мешавад', homeBtn: 'Илова', homeOk: '✅ Ба экрани асосӣ илова шуд!',
  },
};
// O'yin nomlari (story matni uchun) va story rasmi
const GAMES = {
  tycoon: { e: '🏙', img: 'tycoon', n: { uz: 'Tycoon World', ru: 'Tycoon World', en: 'Tycoon World' } },
  match: { e: '🐼', img: 'match', n: { uz: 'Animal Match', ru: 'Animal Match', en: 'Animal Match' } },
  g2048: { e: '🔢', img: 'g2048', n: { uz: '2048', ru: '2048', en: '2048' } },
  sudoku: { e: '🧩', img: 'sudoku', n: { uz: 'Sudoku', ru: 'Судоку', en: 'Sudoku', kk: 'Судоку', ky: 'Судоку', tg: 'Судоку' } },
  blast: { e: '🧱', img: 'blast', n: { uz: 'Blok Master', ru: 'Блок Мастер', en: 'Block Master', kk: 'Блок Мастер', ky: 'Блок Мастер', tg: 'Блок Мастер' } },
  durak: { e: '🃏', img: 'durak', n: { uz: 'Durak', ru: 'Дурак', en: 'Durak', kk: 'Дурак', ky: 'Дурак', tg: 'Дурак' } },
  sea: { e: '⚓', img: 'sea', n: { uz: 'Dengiz Jangi+', ru: 'Морской бой+', en: 'Sea Battle+', kk: 'Теңіз шайқасы+', ky: 'Деңиз согушу+', tg: 'Ҷанги баҳрӣ+' } },
  boom: { e: '💣', img: 'boom', n: { uz: 'Portla!', ru: 'Взрыв!', en: 'Boom!', kk: 'Жарылыс!', ky: 'Жарылуу!', tg: 'Таркиш!' } },
  caravan: { e: '🐪', img: 'caravan', n: { uz: 'Ludo 2', ru: 'Ludo 2', en: 'Ludo 2', kk: 'Ludo 2', ky: 'Ludo 2', tg: 'Ludo 2' } },
};

const lang = () => (D[C?.getLang?.()] ? C.getLang() : 'uz');
function T(key, vars) {
  let s = D[lang()][key] ?? (['kk', 'ky', 'tg'].includes(lang()) ? D.ru[key] : undefined) ?? D.uz[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}
const W = () => window.Telegram?.WebApp;
const canStory = () => { const tg = W(); return !!(tg?.shareToStory && tg.isVersionAtLeast?.('7.8') && tg.initData) || /[?&]story=1/.test(location.search); };
const canHome = () => { const tg = W(); return !!(tg?.addToHomeScreen && tg.isVersionAtLeast?.('8.0') && tg.initData); };

export function init(ctx) {
  C = ctx;
  const tg = W();
  C.S.homeMissed = /[?&]home=1/.test(location.search);
  if (canHome()) {
    try {
      tg.checkHomeScreenStatus?.((status) => { C.S.homeMissed = status === 'missed'; C.render(); });
      tg.onEvent?.('homeScreenAdded', () => { C.S.homeMissed = false; ls.set('tw_home_hide', '1'); C.toast(T('homeOk')); C.notify?.('success'); C.render(); });
    } catch { /* eski Telegram */ }
  }
}

// G'alaba/rekord ekranidagi tugma. kind: 'score' (v = ochko) yoki 'win'
export function storyBtn(game, kind, v = '') {
  return `<button class="btn story-btn" data-act="story" data-sg="${game}" data-sk="${kind}" data-sv="${v}">${canStory() ? T('story') : T('send')}</button>`;
}

export function story(d) {
  const g = GAMES[d.sg] || GAMES.tycoon, L = lang();
  const name = g.n[L] || g.n.ru || g.n.en;
  const link = C.shareLink(`ref_${C.S.me.id}`);
  const head = d.sk === "score" ? T("score", { e: g.e, g: name, v: C.fmt(Number(d.sv) || 0) }) : T('win', { g: name });
  C.haptic?.('medium');
  const tg = W();
  if (canStory() && tg?.shareToStory) {
    const il = L === 'uz' ? 'uz' : L === 'en' ? 'en' : 'ru';
    const media = `${location.origin}/img/story/${il}_${g.img}.jpg?v=1`;
    const opts = { text: `${head}\n${link}`.slice(0, 200) };
    if (tg.initDataUnsafe?.user?.is_premium) opts.widget_link = { url: link, name: `${g.e} ${T('play')}` };
    try { tg.shareToStory(media, opts); return; } catch { /* pastdagi zaxira yo'l */ }
  }
  C.shareRich('invite', '', link, head);
}

// O'yinlar ro'yxatining tepasidagi bannerlar
// O'yinlar ro'yxati tepasida: haqiqiy raqamlar, server har daqiqada yuboradi
export function liveChips() {
  const v = C.S.live;
  if (!v) return '<div class="livechips"></div>';
  return `<div class="livechips"><span><i class="ldot"></i>${T('liveOn', { n: C.fmt(v.online) })}</span><span>🎲 ${T('liveGames', { n: C.fmt(v.games) })}</span>${v.today ? `<span>🏁 ${T('liveToday', { n: C.fmt(v.today) })}</span>` : ''}</div>`;
}
export const groupModal = () => `<div style="font-size:44px;text-align:center">👥</div><b style="font-size:20px;text-align:center">${T('grT')}</b>
  <div class="muted" style="text-align:center;font-size:14px;line-height:1.45">${T('grD')}</div>
  <button class="btn gold" data-act="groupGo">${T('grGo')}</button><button class="btn ghost" data-act="closeModal">${T('grLater')}</button>`;

// ---- Birinchi o'yin: yangi kelgan odam albatta bitta o'yin o'ynab ko'rsin ----
const QUICK = [
  { g: 'quiz', e: '❓', n: 'qQuiz', s: 'qQuizS', c: '#7C5CFF' },
  { g: 'durak', e: '🃏', n: 'qDurak', s: 'qDurakS', c: '#E5484D' },
  { g: 'caravan', e: '🎲', n: 'qLudo', s: 'qLudoS', c: '#2FB34A' },
  { g: 'checkers', e: '⚫', n: 'qCk', s: 'qCkS', c: '#F5B942' },
];
const qtile = (q) => `<button class="qtile" style="--qc:${q.c}" data-act="quickStart" data-game="${q.g}"><span class="qe">${q.e}</span><b>${T(q.n)}</b><small>${T(q.s)}</small><em>${T('qNow')}</em></button>`;
export const firstTodo = () => C.S.me?.firstGame === 'todo';
export function welcomeModal() {
  const me = C.S.me, n = me.firstGiftN || 100;
  return `<div class="wlc">
    <div class="wlc-top"><i class="wlc-rays"></i><span class="wlc-gift">🎁</span><span class="wlc-chip">${T('wGift', { n }).replace('💎', GI)}</span></div>
    <b class="wlc-t">${T('wT', { name: C.esc((me.name || '').split(' ')[0]) })}</b>
    <div class="wlc-s">${T('wS')}</div>
    <div class="wlc-p">${T('wPick')}</div>
    <div class="qgrid">${QUICK.map(qtile).join('')}</div>
    <div class="row" style="gap:8px;margin-top:4px"><button class="btn ghost sm grow" data-act="welcomeAll">🎮 ${T('wAll')}</button><button class="btn ghost sm" style="width:auto;padding:0 16px" data-act="closeModal">${T('wLater')}</button></div>
  </div>`;
}
export function nyGiftModal(n) {
  return `<div class="wlc ny">
    <div class="wlc-top ny"><i class="wlc-rays"></i><span class="ny-y">2027</span><span class="wlc-gift open">🎄</span><span class="wlc-chip big">+${n} ${GI}</span>${'<s></s>'.repeat(14)}</div>
    <b class="wlc-t">${T('nyT')}</b><div class="wlc-s">${T('nyS')} <b style="color:#FFD66B">+${n}</b></div>
    <div class="muted" style="font-size:12.5px">${T('nyW')}</div>
    <button class="btn gold" data-act="welcomeAll">${T('nyBtn')}</button>
  </div>`;
}
export function firstGiftModal(n) {
  return `<div class="wlc fg">
    <div class="wlc-top"><i class="wlc-rays"></i><span class="wlc-gift open">💎</span><span class="wlc-chip big">+${n} ${GI}</span>${'<s></s>'.repeat(14)}</div>
    <b class="wlc-t">${T('fgT')}</b><div class="wlc-s">${T('fgS')}</div>
    <button class="btn gold" data-act="welcomeAll">🎮 ${T('fgBtn')}</button><button class="btn ghost sm" data-act="closeModal">${T('fgOk')}</button>
  </div>`;
}
export function launcherBanners() {
  const me = C.S.me;
  if (firstTodo()) return `<div class="pad" style="margin-top:10px"><div class="fban"><div class="row" style="gap:10px"><span class="fban-g">🎁</span><div class="grow" style="min-width:0"><b>${T('fbT', { n: me.firstGiftN || 100 }).replace('💎', GI)}</b><span>${T('fbS')}</span></div></div><div class="qrow">${QUICK.map(qtile).join('')}</div></div></div>`;
  const inv = `<button class="invban" data-act="invite"><span class="ibg">🎁</span><div class="grow" style="text-align:left;min-width:0"><b>${T('inv').replace(/^🎁\s*/, '')}</b><span>${T('invSub', { n: C.S.refBonus || 100, r: me.refs || 0 })}</span></div><span class="ibtn">${T('invBtn')}</span></button>`;
  const home = C.S.homeMissed && ls.get('tw_home_hide') !== '1'
    ? `<div class="homeban"><button class="grow row" data-act="homeAdd" style="gap:10px;text-align:left;color:inherit;min-width:0"><span style="font-size:26px">📲</span><div class="grow" style="min-width:0"><b>${T('home').replace(/^📲\s*/, '')}</b><span>${T('homeSub')}</span></div><span class="ibtn">${T('homeBtn')}</span></button><button class="hx" data-act="homeHide" aria-label="close">✕</button></div>`
    : '';
  return `<div class="pad col" style="gap:8px;margin-top:10px">${inv}${home}</div>`;
}

export function homeAdd() {
  C.haptic?.('light');
  if (canHome()) { try { W().addToHomeScreen(); return; } catch { /* */ } }
  C.toast(T('homeSub'));
}
export function homeHide() { ls.set('tw_home_hide', '1'); C.S.homeMissed = false; C.render(); }
