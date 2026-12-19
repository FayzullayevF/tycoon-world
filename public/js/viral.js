// Tekin reklama uchun ilova ichidagi "virus" funksiyalar:
//  1) G'alaba / rekorddan keyin "Story'ga joylash" (Telegram shareToStory)
//  2) O'yinlar ro'yxatida "Do'stingni chaqir — ikkalangizga +100 💎" banneri
//  3) "Bosh ekranga qo'shish" taklifi (Telegram addToHomeScreen)
let C;
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* */ } } };

const D = {
  uz: {
    story: "📸 Story'ga joylash", send: "📤 Do'stlarga yuborish",
    score: "{e} {g}da {v} ochko to'pladim! Rekordimni yengib ko'r 👇", win: "🏆 {g}da g'alaba qozondim! Meni yenga olasanmi? 👇",
    play: "O'ynash", inv: "🎁 Do'stingni chaqir", invSub: 'Ikkalangizga +{n} 💎 · Taklif qilganlar: {r}', invBtn: 'Chaqirish',
    home: "📲 Bosh ekranga qo'shish", homeSub: "Tycoon World bir bosishda ochiladi", homeBtn: "Qo'shish", homeOk: "✅ Bosh ekranga qo'shildi!",
  },
  ru: {
    story: '📸 Выложить в Story', send: '📤 Отправить друзьям',
    score: '{e} Набрал {v} очков в {g}! Побей мой рекорд 👇', win: '🏆 Я победил в {g}! Сможешь обыграть меня? 👇',
    play: 'Играть', inv: '🎁 Пригласи друга', invSub: 'Вам обоим +{n} 💎 · Приглашено: {r}', invBtn: 'Позвать',
    home: '📲 Добавить на главный экран', homeSub: 'Tycoon World будет открываться в одно касание', homeBtn: 'Добавить', homeOk: '✅ Добавлено на главный экран!',
  },
  en: {
    story: '📸 Post to Story', send: '📤 Send to friends',
    score: '{e} I scored {v} in {g}! Beat my record 👇', win: '🏆 I won in {g}! Can you beat me? 👇',
    play: 'Play', inv: '🎁 Invite a friend', invSub: '+{n} 💎 for both of you · Invited: {r}', invBtn: 'Invite',
    home: '📲 Add to Home Screen', homeSub: 'Open Tycoon World with one tap', homeBtn: 'Add', homeOk: '✅ Added to Home Screen!',
  },
  kk: {
    story: '📸 Story-ге салу', send: '📤 Достарға жіберу',
    score: '{e} {g} ойынында {v} ұпай жинадым! Рекордымды жеңіп көр 👇', win: '🏆 {g} ойынында жеңдім! Мені жеңе аласың ба? 👇',
    play: 'Ойнау', inv: '🎁 Досыңды шақыр', invSub: 'Екеуіңізге +{n} 💎 · Шақырылды: {r}', invBtn: 'Шақыру',
    home: '📲 Басты экранға қосу', homeSub: 'Tycoon World бір басумен ашылады', homeBtn: 'Қосу', homeOk: '✅ Басты экранға қосылды!',
  },
  ky: {
    story: '📸 Story-ге жайгаштыруу', send: '📤 Досторго жөнөтүү',
    score: '{e} {g} оюнунда {v} упай топтодум! Рекордумду жеңип көр 👇', win: '🏆 {g} оюнунда жеңдим! Мени жеңе аласыңбы? 👇',
    play: 'Ойноо', inv: '🎁 Досуңду чакыр', invSub: 'Экөөңүзгө +{n} 💎 · Чакырылды: {r}', invBtn: 'Чакыруу',
    home: '📲 Башкы экранга кошуу', homeSub: 'Tycoon World бир басуу менен ачылат', homeBtn: 'Кошуу', homeOk: '✅ Башкы экранга кошулду!',
  },
  tg: {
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
  caravan: { e: '🐪', img: 'caravan', n: { uz: 'Karvon', ru: 'Караван', en: 'Caravan', kk: 'Керуен', ky: 'Кербен', tg: 'Корвон' } },
};

const lang = () => (D[C?.getLang?.()] ? C.getLang() : 'uz');
function T(key, vars) {
  let s = D[lang()][key] ?? D.uz[key] ?? key;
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
export function launcherBanners() {
  const me = C.S.me;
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
