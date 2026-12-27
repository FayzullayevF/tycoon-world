// Navbatli stol o'yinlari uchun umumiy klient: menyu, onlayn stollar, xona, natija, do'kon, qoidalar.
// Har bir o'yin (Portla!, Karvon) o'z o'yin stoli ko'rinishi, tarjimalari va kosmetikasi bilan ulanadi.

const COMMON = {
  uz: {
    settingsT: "O'yin sozlamalari", players: "O'yinchilar", stake: 'Stavka', free0: 'Bepul', priv: 'Maxfiy', privHint: 'Faqat kod bilan kiriladi',
    playOnline: "▶ O'ynash", playOnlineSub: 'Mos stol topiladi yoki yangisi ochiladi', friendSub: "Do'stlar uchun maxfiy stol ochiladi",
    vsBot: '🤖 Botga qarshi', easy: 'Oson', normal: "O'rtacha", hard: 'Qiyin', quick: '⚡ Tezkor 1×1', searching: 'Raqib qidirilmoqda…', cancel: 'Bekor qilish',
    tables: 'Onlayn stollar', noTables: "Hozir ochiq stol yo'q — birinchi bo'lib oching!", byCode: '🔑 Kod bilan', join: 'Kirish', join2: 'Kirish',
    shop: "Do'kon", look: "Ko'rinish", rules: 'Qoidalar', coins: 'Tangalar', freeCoins: '+500 bepul', rating: 'Reyting', wins: "G'alaba",
    room: 'Xona', roomCode: 'Xona kodi', copy: '📋 Nusxa', shareTg: '📨 Ulashish', waitFull: "{n}/{m} — stol to'lganda o'yin boshlanadi", waiting: 'Kutilmoqda…',
    addBot: 'Bot', host: 'Xona egasi', fill: "🤖 Botlar bilan to'ldirib boshlash", start: 'Boshlash', waitHost: 'Xona egasi boshlashini kuting',
    you: 'Siz', win: "G'alaba!", winSub: "Siz g'olib bo'ldingiz", lose: "Yutqazdingiz", loseSub: 'Keyingi safar omad!', placeN: '{n}-o\'rin',
    reward: 'Mukofot', ratingD: 'Reyting', stakeRes: 'Stavka', places: "O'rin", again: '🔁 Yana o\'ynash', againWait: 'Raqiblar kutilmoqda…', againReady: "Raqib yana o'ynamoqchi!",
    toMenu: 'Menyuga', resign: 'Taslim bo\'lish', resignQ: 'Rostdan taslim bo\'lasizmi?', close: 'Yopish', auto: '🤖 avto', offline: 'oflayn',
    using: 'Tanlangan', use: 'Tanlash', vipOnly: 'VIP', inStars: 'Stars', owned: 'Sizda bor', boosts: 'Kuchaytirgichlar', invN: 'Zaxirada: {n}',
    stars: '⭐ To\'plamlar', tierStd: 'Standart', tierMed: "O'rta", tierVip: 'VIP', yourTurn: 'Sizning navbatingiz!', turnOf: '{p} navbati',
    coinsNote: "🪙 Tangalar faqat o'yin uchun: sotib olinmaydi va olmosga almashmaydi. Tugasa — kuniga bir marta +500 bepul.", vipPerk: 'VIP imtiyozi',
  },
  ru: {
    settingsT: 'Настройки игры', players: 'Игроки', stake: 'Ставка', free0: 'Бесплатно', priv: 'Приватно', privHint: 'Вход только по коду',
    playOnline: '▶ Играть', playOnlineSub: 'Найдём подходящий стол или откроем новый', friendSub: 'Откроется приватный стол для друзей',
    vsBot: '🤖 Против бота', easy: 'Легко', normal: 'Средне', hard: 'Сложно', quick: '⚡ Быстрая 1×1', searching: 'Ищем соперника…', cancel: 'Отмена',
    tables: 'Онлайн-столы', noTables: 'Открытых столов нет — откройте первым!', byCode: '🔑 По коду', join: 'Войти', join2: 'Сесть',
    shop: 'Магазин', look: 'Оформление', rules: 'Правила', coins: 'Монеты', freeCoins: '+500 бесплатно', rating: 'Рейтинг', wins: 'Победы',
    room: 'Комната', roomCode: 'Код комнаты', copy: '📋 Копировать', shareTg: '📨 Поделиться', waitFull: '{n}/{m} — игра начнётся, когда стол заполнится', waiting: 'Ожидание…',
    addBot: 'Бот', host: 'Хозяин', fill: '🤖 Заполнить ботами и начать', start: 'Начать', waitHost: 'Ждём, пока хозяин начнёт',
    you: 'Вы', win: 'Победа!', winSub: 'Вы победили', lose: 'Поражение', loseSub: 'Повезёт в следующий раз!', placeN: '{n} место',
    reward: 'Награда', ratingD: 'Рейтинг', stakeRes: 'Ставка', places: 'Место', again: '🔁 Ещё раз', againWait: 'Ждём соперников…', againReady: 'Соперник хочет сыграть ещё!',
    toMenu: 'В меню', resign: 'Сдаться', resignQ: 'Точно сдаться?', close: 'Закрыть', auto: '🤖 авто', offline: 'офлайн',
    using: 'Выбрано', use: 'Выбрать', vipOnly: 'VIP', inStars: 'Stars', owned: 'Есть', boosts: 'Усилители', invN: 'В запасе: {n}',
    stars: '⭐ Наборы', tierStd: 'Стандарт', tierMed: 'Средний', tierVip: 'VIP', yourTurn: 'Ваш ход!', turnOf: 'Ход: {p}',
    coinsNote: '🪙 Монеты только для игры: их нельзя купить или обменять на алмазы. Закончились — раз в день +500 бесплатно.', vipPerk: 'Бонус VIP',
  },
  en: {
    settingsT: 'Game settings', players: 'Players', stake: 'Stake', free0: 'Free', priv: 'Private', privHint: 'Join by code only',
    playOnline: '▶ Play', playOnlineSub: "We'll find a table or open a new one", friendSub: 'A private table for friends will open',
    vsBot: '🤖 Vs bot', easy: 'Easy', normal: 'Normal', hard: 'Hard', quick: '⚡ Quick 1×1', searching: 'Looking for an opponent…', cancel: 'Cancel',
    tables: 'Online tables', noTables: 'No open tables — open the first one!', byCode: '🔑 By code', join: 'Join', join2: 'Sit',
    shop: 'Shop', look: 'Look', rules: 'Rules', coins: 'Coins', freeCoins: '+500 free', rating: 'Rating', wins: 'Wins',
    room: 'Room', roomCode: 'Room code', copy: '📋 Copy', shareTg: '📨 Share', waitFull: '{n}/{m} — the game starts when the table is full', waiting: 'Waiting…',
    addBot: 'Bot', host: 'Host', fill: '🤖 Fill with bots and start', start: 'Start', waitHost: 'Waiting for the host to start',
    you: 'You', win: 'Victory!', winSub: 'You won', lose: 'Defeat', loseSub: 'Better luck next time!', placeN: 'Place {n}',
    reward: 'Reward', ratingD: 'Rating', stakeRes: 'Stake', places: 'Place', again: '🔁 Play again', againWait: 'Waiting for opponents…', againReady: 'Your opponent wants a rematch!',
    toMenu: 'Menu', resign: 'Resign', resignQ: 'Really resign?', close: 'Close', auto: '🤖 auto', offline: 'offline',
    using: 'Selected', use: 'Select', vipOnly: 'VIP', inStars: 'Stars', owned: 'Owned', boosts: 'Boosters', invN: 'In stock: {n}',
    stars: '⭐ Packs', tierStd: 'Standard', tierMed: 'Medium', tierVip: 'VIP', yourTurn: 'Your turn!', turnOf: "{p}'s turn",
    coinsNote: '🪙 Coins are for play only: they cannot be bought or exchanged for diamonds. Out of coins — +500 free once a day.', vipPerk: 'VIP perk',
  },
  kk: {
    settingsT: 'Ойын баптаулары', players: 'Ойыншылар', stake: 'Бәс', free0: 'Тегін', priv: 'Жабық', privHint: 'Тек код арқылы кіріледі',
    playOnline: '▶ Ойнау', playOnlineSub: 'Лайық үстел табамыз немесе жаңасын ашамыз', friendSub: 'Достарға жабық үстел ашылады',
    vsBot: '🤖 Ботқа қарсы', easy: 'Оңай', normal: 'Орташа', hard: 'Қиын', quick: '⚡ Жылдам 1×1', searching: 'Қарсылас ізделуде…', cancel: 'Болдырмау',
    tables: 'Онлайн үстелдер', noTables: 'Ашық үстел жоқ — бірінші болып ашыңыз!', byCode: '🔑 Код арқылы', join: 'Кіру', join2: 'Отыру',
    shop: 'Дүкен', look: 'Безендіру', rules: 'Ережелер', coins: 'Тиындар', freeCoins: '+500 тегін', rating: 'Рейтинг', wins: 'Жеңіс',
    room: 'Бөлме', roomCode: 'Бөлме коды', copy: '📋 Көшіру', shareTg: '📨 Бөлісу', waitFull: '{n}/{m} — үстел толғанда ойын басталады', waiting: 'Күтілуде…',
    addBot: 'Бот', host: 'Иесі', fill: '🤖 Боттармен толтырып бастау', start: 'Бастау', waitHost: 'Иесі бастағанын күтіңіз',
    you: 'Сіз', win: 'Жеңіс!', winSub: 'Сіз жеңдіңіз', lose: 'Жеңіліс', loseSub: 'Келесіде сәттілік!', placeN: '{n}-орын',
    reward: 'Сыйлық', ratingD: 'Рейтинг', stakeRes: 'Бәс', places: 'Орын', again: '🔁 Тағы ойнау', againWait: 'Қарсыластар күтілуде…', againReady: 'Қарсылас тағы ойнағысы келеді!',
    toMenu: 'Мәзірге', resign: 'Берілу', resignQ: 'Шынымен берілесіз бе?', close: 'Жабу', auto: '🤖 авто', offline: 'офлайн',
    using: 'Таңдалған', use: 'Таңдау', vipOnly: 'VIP', inStars: 'Stars', owned: 'Бар', boosts: 'Күшейткіштер', invN: 'Қорда: {n}',
    stars: '⭐ Жиынтықтар', tierStd: 'Стандарт', tierMed: 'Орташа', tierVip: 'VIP', yourTurn: 'Сіздің кезегіңіз!', turnOf: '{p} кезегі',
    coinsNote: '🪙 Тиындар тек ойын үшін: сатып алынбайды және алмазға айырбасталмайды. Біткенде — күніне бір рет +500 тегін.', vipPerk: 'VIP артықшылығы',
  },
  ky: {
    settingsT: 'Оюн жөндөөлөрү', players: 'Оюнчулар', stake: 'Коюм', free0: 'Акысыз', priv: 'Жабык', privHint: 'Код менен гана кирүү',
    playOnline: '▶ Ойноо', playOnlineSub: 'Ылайык стол табабыз же жаңысын ачабыз', friendSub: 'Досторго жабык стол ачылат',
    vsBot: '🤖 Ботко каршы', easy: 'Жеңил', normal: 'Орточо', hard: 'Оор', quick: '⚡ Тез 1×1', searching: 'Атаандаш изделүүдө…', cancel: 'Жокко чыгаруу',
    tables: 'Онлайн столдор', noTables: 'Ачык стол жок — биринчи болуп ачыңыз!', byCode: '🔑 Код менен', join: 'Кирүү', join2: 'Отуруу',
    shop: 'Дүкөн', look: 'Көрүнүш', rules: 'Эрежелер', coins: 'Тыйындар', freeCoins: '+500 акысыз', rating: 'Рейтинг', wins: 'Жеңиш',
    room: 'Бөлмө', roomCode: 'Бөлмө коду', copy: '📋 Көчүрүү', shareTg: '📨 Бөлүшүү', waitFull: '{n}/{m} — стол толгондо оюн башталат', waiting: 'Күтүлүүдө…',
    addBot: 'Бот', host: 'Ээси', fill: '🤖 Боттор менен толтуруп баштоо', start: 'Баштоо', waitHost: 'Ээси баштаганын күтүңүз',
    you: 'Сиз', win: 'Жеңиш!', winSub: 'Сиз жеңдиңиз', lose: 'Жеңилүү', loseSub: 'Кийинкиде ийгилик!', placeN: '{n}-орун',
    reward: 'Сыйлык', ratingD: 'Рейтинг', stakeRes: 'Коюм', places: 'Орун', again: '🔁 Дагы ойноо', againWait: 'Атаандаштар күтүлүүдө…', againReady: 'Атаандаш дагы ойногусу келет!',
    toMenu: 'Менюга', resign: 'Багынуу', resignQ: 'Чын эле багынасызбы?', close: 'Жабуу', auto: '🤖 авто', offline: 'офлайн',
    using: 'Тандалган', use: 'Тандоо', vipOnly: 'VIP', inStars: 'Stars', owned: 'Бар', boosts: 'Күчөткүчтөр', invN: 'Запаста: {n}',
    stars: '⭐ Топтомдор', tierStd: 'Стандарт', tierMed: 'Орточо', tierVip: 'VIP', yourTurn: 'Сиздин кезегиңиз!', turnOf: '{p} кезеги',
    coinsNote: '🪙 Тыйындар оюн үчүн гана: сатып алынбайт жана алмазга алмаштырылбайт. Түгөнсө — күнүнө бир жолу +500 акысыз.', vipPerk: 'VIP артыкчылыгы',
  },
  tg: {
    settingsT: 'Танзимоти бозӣ', players: 'Бозингарон', stake: 'Гарав', free0: 'Ройгон', priv: 'Пӯшида', privHint: 'Танҳо бо рамз',
    playOnline: '▶ Бозӣ', playOnlineSub: 'Мизи мувофиқ меёбем ё нав мекушоем', friendSub: 'Барои дӯстон мизи пӯшида кушода мешавад',
    vsBot: '🤖 Зидди бот', easy: 'Осон', normal: 'Миёна', hard: 'Душвор', quick: '⚡ Тез 1×1', searching: 'Ҷустуҷӯи рақиб…', cancel: 'Бекор',
    tables: 'Мизҳои онлайн', noTables: 'Мизи кушода нест — аввалин шуда кушоед!', byCode: '🔑 Бо рамз', join: 'Даромадан', join2: 'Нишастан',
    shop: 'Мағоза', look: 'Намуд', rules: 'Қоидаҳо', coins: 'Тангаҳо', freeCoins: '+500 ройгон', rating: 'Рейтинг', wins: 'Ғалаба',
    room: 'Утоқ', roomCode: 'Рамзи утоқ', copy: '📋 Нусха', shareTg: '📨 Мубодила', waitFull: '{n}/{m} — вақте миз пур шавад, бозӣ сар мешавад', waiting: 'Интизорӣ…',
    addBot: 'Бот', host: 'Соҳиб', fill: '🤖 Бо ботҳо пур карда оғоз', start: 'Оғоз', waitHost: 'Интизор шавед, ки соҳиб оғоз кунад',
    you: 'Шумо', win: 'Ғалаба!', winSub: 'Шумо ғолиб шудед', lose: 'Шикаст', loseSub: 'Дафъаи оянда бахт!', placeN: 'Ҷои {n}',
    reward: 'Мукофот', ratingD: 'Рейтинг', stakeRes: 'Гарав', places: 'Ҷой', again: '🔁 Боз бозӣ', againWait: 'Интизори рақибон…', againReady: 'Рақиб боз бозӣ кардан мехоҳад!',
    toMenu: 'Ба меню', resign: 'Таслим шудан', resignQ: 'Дар ҳақиқат таслим мешавед?', close: 'Пӯшидан', auto: '🤖 авто', offline: 'офлайн',
    using: 'Интихобшуда', use: 'Интихоб', vipOnly: 'VIP', inStars: 'Stars', owned: 'Дорад', boosts: 'Тақвиятдиҳандаҳо', invN: 'Дар захира: {n}',
    stars: '⭐ Маҷмӯаҳо', tierStd: 'Стандарт', tierMed: 'Миёна', tierVip: 'VIP', yourTurn: 'Навбати шумо!', turnOf: 'Навбати {p}',
    coinsNote: '🪙 Тангаҳо танҳо барои бозӣ: харида намешаванд ва ба алмос иваз намешаванд. Тамом шавад — рӯзе як бор +500 ройгон.', vipPerk: 'Имтиёзи VIP',
  },
};
const fmtK = (n) => (n >= 1000 ? `${n / 1000}K` : String(n));
const STAKES = [0, 100, 500, 1000, 5000, 10000];

/**
 * cfg: { key, prefix, attr, emoji, maxN, L (o'yin tarjimalari, 6 tilda), kinds: [{kind, plural, tab, preview(id)}],
 *        heroHtml(C,T), gameView(api), onGame(api, state, events, prev), rulesDemo(C,T), boostIcon, packId, packPreview, reactions }
 */
export function makeGame(cfg) {
  let C = null;
  const P = cfg.prefix;
  const st = () => C.S[cfg.key];
  function T(key, vars) {
    const l = C.getLang();
    const pick = (d) => key.split('.').reduce((o, k) => (o ? o[k] : undefined), d);
    let s = pick(cfg.L[l]) ?? pick(COMMON[l]) ?? pick(cfg.L.ru) ?? pick(COMMON.ru) ?? key;
    if (vars && typeof s === 'string') for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
    return s;
  }
  const myId = () => C.S.me?.id;
  const send = (t, m = {}) => C.send({ t: P + t, ...m });
  const pr = () => C.S.me?.[cfg.key] || { rating: 1000, games: 0, wins: 0, coins: 1000, inv: {} };

  function init(ctx) {
    C = ctx;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('tw_' + P + 'set') || '{}'); } catch { /* */ }
    C.S[cfg.key] = { view: 'home', room: null, game: null, queue: false, rewards: null, level: 'normal', shopTab: cfg.kinds[0].tab, again: [], codeOpen: false, menu: false,
      set: { stake: 0, n: 2, priv: false, ...saved }, tables: null, watching: false, sel: null, fx: null };
    setInterval(tickClock, 250);
  }
  const active = () => !!st()?.room;

  function tickClock() {
    const g = st()?.game;
    if (!g || g.phase === 'over' || C.S.screen !== cfg.key) return;
    const left = Math.max(0, g.deadline - (Date.now() + (st().clockOff || 0)));
    for (const el of document.querySelectorAll('.pkclock')) el.textContent = `${Math.ceil(left / 1000)}`;
    const bar = document.getElementById(P + 'Bar');
    if (bar) bar.style.width = `${Math.min(100, (left / 25000) * 100)}%`;
    if (g.waiting?.includes(g.me) && left <= 5000 && left > 0) {
      const sec = Math.ceil(left / 1000);
      if (st().lastTick !== sec) { st().lastTick = sec; C.sfx('tick'); }
    }
  }

  function onMsg(m) {
    const s = st();
    switch (m.t.slice(P.length)) {
      case 'Tables': s.tables = m.list || []; break;
      case 'Room':
        s.room = m.room;
        C.syncChat(m.room?.code || null);
        if (m.room) { C.S.screen = cfg.key; if (m.room.status === 'lobby') { s.game = null; s.rewards = null; } } else { s.game = null; s.rewards = null; s.sel = null; }
        break;
      case 'Queue': s.queue = !!m.on; break;
      case 'Game': {
        const prev = s.game;
        s.game = m.state;
        s.clockOff = m.state.serverNow - Date.now();
        if (m.state.phase === 'over') s.again = [];
        cfg.onGame(api, m.state, m.events || [], prev);
        const mine = m.state.waiting?.includes(m.state.me), was = prev?.waiting?.includes(prev?.me);
        if (mine && !was && m.state.phase !== 'over') { if (!cfg.turnSfx?.(api, m.state)) C.sfx('turn'); C.haptic('light'); }
        break;
      }
      case 'Rewards': s.rewards = m.rewards; break;
      case 'Again': s.again = m.ids || []; break;
      case 'Bought': C.toast('✅'); C.notify(); break;
      case 'React': s.react = { p: m.p, e: m.e, at: Date.now() }; setTimeout(() => C.render(), 2300); break;
      default: return;
    }
    if (s.room || s.queue) C.S.screen = cfg.key;
    C.render();
  }

  // ---------------- ekranlar ----------------
  function view() {
    const s = st();
    if (s.room) {
      if (s.room.status === 'lobby') return lobbyView();
      if (s.game?.phase === 'over') return resultView();
      if (s.game) return gameScreen();
      return `<div class="screen" style="align-items:center;justify-content:center"><div class="spinner"></div></div>`;
    }
    if (s.view === 'shop') return shopView();
    if (s.view === 'rules') return rulesView();
    return homeView();
  }
  const chips = (label, vals) => { const key = label === 'players' ? 'n' : label; return `<div class="setrow"><span>${T(label)}</span><div class="chips">${vals.map(([v, l]) => `<button class="chip ${st().set[key] === v ? 'on' : ''}" data-${cfg.attr}="set" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div></div>`; };
  function tableCard(tb) {
    const seats = Array.from({ length: tb.max }, (_, i) => { const p = tb.players[i]; return p ? `<span class="tseat" title="${C.esc(p.name)}">${C.avatar(p, 26)}</span>` : '<span class="tseat empty">+</span>'; }).join('');
    return `<button class="dktb" data-${cfg.attr}="joinT" data-code="${tb.code}">
      <div class="dktb-felt pk-${cfg.key}"><b>${cfg.emoji}</b><i>${tb.max}</i></div>
      <div class="grow" style="text-align:left;min-width:0"><div style="font-weight:800;font-size:14px">${tb.set.stake ? `🪙 ${fmtK(tb.set.stake)}` : T('free0')} · 👥 ${tb.max}</div><div class="tseats">${seats}</div></div>
      <span class="gplay">${T('join2')} ›</span></button>`;
  }
  function homeView() {
    const s = st(), p = pr();
    if (!s.watching) { s.watching = true; send('Tables'); }
    const set = s.set;
    if (set.n > cfg.maxN) set.n = cfg.maxN;
    if (set.n < (cfg.minN || 2)) set.n = cfg.minN || 2;
    const coins = p.coins ?? 1000;
    const A = cfg.attr;
    return `<div class="screen pkhome pk-${cfg.key}">
      <div class="top-bar"><button class="icon-btn" data-${A}="toGames" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">${T('name')}</h1>${C.langBtn()}</div>
      <div class="pad"><div class="pkhero hero-${cfg.key}">${cfg.heroHtml(api)}<div class="sht">${T('name')}</div><div class="shs">${T('tag')}</div></div></div>
      <div class="pad"><div class="sstats">
        <div><b>🪙 ${fmtK(coins)}</b><span>${T('coins')}${coins < 300 && !p.freeToday ? ` · <a data-${A}="freeCoins" style="color:var(--gold);font-weight:800">${T('freeCoins')}</a>` : ''}</span></div>
        <div><b>${p.rating}</b><span>${T('rating')}</span></div><div><b>${p.wins}/${p.games}</b><span>${T('wins')}</span></div>
      </div></div>
      <div class="pad" style="margin-top:12px"><div class="card dkset">
        <b style="font-size:15px">⚙️ ${T('settingsT')}</b>
        ${chips('stake', STAKES.map((v) => [v, v ? '🪙 ' + fmtK(v) : T('free0')]))}
        ${cfg.maxN > 2 ? chips('players', Array.from({ length: cfg.maxN - (cfg.minN || 2) + 1 }, (_, i) => [i + (cfg.minN || 2), String(i + (cfg.minN || 2))])) : ''}
        <div class="setrow"><span>🔒 ${T('priv')}</span><div class="chips"><button class="chip ${set.priv ? 'on' : ''}" data-${A}="priv">${set.priv ? '✓ ' + T('priv') : T('privHint')}</button></div></div>
        ${cfg.homeExtra ? cfg.homeExtra(api) : ''}
        <button class="btn gold" style="margin-top:10px;height:56px;flex-direction:column;gap:0" data-${A}="playOnline"><span style="font-size:17px">${T('playOnline')}</span><small style="font-size:11px;font-weight:700">${set.priv ? T('friendSub') : T('playOnlineSub')}</small></button>
        <div class="pklevels">${['easy', 'normal', 'hard'].map((l) => `<button class="chip ${s.level === l ? 'on' : ''}" data-${A}="level" data-l="${l}">${T(l)}</button>`).join('')}</div>
        <div class="pkbtns"><button class="btn sm" data-${A}="bot">${T('vsBot')}</button><button class="btn ghost sm" data-${A}="quick">${T('quick')}</button></div>
      </div></div>
      <div class="pad row" style="margin-top:16px;justify-content:space-between"><b style="font-size:15px">🟢 ${T('tables')}</b><button class="btn sm ghost" style="width:auto" data-${A}="codeOpen">${T('byCode')}</button></div>
      ${s.codeOpen ? `<div class="pad arow" style="margin-top:8px"><input class="ain" id="${P}Code" maxlength="4" placeholder="ABCD" style="text-transform:uppercase;font-weight:800;letter-spacing:.2em;text-align:center"><button class="btn sm gold" data-${A}="joinCode">${T('join')}</button></div>` : ''}
      <div class="pad col" style="gap:8px;margin-top:8px">${s.tables == null ? '<div class="spinner" style="margin:10px auto"></div>' : s.tables.length ? s.tables.map(tableCard).join('') : `<div class="muted" style="font-size:13px;text-align:center;padding:12px">${T('noTables')}</div>`}</div>
      <div class="pad" style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
        <button class="archive-btn col" style="gap:4px;padding:10px" data-${A}="shop"><span style="font-size:22px">🛒</span><b style="font-size:12px">${T('shop')}</b></button>
        <button class="archive-btn col" style="gap:4px;padding:10px" data-act="lookOpen" data-game="${cfg.key}"><span style="font-size:22px">🎨</span><b style="font-size:12px">${T('look')}</b></button>
        <button class="archive-btn col" style="gap:4px;padding:10px" data-${A}="rules"><span style="font-size:22px">📘</span><b style="font-size:12px">${T('rules')}</b></button>
      </div>
      <div class="pad muted" style="font-size:11px;margin-top:10px">${T('coinsNote')}</div>
      <div style="flex:1;min-height:20px"></div>
      ${s.queue ? `<div data-k="${P}q" class="overlay center-modal"><div class="sheet" style="align-items:center;text-align:center"><div class="radar-spin"></div><b style="font-size:17px">${T('searching')}</b><button class="btn" data-${A}="cancelQuick">${T('cancel')}</button></div></div>` : ''}
    </div>`;
  }
  function lobbyView() {
    const r = st().room, A = cfg.attr;
    const host = r.hostId === myId();
    const seats = Array.from({ length: r.max }, (_, i) => {
      const p = r.players[i];
      if (!p) return `<div class="seat empty"><div class="avatar" style="background:transparent;border:2px dashed var(--line)"></div><span class="muted grow">${T('waiting')}</span>${host ? `<button class="btn sm ghost" style="width:auto" data-${A}="addBot">+ ${T('addBot')}</button>` : ''}</div>`;
      return `<div class="seat">${C.avatar(p, 44)}<div class="grow"><b>${C.esc(p.name)}</b> ${p.vip ? '<span class="badge-vip">VIP</span>' : ''}${p.isBot ? ' 🤖' : ''}<div class="muted" style="font-size:12px">${p.id === r.hostId ? T('host') + ' · ' : ''}${p.rating}</div></div>${host && p.id !== myId() ? `<button class="icon-btn" data-${A}="kick" data-id="${C.esc(p.id)}" aria-label="kick">${C.ICON.close}</button>` : ''}</div>`;
    });
    const set = r.set || {};
    return `<div class="screen">
      <div class="top-bar"><button class="icon-btn" data-${A}="leave" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">${cfg.emoji} ${T('room')}</h1><span class="lobby-chat">${C.chatBtnHtml()}</span></div>
      <div class="pad"><div class="dkinfo"><span>🪙 ${set.stake ? fmtK(set.stake) : T('free0')}</span><span>👥 ${r.players.length}/${r.max}</span>${set.priv ? '<span>🔒</span>' : ''}</div></div>
      <div class="pad" style="margin-top:12px"><div class="code-box">
        <div class="muted" style="font-size:12px;font-weight:700">${T('roomCode')}</div><div class="code">${C.esc(r.code)}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <button class="btn" style="height:44px;font-size:14px;background:var(--bg)" data-${A}="copy">${T('copy')}</button>
          <button class="btn tg" style="height:44px;font-size:14px" data-${A}="share">${T('shareTg')}</button></div></div></div>
      <div class="pad muted" style="text-align:center;font-size:13px;margin-top:12px">⏳ ${T('waitFull', { n: r.players.length, m: r.max })}</div>
      <div class="pad col" style="gap:8px;margin-top:10px">${seats.join('')}</div>
      <div style="flex:1"></div>
      <div class="pad col" style="padding-top:12px;padding-bottom:16px;gap:8px">
        ${host ? `<button class="btn gold" data-${A}="fill">${T('fill')}</button>${r.players.length >= 2 ? `<button class="btn" data-${A}="start">${T('start')} (${r.players.length})</button>` : ''}` : `<div class="muted" style="text-align:center">${T('waitHost')}</div>`}
      </div></div>`;
  }
  function gameScreen() {
    const s = st(), A = cfg.attr;
    const scene = C.S.me?.scenes?.[cfg.key] || 'classic';
    const react = s.react && Date.now() - s.react.at < 2200 ? `<div class="sreact ${s.react.p === s.game.me ? 'mine' : ''}">${s.react.e}</div>` : '';
    const quick = (C.tRaw('chatQuick') || []).slice(0, 4);
    return `<div class="screen pkscreen pk-${cfg.key} scene-${scene}">${C.sceneFx(scene)}
      ${cfg.gameView(api)}
      ${react}
      <div class="dkbar">
        <div class="dkreacts">${cfg.reactions.map((e) => `<button data-${A}="react" data-e="${e}">${e}</button>`).join('')}${C.chatBtnHtml()}</div>
        <div class="dkquick">${quick.map((q) => `<button data-${A}="say" data-q="${C.esc(q)}">${C.esc(q)}</button>`).join('')}</div>
      </div>
      ${s.menu ? `<div data-k="${P}menu" class="overlay" data-${A}="menuClose"><div class="sheet"><div class="grab"></div>${cfg.menuExtra ? cfg.menuExtra(api) : ''}
        <button class="mitem" data-${A}="rulesIn"><span>📘</span>${T('rules')}</button>
        <button class="mitem" data-act="lookOpen" data-game="${cfg.key}"><span>🎨</span>${T('look')}</button>
        <button class="mitem" data-${A}="resign" style="color:#FF7A7E"><span>🏳️</span>${T('resign')}</button>
        <button class="btn" data-${A}="menuClose">${T('close')}</button></div></div>` : ''}
      ${s.rulesOpen ? `<div class="sea-rules-ov">${rulesView(true)}</div>` : ''}
    </div>`;
  }
  function resultView() {
    const s = st(), g = s.game, r = s.rewards, me = g.me, A = cfg.attr;
    const win = g.winner === me;
    const myPlace = g.players[me].place;
    const [icon, title, sub] = win ? ['🏆', T('win'), T('winSub')] : [cfg.loseIcon, T('lose'), myPlace ? T('placeN', { n: myPlace }) + ' · ' + T('loseSub') : T('loseSub')];
    const order = g.players.map((p, i) => ({ ...p, i })).sort((a, b) => (a.place || 9) - (b.place || 9));
    const humans = g.players.filter((p) => !p.isBot).length;
    const againTxt = humans > 1 && s.again.length ? (s.again.includes(myId()) ? T('againWait') : T('againReady')) : '';
    return `<div class="screen">
      <div class="pad sres ${win ? 'win' : 'lose'}"><div class="sresi">${icon}</div><h1>${title}</h1><div class="muted">${sub}</div></div>
      <div class="pad"><div class="sstats">
        <div><b style="color:var(--gold)">+${r?.diamonds ?? 0} 💎</b><span>${T('reward')}</span></div>
        <div><b>${r?.rating ? (r.rating > 0 ? '+' : '') + r.rating : '0'}</b><span>${T('ratingD')}</span></div>
        <div><b>${r?.coins ? (r.coins > 0 ? '+' : '') + r.coins + ' 🪙' : myPlace || '—'}</b><span>${r?.coins ? T('stakeRes') : T('places')}</span></div></div></div>
      <div class="pad col" style="gap:8px;margin-top:12px">${order.map((p) => `<div class="seat ${p.i === me ? 'meseat' : ''}"><b style="width:26px;text-align:center">${p.place === 1 ? '🏆' : p.place || '—'}</b><div class="grow"><b>${C.esc(p.i === me && !g.spectator ? T('you') : p.name)}</b>${p.isBot ? ' 🤖' : ''}</div>${cfg.resultTag ? cfg.resultTag(api, p) : ''}</div>`).join('')}</div>
      <div style="flex:1;min-height:12px"></div>
      <div class="pad col" style="gap:10px;padding-bottom:16px">
        ${againTxt ? `<div class="pnote" style="text-align:center">${againTxt}</div>` : ''}
        ${win ? C.storyBtn(cfg.key, 'win') : ''}
        <button class="btn gold" data-${A}="again">${T('again')}</button>
        <button class="btn" data-${A}="leave">${T('toMenu')}</button>
      </div></div>`;
  }
  function rulesView(inGame) {
    const A = cfg.attr;
    return `<div class="screen">
      <div class="top-bar"><button class="icon-btn" data-${A}="${inGame ? 'rulesBack' : 'home'}" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">📘 ${T('name')} — ${T('rules')}</h1></div>
      <div class="pad">${cfg.rulesDemo(api)}</div>
      <div class="pad col" style="gap:10px;margin-top:6px">${T('rulesList').map(([i, h, txt]) => `<div class="guide-card"><span>${i}</span><div><b>${h}</b><div>${txt}</div></div></div>`).join('')}</div>
      <div style="flex:1;min-height:20px"></div></div>`;
  }
  // do'kon: har bir kosmetika turi (standart / o'rta / VIP / Stars), kuchaytirgichlar va Stars to'plami
  function shopBody() {
    const s = st(), me = C.S.me, p = pr(), A = cfg.attr;
    const cat = C.S.partyCat?.[cfg.key] || {};
    const tabs = [...cfg.kinds.map((k) => [k.tab, T(k.tab)]), ...(cfg.noBoosts ? [] : [['boosts', T('boosts')]]), ['stars', T('stars')]];
    if (!tabs.some(([k]) => k === s.shopTab)) s.shopTab = tabs[0][0];
    let body = '';
    const kind = cfg.kinds.find((k) => k.tab === s.shopTab);
    if (kind) {
      const list = cat[kind.plural] || [];
      const tiers = [['std', T('tierStd')], ['med', T('tierMed')], ['vip', '👑 ' + T('tierVip')], ['stars', '⭐ Stars']];
      body = tiers.map(([tier, label]) => {
        const items = list.filter((it) => it.tier === tier);
        if (!items.length) return '';
        return `<div class="tierh">${label}</div>` + items.map((it) => {
          const owned = (!it.price && !it.vip && !it.stars) || (it.vip && me.vip) || (p[kind.plural] || []).includes(it.id);
          const on = p[kind.kind] === it.id;
          const btn = on ? `<span class="btn sm inuse" style="width:auto">${T('using')}</span>`
            : owned ? `<button class="btn sm" style="width:auto" data-${A}="use" data-kind="${kind.kind}" data-id="${it.id}">${T('use')}</button>`
              : it.vip ? `<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="${cfg.key}">👑 ${T('vipOnly')}</button>`
                : it.stars ? `<button class="btn sm" style="width:auto" data-${A}="shopTab" data-tab="stars">⭐ ${T('inStars')}</button>`
                  : `<button class="btn sm gold" style="width:auto" data-${A}="buy" data-kind="${kind.kind}" data-id="${it.id}" ${me.diamonds < it.price ? 'disabled' : ''}>💎 ${it.price}</button>`;
          return `<div class="sitem"><div class="pv pkpv">${kind.preview(api, it.id)}</div><div class="grow"><b>${T(kind.kind + 'N.' + it.id)}</b>${it.vip ? ' <span class="badge-vip">VIP</span>' : ''}<div class="muted" style="font-size:12px">${owned ? T('owned') : it.price ? '💎 ' + it.price : it.vip ? T('vipOnly') : '⭐'}</div></div>${btn}</div>`;
        }).join('');
      }).join('');
    } else if (s.shopTab === 'boosts') {
      const have = (p.inv || {})[cfg.boostKey] || 0;
      body = `<div class="pnote">${cfg.boostIcon} ${T('boostAbout')}<br><b>${T('invN', { n: have })}</b></div>`
        + (cat.boosts || []).map((b) => `<div class="sitem"><div class="pv pkpv"><span class="bigemo">${cfg.boostIcon}</span><span class="bxn">×${b.n}</span></div><div class="grow"><b>${T('boostN', { n: b.n })}</b><div class="muted" style="font-size:12px">💎 ${b.price}</div></div><button class="btn sm gold" style="width:auto" data-${A}="buy" data-kind="boost" data-id="${b.id}" ${me.diamonds < b.price ? 'disabled' : ''}>💎 ${b.price}</button></div>`).join('')
        + `<div class="sitem vipperk"><div class="pv pkpv"><span class="bigemo">👑</span></div><div class="grow"><b>${T('vipPerk')}</b><div class="muted" style="font-size:12px">${T('vipPerkD')}</div></div>${me.vip ? `<span class="btn sm inuse" style="width:auto">✓</span>` : `<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="${cfg.key}">👑 VIP</button>`}</div>`;
    } else {
      const pk = (C.S.packs || []).find((x) => x.id === cfg.packId);
      body = (pk ? `<div class="sitem admiral"><div class="pv pkpv">${cfg.packPreview(api)}</div><div class="grow"><b>${T('packT')}</b><div class="muted" style="font-size:12px">${T('packD')}</div></div><button class="btn sm gold" style="width:auto" data-vip="${cfg.packId}">⭐ ${pk.stars}</button></div>` : '')
        + `<div style="margin-top:6px">${C.gemsHtml()}</div>`;
    }
    return `<div class="chips">${tabs.map(([k, l]) => `<button class="chip ${s.shopTab === k ? 'on' : ''}" data-${A}="shopTab" data-tab="${k}">${l}</button>`).join('')}</div>
      <div class="col" style="gap:10px;margin-top:12px">${body}</div>`;
  }
  function shopView() {
    return `<div class="screen">
      <div class="top-bar"><button class="icon-btn" data-${cfg.attr}="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">🛒 ${T('shop')} · ${cfg.emoji}</h1>${C.diamondPill()}</div>
      <div class="pad" style="margin-top:6px">${shopBody()}</div>
      <div style="flex:1;min-height:20px"></div></div>`;
  }

  // ---------------- tugmalar ----------------
  function click(d) {
    const s = st();
    const a = d[cfg.attr];
    const save = () => { try { localStorage.setItem('tw_' + P + 'set', JSON.stringify(s.set)); } catch { /* */ } };
    switch (a) {
      case 'open': C.S.screen = cfg.key; s.view = 'home'; return C.render();
      case 'toGames': C.S.screen = 'games'; if (s.watching) { s.watching = false; send('Unwatch'); } return C.render();
      case 'set': s.set = { ...s.set, [d.k]: Number(d.v) }; save(); C.haptic(); return C.render();
      case 'priv': s.set = { ...s.set, priv: !s.set.priv }; save(); return C.render();
      case 'playOnline': C.haptic('medium'); return send(s.set.priv ? 'Create' : 'Play', { set: s.set });
      case 'joinT': C.haptic(); return send('Join', { code: d.code });
      case 'fill': return send('Fill');
      case 'freeCoins': return send('FreeCoins');
      case 'home': s.view = 'home'; return C.render();
      case 'shop': s.view = 'shop'; return C.render();
      case 'shopTab': s.shopTab = d.tab; return C.render();
      case 'rules': s.view = 'rules'; return C.render();
      case 'rulesIn': s.menu = false; s.rulesOpen = true; return C.render();
      case 'rulesBack': s.rulesOpen = false; return C.render();
      case 'level': s.level = d.l; return C.render();
      case 'bot': C.haptic('medium'); return send('Bot', { level: s.level, set: s.set });
      case 'quick': s.queue = true; C.render(); return send('Quick');
      case 'cancelQuick': s.queue = false; C.render(); return send('Cancel');
      case 'codeOpen': s.codeOpen = !s.codeOpen; C.render(); return document.getElementById(P + 'Code')?.focus();
      case 'joinCode': {
        const v = (document.getElementById(P + 'Code')?.value || '').toUpperCase().trim();
        if (!/^[A-Z0-9]{4}$/.test(v)) return C.toast(C.t('errors.room_not_found'), true);
        s.codeOpen = false; return send('Join', { code: v });
      }
      case 'leave': s.room = null; s.game = null; s.rewards = null; s.view = 'home'; s.watching = false; send('Leave'); C.syncChat(null); return C.render();
      case 'copy': try { navigator.clipboard.writeText(s.room.code); C.toast(C.t('copied')); } catch { /* */ } return;
      case 'share': return C.shareRich(cfg.key, s.room.code, C.shareLink(P + '_' + s.room.code), `${cfg.emoji} ${T('name')} — ${s.room.code}`);
      case 'addBot': return send('AddBot');
      case 'kick': return send('Kick', { id: d.id });
      case 'start': return send('Start');
      case 'menu': s.menu = true; return C.render();
      case 'menuClose': s.menu = false; return C.render();
      case 'resign': s.menu = false; return C.ask(T('resignQ'), () => send('Resign'));
      case 'again': C.haptic(); return send('Rematch');
      case 'react': return send('React', { e: d.e });
      case 'say': C.haptic(); return C.send({ t: 'chat', text: d.q });
      case 'buy': return send('Buy', { kind: d.kind, id: d.id });
      case 'use': return send('Use', { kind: d.kind, id: d.id });
      default: return cfg.click(api, d);
    }
  }
  function backTarget() {
    const s = st();
    if (s.room) return null;
    if (C.S.screen === cfg.key && s.view !== 'home') return () => { s.view = 'home'; C.render(); };
    if (C.S.screen === cfg.key) return () => { C.S.screen = 'games'; C.render(); };
    return null;
  }
  const api = { get C() { return C; }, T, st, send, pr, myId, cfg };
  return { init, onMsg, view, click, active, backTarget, shopBody, T, api };
}
