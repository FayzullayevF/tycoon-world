// Guruhdagi turnir: /tournament (faqat guruh adminlari).
//  1. Admin o'yinni tanlaydi → yozilish xabari (Qatnashaman / Chiqish; admin uchun Boshlash / Bekor qilish).
//  2. Boshlanganda o'yinchilar TENG guruhlarga bo'linadi: guruh hajmi — o'yinning maksimumi, odam yetmasa kichrayadi (kamida 2).
//     Guruhlar soni kamida 4 (yarim final + final bo'lishi uchun), ko'pi bilan 32.
//  3. Har guruh bitta o'yin o'ynaydi, 1-o'rin pley-offga chiqadi.
//  4. Pley-off — 1×1 (shu o'yinning o'zida). Guruhlar soni 2 ning darajasi bo'lmasa, kuchli o'rinlarga "bo'sh o'tish" beriladi.
//  5. Durang (Durakda ikkalasi bir vaqtda chiqsa) — qayta o'yin, 2 marta durangdan keyin qur'a.
//  6. Ilovani umuman ochmagan (o'rniga avto-rejim o'ynagan) o'yinchi keyingi bosqichga chiqa olmaydi: o'rni eng yaxshi
//     natija ko'rsatgan, ilovani ochgan o'yinchiga o'tadi. Hech kim ochmagan bo'lsa — g'olib yo'q, raqib bo'sh o'tadi.
// O'yin xonalari GroupGames (/game) mexanizmi bilan ochiladi: o'yinchilar ilovada o'zi xonaga kiritiladi (gGo),
// kirmaganlar o'rniga avto-rejim, natija bu modulga matchDone() orqali qaytadi.
import { GAMES2 } from './games2.js';
import { GROUP_GAMES } from './group.js';
import { bracketSvg, renderPng } from './bracket.js';
const BRACKET_MS = Number(process.env.TOUR_BRACKET_MS || 3000); // setka rasmi ko'pi bilan shuncha vaqtda bir yangilanadi

export const MIN_GROUPS = 4;
export const MAX_GROUPS = 32;
const REG_MS = Number(process.env.TOUR_REG_MS || 60 * 60_000);     // yozilish ko'pi bilan 1 soat ochiq turadi
const NEXT_MS = Number(process.env.TOUR_NEXT_MS || 8_000);         // bosqichlar orasidagi tanaffus
const MAX_REPLAYS = 2;
// Sovrin (olmos) qatnashchilar soniga qarab: chempion 100 + 10×N (ko'pi bilan 500), finalchi — yarmi, yarim finalchilar — choragi.
// 8 kishi → 180/90/50, 16 → 260/130/70, 32 → 420/210/110, 40+ → 500/250/130
export function prizesFor(n) {
  const r10 = (x) => Math.max(10, Math.round(x / 10) * 10);
  const champ = Math.min(500, 100 + 10 * n);
  return { 1: champ, 2: r10(champ / 2), 3: r10(champ / 4) };
}
const NOSHOW_MS = Number(process.env.TOUR_NOSHOW_MS || 60_000); // o'yin boshlangach 1 daqiqada kirmagan — mag'lub
export const OUT_AFTER = 3;                                       // ketma-ket 3 ta yurishni o'tkazib yuborgan — mag'lub
const TOUR_GAMES = ['tycoon', 'durak', 'caravan', 'boom', 'sea', ...['nardi', 'checkers', 'chess', 'uno'].filter((k) => GAMES2.some((g) => g.key === k))];
const gameOf = (k) => GROUP_GAMES.find((g) => g.key === k);
const GROUP_NAMES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['AA', 'AB', 'AC', 'AD', 'AE', 'AF']);

// ---- rejalash (sof funksiyalar, test qilinadi) ----
// n kishi, guruhda ko'pi bilan max kishi → { groups, size, used, extra } yoki null (yetarli emas)
export function planGroups(n, max) {
  let best = null;
  for (let k = MIN_GROUPS; k <= MAX_GROUPS; k++) {
    const size = Math.min(max, Math.floor(n / k));
    if (size < 2) break;
    const used = k * size;
    // ko'proq odam sig'sin; teng bo'lsa — kattaroq guruh (o'yin qiziqroq), keyin — guruhlar soni 2 ning darajasi (bo'sh o'tishsiz)
    const pow2 = (k & (k - 1)) === 0;
    const score = used * 1000 + size * 10 + (pow2 ? 1 : 0);
    if (!best || score > best.score) best = { groups: k, size, used, extra: n - used, score };
  }
  if (!best) return null;
  delete best.score;
  return best;
}
export const minPlayers = () => MIN_GROUPS * 2;
export const maxPlayers = (max) => MAX_GROUPS * max;
const nextPow2 = (k) => { let p = 1; while (p < k) p *= 2; return p; };
// standart turnir joylashuvi: 1-o'rin oxirgi bilan, kuchlilar finalgacha uchrashmaydi
export function seedOrder(size) {
  let order = [1];
  while (order.length < size) {
    const m = order.length * 2 + 1;
    order = order.flatMap((s) => [s, m - s]);
  }
  return order;
}
// k ta guruh g'olibi (null — g'olib yo'q) → birinchi pley-off raundi juftliklari
export function firstRound(winners) {
  const P = nextPow2(winners.length);
  const order = seedOrder(P);
  const pairs = [];
  for (let i = 0; i < P; i += 2) pairs.push([winners[order[i] - 1] ?? null, winners[order[i + 1] - 1] ?? null]);
  return pairs;
}

const n3 = (uz, ru, en) => ({ uz, ru, en });
const ROUND = (left, L) => {
  if (left === 2) return n3('🏆 Final', '🏆 Финал', '🏆 Final')[L];
  if (left === 4) return n3('Yarim final', 'Полуфинал', 'Semi-final')[L];
  if (left === 8) return n3('Chorak final', 'Четвертьфинал', 'Quarter-final')[L];
  return n3(`1/${left / 2} final`, `1/${left / 2} финала`, `Round of ${left}`)[L];
};
const TX = {
  uz: {
    title: 'Turnir', onlyAdmin: 'Turnirni faqat guruh adminlari boshlaydi', onlyGroup: 'Turnir faqat guruhda o\'tkaziladi', choose: '🏆 <b>Turnir uchun o\'yinni tanlang:</b>',
    running: 'Bu guruhda turnir allaqachon ketyapti', reg: "ro'yxatdan o'tish", players: 'Qatnashchilar', join: 'Qatnashaman', leave: 'Chiqish', start: 'Boshlash', cancel: 'Bekor qilish',
    need: (n) => `⏳ Boshlash uchun kamida <b>${n}</b> kishi kerak.`, plan: (p, size) => `📋 Reja: <b>${p.groups} guruh × ${size} kishi</b>`, extra: (n) => ` (oxirgi ${n} kishi zaxirada qoladi)`,
    rules: (g, max) => `Guruhda ko'pi bilan ${max} kishi. Guruh g'olibi pley-offga chiqadi, u yerda 1×1 o'ynaladi.`,
    adminStarts: (h) => `▶️ ${h} «Boshlash»ni bosadi.`, auto: (m) => `Yozilish ${m} daqiqadan keyin yopiladi.`,
    joined: "Siz turnirdasiz ✅", already: "Siz allaqachon ro'yxatdasiz", left: "Siz ro'yxatdan chiqdingiz", notIn: "Siz ro'yxatda yo'qsiz", full: "Joy qolmadi", closed: "Bu turnir yopilgan",
    onlyHost: 'Buni faqat turnirni ochgan admin qila oladi', few: (n) => `Kamida ${n} kishi kerak`, banned: 'Profilingiz bloklangan',
    started: 'Turnir boshlandi!', groupStage: 'Guruh bosqichi', group: 'guruh', open: "O'yinni ochish", winner: "g'olib", noWinner: "g'olib yo'q", playing: "o'ynalmoqda",
    reserve: 'Zaxirada', bye: "bo'sh o'tish", draw: 'durang — qayta o\'yin', coin: "qur'a", champion: 'Turnir chempioni', prizes: 'Sovrinlar', noChamp: "G'olib aniqlanmadi",
    cancelled: 'Turnir bekor qilindi', expiredReg: "Yetarli odam yig'ilmadi, turnir bekor qilindi", next: 'Keyingi bosqich tez orada boshlanadi', hint: "Kirish uchun tugmani bosing — ilova ochiq bo'lsa, o'zi o'yinga olib kiradi",
    note: (r) => `🏆 Turnir · ${r}`, vs: 'vs',
    bracket: 'Turnir setkasi', groupStageK: 'GURUH BOSQICHI', championK: 'CHEMPION', live: 'LIVE', winnerOf: (n) => `${n} g'olibi`, enter: "🎮 O'yinga kirish / 👁 Tomosha", stageStart: (r, n) => `▶️ <b>${r}</b> boshlandi — ${n} ta o'yin. Har o'yinning tugmasi pastda: o'yinchilar kiradi, qolganlar tomosha qiladi.`, game: "o'yin", players2: "o'yinchi", groupsX: (g, s) => `${g} guruh × ${s}`, champPrize: (n) => `chempionga ${n} olmos`,
    out: { afk: "3 ta yurishni o'tkazib yubordi", left: "o'yindan chiqdi", noshow: "o'yinga kirmadi" }, autoLoss: "avtomatik mag'lubiyat", ended: "o'yin tugadi", begun: "▶️ O'yinlar boshlandi!", watch: "Qatnashmaganlar tugmani bosib tomosha qilishi mumkin", place: "o'rin",
  },
  ru: {
    title: 'Турнир', onlyAdmin: 'Турнир могут начать только админы группы', onlyGroup: 'Турнир проводится только в группе', choose: '🏆 <b>Выберите игру для турнира:</b>',
    running: 'В этой группе уже идёт турнир', reg: 'регистрация', players: 'Участники', join: 'Участвую', leave: 'Выйти', start: 'Начать', cancel: 'Отменить',
    need: (n) => `⏳ Чтобы начать, нужно минимум <b>${n}</b> участников.`, plan: (p, size) => `📋 План: <b>${p.groups} групп × ${size}</b>`, extra: (n) => ` (последние ${n} — в запасе)`,
    rules: (g, max) => `В группе максимум ${max} игроков. Победитель группы выходит в плей-офф, там игра 1×1.`,
    adminStarts: (h) => `▶️ ${h} нажимает «Начать».`, auto: (m) => `Регистрация закроется через ${m} мин.`,
    joined: 'Вы в турнире ✅', already: 'Вы уже в списке', left: 'Вы вышли из списка', notIn: 'Вас нет в списке', full: 'Мест нет', closed: 'Этот турнир закрыт',
    onlyHost: 'Это может сделать только админ, открывший турнир', few: (n) => `Нужно минимум ${n} участников`, banned: 'Ваш профиль заблокирован',
    started: 'Турнир начался!', groupStage: 'Групповой этап', group: 'группа', open: 'Открыть игру', winner: 'победитель', noWinner: 'нет победителя', playing: 'идёт игра',
    reserve: 'В запасе', bye: 'проход без игры', draw: 'ничья — переигровка', coin: 'жребий', champion: 'Чемпион турнира', prizes: 'Призы', noChamp: 'Победитель не определён',
    cancelled: 'Турнир отменён', expiredReg: 'Не набралось участников, турнир отменён', next: 'Следующий этап скоро начнётся', hint: 'Нажмите кнопку — если приложение открыто, оно само переведёт в игру',
    note: (r) => `🏆 Турнир · ${r}`, vs: 'vs',
    bracket: 'Сетка турнира', groupStageK: 'ГРУППОВОЙ ЭТАП', championK: 'ЧЕМПИОН', live: 'LIVE', winnerOf: (n) => `Победитель ${n}`, enter: '🎮 Войти в игру / 👁 Смотреть', stageStart: (r, n) => `▶️ <b>${r}</b> начался — ${n} игр. Кнопки игр ниже: игроки заходят, остальные смотрят.`, game: 'игра', players2: 'игроков', groupsX: (g, s) => `${g} групп × ${s}`, champPrize: (n) => `чемпиону ${n} алмазов`,
    out: { afk: 'пропустил 3 хода', left: 'вышел из игры', noshow: 'не зашёл в игру' }, autoLoss: 'автоматическое поражение', ended: 'игра окончена', begun: '▶️ Игры начались!', watch: 'Остальные могут нажать кнопку и смотреть', place: 'место',
  },
  en: {
    title: 'Tournament', onlyAdmin: 'Only group admins can start a tournament', onlyGroup: 'Tournaments run in groups only', choose: '🏆 <b>Choose the tournament game:</b>',
    running: 'A tournament is already running in this group', reg: 'registration', players: 'Players', join: "I'm in", leave: 'Leave', start: 'Start', cancel: 'Cancel',
    need: (n) => `⏳ At least <b>${n}</b> players are needed to start.`, plan: (p, size) => `📋 Plan: <b>${p.groups} groups × ${size}</b>`, extra: (n) => ` (the last ${n} stay in reserve)`,
    rules: (g, max) => `Up to ${max} players per group. Each group winner goes to the play-offs, played 1×1.`,
    adminStarts: (h) => `▶️ ${h} taps “Start”.`, auto: (m) => `Registration closes in ${m} min.`,
    joined: "You're in ✅", already: "You're already on the list", left: 'You left the list', notIn: "You're not on the list", full: 'No places left', closed: 'This tournament is closed',
    onlyHost: 'Only the admin who opened the tournament can do this', few: (n) => `At least ${n} players are needed`, banned: 'Your profile is blocked',
    started: 'The tournament has started!', groupStage: 'Group stage', group: 'group', open: 'Open the game', winner: 'winner', noWinner: 'no winner', playing: 'in play',
    reserve: 'Reserve', bye: 'bye', draw: 'draw — replay', coin: 'coin toss', champion: 'Tournament champion', prizes: 'Prizes', noChamp: 'No winner was decided',
    cancelled: 'The tournament was cancelled', expiredReg: 'Not enough players joined, the tournament was cancelled', next: 'The next stage starts shortly', hint: 'Tap the button — if the app is open, it takes you into the game by itself',
    note: (r) => `🏆 Tournament · ${r}`, vs: 'vs',
    bracket: 'Tournament bracket', groupStageK: 'GROUP STAGE', championK: 'CHAMPION', live: 'LIVE', winnerOf: (n) => `Winner ${n}`, enter: '🎮 Enter game / 👁 Watch', stageStart: (r, n) => `▶️ <b>${r}</b> has started — ${n} games. Game buttons are below: players join, everyone else watches.`, game: 'game', players2: 'players', groupsX: (g, s) => `${g} groups × ${s}`, champPrize: (n) => `${n} diamonds for the champion`,
    out: { afk: 'missed 3 turns', left: 'left the game', noshow: 'did not join the game' }, autoLoss: 'automatic loss', ended: 'game over', begun: '▶️ The games have started!', watch: 'Everyone else can tap a button to watch', place: 'place',
  },
};
const langOf = (l) => (/^(ru|uk|be|kk|ky|tg)/.test(l || '') ? 'ru' : /^en/.test(l || '') ? 'en' : 'uz');
const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mention = (p) => (p ? (/^\d+$/.test(p.id) ? `<a href="tg://user?id=${p.id}">${esc(p.name)}</a>` : esc(p.name)) : '—');

export class Tournaments {
  constructor(hub) {
    this.hub = hub;
    this.tours = new Map(); // tid -> turnir
    this.seq = 0;
    this.boot = Date.now().toString(36);
  }
  get bot() { return this.hub.payments; }
  get group() { return this.hub.group; }
  activeIn(chatId) { return [...this.tours.values()].find((x) => x.chatId === chatId && !['done', 'cancelled'].includes(x.state)); }

  async isChatAdmin(chatId, from, m) {
    if (m?.sender_chat && m.sender_chat.id === chatId) return true; // anonim admin
    if (!from) return false;
    try {
      const cm = await this.bot.api('getChatMember', { chat_id: chatId, user_id: from.id });
      return ['creator', 'administrator'].includes(cm?.status);
    } catch { return false; }
  }

  // ---------- /tournament ----------
  async menu(m) {
    const L = langOf(m.from?.language_code), t = TX[L];
    const thread = m.is_topic_message ? { message_thread_id: m.message_thread_id } : {};
    const say = (text) => this.bot.api('sendMessage', { chat_id: m.chat.id, ...thread, text, ...(m.message_id ? { reply_parameters: { message_id: m.message_id, allow_sending_without_reply: true } } : {}) }).catch(() => {});
    if (!(await this.isChatAdmin(m.chat.id, m.from, m))) return say('🔒 ' + t.onlyAdmin);
    if (this.activeIn(m.chat.id)) return say('🏆 ' + t.running);
    const uid = m.sender_chat ? 0 : m.from.id;
    const kb = TOUR_GAMES.map((k) => { const g = gameOf(k); return [{ text: `${g.e} ${g.name[L]} · ${g.max}`, callback_data: `tp:${k}:${uid}`, style: 'primary' }]; });
    const body = { chat_id: m.chat.id, ...thread, parse_mode: 'HTML', text: t.choose, reply_markup: { inline_keyboard: kb } };
    if (uid) {
      try { return await this.bot.api('sendMessage', { ...body, ephemeral_message_parameters: { receiver_user_id: uid } }); } catch (e) { console.error('[tour] ephemeral', e.message); }
    }
    return this.bot.api('sendMessage', body);
  }

  async onCallback(q, op, a, b) {
    const t = TX[langOf(q.from.language_code)];
    if (op === 'tp') return this.create(q, a, b, t);
    const T = this.tours.get(a);
    if (!T) return t.closed;
    if (op === 'tj') return this.join(T, q, t);
    if (op === 'tl') return this.leave(T, q, t);
    if (op === 'ts') return this.startBtn(T, q, t);
    if (op === 'tx') return this.cancelBtn(T, q, t);
    return undefined;
  }

  // ---------- yozilish ----------
  async create(q, key, uid, t) {
    const g = gameOf(key);
    const msg = q.message;
    if (!g || !TOUR_GAMES.includes(key) || !msg?.chat) return t.closed;
    if (uid !== '0' && uid !== String(q.from.id)) return t.onlyHost;
    if (!(await this.isChatAdmin(msg.chat.id, q.from))) return t.onlyAdmin;
    if (this.activeIn(msg.chat.id)) return t.running;
    const T = {
      tid: `t${this.boot}${++this.seq}`, g, chatId: msg.chat.id, thread: msg.is_topic_message ? msg.message_thread_id : null, L: langOf(q.from.language_code),
      adminId: String(q.from.id), adminName: [q.from.first_name, q.from.last_name].filter(Boolean).join(' ') || 'Admin',
      state: 'reg', players: [], extras: [], groups: [], rounds: [], createdAt: Date.now(), regUntil: Date.now() + REG_MS, chain: Promise.resolve(), msgId: null, stageMsg: null,
    };
    this.tours.set(T.tid, T);
    this.group.dropMenu(q, msg);
    const v = this.regView(T);
    try {
      const sent = await this.bot.api('sendMessage', { chat_id: T.chatId, ...(T.thread ? { message_thread_id: T.thread } : {}), ...v });
      T.msgId = sent.message_id; T.lastKey = JSON.stringify(v);
    } catch (e) { this.tours.delete(T.tid); throw e; }
    return undefined;
  }
  async join(T, q, t) {
    if (T.state !== 'reg') return t.closed;
    const u = await this.group.userFor(q.from);
    if (u.banned) return t.banned;
    if (T.players.some((p) => p.id === u.id)) return t.already;
    if (T.players.length >= maxPlayers(T.g.max)) return t.full;
    T.players.push({ id: u.id, name: u.name, vip: this.hub.isVip(u) });
    this.edit(T, T.msgId, this.regView(T));
    return t.joined;
  }
  leave(T, q, t) {
    if (T.state !== 'reg') return t.closed;
    const i = T.players.findIndex((p) => p.id === String(q.from.id));
    if (i < 0) return t.notIn;
    T.players.splice(i, 1);
    this.edit(T, T.msgId, this.regView(T));
    return t.left;
  }
  async startBtn(T, q, t) {
    if (T.state !== 'reg') return t.closed;
    if (String(q.from.id) !== T.adminId && !(await this.isChatAdmin(T.chatId, q.from))) return t.onlyHost;
    if (!planGroups(T.players.length, T.g.max)) return t.few(minPlayers());
    this.start(T);
    return undefined;
  }
  async cancelBtn(T, q, t) {
    if (['done', 'cancelled'].includes(T.state)) return t.closed;
    if (String(q.from.id) !== T.adminId && !(await this.isChatAdmin(T.chatId, q.from))) return t.onlyHost;
    this.cancel(T, t.cancelled);
    return t.cancelled;
  }
  cancel(T, reason) {
    const was = T.state;
    T.state = 'cancelled'; T.cancelReason = reason;
    // ochiq o'yinlar o'z holicha tugaydi, natijasi endi hisobga olinmaydi
    for (const s of this.matchesOf(T)) s.tour.dead = true;
    clearTimeout(T.bracketTimer); T.bracketTimer = null;
    if (was === 'reg') this.edit(T, T.msgId, this.regView(T));
    else this.say(T, `🏆 <b>${esc(T.g.name[T.L])}</b> — ${esc(reason)}`);
  }

  regView(T) {
    const t = TX[T.L], g = T.g;
    const head = `🏆 <b>${t.title}: ${g.e} ${esc(g.name[T.L])}</b>`;
    if (T.state === 'cancelled') return { text: `${head}\n\n❌ ${esc(T.cancelReason || t.cancelled)}`, parse_mode: 'HTML', reply_markup: { inline_keyboard: [] } };
    const n = T.players.length;
    const plan = planGroups(n, g.max);
    const shown = T.players.slice(0, 80).map((p, i) => `${i + 1}. ${mention(p)}${p.vip ? ' 👑' : ''}`).join('\n') + (n > 80 ? `\n… +${n - 80}` : '');
    const lines = [
      `${head} — ${t.reg}`,
      t.rules(g, g.max),
      '',
      `👥 ${t.players}: <b>${n}</b>`,
      shown,
      '',
      plan ? t.plan(plan, plan.size) + (plan.extra ? t.extra(plan.extra) : '') : t.need(minPlayers()),
    ];
    if (T.state === 'reg') lines.push(`${t.adminStarts('⭐ ' + esc(T.adminName))} ${t.auto(Math.max(1, Math.round((T.regUntil - Date.now()) / 60000)))}`);
    const kb = [];
    if (T.state === 'reg') {
      kb.push([{ text: `✅ ${t.join}`, callback_data: `tj:${T.tid}`, style: 'success' }, { text: `🚪 ${t.leave}`, callback_data: `tl:${T.tid}` }]);
      kb.push([{ text: `▶️ ${t.start}${plan ? ` (${plan.used})` : ''}`, callback_data: `ts:${T.tid}`, style: 'primary' }, { text: `✖️ ${t.cancel}`, callback_data: `tx:${T.tid}`, style: 'danger' }]);
    }
    return { text: lines.join('\n'), parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: kb } };
  }

  // ---------- boshlash: guruhlar ----------
  async start(T) {
    if (T.state !== 'reg') return;
    const plan = planGroups(T.players.length, T.g.max);
    if (!plan) return this.cancel(T, TX[T.L].expiredReg);
    T.state = 'groups';
    T.plan = plan;
    const take = T.players.slice(0, plan.used);
    T.extras = T.players.slice(plan.used);
    // adolatli: aralashtirib guruhlarga bo'lamiz
    const mix = take.slice();
    for (let i = mix.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
    T.groups = [];
    for (let k = 0; k < plan.groups; k++) T.groups.push({ name: GROUP_NAMES[k], players: mix.slice(k * plan.size, (k + 1) * plan.size), winner: undefined, s: null, replays: 0, note: '', label: `${GROUP_NAMES[k]} ${TX[T.L].group}` });
    this.edit(T, T.msgId, { ...this.regView(T), reply_markup: { inline_keyboard: [] } });
    await this.postBracket(T);
    await this.postStage(T, TX[T.L].groupStage, T.groups.length);
    for (const gr of T.groups) await this.launch(T, gr, gr.players, gr.label);
  }

  // bitta o'yin (guruh yoki pley-off juftligi) — GroupGames xonasi sifatida
  async launch(T, slot, plist, label) {
    const G = this.group;
    const s = {
      sid: `${T.tid}_${++this.seq}`, g: T.g, chatId: T.chatId, title: '', thread: T.thread, L: T.L, hostId: plist[0].id,
      players: plist.map((p) => ({ ...p })), max: plist.length, state: 'opening', msgId: null, chain: Promise.resolve(), opened: new Set(), timer: null,
      tour: { tid: T.tid, slot, note: TX[T.L].note(label) },
    };
    try {
      const users = (await Promise.all(plist.map(async (p) => this.hub.clients.get(p.id)?.user || this.hub.store.get(p.id)))).filter(Boolean);
      const r = G.makeRoom(s, users);
      if (T.g.key === 'tycoon') r.minutes = 15;
      s.room = r;
      s.createdAt = Date.now();
      slot.s = s;
      G.live.add(s);
      for (const p of r.players) if (!p.isBot) G.goTo(s, p.id);
      this.postMatch(T, slot);
      this.bracketSoon(T);
    } catch (e) {
      console.error('[tour] launch', e);
      slot.s = null;
      this.settle(T, slot, null);
    }
  }

  // ---------- natijalar ----------
  // o'yin natijasi: o'yinchilar id'lari yaxshidan yomonga; 'draw' — durang
  ranking(s) {
    const g = s.room?.game;
    if (!g) return [];
    if (g.result?.ranking) return g.result.ranking.slice().sort((a, b) => a.place - b.place).map((x) => g.players[x.p]?.id);
    if (s.g.key === 'durak' && g.players.length === 2 && g.durak == null && g.players.every((p) => p.out)) return 'draw';
    if (g.players.some((p) => p.place)) {
      return g.players.slice().sort((a, b) => (a.resigned ? 1 : 0) - (b.resigned ? 1 : 0) || (a.place || 99) - (b.place || 99)).map((p) => p.id);
    }
    if (g.winner != null) return [g.players[g.winner].id, ...g.players.filter((_, i) => i !== g.winner).map((p) => p.id)];
    return [];
  }
  // GroupGames.finish chaqiradi
  matchDone(s, state) {
    const T = this.tours.get(s.tour.tid);
    const slot = s.tour.slot;
    if (!T || s.tour.dead || slot.s !== s || slot.winner !== undefined) return;
    const rank = state === 'over' ? this.ranking(s) : [];
    if (rank === 'draw') {
      if (slot.replays < MAX_REPLAYS) {
        slot.replays++;
        slot.note = `🤝 ${TX[T.L].draw}`;
        this.bracketSoon(T);
        const plist = slot.players || [slot.a, slot.b];
        setTimeout(() => { if (T.state !== 'cancelled') this.launch(T, slot, plist, slot.label || ''); }, 1500);
        return;
      }
      // qur'a
      const pick = (slot.players || [slot.a, slot.b])[Math.floor(Math.random() * 2)];
      slot.note = `🎲 ${TX[T.L].coin}`;
      return this.settle(T, slot, pick.id, [], s);
    }
    // ilovani ochgan va taslim bo'lmagan eng yaxshi o'yinchi
    const resigned = new Set((s.room?.game?.players || []).filter((p) => p.resigned).map((p) => p.id));
    const allowed = new Set((slot.players || [slot.a, slot.b]).filter(Boolean).map((p) => p.id));
    const out = s.tour.out || (s.tour.out = new Map());
    for (const id of resigned) if (!out.has(id)) out.set(id, 'left');
    const win = (Array.isArray(rank) ? rank : []).find((id) => allowed.has(id) && s.opened.has(id) && !resigned.has(id) && !out.has(id)) || null;
    this.settle(T, slot, win, Array.isArray(rank) ? rank : [], s);
  }
  settle(T, slot, winId, order = [], s = slot.s) {
    if (slot.winner !== undefined) return;
    const list = slot.players || [slot.a, slot.b].filter(Boolean);
    slot.winner = list.find((p) => p.id === winId) || null;
    slot.s = null;
    if (s) this.postResult(T, slot, s, order);
    this.bracketSoon(T);
    this.advance(T);
  }
  // har o'yin natijasi guruhga: g'olib ✅, qolganlar ✖️ (sababi bilan)
  postResult(T, slot, s, order) {
    const t = TX[T.L];
    const list = slot.players || [slot.a, slot.b].filter(Boolean);
    const out = s.tour.out || new Map();
    const pos = (id) => { const i = order.indexOf(id); return i < 0 ? 99 : i; };
    const rest = list.filter((p) => !slot.winner || p.id !== slot.winner.id).sort((a, b) => (out.has(a.id) ? 1 : 0) - (out.has(b.id) ? 1 : 0) || pos(a.id) - pos(b.id));
    const lines = [`🏁 <b>${esc(slot.label || '')}</b> — ${t.ended}${slot.note ? ' · ' + slot.note : ''}`, ''];
    if (slot.winner) lines.push(`✅ ${mention(slot.winner)}`);
    for (const p of rest) lines.push(`✖️ ${mention(p)}${out.has(p.id) ? ` — ${t.out[out.get(p.id)]}` : ''}`);
    if (!slot.winner) lines.push('', `— ${t.noWinner}`);
    const text = lines.join('\n');
    if (slot.msgId) this.edit(T, slot.msgId, { text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: [] } }, 'k' + slot.msgId);
    this.say(T, text, slot.msgId);
  }
  // har o'yin uchun alohida xabar: o'yinchilar ro'yxati va kirish/tomosha tugmasi
  async postMatch(T, slot) {
    const t = TX[T.L], s = slot.s;
    if (!s) return;
    const bot = this.bot.username || 'TycoonWorldBot';
    const list = slot.players || [slot.a, slot.b];
    const text = [`🏆 <b>${t.title} — ${esc(slot.label || '')}</b>${slot.replays ? ` · 🔁 ${slot.replays}` : ''}`, ...list.map((p) => `▪️ ${mention(p)}${p.vip ? ' 👑' : ''}`)].join('\n');
    const v = { text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: [[{ text: t.enter, url: `https://t.me/${bot}?startapp=${T.g.link}${s.room.code}`, style: 'primary' }]] } };
    if (slot.msgId) return this.edit(T, slot.msgId, v, 'k' + slot.msgId); // qayta o'yin: yangi xona havolasi
    try {
      const sent = await this.bot.api('sendMessage', { chat_id: T.chatId, ...(T.thread ? { message_thread_id: T.thread } : {}), ...v });
      slot.msgId = sent.message_id; T['k' + slot.msgId] = JSON.stringify(v);
    } catch (e) { console.error('[tour] match msg', e.message); }
  }

  // ---------- setka rasmi ----------
  model(T) {
    const t = TX[T.L];
    const pub = (p) => (p ? { id: p.id, name: p.name } : p);
    const pr = prizesFor(T.plan?.used || T.players.length);
    return {
      title: `${t.title.toUpperCase()} · ${T.g.name[T.L].toUpperCase()}`,
      subtitle: `${T.plan?.used || T.players.length} ${t.players2} · ${t.groupsX(T.plan?.groups || 0, T.plan?.size || 0)} · ${t.champPrize(pr[1])}`,
      labels: { groupStage: t.groupStageK, champion: t.championK, live: t.live, winnerOf: t.winnerOf },
      roundLabel: (left) => ROUND(left, T.L).replace(/^🏆\s*/, '').toUpperCase(),
      groups: T.groups.map((g) => ({ name: g.label, players: g.players.map(pub), winner: g.winner === undefined ? undefined : pub(g.winner), live: !!g.s && g.winner === undefined })),
      rounds: T.rounds.map((rd) => ({ label: rd[0].round.replace(/^🏆\s*/, '').toUpperCase(), matches: rd.map((m) => ({ a: pub(m.a), b: pub(m.b), winner: m.winner === undefined ? undefined : pub(m.winner), live: !!m.s && m.winner === undefined })) })),
      champion: T.state === 'done' ? pub(T.champion) : null,
    };
  }
  png(T) { return renderPng(bracketSvg(this.model(T))); }
  caption(T) {
    const t = TX[T.L], pr = prizesFor(T.plan?.used || T.players.length);
    const lines = [`🏆 <b>${t.bracket} — ${esc(T.g.name[T.L])}</b> · ${T.plan?.used || T.players.length} ${t.players2}`, `🥇 ${pr[1]} 💎 · 🥈 ${pr[2]} 💎 · 🥉 ${pr[3]} 💎`];
    if (T.state === 'done') lines.push(T.champion ? `👑 ${t.champion}: ${mention(T.champion)}` : t.noChamp);
    return lines.join('\n');
  }
  async postBracket(T) {
    try {
      const sent = await this.bot.apiForm('sendPhoto', { chat_id: T.chatId, ...(T.thread ? { message_thread_id: T.thread } : {}), caption: this.caption(T), parse_mode: 'HTML' }, { field: 'photo', data: this.png(T), name: 'bracket.png' });
      T.bracketMsg = sent.message_id;
      this.bot.api('pinChatMessage', { chat_id: T.chatId, message_id: sent.message_id, disable_notification: true }).then(() => { T.pinned = true; }).catch(() => {});
    } catch (e) { console.error('[tour] bracket', e.message); }
  }
  // tez-tez o'zgarishlarni yig'ib, rasmni bir marta yangilaymiz
  bracketSoon(T, now = false) {
    if (!T.bracketMsg) return;
    T.bracketDirty = true;
    if (T.bracketTimer) return;
    T.bracketTimer = setTimeout(() => { T.bracketTimer = null; this.bracketNow(T); }, now ? 0 : BRACKET_MS);
  }
  bracketNow(T) {
    if (!T.bracketDirty || !T.bracketMsg) return T.chain;
    T.bracketDirty = false;
    T.chain = T.chain.then(async () => {
      for (let k = 0; k < 2; k++) {
        try {
          await this.bot.apiForm('editMessageMedia', { chat_id: T.chatId, message_id: T.bracketMsg, media: { type: 'photo', media: 'attach://photo', caption: this.caption(T), parse_mode: 'HTML' } }, { field: 'photo', data: this.png(T), name: 'bracket.png' });
          return;
        } catch (e) {
          if (/not modified/.test(e.message)) return;
          const wait = Number((/retry after (\d+)/i.exec(e.message) || [])[1]);
          if (!wait || wait > 60) { console.error('[tour] bracket edit', e.message); return; }
          await new Promise((res) => setTimeout(res, wait * 1000));
        }
      }
    });
    return T.chain;
  }

  // hub.loop → tick: turnir o'yinlarida 3 ta yurish o'tkazib yuborish / chiqib ketish / kirmaslik — darhol mag'lubiyat
  watchMatch(T, slot) {
    const s = slot.s, r = s?.room, g = r?.game;
    if (!g || r.status !== 'playing') return;
    const now = Date.now();
    if (!s.tour.out) { s.tour.out = new Map(); s.tour.begunAt = now; g.autoAfter = OUT_AFTER; }
    const t = TX[T.L];
    for (const p of g.players) {
      if (p.isBot || s.tour.out.has(p.id)) continue;
      let why = null;
      if (p.tourOut || p.resigned) why = 'left';
      else if ((p.timeouts || 0) >= OUT_AFTER) why = 'afk';
      else if (!s.opened.has(p.id) && now - s.tour.begunAt > NOSHOW_MS) why = 'noshow';
      if (!why) continue;
      s.tour.out.set(p.id, why);
      if (why !== 'left') p.auto = true;
      this.say(T, `✖️ ${mention(p)} — ${t.out[why]}: <b>${t.autoLoss}</b> · ${esc(slot.label || '')}`);
    }
    const list = slot.players || [slot.a, slot.b];
    const alive = list.filter((p) => !s.tour.out.has(p.id));
    if (s.tour.out.size && alive.length <= 1) {
      // qolgan yagona o'yinchi g'olib; o'yin xonasi yopiladi
      const order = [...alive.map((p) => p.id), ...[...s.tour.out.keys()]];
      s.tour.dead = true;
      this.settle(T, slot, alive[0] && s.opened.has(alive[0].id) ? alive[0].id : null, order, s);
      this.endRoom(s);
    }
  }
  endRoom(s) {
    const r = s.room, g = r.game, H = this.group.hubOf(s);
    try {
      for (const [id] of s.tour.out) {
        const pi = g.players.findIndex((p) => p.id === id);
        if (pi < 0 || g.phase === 'over') continue;
        if (s.g.key === 'tycoon') { if (!g.players[pi].bankrupt) g.actIdx(pi, 'resign'); } else g.resign?.(pi);
      }
      H.afterChange(r);
    } catch (e) { console.error('[tour] endRoom', e.message); }
  }

  advance(T) {
    if (T.state === 'groups') {
      if (T.groups.some((g) => g.winner === undefined)) return;
      // setka rasmdagi bilan bir xil: g'olibi chiqmagan guruh o'rni — bo'sh (raqibi o'tadi)
      const w = T.groups.map((g) => g.winner || null);
      if (w.filter(Boolean).length <= 1 && T.groups.length < 2) return this.finishTour(T, { a: w.find(Boolean) || null, b: null, winner: w.find(Boolean) || null });
      T.state = 'between';
      setTimeout(() => this.koRound(T, firstRound(w)), NEXT_MS);
      return;
    }
    if (T.state === 'ko') {
      const round = T.rounds[T.rounds.length - 1];
      if (round.some((m) => m.winner === undefined)) return;
      if (round.length === 1) return this.finishTour(T, round[0]);
      T.state = 'between';
      const next = [];
      for (let i = 0; i < round.length; i += 2) next.push([round[i].winner, round[i + 1].winner]);
      setTimeout(() => this.koRound(T, next), NEXT_MS);
    }
  }
  async koRound(T, pairs) {
    if (T.state !== 'between') return;
    T.state = 'ko';
    const label = ROUND(pairs.length * 2, T.L);
    const round = pairs.map(([a, b]) => ({ a, b, winner: undefined, s: null, replays: 0, note: '', label, round: label }));
    T.rounds.push(round);
    const real = round.filter((m) => m.a && m.b);
    round.forEach((m, i) => { m.label = `${label} · ${i + 1}`; });
    for (const m of round) if (!m.a || !m.b) { m.note = m.a || m.b ? `➡️ ${TX[T.L].bye}` : ''; m.winner = m.a || m.b || null; }
    if (real.length) await this.postStage(T, label, real.length);
    for (const m of real) await this.launch(T, m, [m.a, m.b], m.label);
    this.bracketSoon(T);
    this.advance(T); // hammasi bo'sh o'tish bo'lsa
  }

  async finishTour(T, finalMatch) {
    T.state = 'done';
    const t = TX[T.L];
    const champ = finalMatch.winner;
    T.champion = champ || null;
    clearTimeout(T.bracketTimer); T.bracketTimer = null; T.bracketDirty = true; this.bracketNow(T);
    const runner = champ ? [finalMatch.a, finalMatch.b].find((p) => p && p.id !== champ.id) : null;
    const semis = [];
    if (T.rounds.length >= 2) for (const m of T.rounds[T.rounds.length - 2]) { const l = [m.a, m.b].find((p) => p && m.winner && p.id !== m.winner.id); if (l) semis.push(l); }
    const PRIZES = prizesFor(T.plan?.used || T.players.length);
    const pay = async (p, n) => { if (p && n) await this.hub.addDiamonds(p.id, n).catch(() => {}); if (p) this.hub.sendMe?.(p.id); };
    await pay(champ, PRIZES[1]); await pay(runner, PRIZES[2]);
    for (const p of semis) await pay(p, PRIZES[3]);
    const lines = [`🏆 <b>${t.title}: ${T.g.e} ${esc(T.g.name[T.L])}</b>`, ''];
    if (champ) {
      lines.push(`👑 ${t.champion}: <b>${mention(champ)}</b>`, '', `🎁 ${t.prizes}:`, `🥇 ${mention(champ)} — ${PRIZES[1]} 💎`);
      if (runner) lines.push(`🥈 ${mention(runner)} — ${PRIZES[2]} 💎`);
      for (const p of semis) lines.push(`🥉 ${mention(p)} — ${PRIZES[3]} 💎`);
    } else lines.push(t.noChamp);
    this.say(T, lines.join('\n'));
    for (const p of [champ, runner, ...semis].filter(Boolean)) if (this.hub.clients.has(p.id)) this.hub.send(p.id, { t: 'tourEnd', place: p === champ ? 1 : p === runner ? 2 : 3, diamonds: PRIZES[p === champ ? 1 : p === runner ? 2 : 3], game: T.g.key });
    setTimeout(() => this.tours.delete(T.tid), 30 * 60_000);
  }

  // ---------- guruhdagi xabarlar ----------
  matchesOf(T) { return [...T.groups, ...T.rounds.flat()].map((x) => x.s).filter(Boolean); }
  async postStage(T, label, n) {
    await this.say(T, TX[T.L].stageStart(esc(label), n));
  }
  say(T, text, replyTo = null) {
    return this.bot.api('sendMessage', { chat_id: T.chatId, ...(T.thread ? { message_thread_id: T.thread } : {}), text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, ...(replyTo ? { reply_parameters: { message_id: replyTo, allow_sending_without_reply: true } } : {}) }).catch((e) => console.error('[tour] say', e.message));
  }
  edit(T, msgId, v, keyName = 'lastKey') {
    T.chain = T.chain.then(async () => {
      if (!msgId) return;
      const key = JSON.stringify(v);
      if (key === T[keyName]) return;
      for (let k = 0; k < 2; k++) {
        try { await this.bot.api('editMessageText', { chat_id: T.chatId, message_id: msgId, ...v }); T[keyName] = key; return; } catch (e) {
          if (/not modified/.test(e.message)) return;
          const wait = Number((/retry after (\d+)/i.exec(e.message) || [])[1]);
          if (!wait || wait > 60) { console.error('[tour] edit', e.message); return; }
          await new Promise((res) => setTimeout(res, wait * 1000));
        }
      }
    });
    return T.chain;
  }

  // hub.loop chaqiradi
  tick(now = Date.now()) {
    for (const T of this.tours.values()) {
      if (T.state === 'groups' || T.state === 'ko') for (const slot of (T.rounds.length ? T.rounds.at(-1) : T.groups)) if (slot.s && slot.winner === undefined) this.watchMatch(T, slot);
      if (T.state === 'reg' && now >= T.regUntil) {
        if (planGroups(T.players.length, T.g.max)) this.start(T); else this.cancel(T, TX[T.L].expiredReg);
      } else if (T.state === 'reg' && now - (T.lastTick || 0) > 60_000) { T.lastTick = now; this.edit(T, T.msgId, this.regView(T)); }
    }
  }
}
