// Sudoku — klient. Yechim klientda yo'q: raqam darhol ko'rsatiladi, server to'g'ri yoki xato ekanini aytadi.
let C = null;
const LEVELS = ['easy', 'medium', 'hard', 'expert'];
const L = {
  uz: {
    name: 'Sudoku', tag: "Har qator, ustun va 3×3 kvadratda 1 dan 9 gacha raqamlar bir martadan!", play: "▶ O'ynash", cont: '▶ Davom etish', newGame: "🔄 Yangi o'yin",
    lv: { easy: 'Oson', medium: "O'rta", hard: 'Qiyin', expert: 'Ekspert' }, solved: 'Yechilgan', points: 'Ochkolar', streak: 'Ketma-ket', bestT: 'Eng tez',
    mistakes: 'Xatolar', notes: 'Qoralama', erase: "O'chirish", hint: 'Maslahat', pause: 'Pauza', paused: 'Pauza', resume: '▶ Davom etish', quit: "O'yinni tugatish",
    wrong: "❌ Noto'g'ri raqam", outT: 'Imkon tugadi', outSub: "{n} ta xato qildingiz. Qo'shimcha imkon bilan davom etishingiz mumkin.", life: "❤️ +1 imkon (zaxira: {n})", buyLife: "🛒 Imkon sotib olish",
    wonT: 'Yechildi! 🎉', overT: "O'yin tugadi", record: '⏱ Yangi rekord vaqt!', again: "🔁 Yana o'ynash", toMenu: 'Menyuga', reward: 'Mukofot', score: 'Ochko', time: 'Vaqt', newLevel: "Boshqa daraja",
    shop: "Do'kon", look: "Ko'rinish", rules: 'Qoidalar', skins: 'Mavzular', boosts: 'Kuchaytirgichlar', stars: "⭐ To'plamlar", using: 'Tanlangan', use: 'Tanlash', owned: 'Sizda bor',
    tierStd: 'Standart', tierMed: "O'rta", invN: 'Zaxirada: maslahat {h}, imkon {l}', boostAbout: "O'yindagi maslahatlar tugasa, zaxiradan avtomatik olinadi. Imkon — xatolar tugaganda o'yinni davom ettiradi.", boostHint: '5 ta maslahat', boostLife: "3 ta qo'shimcha imkon",
    vipPerk: 'VIP imtiyozi', vipPerkD: "+2 maslahat, +1 xato imkoni, olmos ×1.5", packT: "👑 Usta to'plami", packD: "Qirollik mavzusi + 10 maslahat + 5 imkon + 200 olmos",
    skinN: { classic: 'Klassik', paper: "Qog'oz", mint: 'Yalpiz', ocean: 'Okean', night: 'Tun', gold: 'Oltin', sakura: 'Sakura', royal: 'Qirollik' },
    pick: "Daraja tanlang", notesOn: '✏️ Qoralama yoqildi', notesOff: '✏️ Qoralama o\'chdi',
    rulesList: [
      ['🔢', 'Qoida', "Har bir qator, har bir ustun va har bir 3×3 kvadratda 1 dan 9 gacha bo'lgan raqamlar faqat bir martadan uchrashi kerak."],
      ['👆', "Qanday o'ynaladi", "Bo'sh katakni bosing, pastdan raqamni tanlang. Bir xil raqamlar va tanlangan qator/ustun yoritiladi."],
      ['✏️', 'Qoralama', "Qoralama rejimida katakka bir nechta taxminiy raqamni kichik qilib yozib qo'yishingiz mumkin."],
      ['❤️', 'Xatolar', "Noto'g'ri raqam — xato. 3 ta xatodan keyin o'yin tugaydi (VIP — 4 ta). Zaxiradagi imkon bilan davom etish mumkin."],
      ['💡', 'Maslahat', "Tanlangan katakka to'g'ri raqamni qo'yadi. Har o'yinda 3 ta (VIP — 5 ta)."],
      ['🏆', 'Reyting', "Yechilgan har jumboq ochko beradi: daraja qanchalik qiyin va qanchalik tez yechsangiz — shuncha ko'p. Ochkolar yig'ilib reytingga yoziladi."],
    ],
  },
  ru: {
    name: 'Судоку', tag: 'В каждой строке, столбце и квадрате 3×3 — цифры от 1 до 9 по одному разу!', play: '▶ Играть', cont: '▶ Продолжить', newGame: '🔄 Новая игра',
    lv: { easy: 'Лёгкий', medium: 'Средний', hard: 'Сложный', expert: 'Эксперт' }, solved: 'Решено', points: 'Очки', streak: 'Подряд', bestT: 'Лучшее время',
    mistakes: 'Ошибки', notes: 'Заметки', erase: 'Стереть', hint: 'Подсказка', pause: 'Пауза', paused: 'Пауза', resume: '▶ Продолжить', quit: 'Закончить игру',
    wrong: '❌ Неверная цифра', outT: 'Попытки кончились', outSub: 'Вы сделали {n} ошибки. Можно продолжить с дополнительной жизнью.', life: '❤️ +1 жизнь (в запасе: {n})', buyLife: '🛒 Купить жизни',
    wonT: 'Решено! 🎉', overT: 'Игра окончена', record: '⏱ Новый рекорд времени!', again: '🔁 Ещё раз', toMenu: 'В меню', reward: 'Награда', score: 'Очки', time: 'Время', newLevel: 'Другой уровень',
    shop: 'Магазин', look: 'Оформление', rules: 'Правила', skins: 'Темы', boosts: 'Усилители', stars: '⭐ Наборы', using: 'Выбрано', use: 'Выбрать', owned: 'Есть',
    tierStd: 'Стандарт', tierMed: 'Средний', invN: 'В запасе: подсказок {h}, жизней {l}', boostAbout: 'Когда подсказки в игре закончатся, они возьмутся из запаса. Жизнь позволяет продолжить игру после всех ошибок.', boostHint: '5 подсказок', boostLife: '3 доп. жизни',
    vipPerk: 'Бонус VIP', vipPerkD: '+2 подсказки, +1 право на ошибку, алмазы ×1.5', packT: '👑 Набор мастера', packD: 'Королевская тема + 10 подсказок + 5 жизней + 200 алмазов',
    skinN: { classic: 'Классика', paper: 'Бумага', mint: 'Мята', ocean: 'Океан', night: 'Ночь', gold: 'Золото', sakura: 'Сакура', royal: 'Королевская' },
    pick: 'Выберите уровень', notesOn: '✏️ Заметки включены', notesOff: '✏️ Заметки выключены',
    rulesList: [
      ['🔢', 'Правило', 'В каждой строке, каждом столбце и каждом квадрате 3×3 цифры от 1 до 9 должны встречаться ровно по одному разу.'],
      ['👆', 'Как играть', 'Нажмите пустую клетку и выберите цифру внизу. Одинаковые цифры и выбранные строка/столбец подсвечиваются.'],
      ['✏️', 'Заметки', 'В режиме заметок можно записать в клетку несколько предполагаемых цифр мелким шрифтом.'],
      ['❤️', 'Ошибки', 'Неверная цифра — ошибка. После 3 ошибок игра заканчивается (VIP — 4). Можно продолжить с жизнью из запаса.'],
      ['💡', 'Подсказка', 'Ставит верную цифру в выбранную клетку. 3 за игру (VIP — 5).'],
      ['🏆', 'Рейтинг', 'Каждая решённая головоломка даёт очки: чем сложнее и быстрее — тем больше. Очки суммируются в рейтинге.'],
    ],
  },
  en: {
    name: 'Sudoku', tag: 'Every row, column and 3×3 box holds the digits 1 to 9 exactly once!', play: '▶ Play', cont: '▶ Continue', newGame: '🔄 New game',
    lv: { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' }, solved: 'Solved', points: 'Points', streak: 'Streak', bestT: 'Best time',
    mistakes: 'Mistakes', notes: 'Notes', erase: 'Erase', hint: 'Hint', pause: 'Pause', paused: 'Paused', resume: '▶ Resume', quit: 'End game',
    wrong: '❌ Wrong number', outT: 'Out of lives', outSub: 'You made {n} mistakes. You can continue with an extra life.', life: '❤️ +1 life (in stock: {n})', buyLife: '🛒 Buy lives',
    wonT: 'Solved! 🎉', overT: 'Game over', record: '⏱ New best time!', again: '🔁 Play again', toMenu: 'Menu', reward: 'Reward', score: 'Score', time: 'Time', newLevel: 'Another level',
    shop: 'Shop', look: 'Look', rules: 'Rules', skins: 'Themes', boosts: 'Boosters', stars: '⭐ Packs', using: 'Selected', use: 'Select', owned: 'Owned',
    tierStd: 'Standard', tierMed: 'Medium', invN: 'In stock: {h} hints, {l} lives', boostAbout: 'When your in-game hints run out, they are taken from stock. A life lets you keep playing after your last mistake.', boostHint: '5 hints', boostLife: '3 extra lives',
    vipPerk: 'VIP perk', vipPerkD: '+2 hints, +1 extra mistake, diamonds ×1.5', packT: '👑 Master pack', packD: 'Royal theme + 10 hints + 5 lives + 200 diamonds',
    skinN: { classic: 'Classic', paper: 'Paper', mint: 'Mint', ocean: 'Ocean', night: 'Night', gold: 'Gold', sakura: 'Sakura', royal: 'Royal' },
    pick: 'Choose a level', notesOn: '✏️ Notes on', notesOff: '✏️ Notes off',
    rulesList: [
      ['🔢', 'Rule', 'Every row, every column and every 3×3 box must contain each digit from 1 to 9 exactly once.'],
      ['👆', 'How to play', 'Tap an empty cell and pick a digit below. Matching digits and the selected row/column are highlighted.'],
      ['✏️', 'Notes', 'In notes mode you can pencil several candidate digits into a cell.'],
      ['❤️', 'Mistakes', 'A wrong digit is a mistake. After 3 mistakes the game ends (VIP — 4). You can continue with a life from stock.'],
      ['💡', 'Hint', 'Fills the selected cell with the correct digit. 3 per game (VIP — 5).'],
      ['🏆', 'Rating', 'Every solved puzzle gives points: the harder and faster, the more. Points add up on the leaderboard.'],
    ],
  },
  kk: {
    name: 'Судоку', tag: 'Әр жолда, бағанда және 3×3 шаршыда 1-ден 9-ға дейінгі сандар бір реттен!', play: '▶ Ойнау', cont: '▶ Жалғастыру', newGame: '🔄 Жаңа ойын',
    lv: { easy: 'Оңай', medium: 'Орташа', hard: 'Қиын', expert: 'Сарапшы' }, solved: 'Шешілді', points: 'Ұпайлар', streak: 'Қатарынан', bestT: 'Ең жылдам', mistakes: 'Қателер', notes: 'Белгі', erase: 'Өшіру', hint: 'Кеңес', pause: 'Үзіліс', paused: 'Үзіліс', resume: '▶ Жалғастыру', quit: 'Ойынды аяқтау',
    wrong: '❌ Қате сан', outT: 'Мүмкіндік бітті', wonT: 'Шешілді! 🎉', overT: 'Ойын аяқталды', again: '🔁 Тағы ойнау', toMenu: 'Мәзірге', reward: 'Сыйлық', score: 'Ұпай', time: 'Уақыт', shop: 'Дүкен', look: 'Безендіру', rules: 'Ережелер', skins: 'Тақырыптар', boosts: 'Күшейткіштер', using: 'Таңдалған', use: 'Таңдау', owned: 'Бар', pick: 'Деңгейді таңдаңыз',
  },
  ky: {
    name: 'Судоку', tag: 'Ар бир сапта, мамычада жана 3×3 чарчыда 1ден 9га чейинки сандар бир жолудан!', play: '▶ Ойноо', cont: '▶ Улантуу', newGame: '🔄 Жаңы оюн',
    lv: { easy: 'Жеңил', medium: 'Орто', hard: 'Кыйын', expert: 'Эксперт' }, solved: 'Чечилди', points: 'Упайлар', streak: 'Катары менен', bestT: 'Эң тез', mistakes: 'Каталар', notes: 'Белги', erase: 'Өчүрүү', hint: 'Кеңеш', pause: 'Тыныгуу', paused: 'Тыныгуу', resume: '▶ Улантуу', quit: 'Оюнду бүтүрүү',
    wrong: '❌ Туура эмес сан', outT: 'Мүмкүнчүлүк бүттү', wonT: 'Чечилди! 🎉', overT: 'Оюн бүттү', again: '🔁 Дагы ойноо', toMenu: 'Менюга', reward: 'Сыйлык', score: 'Упай', time: 'Убакыт', shop: 'Дүкөн', look: 'Көрүнүш', rules: 'Эрежелер', skins: 'Темалар', boosts: 'Күчөткүчтөр', using: 'Тандалган', use: 'Тандоо', owned: 'Бар', pick: 'Деңгээлди тандаңыз',
  },
  tg: {
    name: 'Судоку', tag: 'Дар ҳар сатр, сутун ва квадрати 3×3 рақамҳои 1 то 9 як маротибагӣ!', play: '▶ Бозӣ', cont: '▶ Идома', newGame: '🔄 Бозии нав',
    lv: { easy: 'Осон', medium: 'Миёна', hard: 'Душвор', expert: 'Коршинос' }, solved: 'Ҳал шуд', points: 'Холҳо', streak: 'Пай дар пай', bestT: 'Тезтарин', mistakes: 'Хатоҳо', notes: 'Қайд', erase: 'Пок кардан', hint: 'Маслиҳат', pause: 'Таваққуф', paused: 'Таваққуф', resume: '▶ Идома', quit: 'Бозиро тамом кардан',
    wrong: '❌ Рақами нодуруст', outT: 'Имконият тамом шуд', wonT: 'Ҳал шуд! 🎉', overT: 'Бозӣ тамом шуд', again: '🔁 Боз бозӣ', toMenu: 'Ба меню', reward: 'Мукофот', score: 'Хол', time: 'Вақт', shop: 'Мағоза', look: 'Намуд', rules: 'Қоидаҳо', skins: 'Мавзӯъҳо', boosts: 'Тақвиятдиҳандаҳо', using: 'Интихобшуда', use: 'Интихоб', owned: 'Дорад', pick: 'Сатҳро интихоб кунед',
  },
};
function T(key, vars) {
  const l = C.getLang();
  const pick = (d) => key.split('.').reduce((o, k) => (o ? o[k] : undefined), d);
  let s = pick(L[l]) ?? pick(['kk', 'ky', 'tg'].includes(l) ? L.ru : L.en) ?? pick(L.en) ?? key;
  if (vars && typeof s === 'string') for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}
export const sdT = (k, v) => T(k, v);
const st = () => C.S.sudoku;
const prof = () => C.S.me?.sudoku || { points: 0, games: 0, wins: 0, solved: {}, bestTime: {}, streak: 0, skin: 'classic', inv: {} };
const mmss = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const ls = { get: (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } } };

export function init(ctx) {
  C = ctx;
  C.S.sudoku = { view: 'home', state: null, level: ls.get('tw_sd_lv') || 'easy', sel: null, notesOn: false, notes: {}, pend: {}, sent: 0, acked: 0, recv: 0, over: null, shopTab: 'skins', flash: null };
  setInterval(tickClock, 500);
  document.addEventListener('visibilitychange', () => { if (document.hidden && active() && st().state?.phase === 'play') C.send({ t: 'sdPause' }); });
  document.addEventListener('keydown', (e) => {
    if (!active()) return;
    if (/^[1-9]$/.test(e.key)) { e.preventDefault(); num(Number(e.key)); }
    else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); click({ sd: 'erase' }); }
    else if (e.key === 'n') click({ sd: 'notes' });
    else if (e.key.startsWith('Arrow') && st().sel != null) {
      const s = st(); let r = Math.floor(s.sel / 9), c = s.sel % 9;
      if (e.key === 'ArrowUp') r = (r + 8) % 9; if (e.key === 'ArrowDown') r = (r + 1) % 9; if (e.key === 'ArrowLeft') c = (c + 8) % 9; if (e.key === 'ArrowRight') c = (c + 1) % 9;
      s.sel = r * 9 + c; C.render(); e.preventDefault();
    }
  });
}
export const active = () => C.S.screen === 'sudoku' && st().view === 'game' && !!st().state;

function tickClock() {
  const s = st(), g = s.state;
  if (!g || !active() || g.phase !== 'play') return;
  const el = document.getElementById('sdTime');
  if (el) el.textContent = mmss(g.time + (Date.now() - s.recv));
}
const saveNotes = () => { const s = st(); if (s.state?.gid) ls.set('tw_sd_notes', { gid: s.state.gid, notes: s.notes }); };

export function onMsg(m) {
  const s = st();
  if (m.t === 'sdState') {
    if (m.seq != null) s.acked = Math.max(s.acked, m.seq);
    if (!m.state) { s.state = null; if (s.view === 'game') s.view = 'home'; return C.render(); }
    if (s.state?.gid !== m.state.gid) { const sv = ls.get('tw_sd_notes'); s.notes = sv && sv.gid === m.state.gid ? sv.notes || {} : {}; s.pend = {}; s.sel = null; }
    s.state = m.state; s.recv = Date.now();
    const r = m.res;
    if (r && r.i != null) delete s.pend[r.i];
    if (s.acked >= s.sent) s.pend = {};
    if (r?.ok) {
      // to'g'ri raqam: shu qator/ustun/kvadratdagi qoralamalardan olib tashlaymiz
      const i = r.i, v = r.v, rr = Math.floor(i / 9), cc = i % 9;
      delete s.notes[i];
      for (const k of Object.keys(s.notes)) {
        const j = Number(k), jr = Math.floor(j / 9), jc = j % 9;
        if (jr === rr || jc === cc || (Math.floor(jr / 3) === Math.floor(rr / 3) && Math.floor(jc / 3) === Math.floor(cc / 3))) s.notes[k] = (s.notes[k] || []).filter((x) => x !== v);
      }
      saveNotes();
      s.flash = { i, at: Date.now(), hint: !!r.hint };
      // to'lgan qator/ustun/kvadrat — kichik nur effekti
      const g = s.state, full = [];
      if ([...Array(9).keys()].every((c) => g.cur[rr * 9 + c])) full.push(...[...Array(9).keys()].map((c) => rr * 9 + c));
      if ([...Array(9).keys()].every((x) => g.cur[x * 9 + cc])) full.push(...[...Array(9).keys()].map((x) => x * 9 + cc));
      const br = Math.floor(rr / 3) * 3, bc = Math.floor(cc / 3) * 3, bx = [];
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) bx.push((br + a) * 9 + bc + b);
      if (bx.every((x) => g.cur[x])) full.push(...bx);
      if (full.length) { s.wave = { cells: new Set(full), at: Date.now() }; C.sfx('win'); C.haptic('medium'); setTimeout(() => C.render(), 700); } else { C.sfx('step'); C.haptic('light'); }
    }
    if (r?.wrong) { C.sfx('lose'); C.haptic('heavy'); C.toast(T('wrong'), true); s.shake = { i: r.i, at: Date.now() }; }
    if (r?.life) { C.sfx('win'); C.notify?.('success'); }
  } else if (m.t === 'sdOver') { s.over = m.rewards; s.view = 'over'; s.state = null; s.notes = {}; ls.set('tw_sd_notes', null); C.sfx(m.rewards.won ? 'win' : 'lose'); }
  else if (m.t === 'sdBought') { C.toast('✅'); C.notify(); }
  else return;
  C.render();
}

function num(v) {
  const s = st(), g = s.state;
  if (!g || g.phase !== 'play' || s.sel == null) return;
  const i = s.sel;
  if (g.cur[i]) { s.sel = i; return; }
  if (s.notesOn) {
    const arr = new Set(s.notes[i] || []);
    if (arr.has(v)) arr.delete(v); else arr.add(v);
    s.notes[i] = [...arr].sort();
    saveNotes(); C.haptic('light'); return C.render();
  }
  s.pend[i] = v; s.sent++;
  C.send({ t: 'sdPlace', i, v, seq: s.sent });
  C.render();
}

// ---------------- chizish ----------------
function gridHtml(g, { mini = false } = {}) {
  const s = st();
  const sel = mini ? null : s.sel;
  const sr = sel != null ? Math.floor(sel / 9) : -1, sc = sel != null ? sel % 9 : -1;
  const selV = sel != null ? (g.cur[sel] || s.pend[sel] || 0) : 0;
  const wave = !mini && s.wave && Date.now() - s.wave.at < 700 ? s.wave.cells : null;
  let html = '';
  for (let i = 0; i < 81; i++) {
    const r = Math.floor(i / 9), c = i % 9;
    const given = g.given[i], v = g.cur[i], bad = g.bad?.[i], pend = !mini && s.pend[i];
    const show = v || pend || bad || 0;
    const peer = sel != null && (r === sr || c === sc || (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3)));
    const cls = ['sdc', given ? 'g' : v ? 'u' : '', i === sel ? 'sel' : peer ? 'peer' : '', selV && show === selV && !bad ? 'same' : '', bad && !v ? 'bad' : '', pend && !v ? 'pend' : '',
      !mini && s.flash && s.flash.i === i && Date.now() - s.flash.at < 600 ? (s.flash.hint ? 'hintin' : 'okin') : '', wave && wave.has(i) ? 'wave' : '',
      !mini && s.shake && s.shake.i === i && Date.now() - s.shake.at < 500 ? 'shk' : '', c % 3 === 2 && c < 8 ? 'br' : '', r % 3 === 2 && r < 8 ? 'bb' : ''].filter(Boolean).join(' ');
    let inner = '';
    if (show) inner = `<b>${show}</b>`;
    else if (!mini && s.notes[i]?.length) inner = `<div class="sdn">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<i>${s.notes[i].includes(n) ? n : ''}</i>`).join('')}</div>`;
    html += mini ? `<i class="${cls}">${inner}</i>` : `<button class="${cls}" data-sd="cell" data-i="${i}" style="${wave && wave.has(i) ? `--wd:${(Math.abs(r - sr) + Math.abs(c - sc)) * 30}ms` : ''}">${inner}</button>`;
  }
  return html;
}
const demo = () => {
  const p = [5, 3, 0, 0, 7, 0, 0, 0, 0, 6, 0, 0, 1, 9, 5, 0, 0, 0, 0, 9, 8, 0, 0, 0, 0, 6, 0, 8, 0, 0, 0, 6, 0, 0, 0, 3, 4, 0, 0, 8, 0, 3, 0, 0, 1, 7, 0, 0, 0, 2, 0, 0, 0, 6, 0, 6, 0, 0, 0, 0, 2, 8, 0, 0, 0, 0, 4, 1, 9, 0, 0, 5, 0, 0, 0, 0, 8, 0, 0, 7, 9];
  return { given: p.map((v) => (v ? 1 : 0)), cur: p, bad: {} };
};
export const demoGrid = (skin) => `<div class="sdgrid mini sds-${skin}">${gridHtml(demo(), { mini: true })}</div>`;

export function view() {
  const s = st();
  if (s.view === 'game' && s.state) return gameView();
  if (s.view === 'over' && s.over) return overView();
  if (s.view === 'shop') return shopView();
  if (s.view === 'rules') return rulesView();
  return homeView();
}
function homeView() {
  const p = prof(), s = st();
  const going = s.state && ['play', 'paused', 'over'].includes(s.state.phase);
  const total = Object.values(p.solved || {}).reduce((a, b) => a + b, 0);
  return `<div class="screen">
    <div class="top-bar"><button class="icon-btn" data-sd="toGames" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">${T('name')}</h1>${C.langBtn()}</div>
    <div class="pad"><div class="pkhero hero-sudoku"><div class="sdhero">${demoGrid(p.skin)}</div><div class="sht">${T('name')}</div><div class="shs">${T('tag')}</div></div></div>
    <div class="pad"><div class="sstats"><div><b>⭐ ${C.fmt(p.points)}</b><span>${T('points')}</span></div><div><b>${total}</b><span>${T('solved')}</span></div><div><b>🔥 ${p.streak || 0}</b><span>${T('streak')}</span></div></div></div>
    <div class="pad" style="margin-top:12px"><div class="muted" style="font-size:12px;font-weight:800;margin:0 2px 6px">${T('pick')}</div><div class="sdlvls">${LEVELS.map((k, i) => `<button class="sdlv ${s.level === k ? 'on' : ''}" data-sd="lv" data-l="${k}"><span class="sdstars">${'★'.repeat(i + 1)}${'☆'.repeat(3 - i)}</span><b>${T('lv.' + k)}</b><span>${p.solved?.[k] ? `✓ ${p.solved[k]} · ⏱ ${mmss((p.bestTime?.[k] || 0) * 1000)}` : '—'}</span></button>`).join('')}</div></div>
    <div class="pad col" style="gap:10px;margin-top:12px">
      ${going ? `<button class="btn gold" style="height:56px;font-size:17px" data-sd="resume">${T('cont')} · ${T('lv.' + s.state.level)}</button><button class="btn" data-sd="start">${T('newGame')} · ${T('lv.' + s.level)}</button>` : `<button class="btn gold" style="height:56px;font-size:17px" data-sd="start">${T('play')} · ${T('lv.' + s.level)}</button>`}
    </div>
    <div class="pad" style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
      <button class="archive-btn col" style="gap:4px;padding:10px" data-sd="shop"><span style="font-size:22px">🛒</span><b style="font-size:12px">${T('shop')}</b></button>
      <button class="archive-btn col" style="gap:4px;padding:10px" data-act="lookOpen" data-game="sudoku"><span style="font-size:22px">🎨</span><b style="font-size:12px">${T('look')}</b></button>
      <button class="archive-btn col" style="gap:4px;padding:10px" data-sd="rules"><span style="font-size:22px">📘</span><b style="font-size:12px">${T('rules')}</b></button>
    </div>
    <div style="flex:1;min-height:20px"></div></div>`;
}
function gameView() {
  const s = st(), g = s.state, p = prof();
  const scene = C.S.me?.scenes?.sudoku || 'classic';
  const hearts = Array.from({ length: g.lives }, (_, i) => `<i class="${i < g.lives - g.mistakes ? '' : 'lost'}">❤️</i>`).join('');
  // har raqamdan nechtasi qolgan
  const cnt = Array(10).fill(0);
  g.cur.forEach((v) => { if (v) cnt[v]++; });
  const hintN = g.hints + (p.inv?.hint || 0);
  const pad = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="sdk ${cnt[n] >= 9 ? 'done' : ''}" data-sd="num" data-v="${n}" ${cnt[n] >= 9 ? 'disabled' : ''}><b>${n}</b><span>${9 - cnt[n] || ''}</span></button>`).join('');
  const paused = g.phase === 'paused' ? `<div data-k="sdpause" class="overlay center-modal"><div class="sheet" style="text-align:center;align-items:center"><div style="font-size:46px">⏸</div><b style="font-size:18px">${T('paused')}</b><div class="muted">${T('lv.' + g.level)} · ⏱ ${mmss(g.time)}</div>
      <button class="btn gold" data-sd="unpause">${T('resume')}</button><button class="btn ghost" data-sd="quit">${T('quit')}</button></div></div>` : '';
  const out = g.phase === 'over' ? `<div data-k="sdout" class="overlay center-modal"><div class="sheet" style="text-align:center;align-items:center"><div style="font-size:46px">💔</div><b style="font-size:19px">${T('outT')}</b><div class="muted" style="font-size:13px">${T('outSub', { n: g.mistakes })}</div>
      ${p.inv?.life ? `<button class="btn gold" data-sd="life">${T('life', { n: p.inv.life })}</button>` : `<button class="btn gold" data-sd="buyLife">${T('buyLife')}</button>`}
      <button class="btn ghost" data-sd="quit">${T('quit')}</button></div></div>` : '';
  return `<div class="screen sdscreen scene-${scene} sds-${p.skin}">${C.sceneFx(scene)}
    <div class="sdtop"><button class="icon-btn glass" data-sd="home" aria-label="back">${C.ICON.back}</button>
      <div class="grow sdinfo"><div><span>${T('lv.' + g.level)}</span><b class="sdhearts">${hearts}</b></div><div><span>${T('time')}</span><b id="sdTime">${mmss(g.time)}</b></div></div>
      <button class="icon-btn glass" data-sd="pause" aria-label="pause" style="font-size:18px">⏸</button></div>
    <div class="sdwrap"><div class="sdgrid sds-${p.skin}">${gridHtml(g)}</div></div>
    <div class="sdtools">
      <button class="sdtool" data-sd="erase"><span>🧽</span><b>${T('erase')}</b></button>
      <button class="sdtool ${s.notesOn ? 'on' : ''}" data-sd="notes"><span>✏️</span><b>${T('notes')}</b><i>${s.notesOn ? 'ON' : 'OFF'}</i></button>
      <button class="sdtool" data-sd="hint"><span>💡</span><b>${T('hint')}</b><i>${hintN}</i></button></div>
    <div class="sdpad">${pad}</div>
    <div style="height:10px"></div>${paused}${out}</div>`;
}
function overView() {
  const o = st().over;
  return `<div class="screen">
    <div class="pad sres ${o.won ? 'win' : 'lose'}"><div class="sresi">${o.won ? '🏆' : '💔'}</div><h1>${o.won ? T('wonT') : T('overT')}</h1>${o.won ? `<div class="blscore big">+${C.fmt(o.score)}</div>` : ''}${o.won && o.record ? `<div class="sdrec">${T('record')}</div>` : ''}</div>
    <div class="pad"><div class="sstats"><div><b style="color:var(--gold)">+${o.diamonds} 💎</b><span>${T('reward')}</span></div><div><b>⏱ ${mmss(o.secs * 1000)}</b><span>${T('lv.' + o.level)}</span></div><div><b>⭐ ${C.fmt(o.points)}</b><span>${T('points')}</span></div></div></div>
    <div style="flex:1;min-height:12px"></div>
    <div class="pad col" style="gap:10px;padding-bottom:16px">${o.won ? C.storyBtn('sudoku', 'win') : ''}<button class="btn gold" data-sd="start">${T('again')} · ${T('lv.' + st().level)}</button><button class="btn" data-sd="home">${T('toMenu')}</button></div></div>`;
}
function rulesView() {
  return `<div class="screen"><div class="top-bar"><button class="icon-btn" data-sd="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">📘 ${T('name')} — ${T('rules')}</h1></div>
    <div class="pad col" style="gap:10px;margin-top:6px">${(T('rulesList') || []).map(([i, h, txt]) => `<div class="guide-card"><span>${i}</span><div><b>${h}</b><div>${txt}</div></div></div>`).join('')}</div><div style="flex:1;min-height:20px"></div></div>`;
}
const skinPrev = (id) => `<div class="sdgrid mini2 sds-${id}">${[5, 3, 0, 6, 0, 9, 0, 9, 8].map((v, i) => `<i class="sdc ${v ? (i % 2 ? 'u' : 'g') : ''} ${i === 4 ? 'sel' : ''}">${v ? `<b>${v}</b>` : ''}</i>`).join('')}</div>`;
export function shopBody() {
  const s = st(), me = C.S.me, p = prof();
  const cat = C.S.partyCat?.sudoku || { skins: [], boosts: [] };
  const tabs = [['skins', T('skins')], ['boosts', T('boosts')], ['stars', T('stars')]];
  let body = '';
  if (s.shopTab === 'skins') {
    body = [['std', T('tierStd')], ['med', T('tierMed')], ['vip', '👑 VIP'], ['stars', '⭐ Stars']].map(([tier, label]) => {
      const items = cat.skins.filter((x) => x.tier === tier);
      if (!items.length) return '';
      return `<div class="tierh">${label}</div>` + items.map((it) => {
        const owned = (!it.price && !it.vip && !it.stars) || (it.vip && me.vip) || (p.skins || []).includes(it.id);
        const btn = p.skin === it.id ? `<span class="btn sm inuse" style="width:auto">${T('using')}</span>`
          : owned ? `<button class="btn sm" style="width:auto" data-sd="use" data-kind="skin" data-id="${it.id}">${T('use')}</button>`
            : it.vip ? `<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="sudoku">👑 VIP</button>`
              : it.stars ? `<button class="btn sm" style="width:auto" data-sd="shopTab" data-tab="stars">⭐ Stars</button>`
                : `<button class="btn sm gold" style="width:auto" data-sd="buy" data-kind="skin" data-id="${it.id}" ${me.diamonds < it.price ? 'disabled' : ''}>💎 ${it.price}</button>`;
        return `<div class="sitem"><div class="pv pkpv">${skinPrev(it.id)}</div><div class="grow"><b>${T('skinN.' + it.id)}</b>${it.vip ? ' <span class="badge-vip">VIP</span>' : ''}<div class="muted" style="font-size:12px">${owned ? T('owned') : it.price ? '💎 ' + it.price : it.vip ? 'VIP' : '⭐'}</div></div>${btn}</div>`;
      }).join('');
    }).join('');
  } else if (s.shopTab === 'boosts') {
    body = `<div class="pnote">💡❤️ ${T('boostAbout')}<br><b>${T('invN', { h: p.inv?.hint || 0, l: p.inv?.life || 0 })}</b></div>`
      + cat.boosts.map((b) => `<div class="sitem"><div class="pv pkpv"><span class="bigemo">${b.key === 'hint' ? '💡' : '❤️'}</span><span class="bxn">×${b.n}</span></div><div class="grow"><b>${b.key === 'hint' ? T('boostHint') : T('boostLife')}</b><div class="muted" style="font-size:12px">💎 ${b.price}</div></div><button class="btn sm gold" style="width:auto" data-sd="buy" data-kind="boost" data-id="${b.id}" ${me.diamonds < b.price ? 'disabled' : ''}>💎 ${b.price}</button></div>`).join('')
      + `<div class="sitem vipperk"><div class="pv pkpv"><span class="bigemo">👑</span></div><div class="grow"><b>${T('vipPerk')}</b><div class="muted" style="font-size:12px">${T('vipPerkD')}</div></div>${me.vip ? '<span class="btn sm inuse" style="width:auto">✓</span>' : '<button class="btn sm gold" style="width:auto" data-act="vipAll" data-game="sudoku">👑 VIP</button>'}</div>`;
  } else {
    const pk = (C.S.packs || []).find((x) => x.id === 'sd_master');
    body = (pk ? `<div class="sitem admiral"><div class="pv pkpv">${skinPrev('royal')}</div><div class="grow"><b>${T('packT')}</b><div class="muted" style="font-size:12px">${T('packD')}</div></div><button class="btn sm gold" style="width:auto" data-vip="sd_master">⭐ ${pk.stars}</button></div>` : '') + `<div style="margin-top:6px">${C.gemsHtml()}</div>`;
  }
  return `<div class="chips">${tabs.map(([k, l]) => `<button class="chip ${s.shopTab === k ? 'on' : ''}" data-sd="shopTab" data-tab="${k}">${l}</button>`).join('')}</div><div class="col" style="gap:10px;margin-top:12px">${body}</div>`;
}
function shopView() {
  return `<div class="screen"><div class="top-bar"><button class="icon-btn" data-sd="home" aria-label="back">${C.ICON.back}</button><h1 class="h1 grow">🛒 ${T('shop')} · 🔢</h1>${C.diamondPill()}</div>
    <div class="pad" style="margin-top:6px">${shopBody()}</div><div style="flex:1;min-height:20px"></div></div>`;
}
export const vipPreview = () => ['gold', 'sakura'].map((k) => skinPrev(k)).join('');

export function click(d) {
  const s = st();
  switch (d.sd) {
    case 'toGames': C.S.screen = 'games'; return C.render();
    case 'home': if (s.view === 'game' && s.state?.phase === 'play') C.send({ t: 'sdPause' }); s.view = 'home'; return C.render();
    case 'lv': s.level = d.l; ls.set('tw_sd_lv', d.l); C.haptic('light'); return C.render();
    case 'start': s.view = 'game'; s.over = null; s.state = null; s.sel = null; s.notes = {}; s.pend = {}; s.sent = 0; s.acked = 0; C.haptic('medium'); C.send({ t: 'sdStart', level: s.level }); return C.render();
    case 'resume': s.view = 'game'; C.send({ t: 'sdResume' }); return C.render();
    case 'unpause': return C.send({ t: 'sdResume' });
    case 'pause': return C.send({ t: 'sdPause' });
    case 'quit': return C.send({ t: 'sdEnd' });
    case 'cell': { const i = Number(d.i); s.sel = s.sel === i && !s.state?.cur[i] ? i : i; C.haptic('light'); return C.render(); }
    case 'num': return num(Number(d.v));
    case 'notes': s.notesOn = !s.notesOn; C.haptic('light'); return C.render();
    case 'erase': {
      const g = s.state; if (!g || s.sel == null) return;
      const i = s.sel;
      if (s.notes[i]?.length) { delete s.notes[i]; saveNotes(); return C.render(); }
      if (g.bad?.[i] != null) { s.sent++; return C.send({ t: 'sdErase', i, seq: s.sent }); }
      return;
    }
    case 'hint': {
      const g = s.state; if (!g || g.phase !== 'play') return;
      if (g.hints + (prof().inv?.hint || 0) <= 0) { C.toast('💡 0', true); return; }
      s.sent++; C.haptic(); return C.send({ t: 'sdHint', i: s.sel ?? -1, seq: s.sent });
    }
    case 'life': s.sent++; return C.send({ t: 'sdLife', seq: s.sent });
    case 'buyLife': s.view = 'shop'; s.shopTab = 'boosts'; return C.render();
    case 'shop': s.view = 'shop'; return C.render();
    case 'rules': s.view = 'rules'; return C.render();
    case 'shopTab': s.shopTab = d.tab; return C.render();
    case 'buy': return C.send({ t: 'sdBuy', kind: d.kind, id: d.id });
    case 'use': return C.send({ t: 'sdUse', kind: d.kind, id: d.id });
    default: return undefined;
  }
}
export function backTarget() {
  const s = st();
  if (C.S.screen !== 'sudoku') return null;
  if (s.view === 'shop' && s.state && ['play', 'paused', 'over'].includes(s.state.phase)) return () => { s.view = 'game'; C.render(); };
  if (s.view !== 'home') return () => click({ sd: 'home' });
  return () => { C.S.screen = 'games'; C.render(); };
}
