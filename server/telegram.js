// Telegram bot: /start xabari, Mini App tugmasi, Stars to'lovlari (long polling — webhook sozlash shart emas)
import fs from 'node:fs';
// Telegram xato matnidan bot holati: bloklagan / akkaunt o'chgan / /start bosmagan
export function botErrState(msg = '') {
  if (/blocked by the user/i.test(msg)) return 'blocked';
  if (/deactivated/i.test(msg)) return 'deleted';
  if (/can't initiate|chat not found|bot can't send/i.test(msg)) return 'nostart';
  return null;
}
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { POSTS, postCaption, postLink } from './posts.js';
import { greetBtn } from './greet.js';
const POST_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'img', 'post');

// Stars bilan sotiladigan narsalar: barcha o'yinlar uchun umumiy olmos to'plamlari va o'yinlarning maxsus to'plamlari
const GEM_T = {
  uz: (n) => `${n} olmos`, ru: (n) => `${n} алмазов`, en: (n) => `${n} diamonds`,
};
const gemTitle = (n) => ({ uz: GEM_T.uz(n), ru: GEM_T.ru(n), en: GEM_T.en(n) });
// Stars bilan sotiladigan narsalar: barcha o'yinlar uchun umumiy olmos to'plamlari va o'yinlarning maxsus to'plamlari.
// Hammasining narxi (va olmos to'plamlarida olmos soni ham) admin panelidan jonli o'zgartiriladi.
export const STAR_PACKS = [
  { id: 'd1', stars: 15, diamonds: 150, gem: true },
  { id: 'd2', stars: 25, diamonds: 300, gem: true },
  { id: 'd3', stars: 35, diamonds: 500, gem: true },
  { id: 'durak_royal', game: 'durak', stars: 39, diamonds: 300, durak: { back: 'royal', table: 'royal' },
    title: { uz: "👑 Qirollik to'plami (Durak)", ru: '👑 Королевский набор (Дурак)', en: '👑 Royal pack (Durak)' },
    desc: { uz: "Qirollik kartalari + qirollik stoli + 300 olmos", ru: 'Королевские карты + королевский стол + 300 алмазов', en: 'Royal card backs + royal table + 300 diamonds' } },
  { id: 'boom_cosmic', game: 'boom', stars: 29, diamonds: 200, party: { game: 'boom', own: { backs: 'cosmic' }, sel: { back: 'cosmic' }, inv: { defuse: 5 } },
    title: { uz: "🌌 Kosmik to'plam (Portla!)", ru: '🌌 Космический набор (Взрыв!)', en: '🌌 Cosmic pack (Boom!)' },
    desc: { uz: "Kosmik karta orqasi + 5 zararsizlantirish + 200 olmos", ru: 'Космическая рубашка + 5 обезвреживаний + 200 алмазов', en: 'Cosmic card back + 5 defuses + 200 diamonds' } },
  { id: 'caravan_sultan', game: 'caravan', stars: 29, diamonds: 200, party: { game: 'caravan', own: { skins: 'sultan' }, sel: { skin: 'sultan' }, inv: { reroll: 5 } },
    title: { uz: "👑 Sulton karvoni", ru: '👑 Караван султана', en: "👑 Sultan's caravan" },
    desc: { uz: "Sulton tuyalari + 5 qayta tashlash + 200 olmos", ru: 'Верблюды султана + 5 перебросов + 200 алмазов', en: 'Sultan camels + 5 re-rolls + 200 diamonds' } },
  { id: 'blast_gem', game: 'blast', stars: 29, diamonds: 200, party: { game: 'blast', own: { skins: 'gem' }, sel: { skin: 'gem' }, inv: { rescue: 5 } },
    title: { uz: "💎 Javohir bloklar (Blok Master)", ru: '💎 Блоки-самоцветы (Блок Мастер)', en: '💎 Gem blocks (Block Master)' },
    desc: { uz: "Javohir kubiklar + 5 qutqaruv + 200 olmos", ru: 'Кубики-самоцветы + 5 спасений + 200 алмазов', en: 'Gem cubes + 5 rescues + 200 diamonds' } },
  { id: 'match_royal', game: 'match', stars: 29, diamonds: 200, party: { game: 'match', own: { skins: 'royal' }, sel: { skin: 'royal' }, inv: { hint: 10, shuffle: 5 } },
    title: { uz: "👑 Qirollik plitkalari (Animal Match)", ru: '👑 Королевские плитки (Animal Match)', en: '👑 Royal tiles (Animal Match)' },
    desc: { uz: "Qirollik plitkalari + 10 maslahat + 5 aralashtirish + 200 olmos", ru: 'Королевские плитки + 10 подсказок + 5 перемешиваний + 200 алмазов', en: 'Royal tiles + 10 hints + 5 shuffles + 200 diamonds' } },
  { id: 'tf_royal', game: 'g2048', stars: 29, diamonds: 200, party: { game: 'g2048', own: { skins: 'royal' }, sel: { skin: 'royal' }, inv: { undo: 10, hammer: 5 } },
    title: { uz: "👑 Qirollik plitkalari (2048)", ru: '👑 Королевские плитки (2048)', en: '👑 Royal tiles (2048)' },
    desc: { uz: "Qirollik plitkalari + 10 ortga qaytarish + 5 bolg'a + 200 olmos", ru: 'Королевские плитки + 10 отмен + 5 молотков + 200 алмазов', en: 'Royal tiles + 10 undos + 5 hammers + 200 diamonds' } },
  { id: 'sd_master', game: 'sudoku', stars: 29, diamonds: 200, party: { game: 'sudoku', own: { skins: 'royal' }, sel: { skin: 'royal' }, inv: { hint: 10, life: 5 } },
    title: { uz: "👑 Usta to'plami (Sudoku)", ru: '👑 Набор мастера (Судоку)', en: '👑 Master pack (Sudoku)' },
    desc: { uz: "Qirollik mavzusi + 10 maslahat + 5 qo'shimcha imkon + 200 olmos", ru: 'Королевская тема + 10 подсказок + 5 доп. жизней + 200 алмазов', en: 'Royal theme + 10 hints + 5 extra lives + 200 diamonds' } },
  { id: 'sea_admiral', game: 'sea', stars: 49, sea: { skin: 'admiral', inv: { bomb: 5, radar: 5, torpedo: 5 } },
    title: { uz: "⚓ Admiral to'plami", ru: '⚓ Набор адмирала', en: '⚓ Admiral pack' },
    desc: { uz: "Admiral kemalari + 5 bomba, 5 radar, 5 torpeda (Dengiz Jangi+)", ru: 'Корабли адмирала + 5 бомб, 5 радаров, 5 торпед (Морской бой+)', en: 'Admiral ships + 5 bombs, 5 radars, 5 torpedoes (Sea Battle+)' } },
];
for (const p of STAR_PACKS) if (p.gem) p.title = gemTitle(p.diamonds);
// O'zi xohlagan miqdor: minimum `min` olmos, har 100 olmos = `per100` ⭐ (yuqoriga yaxlitlanadi)
export const CUSTOM_GEMS = { min: 100, per100: 10, max: 100000 };
export const customStars = (n) => Math.max(1, Math.ceil((n * CUSTOM_GEMS.per100) / 100));
// Eski to'lov havolalari (oldingi narxlar) hali ham ishlashi uchun — do'konda ko'rinmaydi
const LEGACY = {
  g150: { diamonds: 150, title: gemTitle(150) }, g700: { diamonds: 700, title: gemTitle(700) }, g2000: { diamonds: 2000, title: gemTitle(2000) },
};
export function publicPacks() {
  return STAR_PACKS.map(({ id, game, stars, diamonds, gem, title }) => ({ id, game, stars, diamonds, gem, title }));
}
export function priceState() {
  return { m1: PLANS.m1.stars, m3: PLANS.m3.stars, packs: Object.fromEntries(STAR_PACKS.map((p) => [p.id, p.stars])),
    gems: Object.fromEntries(STAR_PACKS.filter((p) => p.gem).map((p) => [p.id, p.diamonds])), custom: { min: CUSTOM_GEMS.min, per100: CUSTOM_GEMS.per100 } };
}
// Admin panelidan narxlarni jonli o'zgartirish (server qayta ishga tushmaydi)
export function setStarPrices(pr = {}) {
  const ok = (n) => Number.isInteger(n) && n >= 1 && n <= 100000;
  if (ok(pr.m1)) PLANS.m1.stars = pr.m1;
  if (ok(pr.m3)) PLANS.m3.stars = pr.m3;
  for (const p of STAR_PACKS) {
    if (ok(pr.packs?.[p.id])) p.stars = pr.packs[p.id];
    if (p.gem && ok(pr.gems?.[p.id])) { p.diamonds = pr.gems[p.id]; p.title = gemTitle(p.diamonds); }
  }
  if (ok(pr.custom?.min)) CUSTOM_GEMS.min = Math.min(pr.custom.min, CUSTOM_GEMS.max);
  if (ok(pr.custom?.per100)) CUSTOM_GEMS.per100 = pr.custom.per100;
  return priceState();
}
const PLANS = {
  m1: { stars: Number(process.env.VIP_PRICE_1M || 69), days: 30, subscription: true },
  m3: { stars: Number(process.env.VIP_PRICE_3M || 199), days: 90, subscription: false },
};
// plan nomidan narsani topish: VIP, to'plam, "gc<n>" (o'zi kiritgan olmos) yoki eski to'plam
// Admin uchun: to'lov nomi (o'zbekcha)
export function planTitle(plan) {
  const p = planOf(plan, true);
  if (!p) return plan;
  if (p.days) return `👑 VIP · ${p.days} kun`;
  const t = p.title ?? (p.diamonds ? gemTitle(p.diamonds) : null);
  return (t && typeof t === 'object' ? t.uz : t) || plan;
}
function planOf(plan, forPay = false) {
  if (PLANS[plan]) return PLANS[plan];
  const pk = STAR_PACKS.find((p) => p.id === plan);
  if (pk) return pk;
  const m = /^gc(\d{1,6})$/.exec(plan || '');
  if (m) {
    const n = Number(m[1]);
    if (forPay ? n >= 1 && n <= CUSTOM_GEMS.max : n >= CUSTOM_GEMS.min && n <= CUSTOM_GEMS.max) return { diamonds: n, stars: customStars(n), title: gemTitle(n) };
    return null;
  }
  return forPay ? LEGACY[plan] || null : null;
}

const TEXT = {
  uz: {
    start: "🎲 <b>Tycoon World</b>ga xush kelibsiz!\n\n🏙 Registon, Chorsu, Tashkent City — hammasini sotib oling!\n💰 Ijara yig'ing, uy va mehmonxonalar quring\n👥 Do'stlar bilan yoki botlarga qarshi o'ynang\n🎁 Har kuni bonus va omad g'ildiragi\n\nPastdagi <b>🎮 O'ynash</b> tugmasini bosing!",
    play: "🎮 O'ynash",
    m1: 'VIP Magnat — 1 oy', m3: 'VIP Magnat — 3 oy',
    desc: "Skinlar, 6 kishilik xona, Dunyo xaritasi, reaksiyalar, har kuni +30 olmos",
    paid: (d) => `👑 VIP faollashtirildi! Amal qilish muddati: ${d}`,
    giftVip: (v) => `🎁 Sizga ${v.days} kunlik VIP sovg'a qilindi!`,
    giftDiamonds: (v) => `🎁 Sizga ${v.n} 💎 olmos sovg'a qilindi!`,
    weeklyPrize: (v) => `🏆 Haftalik reytingda ${v.place}-o'rin! Mukofot: ${v.n} 💎`,
  },
  ru: {
    start: '🎲 Добро пожаловать в <b>Tycoon World</b>!\n\n🏙 Регистан, Красная площадь, Москва-Сити — скупайте всё!\n💰 Собирайте аренду, стройте дома и отели\n👥 Играйте с друзьями или против ботов\n🎁 Ежедневный бонус и колесо удачи\n\nНажмите <b>🎮 Играть</b> ниже!',
    play: '🎮 Играть',
    m1: 'VIP Магнат — 1 месяц', m3: 'VIP Магнат — 3 месяца',
    desc: 'Скины, комнаты на 6 игроков, карта «Столицы мира», реакции, +30 алмазов ежедневно',
    paid: (d) => `👑 VIP активирован! Действует до: ${d}`,
    giftVip: (v) => `🎁 Вам подарили VIP на ${v.days} дн.!`,
    giftDiamonds: (v) => `🎁 Вам подарили ${v.n} 💎 алмазов!`,
    weeklyPrize: (v) => `🏆 ${v.place} место в недельном рейтинге! Награда: ${v.n} 💎`,
  },
  en: {
    start: '🎲 Welcome to <b>Tycoon World</b>!\n\n🏙 Registan, Red Square, Burj Khalifa — buy them all!\n💰 Collect rent, build houses and hotels\n👥 Play with friends or against bots\n🎁 Daily bonus and lucky wheel\n\nTap <b>🎮 Play</b> below!',
    play: '🎮 Play',
    m1: 'VIP Tycoon — 1 month', m3: 'VIP Tycoon — 3 months',
    desc: 'Skins, 6-player rooms, World map, reactions, +30 diamonds daily',
    paid: (d) => `👑 VIP activated! Valid until: ${d}`,
    giftVip: (v) => `🎁 You got ${v.days} days of VIP as a gift!`,
    giftDiamonds: (v) => `🎁 You got ${v.n} 💎 diamonds as a gift!`,
    weeklyPrize: (v) => `🏆 #${v.place} in the weekly leaderboard! Prize: ${v.n} 💎`,
  },
};
// Bot profilidagi matnlar ("Bu bot nima qila oladi?" va qisqa tavsif)
const ABOUT = {
  uz: {
    desc: "🎮 Tycoon World — 7 ta o'yin bitta ilovada!\n\n🏙 Tycoon World — shaharlarni sotib ol, ijara yig'\n🐼 Animal Match — bir xil rasmlarni ula\n🧱 Blok Master — qator va ustunlarni o'chir\n🃏 Durak — 3D stol, 2–6 kishi\n⚓ Dengiz Jangi+ — bomba va radar bilan\n💣 Portla! — bomba chiqmasin\n🐪 Ludo 2 — tuyalar poygasi\n\n👥 Do'stlar bilan yoki botlarga qarshi\n🏆 Har o'yinda reyting · 🎁 Kunlik bonus\n👑 Bitta VIP — hamma o'yinda\n\n👇 START ni bosing!",
    short: "🎮 7 ta o'yin bitta joyda: Tycoon, Durak, Animal Match, Blok Master va boshqalar!",
  },
  ru: {
    desc: "🎮 Tycoon World — 7 игр в одном приложении!\n\n🏙 Tycoon World — покупай города, собирай аренду\n🐼 Animal Match — соединяй одинаковые картинки\n🧱 Блок Мастер — очищай ряды и столбцы\n🃏 Дурак — 3D стол, 2–6 игроков\n⚓ Морской бой+ — с бомбами и радаром\n💣 Взрыв! — не вытяни бомбу\n🐪 Ludo 2 — гонка верблюдов\n\n👥 С друзьями или против ботов\n🏆 Рейтинг в каждой игре · 🎁 Ежедневный бонус\n👑 Один VIP — во всех играх\n\n👇 Нажмите СТАРТ!",
    short: "🎮 7 игр в одном: Tycoon, Дурак, Animal Match, Блок Мастер и другие!",
  },
  en: {
    desc: "🎮 Tycoon World — 7 games in one app!\n\n🏙 Tycoon World — buy cities, collect rent\n🐼 Animal Match — connect identical pictures\n🧱 Block Master — clear rows and columns\n🃏 Durak — 3D table, 2–6 players\n⚓ Sea Battle+ — with bombs and radar\n💣 Boom! — don't draw the bomb\n🐪 Ludo 2 — camel race\n\n👥 Play with friends or against bots\n🏆 A leaderboard for every game · 🎁 Daily bonus\n👑 One VIP — every game\n\n👇 Tap START!",
    short: "🎮 7 games in one: Tycoon, Durak, Animal Match, Block Master and more!",
  },
  kk: {
    desc: "🎮 Tycoon World — бір қосымшада 7 ойын!\n\n🏙 Tycoon World — қалаларды сатып ал, жалдау ақысын жина\n🐼 Animal Match — бірдей суреттерді қос\n🧱 Блок Мастер — қатар мен бағанды тазала\n🃏 Дурак — 3D үстел, 2–6 ойыншы\n⚓ Теңіз шайқасы+ — бомба және радармен\n💣 Жарылыс! — бомбаны тартпа\n🐪 Ludo 2 — түйелер жарысы\n\n👥 Достармен немесе боттарға қарсы\n🏆 Әр ойында рейтинг · 🎁 Күнделікті бонус\n👑 Бір VIP — барлық ойында\n\n👇 START басыңыз!",
    short: "🎮 Бір жерде 7 ойын: Tycoon, Дурак, Animal Match, Блок Мастер және т.б.!",
  },
  ky: {
    desc: "🎮 Tycoon World — бир тиркемеде 7 оюн!\n\n🏙 Tycoon World — шаарларды сатып ал, ижара чогулт\n🐼 Animal Match — бирдей сүрөттөрдү туташтыр\n🧱 Блок Мастер — катар менен мамычаны тазала\n🃏 Дурак — 3D стол, 2–6 оюнчу\n⚓ Деңиз салгылашы+ — бомба жана радар менен\n💣 Жарылуу! — бомбаны тартпа\n🐪 Ludo 2 — төөлөр жарышы\n\n👥 Достор менен же ботторго каршы\n🏆 Ар оюнда рейтинг · 🎁 Күнүмдүк бонус\n👑 Бир VIP — бардык оюнда\n\n👇 START басыңыз!",
    short: "🎮 Бир жерде 7 оюн: Tycoon, Дурак, Animal Match, Блок Мастер жана башкалар!",
  },
  tg: {
    desc: "🎮 Tycoon World — 7 бозӣ дар як барнома!\n\n🏙 Tycoon World — шаҳрҳоро харед, иҷора ҷамъ кунед\n🐼 Animal Match — расмҳои якхеларо пайваст кунед\n🧱 Блок Мастер — қатор ва сутунҳоро тоза кунед\n🃏 Дурак — мизи 3D, 2–6 бозингар\n⚓ Ҷанги баҳрӣ+ — бо бомба ва радар\n💣 Таркиш! — бомбаро накашед\n🐪 Ludo 2 — пойгаи шутурон\n\n👥 Бо дӯстон ё зидди ботҳо\n🏆 Рейтинг дар ҳар бозӣ · 🎁 Бонуси ҳаррӯза\n👑 Як VIP — дар ҳамаи бозиҳо\n\n👇 START-ро пахш кунед!",
    short: "🎮 7 бозӣ дар як ҷо: Tycoon, Дурак, Animal Match, Блок Мастер ва ғайра!",
  },
};

// O'yinchilar guruhi (mini app'dagi taklif oynasi shu yerga olib kiradi)
export const GROUP = (process.env.GROUP || 'tycoon_world_official').replace(/^@/, '');
const CHANNEL = (process.env.CHANNEL || 'tycoon_world_2026').replace(/^@/, '');
// /posts qayerga joylanadi (guruh yoki kanal username'i)
const POST_CHAT = (process.env.POST_CHAT || 'tycoon_world_official').replace(/^@/, '');

// /start xabari — 3 tilda (rasm ostidagi matn 1024 belgidan oshmasligi kerak)
const WELCOME_PARTS = {
  uz: "🇺🇿 <b>Xush kelibsiz!</b> Bitta ilovada 7 ta o'yin: 🏙 <b>Tycoon World</b>, 🐼 <b>Animal Match</b>, 🧱 <b>Blok Master</b>, 🃏 <b>Durak</b>, ⚓ <b>Dengiz Jangi+</b>, 💣 <b>Portla!</b> va 🐪 <b>Ludo 2</b>. Do'stlar bilan yoki botlarga qarshi o'ynang!",
  ru: "🇷🇺 <b>Добро пожаловать!</b> 7 игр в одном приложении: 🏙 <b>Tycoon World</b>, 🐼 <b>Animal Match</b>, 🧱 <b>Блок Мастер</b>, 🃏 <b>Дурак</b>, ⚓ <b>Морской бой+</b>, 💣 <b>Взрыв!</b> и 🐪 <b>Ludo 2</b>. Играйте с друзьями или против ботов!",
  en: "🇬🇧 <b>Welcome!</b> 7 games in one app: 🏙 <b>Tycoon World</b>, 🐼 <b>Animal Match</b>, 🧱 <b>Block Master</b>, 🃏 <b>Durak</b>, ⚓ <b>Sea Battle+</b>, 💣 <b>Boom!</b> and 🐪 <b>Ludo 2</b>. Play with friends or against bots!",
};
// Foydalanuvchi tili birinchi; boshqa tillar uchun ingliz tili birinchi
function welcomeText(langCode) {
  const l = String(langCode || '').slice(0, 2);
  const order = l === 'uz' ? ['uz', 'ru', 'en'] : ['ru', 'kk', 'ky', 'tg', 'be', 'uk'].includes(l) ? ['ru', 'uz', 'en'] : ['en', 'ru', 'uz'];
  return `🎲 <b>TYCOON WORLD</b>\n\n${order.map((k) => WELCOME_PARTS[k]).join('\n\n')}\n\n📖 Rules · Qoidalar · Правила: @${CHANNEL}\n👥 In groups · Guruhda · В группе: /game`;
}
const GAME_HINT = "guruhda yozing · пишите в группе · use it in a group";
const GROUP_WELCOME = `🎲 <b>Tycoon World</b> guruhga qo'shildi! · добавлен в группу! · joined the group!

🇺🇿 /game yozing va 9 ta o'yindan birini tanlang. Hech kim qo'shilmasa — bot bilan o'ynaysiz.
🇷🇺 Напишите /game и выберите одну из 9 игр. Если никто не присоединится — сыграете с ботом.
🇬🇧 Type /game and pick one of 9 games. If nobody joins, you play with a bot.

🏆 /tournament — guruh turniri · турнир группы · group tournament (admin)`;

const pickLang = (l) => (/^(kk|ky|tg)/.test(l || '') ? l.slice(0, 2) : /^(ru|uk|be)/.test(l || '') ? 'ru' : /^uz/.test(l || '') ? 'uz' : /^en/.test(l || '') ? 'en' : 'uz');
// Qozoq, qirg'iz, tojik tillari uchun qisqa matnlar (qolganlari ruscha)
const ruBase = (L) => (['kk', 'ky', 'tg'].includes(L) ? 'ru' : L);

const tr = (lang) => TEXT[lang] || (/^(ru|uk|be|kk|ky|tg)/.test(lang || '') ? TEXT.ru : lang === 'uz' ? TEXT.uz : TEXT.en);

export class TelegramBot {
  constructor({ token, webAppUrl, store, onVip, isAdmin = () => false }) {
    this.isAdmin = isAdmin; // (telegramUser) => boolean
    this.adminCmdSet = new Set();
    this.token = token;
    this.webAppUrl = webAppUrl;
    this.store = store;
    this.onVip = onVip; // (userId) => void — klientga yangi holatni yuborish
    this.offset = 0;
    this.members = new Set(); // guruhda borligi aniqlanganlar
    this.running = false;
  }

  async api(method, body = {}) {
    // tarmoq uzilishi (fetch failed) bo'lsa 2 marta qayta urinamiz; sababini logga yozamiz
    let res;
    for (let k = 0; ; k++) {
      try {
        res = await fetch(`https://api.telegram.org/bot${this.token}/${method}`, {
          method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
          signal: AbortSignal.timeout(((body.timeout || 0) + 20) * 1000),
        });
        break;
      } catch (e) {
        if (k >= 2) throw new Error(`${method}: ${e.message}${e.cause ? ' (' + (e.cause.code || e.cause.message) + ')' : ''}`);
        await new Promise((r) => setTimeout(r, 1000 * (k + 1)));
      }
    }
    const j = await res.json();
    if (!j.ok) throw new Error(`${method}: ${j.description}`);
    return j.result;
  }

  // fayl bilan so'rov (rasm yuborish / almashtirish)
  async apiForm(method, fields = {}, file = null) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) if (v != null) fd.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
    if (file) fd.append(file.field, new Blob([file.data], { type: file.type || 'image/png' }), file.name || 'image.png');
    const res = await fetch(`https://api.telegram.org/bot${this.token}/${method}`, { method: 'POST', body: fd });
    const j = await res.json();
    if (!j.ok) throw new Error(`${method}: ${j.description}`);
    return j.result;
  }

  async setup() {
    try {
      await this.api('deleteWebhook', { drop_pending_updates: false });
      if (this.webAppUrl) {
        await this.api('setChatMenuButton', { menu_button: { type: 'web_app', text: '🎮 Play', web_app: { url: this.webAppUrl } } });
      }
      await this.api('setMyCommands', { commands: [{ command: 'start', description: "🎲 O'ynash / Играть / Play" }, { command: 'rules', description: '📖 Qoidalar · Правила · Rules' }] });
      // Profil matnlari: standart (o'zbekcha) + ru + en
      for (const [lang, a] of Object.entries(ABOUT)) {
        const code = lang === 'uz' ? undefined : lang;
        await this.api('setMyDescription', { description: a.desc, language_code: code }).catch((e) => console.error('[bot] desc', lang, e.message));
        await this.api('setMyShortDescription', { short_description: a.short, language_code: code }).catch((e) => console.error('[bot] short', lang, e.message));
      }
      await this.api('setMyDescription', { description: ABOUT.uz.desc, language_code: 'uz' }).catch(() => {});
      await this.api('setMyShortDescription', { short_description: ABOUT.uz.short, language_code: 'uz' }).catch(() => {});
      const me = await this.api('getMe');
      this.username = me.username;
      this.botId = me.id;
      await this.api('setMyCommands', { commands: [{ command: 'game', description: "🎲 Yangi o'yin · Новая игра · New game" }, { command: 'tournament', description: '🏆 Turnir · Турнир · Tournament (admin)' }, { command: 'rules', description: '📖 Qoidalar · Правила · Rules' }], scope: { type: 'all_group_chats' } }).catch((e) => console.error('[bot] group cmds', e.message));
      console.log(`[bot] @${me.username} tayyor, webApp=${this.webAppUrl || '(yo\'q)'}`);
    } catch (e) {
      console.error('[bot] setup xato:', e.message);
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.setup().then(() => this.poll());
  }

  async poll() {
    while (this.running) {
      try {
        const updates = await this.api('getUpdates', {
          offset: this.offset, timeout: 25, allowed_updates: ['message', 'callback_query', 'pre_checkout_query', 'my_chat_member'],
        });
        for (const u of updates) {
          this.offset = u.update_id + 1;
          this.onUpdate(u).catch((e) => console.error('[bot] update', e.message));
        }
      } catch (e) {
        console.error('[bot] poll', e.message);
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
  }

  async onUpdate(u) {
    // user botni bloklasa/blokdan chiqarsa Telegram shuni yuboradi — admin paneldagi "Chiqib ketganlar" shundan
    if (u.my_chat_member) {
      const c = u.my_chat_member;
      if (c.chat?.type === 'private' && c.from) this.hub?.markBot(c.from.id, c.new_chat_member?.status === 'kicked' ? 'blocked' : 'ok');
      return;
    }
    if (u.pre_checkout_query) {
      const q = u.pre_checkout_query;
      const ok = typeof q.invoice_payload === 'string' && q.invoice_payload.startsWith('vip:');
      return this.api('answerPreCheckoutQuery', { pre_checkout_query_id: q.id, ok, error_message: ok ? undefined : 'Invalid' });
    }
    if (u.callback_query && /^post:/.test(u.callback_query.data || '')) return this.onPostCb(u.callback_query);
    if (u.callback_query && u.callback_query.data === 'greet:off') return this.setGreet(u.callback_query.from, false, u.callback_query);
    if (u.callback_query) return this.hub?.group.onCallback(u.callback_query);
    const m = u.message;
    if (!m) return;
    if (m.successful_payment) return this.onPaid(m);
    if (m.chat?.type === 'private' && m.from) this.hub?.markBot(m.from.id, 'ok');
    const admin = m.from && this.isAdmin({ id: String(m.from.id), username: m.from.username });
    // Adminning chatida /admin buyrug'ini menyuga qo'shamiz (faqat unga ko'rinadi)
    if (admin && !this.adminCmdSet.has(m.chat.id)) {
      this.adminCmdSet.add(m.chat.id);
      this.api('setMyCommands', {
        commands: [{ command: 'start', description: "🎲 O'ynash" }, { command: 'admin', description: '🛡 Admin panel' }, { command: 'posts', description: '📢 Kanal postlari' }],
        scope: { type: 'chat', chat_id: m.chat.id },
      }).catch((e) => console.error('[bot] admin cmds', e.message));
    }
    if (typeof m.text === 'string' && /^\/admin(@\w+)?$/.test(m.text.trim())) {
      if (!admin || !this.webAppUrl) return; // boshqalarga javob bermaymiz
      return this.api('sendMessage', {
        chat_id: m.chat.id, text: '🛡 <b>Admin panel</b>\nStatistika, userlar, o\'yinlar, rasmlar va xabar yuborish.', parse_mode: 'HTML',
        reply_markup: { inline_keyboard: [[{ text: '🛡 Admin panelni ochish', web_app: { url: `${this.webAppUrl}/?screen=admin` } }]] },
      });
    }
    if (typeof m.text === 'string' && /^\/salom(@\w+)?$/.test(m.text.trim()) && m.chat.type === 'private') return this.setGreet(m.from, true);
    // /yangiyil — admin uchun Yangi yil tabrigini oldindan ko'rish (faqat o'ziga keladi)
    if (typeof m.text === 'string' && /^\/yangiyil(@\w+)?$/.test(m.text.trim()) && m.chat.type === 'private') {
      if (!admin || !this.hub?.newYear) return;
      for (const lang of ['uz', 'ru', 'en']) await this.hub.newYear.send({ id: m.from.id, name: m.from.first_name, lang, bot_state: 'ok' });
      return this.api('sendMessage', { chat_id: m.chat.id, text: "👆 Yangi yil tabrigi shunday ko'rinadi (uz / ru / en). Hammaga 1-yanvar 00:00 da (Toshkent) avtomatik yuboriladi. Sovg'a (+500 olmos) 1–10 yanvar orasida botga kirganda o'zi tushadi." });
    }
    if (typeof m.text === 'string' && /^\/posts?(@\w+)?$/.test(m.text.trim()) && m.chat.type === 'private') {
      if (!admin) return;
      return this.sendPosts(m.chat.id);
    }
    const isGroup = m.chat.type === 'group' || m.chat.type === 'supergroup';
    const text = typeof m.text === 'string' ? m.text.trim() : '';
    const cmd = (text.match(/^\/(\w+)(@\w+)?/) || [])[1] || null;
    const cmdBot = (text.match(/^\/\w+@(\w+)/) || [])[1];
    if (cmdBot && this.username && cmdBot.toLowerCase() !== this.username.toLowerCase()) return; // boshqa botga yozilgan

    // Bot guruhga qo'shildi
    if (isGroup && m.new_chat_members?.some((x) => x.id === this.botId)) return this.groupWelcome(m.chat.id, m.from?.language_code);

    if (cmd === 'tournament' || cmd === 'turnir') {
      if (!isGroup) return this.api('sendMessage', { chat_id: m.chat.id, text: '🏆 /tournament — faqat guruhda · только в группе · groups only' });
      return this.hub?.tour.menu(m);
    }
    if (cmd === 'game' || cmd === 'play') {
      if (!isGroup) return this.sendWelcome(m, true);
      return this.hub?.group.menu(m);
    }
    if (cmd === 'start' || cmd === 'help' || cmd === 'rules') {
      if (isGroup) return this.groupWelcome(m.chat.id, m.from?.language_code);
      return this.sendWelcome(m);
    }
  }

  // ertalabki salomni yoqish/o'chirish
  async setGreet(from, on, q = null) {
    const u = await this.store.get(String(from.id));
    const b = greetBtn(u?.lang || from.language_code);
    // o'chirganlar ro'yxati alohida sozlamada (o'yin ma'lumotlari bilan aralashmasin)
    let off = []; try { off = JSON.parse((await this.store.getSetting('greet_off')) || '[]'); } catch { off = []; }
    const id = String(from.id);
    off = on ? off.filter((x) => x !== id) : [...new Set([...off, id])];
    await this.store.setSetting('greet_off', JSON.stringify(off));
    if (q) this.api('answerCallbackQuery', { callback_query_id: q.id, text: on ? b.onDone : b.offDone }).catch(() => {});
    return this.api('sendMessage', { chat_id: from.id, text: on ? b.onDone : b.offDone }).catch(() => {});
  }

  // ---- kanal postlari (/posts) ----
  async postPhoto(chatId, p, extraRows = []) {
    const bot = this.username || 'TycoonWorldBot';
    const reply_markup = { inline_keyboard: [[{ text: "🎮 O'ynash", url: postLink(bot, p.key) }], ...extraRows] };
    return this.apiForm('sendPhoto', { chat_id: chatId, caption: postCaption(p), parse_mode: 'HTML', reply_markup },
      { field: 'photo', data: fs.readFileSync(path.join(POST_DIR, `${p.key}.jpg`)), name: `${p.key}.jpg`, type: 'image/jpeg' });
  }
  async sendPosts(chatId) {
    await this.api('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: `📢 <b>Kanal postlari</b> (${POSTS.length} ta)\n\nHar birining tagida «📢 Kanalga» tugmasi bor — bosilsa post @${POST_CHAT} ga shu ko'rinishda yuboriladi. Matnni nusxalab, o'zingiz ham joylashingiz mumkin.\n\n⚠️ Bot @${POST_CHAT} da a'zo (kanal bo'lsa — admin) bo'lishi kerak.` });
    for (const p of POSTS) {
      try { await this.postPhoto(chatId, p, [[{ text: `📢 @${POST_CHAT} ga`, callback_data: `post:${p.key}` }]]); } catch (e) { console.error('[bot] posts', e.message); }
    }
    return this.api('sendMessage', { chat_id: chatId, text: '👆 Hammasini birdan yuborish:', reply_markup: { inline_keyboard: [[{ text: `📢 Hammasini @${POST_CHAT} ga (${POSTS.length})`, callback_data: 'post:all' }]] } });
  }
  async onPostCb(q) {
    const admin = this.isAdmin({ id: String(q.from.id), username: q.from.username });
    if (!admin) return this.api('answerCallbackQuery', { callback_query_id: q.id }).catch(() => {});
    const key = q.data.slice(5);
    const list = key === 'all' ? POSTS : POSTS.filter((p) => p.key === key);
    this.api('answerCallbackQuery', { callback_query_id: q.id, text: `📢 Yuborilmoqda: ${list.length} ta…` }).catch(() => {});
    let ok = 0, err = '';
    for (const p of list) {
      try { await this.postPhoto('@' + POST_CHAT, p); ok++; } catch (e) { err = e.message; }
      if (list.length > 1) await new Promise((r) => setTimeout(r, 1500));
    }
    return this.api('sendMessage', { chat_id: q.message.chat.id, text: ok === list.length ? `✅ @${POST_CHAT} ga yuborildi: ${ok} ta` : `⚠️ Yuborildi: ${ok}/${list.length}. Xato: ${err}\nBot @${POST_CHAT} ga qo'shilganini tekshiring (kanal bo'lsa — admin).` }).catch(() => {});
  }

  links(code) {
    const bot = this.username || 'TycoonWorldBot';
    return {
      app: `https://t.me/${bot}?startapp=${code}`,   // Main Mini App to'g'ridan-to'g'ri ochiladi
      start: `https://t.me/${bot}?start=${code}`,    // zaxira: bot chati orqali
      addGroup: `https://t.me/${bot}?startgroup=play`,
      channel: `https://t.me/${CHANNEL}`,
    };
  }

  // Mini App ichidagi "Ulashish": tayyor xabar (banner + "O'yinga qo'shilish" tugmasi) — Bot API 8.0 savePreparedInlineMessage
  async prepareShare(userId, kind, code, user) {
    const L = pickLang(user?.lang);
    const nm = String(user?.name || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const T = {
      uz: { boom: `💣 <b>Portla!</b> — ${nm} sizni portlovchi kartalar o'yiniga chaqiryapti!\n\n🔑 Xona: <b>${code}</b>`, caravan: `🐪 <b>Ludo 2</b> — ${nm} sizni karvon poygasiga chaqiryapti!\n\n🔑 Xona: <b>${code}</b>`, durak: `🃏 <b>Durak</b> — ${nm} sizni karta o'yiniga chaqiryapti!\n\n🔑 Xona: <b>${code}</b>`, sea: `⚓ <b>Dengiz Jangi+</b> — ${nm} sizni duelga chaqiryapti!\n\n💣 Bomba, 📡 radar, 🚀 torpeda\n🔑 Xona: <b>${code}</b>`, room: `🎲 <b>Tycoon World</b> — o'yinga taklif!\n\n${nm} sizni o'yinga chaqiryapti 🏙\n🔑 Xona: <b>${code}</b>`, invite: `🎲 <b>Tycoon World</b> — do'stlar bilan biznes o'yini!\n\n🏙 Registon, Chorsu, Tashkent City — hammasini sotib ol!\n🎁 Qo'shilsang +100 olmos sovg'a`, win: `🏆 Men <b>Tycoon World</b>da ${code}-o'rinni oldim! Sen ham o'ynab ko'r 🎲`, join: "🎮 O'yinga qo'shilish", play: "🎮 O'ynash" },
      ru: { boom: `💣 <b>Взрыв!</b> — ${nm} зовёт вас в игру со взрывными картами!\n\n🔑 Комната: <b>${code}</b>`, caravan: `🐪 <b>Ludo 2</b> — ${nm} зовёт вас на гонку караванов!\n\n🔑 Комната: <b>${code}</b>`, durak: `🃏 <b>Дурак</b> — ${nm} зовёт вас сыграть в карты!\n\n🔑 Комната: <b>${code}</b>`, sea: `⚓ <b>Морской бой+</b> — ${nm} вызывает вас на дуэль!\n\n💣 Бомбы, 📡 радар, 🚀 торпеды\n🔑 Комната: <b>${code}</b>`, room: `🎲 <b>Tycoon World</b> — приглашение в игру!\n\n${nm} зовёт вас сыграть 🏙\n🔑 Комната: <b>${code}</b>`, invite: `🎲 <b>Tycoon World</b> — бизнес-игра с друзьями!\n\n🏙 Скупай Регистан, Москва-Сити и Бурдж-Халифу!\n🎁 За вход +100 алмазов`, win: `🏆 Я занял ${code} место в <b>Tycoon World</b>! Попробуй и ты 🎲`, join: '🎮 Присоединиться', play: '🎮 Играть' },
      en: { boom: `💣 <b>Boom!</b> — ${nm} invites you to an exploding cards game!\n\n🔑 Room: <b>${code}</b>`, caravan: `🐪 <b>Ludo 2</b> — ${nm} invites you to a caravan race!\n\n🔑 Room: <b>${code}</b>`, durak: `🃏 <b>Durak</b> — ${nm} invites you to a card game!\n\n🔑 Room: <b>${code}</b>`, sea: `⚓ <b>Sea Battle+</b> — ${nm} challenges you to a duel!\n\n💣 Bombs, 📡 radar, 🚀 torpedoes\n🔑 Room: <b>${code}</b>`, room: `🎲 <b>Tycoon World</b> — game invite!\n\n${nm} invites you to play 🏙\n🔑 Room: <b>${code}</b>`, invite: `🎲 <b>Tycoon World</b> — a business game with friends!\n\n🏙 Buy Registan, Burj Khalifa and Times Square!\n🎁 Join and get 100 diamonds`, win: `🏆 I finished #${code} in <b>Tycoon World</b>! Give it a try 🎲`, join: '🎮 Join the game', play: '🎮 Play' },
      kk: { boom: `💣 <b>Жарылыс!</b> — ${nm} сізді жарылғыш карталар ойынына шақырады!\n\n🔑 Бөлме: <b>${code}</b>`, caravan: `🐪 <b>Ludo 2</b> — ${nm} сізді керуен жарысына шақырады!\n\n🔑 Бөлме: <b>${code}</b>`, durak: `🃏 <b>Дурак</b> — ${nm} сізді карта ойнауға шақырады!\n\n🔑 Бөлме: <b>${code}</b>`, sea: `⚓ <b>Теңіз шайқасы+</b> — ${nm} сізді жекпе-жекке шақырады!\n\n💣 Бомба, 📡 радар, 🚀 торпеда\n🔑 Бөлме: <b>${code}</b>`, room: `🎲 <b>Tycoon World</b> — ойынға шақыру!\n\n${nm} сізді ойнауға шақырады 🏙\n🔑 Бөлме: <b>${code}</b>`, invite: `🎲 <b>Tycoon World</b> — достармен бизнес ойыны!\n\n🏙 Регистан, Бурдж-Халифа және Таймс-сквер — бәрін сатып ал!\n🎁 Қосылсаң +100 алмаз`, win: `🏆 Мен <b>Tycoon World</b>-те ${code}-орын алдым! Сен де ойнап көр 🎲`, join: '🎮 Ойынға қосылу', play: '🎮 Ойнау' },
      ky: { boom: `💣 <b>Жарылуу!</b> — ${nm} сизди жарылуучу карталар оюнуна чакырат!\n\n🔑 Бөлмө: <b>${code}</b>`, caravan: `🐪 <b>Ludo 2</b> — ${nm} сизди кербен жарышына чакырат!\n\n🔑 Бөлмө: <b>${code}</b>`, durak: `🃏 <b>Дурак</b> — ${nm} сизди карта ойноого чакырат!\n\n🔑 Бөлмө: <b>${code}</b>`, sea: `⚓ <b>Деңиз согушу+</b> — ${nm} сизди беттешүүгө чакырат!\n\n💣 Бомба, 📡 радар, 🚀 торпеда\n🔑 Бөлмө: <b>${code}</b>`, room: `🎲 <b>Tycoon World</b> — оюнга чакыруу!\n\n${nm} сизди ойноого чакырат 🏙\n🔑 Бөлмө: <b>${code}</b>`, invite: `🎲 <b>Tycoon World</b> — достор менен бизнес оюну!\n\n🏙 Регистан, Бурж-Халифа жана Таймс-сквер — баарын сатып ал!\n🎁 Кошулсаң +100 алмаз`, win: `🏆 Мен <b>Tycoon World</b> оюнунда ${code}-орун алдым! Сен да ойноп көр 🎲`, join: '🎮 Оюнга кошулуу', play: '🎮 Ойноо' },
      tg: { boom: `💣 <b>Таркиш!</b> — ${nm} шуморо ба бозии кортҳои тарканда даъват мекунад!\n\n🔑 Утоқ: <b>${code}</b>`, caravan: `🐪 <b>Ludo 2</b> — ${nm} шуморо ба пойгаи корвон даъват мекунад!\n\n🔑 Утоқ: <b>${code}</b>`, durak: `🃏 <b>Дурак</b> — ${nm} шуморо ба бозии корт даъват мекунад!\n\n🔑 Утоқ: <b>${code}</b>`, sea: `⚓ <b>Ҷанги баҳрӣ+</b> — ${nm} шуморо ба дуэл даъват мекунад!\n\n💣 Бомба, 📡 радар, 🚀 торпеда\n🔑 Утоқ: <b>${code}</b>`, room: `🎲 <b>Tycoon World</b> — даъват ба бозӣ!\n\n${nm} шуморо ба бозӣ даъват мекунад 🏙\n🔑 Утоқ: <b>${code}</b>`, invite: `🎲 <b>Tycoon World</b> — бозии тиҷоратӣ бо дӯстон!\n\n🏙 Регистон, Бурҷ-Халифа ва Таймс-сквер — ҳамаро харед!\n🎁 Ҳамроҳ шавед +100 алмос`, win: `🏆 Ман дар <b>Tycoon World</b> ҷои ${code}-ро гирифтам! Ту ҳам бозӣ кун 🎲`, join: '🎮 Ба бозӣ ҳамроҳ шудан', play: '🎮 Бозӣ' },
    }[L];
    const bot = this.username || 'TycoonWorldBot';
    const url = kind === 'durak' ? `https://t.me/${bot}?startapp=dk_${code}` : kind === 'boom' ? `https://t.me/${bot}?startapp=bm_${code}` : kind === 'caravan' ? `https://t.me/${bot}?startapp=cv_${code}` : kind === 'sea' ? `https://t.me/${bot}?startapp=sea_${code}` : kind === 'room' ? `https://t.me/${bot}?startapp=${code}` : kind === 'invite' ? `https://t.me/${bot}?startapp=ref_${userId}` : `https://t.me/${bot}?startapp`;
    const caption = kind === 'boom' ? T.boom : kind === 'caravan' ? T.caravan : kind === 'durak' ? T.durak : kind === 'sea' ? T.sea : kind === 'room' ? T.room : kind === 'invite' ? T.invite : T.win;
    const photo = `${this.webAppUrl}/img/banner.jpg?v=3`;
    const res = await this.api('savePreparedInlineMessage', {
      user_id: Number(userId),
      result: {
        type: 'photo', id: `${kind}_${code || 'x'}_${Date.now() % 1e9}`, photo_url: photo, thumbnail_url: photo,
        caption, parse_mode: 'HTML',
        reply_markup: { inline_keyboard: [[{ text: ['room', 'sea', 'durak', 'boom', 'caravan'].includes(kind) ? T.join : T.play, url }]] },
      },
      allow_user_chats: true, allow_group_chats: true, allow_bot_chats: false, allow_channel_chats: true,
    });
    return res.id;
  }

  // /start — 3 tilda salomlashuv, qisqa qoidalar, kanal, guruhga qo'shish
  async sendWelcome(m, fromGameCmd = false) {
    const arg = (m.text || '').split(' ')[1] || '';
    const code = arg.toUpperCase();
    const valid = /^[A-Z0-9]{4}$/.test(code);
    const ref = /^ref_\d+$/.test(arg) ? arg : null;
    const url = this.webAppUrl ? this.webAppUrl + (valid ? `/?code=${code}` : ref ? `/?ref=${ref}` : '') : null;
    const L = this.links('');
    const caption = welcomeText(m.from?.language_code) + (valid ? `\n\n🔑 <b>${code}</b> — 🎮 Play` : '') + (fromGameCmd ? `\n\n👥 /game — ${GAME_HINT}` : '');
    const kb = [];
    if (url) kb.push([{ text: '🎮 O\'ynash · Играть · Play', web_app: { url } }]);
    kb.push([{ text: '📖 Qoidalar · Правила · Rules', url: L.channel }]);
    kb.push([{ text: '➕ Guruhga qo\'shish · В группу · Add to group', url: L.addGroup }]);
    const reply_markup = { inline_keyboard: kb };
    if (this.webAppUrl) {
      try {
        return await this.api('sendPhoto', { chat_id: m.chat.id, photo: `${this.webAppUrl}/img/banner.jpg?v=3`, caption, parse_mode: 'HTML', reply_markup });
      } catch (e) { console.error('[bot] sendPhoto', e.message); }
    }
    return this.api('sendMessage', { chat_id: m.chat.id, text: caption, parse_mode: 'HTML', reply_markup, link_preview_options: { is_disabled: true } });
  }

  async groupWelcome(chatId) {
    const L = this.links('');
    return this.api('sendMessage', {
      chat_id: chatId, parse_mode: 'HTML', text: GROUP_WELCOME,
      reply_markup: { inline_keyboard: [[{ text: '📖 Qoidalar · Правила · Rules', url: L.channel }]] },
    }).catch((e) => console.error('[bot] group welcome', e.message));
  }

  // Rasmiy guruhga a'zoligini tekshirish: true / false, bilib bo'lmasa null (bot guruhda admin bo'lishi kerak)
  async isGroupMember(userId) {
    if (!/^\d+$/.test(String(userId))) return null;
    if (this.members.has(String(userId))) return true;
    try {
      const m = await this.api('getChatMember', { chat_id: `@${GROUP}`, user_id: Number(userId) });
      const ok = ['creator', 'administrator', 'member'].includes(m.status) || (m.status === 'restricted' && !!m.is_member);
      if (ok) this.members.add(String(userId));
      return ok;
    } catch { return null; }
  }

  // Foydalanuvchiga bot orqali xabar (sovg'a, mukofot)
  async notify(userId, key, vars) {
    if (!/^\d+$/.test(String(userId))) return false;
    const u = await this.store.get(userId);
    const f = tr(u?.lang)[key];
    if (!f) return false;
    return this.sendText(userId, f(vars || {}));
  }

  async sendText(userId, text) {
    if (!/^\d+$/.test(String(userId))) return false;
    try {
      await this.api('sendMessage', {
        chat_id: Number(userId), text,
        reply_markup: this.webAppUrl ? { inline_keyboard: [[{ text: '🎮 Tycoon World', web_app: { url: this.webAppUrl } }]] } : undefined,
      });
      this.hub?.markBot(userId, 'ok');
      return true;
    } catch (e) {
      const st = botErrState(e.message);
      if (st) this.hub?.markBot(userId, st);
      return false;
    }
  }

  // Har bir userga ko'rinmas "yozmoqda…" belgisi yuboramiz — Telegram kim botni bloklaganini shunda aytadi.
  // Userga hech qanday xabar bormaydi.
  async probe(ids, onProgress) {
    const r = { ok: 0, blocked: 0, deleted: 0, nostart: 0, err: 0, total: ids.length };
    for (let i = 0; i < ids.length; i++) {
      let st = 'ok';
      try { await this.api('sendChatAction', { chat_id: Number(ids[i]), action: 'typing' }); } catch (e) { st = botErrState(e.message) || 'err'; }
      if (st !== 'err') await this.hub?.markBot(ids[i], st);
      r[st]++;
      if (i % 20 === 19) { onProgress?.(i + 1, r); await new Promise((res) => setTimeout(res, 1000)); }
    }
    return r;
  }

  // Hammaga xabar: Telegram limiti ~30 xabar/soniya, biz 20 tadan yuboramiz
  async broadcast(ids, text) {
    let ok = 0, fail = 0;
    for (let i = 0; i < ids.length; i++) {
      (await this.sendText(ids[i], text)) ? ok++ : fail++;
      if (i % 20 === 19) await new Promise((r) => setTimeout(r, 1000));
    }
    console.log(`[broadcast] ok=${ok} fail=${fail}`);
    return { ok, fail, total: ids.length };
  }

  async invoiceLink(userId, plan) {
    const p = planOf(plan);
    if (!p) throw new Error('plan');
    const u = await this.store.get(userId);
    const t = tr(u?.lang);
    const L = ruBase(pickLang(u?.lang));
    const title = p.title ? p.title[L] : t[plan];
    const description = p.desc ? p.desc[L] : p.diamonds ? { uz: "Olmoslar barcha o'yinlarda ishlaydi 💎", ru: 'Алмазы работают во всех играх 💎', en: 'Diamonds work in every game 💎' }[L] : t.desc;
    const body = {
      title, description, payload: `vip:${plan}:${userId}`, currency: 'XTR',
      prices: [{ label: title, amount: p.stars }],
    };
    if (p.subscription) body.subscription_period = 2592000; // 30 kun, Telegram faqat shuni qabul qiladi
    return this.api('createInvoiceLink', body);
  }

  // Bir martalik: avval Stars bilan olingan olmoslarni 💎 haqiqiy olmosga o'tkazamiz (qolgan balansdan oshmagan holda)
  async migrateGems() {
    try {
      if (await this.store.getSetting('gems_mig')) return;
      await this.store.setSetting('gems_mig', 1);
      const by = new Map();
      for (const p of await this.store.listPayments(null, 100000)) {
        const pl = planOf(p.plan, true);
        if (pl && !pl.days && pl.diamonds) by.set(String(p.user_id), (by.get(String(p.user_id)) || 0) + pl.diamonds);
      }
      for (const [uid, n] of by) {
        const u = await this.store.get(uid);
        const m = Math.min(n, u?.diamonds || 0);
        if (m > 0) { await this.store.inc(uid, { diamonds: -m, gems: m }); console.log(`[gems] ${uid}: ${m} → haqiqiy olmos`); }
      }
    } catch (e) { console.error('[gems] migratsiya', e.message); }
  }

  async onPaid(m) {
    const sp = m.successful_payment;
    const [, plan, userId] = String(sp.invoice_payload).split(':');
    const p = planOf(plan, true);
    if (!p || !userId) return;
    const fresh = await this.store.addPayment(sp.telegram_payment_charge_id, userId, plan, sp.total_amount);
    if (!fresh) return; // takroriy xabar
    const u = await this.store.get(userId);
    if (!u) return;
    if (!p.days) {
      // olmos yoki o'yin to'plami
      if (p.diamonds) await this.store.inc(userId, { gems: p.diamonds }); // Stars bilan olingan — 💎 haqiqiy olmos
      if (p.durak) {
        const fresh = await this.store.get(userId);
        const meta = { ...(fresh.meta || {}) };
        const d = { ...(meta.durak || {}) };
        if (!(d.backs || []).includes(p.durak.back)) d.backs = [...(d.backs || []), p.durak.back];
        if (!(d.tables || []).includes(p.durak.table)) d.tables = [...(d.tables || []), p.durak.table];
        d.back = p.durak.back; d.table = p.durak.table;
        meta.durak = d;
        await this.store.update(userId, { meta });
      }
      if (p.sea) {
        const meta = { ...(u.meta || {}) };
        const sea = { ...(meta.sea || {}) };
        sea.inv = { ...(sea.inv || {}) };
        for (const [k, v] of Object.entries(p.sea.inv || {})) sea.inv[k] = (sea.inv[k] || 0) + v;
        if (p.sea.skin && !(sea.skins || []).includes(p.sea.skin)) { sea.skins = [...(sea.skins || []), p.sea.skin]; sea.skin = p.sea.skin; }
        meta.sea = sea;
        await this.store.update(userId, { meta });
      }
      if (p.party) {
        const cur = await this.store.get(userId);
        const meta = { ...(cur.meta || {}) };
        const d = { ...(meta[p.party.game] || {}) };
        for (const [plural, id] of Object.entries(p.party.own || {})) if (!(d[plural] || []).includes(id)) d[plural] = [...(d[plural] || []), id];
        Object.assign(d, p.party.sel || {});
        d.inv = { ...(d.inv || {}) };
        for (const [k, v] of Object.entries(p.party.inv || {})) d.inv[k] = (d.inv[k] || 0) + v;
        meta[p.party.game] = d;
        await this.store.update(userId, { meta });
      }
      this.onVip?.(userId);
      const L = ruBase(pickLang(u.lang));
      await this.api('sendMessage', { chat_id: m.chat.id, text: { uz: `✅ To'lov qabul qilindi: ${p.title.uz}. Rahmat!`, ru: `✅ Оплата принята: ${p.title.ru}. Спасибо!`, en: `✅ Payment received: ${p.title.en}. Thank you!` }[L] }).catch(() => {});
      console.log(`[pay] ${userId} ${plan} ${sp.total_amount}⭐`);
      return;
    }
    // Obuna yangilanganda Telegram yana successful_payment yuboradi (is_recurring) — har safar +30 kun
    const until = Math.max(Date.now(), u.vip_until || 0) + p.days * 86400_000;
    await this.store.update(userId, { vip_until: until });
    this.onVip?.(userId);
    const d = new Date(until).toISOString().slice(0, 10);
    await this.api('sendMessage', { chat_id: m.chat.id, text: tr(u.lang).paid(d) }).catch(() => {});
    console.log(`[pay] ${userId} ${plan} ${sp.total_amount}⭐ → ${d}`);
  }
}
