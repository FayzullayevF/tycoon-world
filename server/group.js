// Telegram guruhida /game: o'yinlar ro'yxati → yozilish xabari (Qo'shilish / Boshlash) → Mini App'da o'yin → natija.
//  - 15 soniyada hech kim qo'shilmasa — o'yin bot bilan o'zi boshlanadi
//  - kimdir qo'shilsa — o'yinni ochgan odam uchun "Boshlash" tugmasi chiqadi; joylar to'lsa — darhol boshlanadi
//  - bir kishilik o'yinlarda (Animal Match, 2048...) yozilish yo'q: tugma o'yinni to'g'ridan-to'g'ri ochadi
// Xonalar o'sha o'yinning o'z hub'ida ochiladi; bu modul faqat yozilish, boshlash vaqti va guruhdagi xabarlar uchun javob beradi.

import { GAMES2 } from './games2.js';

const ALONE_MS = Number(process.env.GROUP_ALONE_MS || 15_000);   // yolg'iz kutish → bot bilan
const START_MS = Number(process.env.GROUP_START_MS || 90_000);   // 2+ kishi, lekin "Boshlash" bosilmasa → o'zi boshlanadi
const OPEN_MS = Number(process.env.GROUP_OPEN_MS || 20_000);     // birinchi odam ilovani ochgach, qolganlarni kutish
const EXPIRE_MS = Number(process.env.GROUP_EXPIRE_MS || 180_000); // hech kim ilovani ochmasa — xona yopiladi
const MAX_PER_CHAT = 5;

const n3 = (uz, ru, en) => ({ uz, ru, en });
// multi: { max, link — startapp prefiksi }, solo: ilovadagi ekran
export const GROUP_GAMES = [
  { key: 'tycoon', e: '🏙', name: n3('Tycoon World', 'Tycoon World', 'Tycoon World'), max: 4, vipMax: 6, bots: 2, link: '' },
  { key: 'durak', e: '🃏', name: n3('Durak', 'Дурак', 'Durak'), max: 4, bots: 1, link: 'dk_' },
  { key: 'caravan', e: '🐪', name: n3('Ludo 2', 'Ludo 2', 'Ludo 2'), max: 4, bots: 1, link: 'cv_' },
  { key: 'boom', e: '💣', name: n3('Portla!', 'Взрыв!', 'Boom!'), max: 5, bots: 1, link: 'bm_' },
  { key: 'sea', e: '⚓', name: n3('Dengiz Jangi+', 'Морской бой+', 'Sea Battle+'), max: 2, bots: 1, link: 'sea_' },
  ...GAMES2.map((g) => ({ key: g.key, e: g.e, name: n3(g.name.uz, g.name.ru, g.name.en), max: g.max, bots: g.groupBots || 1, link: g.prefix + '_' })),
  { key: 'match', e: '🐼', name: n3('Animal Match', 'Animal Match', 'Animal Match'), solo: true },
  { key: 'blast', e: '🧱', name: n3('Blok Master', 'Блок Мастер', 'Block Master'), solo: true },
  { key: 'g2048', e: '🔢', name: n3('2048', '2048', '2048'), solo: true },
  { key: 'sudoku', e: '🧩', name: n3('Sudoku', 'Судоку', 'Sudoku'), solo: true },
];
const gameOf = (key) => GROUP_GAMES.find((g) => g.key === key);

const T = {
  uz: {
    choose: "🎮 <b>O'yinni tanlang:</b>", reg: "o'yinga yozilish", players: "O'yinchilar", join: "Qo'shilish", start: 'Boshlash', open: "O'yinni ochish",
    alone: (s) => `⏳ ${s} soniyada hech kim qo'shilmasa, o'yin bot bilan boshlanadi.`,
    wait: (h, m) => `▶️ ${h} «Boshlash»ni bosadi. ${m} kishi to'lsa — o'zi boshlanadi.`,
    started: "o'yin boshlandi!", openHint: '👇 Kirish uchun tugmani bosing', bot: 'Bot', over: "o'yin tugadi", again: "Yana o'ynash: /game",
    expired: "Hech kim o'yinni ochmadi, xona yopildi.", notYours: "Bu ro'yxat boshqa odam uchun. O'zingiz /game yozing.", joined: "Siz qo'shildingiz ✅", already: "Siz allaqachon ro'yxatdasiz",
    full: "Joy qolmadi", closed: "Bu o'yin allaqachon boshlangan yoki yopilgan. Yangisi: /game", onlyHost: "O'yinni faqat uni ochgan odam boshlaydi", busy: "Sizda ochiq yozilish bor — avval o'shani boshlang", many: "Guruhda ochiq o'yinlar ko'p, biroz kuting", banned: 'Profilingiz bloklangan',
  },
  ru: {
    choose: '🎮 <b>Выберите игру:</b>', reg: 'запись на игру', players: 'Игроки', join: 'Присоединиться', start: 'Начать', open: 'Открыть игру',
    alone: (s) => `⏳ Если за ${s} секунд никто не присоединится, игра начнётся с ботом.`,
    wait: (h, m) => `▶️ ${h} нажимает «Начать». Наберётся ${m} — начнётся сама.`,
    started: 'игра началась!', openHint: '👇 Нажмите кнопку, чтобы войти', bot: 'Бот', over: 'игра окончена', again: 'Сыграть ещё: /game',
    expired: 'Никто не открыл игру, комната закрыта.', notYours: 'Этот список для другого игрока. Напишите /game сами.', joined: 'Вы в игре ✅', already: 'Вы уже в списке',
    full: 'Мест нет', closed: 'Эта игра уже началась или закрыта. Новая: /game', onlyHost: 'Начать может только тот, кто открыл игру', busy: 'У вас уже открыта запись — сначала начните её', many: 'В группе много открытых игр, подождите немного', banned: 'Ваш профиль заблокирован',
  },
  en: {
    choose: '🎮 <b>Choose a game:</b>', reg: 'registration in progress', players: 'Players', join: 'Join', start: 'Start', open: 'Open the game',
    alone: (s) => `⏳ If nobody joins in ${s} seconds, the game starts with a bot.`,
    wait: (h, m) => `▶️ ${h} taps “Start”. With ${m} players it starts by itself.`,
    started: 'the game has started!', openHint: '👇 Tap the button to enter', bot: 'Bot', over: 'game over', again: 'Play again: /game',
    expired: 'Nobody opened the game, the room was closed.', notYours: 'This list is for someone else. Type /game yourself.', joined: "You're in ✅", already: "You're already on the list",
    full: 'No seats left', closed: 'This game has already started or closed. New one: /game', onlyHost: 'Only the person who opened the game can start it', busy: 'You already have an open registration — start that one first', many: 'Too many open games in this group, please wait a little', banned: 'Your profile is blocked',
  },
};
const langOf = (l) => (/^(ru|uk|be|kk|ky|tg)/.test(l || '') ? 'ru' : /^en/.test(l || '') ? 'en' : 'uz');
const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mention = (p) => (/^\d+$/.test(p.id) ? `<a href="tg://user?id=${p.id}">${esc(p.name)}</a>` : esc(p.name));

export class GroupGames {
  constructor(hub) {
    this.hub = hub;
    this.regs = new Map();   // sid -> yozilish ochiq
    this.live = new Set();   // boshlangan (xonasi ochilgan) sessiyalar
    this.seq = 0;
    this.boot = Date.now().toString(36); // server qayta ishga tushsa, eski tugmalar yangi o'yinga tegib ketmasin
  }
  get bot() { return this.hub.payments; }

  // ---------- 1. /game — o'yinlar ro'yxati ----------
  async menu(m) {
    const anon = !!m.sender_chat || !m.from || m.from.is_bot; // anonim admin: kimligi noma'lum, ro'yxat hammaga ochiq
    const uid = anon ? 0 : m.from.id;
    const L = langOf(m.from?.language_code);
    const bot = this.bot.username || 'TycoonWorldBot';
    const btn = (key) => {
      const g = gameOf(key);
      const text = `${g.e} ${g.name[L]}`;
      return g.solo ? { text, url: `https://t.me/${bot}?startapp=g_${key}` } : { text, callback_data: `gp:${key}:${uid}`, style: 'primary' };
    };
    const body = {
      chat_id: m.chat.id, parse_mode: 'HTML', text: T[L].choose,
      ...(m.is_topic_message ? { message_thread_id: m.message_thread_id } : {}),
      reply_markup: { inline_keyboard: [[btn('tycoon')], [btn('durak'), btn('caravan')], [btn('boom'), btn('sea')],
        ...GAMES2.reduce((rows, g, i) => { if (i % 2 === 0) rows.push([btn(g.key)]); else rows[rows.length - 1].push(btn(g.key)); return rows; }, []),
        [btn('match'), btn('blast')], [btn('g2048'), btn('sudoku')]] },
    };
    // Ro'yxat faqat so'ragan odamga ko'rinadi (Bot API 10.3 "ephemeral"); bo'lmasa — oddiy xabar
    if (uid) {
      try { return await this.bot.api('sendMessage', { ...body, ephemeral_message_parameters: { receiver_user_id: uid } }); }
      catch (e) { console.error('[group] ephemeral', e.message); }
    }
    return this.bot.api('sendMessage', body);
  }

  // ---------- tugmalar ----------
  async onCallback(q) {
    const [op, a, b] = String(q.data || '').split(':');
    const t = T[langOf(q.from.language_code)];
    let text;
    try {
      if (op === 'gp') text = await this.pick(q, a, b, t);
      else if (op === 'gj') text = await this.join(q, a, t);
      else if (op === 'gs') text = this.startBtn(q, a, t);
      else if (['tp', 'tj', 'tl', 'ts', 'tx'].includes(op) && this.hub.tour) text = await this.hub.tour.onCallback(q, op, a, b);
    } finally {
      await this.bot.api('answerCallbackQuery', { callback_query_id: q.id, ...(text ? { text } : {}) }).catch(() => {});
    }
  }

  async userFor(from) {
    const id = String(from.id);
    const online = this.hub.clients.get(id)?.user;
    if (online) return online;
    const u = (await this.hub.store.get(id)) || (await this.hub.store.getOrCreate(id, {
      id, name: [from.first_name, from.last_name].filter(Boolean).join(' ').slice(0, 40) || 'Player', username: from.username || null, photo_url: null, lang: from.language_code || null,
    }));
    delete u._created;
    return u;
  }

  // ---------- 2. o'yin tanlandi → yozilish ----------
  async pick(q, key, uid, t) {
    const g = gameOf(key);
    const msg = q.message;
    if (!g || g.solo || !msg?.chat) return t.closed;
    if (uid !== '0' && uid !== String(q.from.id)) return t.notYours;
    const chatId = msg.chat.id;
    const open = [...this.regs.values()].filter((s) => s.chatId === chatId);
    if (open.some((s) => s.hostId === String(q.from.id))) return t.busy;
    if (open.length >= MAX_PER_CHAT) return t.many;
    const s = { sid: `${this.boot}${++this.seq}`, g, chatId, title: msg.chat.title || '', thread: msg.is_topic_message ? msg.message_thread_id : null, L: langOf(q.from.language_code),
      hostId: String(q.from.id), players: [], max: g.max, state: 'reg', msgId: null, chain: Promise.resolve(), opened: new Set(), timer: null };
    this.regs.set(s.sid, s); // await'dan oldin: ikki marta bosilsa ham bitta yozilish ochiladi
    const u = await this.userFor(q.from);
    if (u.banned) { this.regs.delete(s.sid); return t.banned; }
    const vip = this.hub.isVip(u);
    if (vip && g.vipMax) s.max = g.vipMax;
    s.players.push({ id: u.id, name: u.name, vip });
    this.dropMenu(q, msg);
    const v = this.view(s);
    try {
      const sent = await this.bot.api('sendMessage', { chat_id: chatId, ...(s.thread ? { message_thread_id: s.thread } : {}), ...v });
      s.msgId = sent.message_id;
      s.lastKey = JSON.stringify(v);
    } catch (e) { this.regs.delete(s.sid); throw e; }
    if (s.state !== 'reg') return undefined;
    if (s.players.length > 1) this.update(s); else s.timer = setTimeout(() => this.start(s), ALONE_MS);
    return undefined;
  }
  // tanlangach ro'yxat yo'qoladi
  dropMenu(q, msg) {
    const del = msg.ephemeral_message_id
      ? this.bot.api('deleteEphemeralMessage', { chat_id: msg.chat.id, receiver_user_id: q.from.id, ephemeral_message_id: msg.ephemeral_message_id })
      : this.bot.api('deleteMessage', { chat_id: msg.chat.id, message_id: msg.message_id });
    del.catch((e) => console.error('[group] menu delete', e.message));
  }

  async join(q, sid, t) {
    if (!this.regs.has(sid)) return t.closed;
    const u = await this.userFor(q.from);
    const s = this.regs.get(sid); // kutish paytida boshlanib ketgan bo'lishi mumkin
    if (!s) return t.closed;
    if (u.banned) return t.banned;
    if (s.players.some((p) => p.id === u.id)) return t.already;
    if (s.players.length >= s.max) return t.full;
    s.players.push({ id: u.id, name: u.name, vip: this.hub.isVip(u) });
    if (s.players.length >= s.max) { this.start(s); return t.joined; }
    if (s.players.length === 2) { clearTimeout(s.timer); s.timer = setTimeout(() => this.start(s), START_MS); }
    this.update(s);
    return t.joined;
  }

  startBtn(q, sid, t) {
    const s = this.regs.get(sid);
    if (!s) return t.closed;
    if (s.hostId !== String(q.from.id)) return t.onlyHost;
    if (s.players.length < 2) return undefined;
    this.start(s);
    return undefined;
  }

  // ---------- 3. boshlash: o'yin xonasi ochiladi, guruhga "O'yinni ochish" tugmasi chiqadi ----------
  async start(s) {
    if (s.state !== 'reg') return;
    s.state = 'opening';
    clearTimeout(s.timer);
    this.regs.delete(s.sid);
    try {
      const users = (await Promise.all(s.players.map(async (p) => this.hub.clients.get(p.id)?.user || this.hub.store.get(p.id)))).filter(Boolean);
      const r = this.makeRoom(s, users);
      s.room = r;
      s.createdAt = Date.now();
      this.live.add(s);
      // ilovasi ochiq turganlarni darhol xonaga olib kiramiz (Telegram eski ochiq ilovani qayta ochganda havola parametri yangilanmaydi)
      for (const p of r.players) if (!p.isBot) this.goTo(s, p.id);
    } catch (e) { console.error('[group] start', e); s.state = 'expired'; }
    this.update(s);
  }
  hubOf(s) { return s.g.key === 'tycoon' ? this.hub : this.hub[s.g.key]; }
  makeRoom(s, users) {
    const H = this.hubOf(s);
    const alone = users.length === 1;
    const max = users.length + (alone ? s.g.bots : 0);
    if (s.g.key === 'tycoon') {
      const r = { code: this.hub.newCode(), hostId: s.hostId, mapId: 'uz', players: users.map((u) => this.hub.seat(u)), status: 'lobby', game: null,
        quick: false, max, botAt: 0, reactAt: {}, createdAt: Date.now(), minutes: 20, votes: {}, group: s };
      while (r.players.length < max) this.hub.pushBot(r);
      this.hub.rooms.set(r.code, r);
      return r;
    }
    const r = H.newRoom(s.hostId, { max, bot: alone ? 'normal' : null, group: s, ...(H.clean ? { set: H.clean({ n: max, priv: true }) } : s.g.key === 'durak' ? { set: { deck: 36, n: max, mode: 'podkidnoy', stake: 0, priv: true } } : {}) });
    r.players.push(...users.map((u) => H.seat(u)));
    while (r.players.length < max) r.players.push(H.botSeat('normal', r.players.map((p) => p.name)));
    return r;
  }

  // o'yinchini ilovada to'g'ridan-to'g'ri o'yin xonasiga yuborish
  goTo(s, id) {
    if (!this.hub.clients.has(id) || s.done) return;
    const H = this.hubOf(s);
    if ((H.userRoom?.get(id)) === s.room.code && s.opened.has(id)) return;
    this.hub.send(id, { t: 'gGo', game: s.g.key, code: s.room.code, ...(s.tour ? { note: s.tour.note } : {}) });
  }
  // ilovaga (qayta) ulandi: guruhdan boshlangan o'yini bo'lsa — o'sha xonaga
  resume(id) {
    for (const s of this.live) if (!s.done && s.room.players.some((p) => p.id === id)) { this.goTo(s, id); return; }
  }

  // hub'lar chaqiradi: yozilgan o'yinchi ilovani ochdi
  opened(r, id) {
    const s = r.group;
    if (!s || s.done) return;
    s.opened.add(id);
    s.beginAt ||= Date.now() + OPEN_MS;
    const p = r.game?.players.find((x) => x.id === id);
    if (p) { p.auto = false; p.timeouts = 0; p.connected = true; }
  }

  // hub.loop har 0.5 soniyada chaqiradi
  tick(now = Date.now()) {
    for (const s of this.live) {
      const r = s.room, H = this.hubOf(s);
      if (r.status === 'lobby' && H.rooms.has(r.code)) {
        const humans = r.players.filter((p) => !p.isBot);
        if (s.opened.size && humans.length && !s.beginning && (humans.every((p) => s.opened.has(p.id)) || now >= s.beginAt)) {
          if (r.players.length < 2) { if (H === this.hub) H.pushBot(r); else { r.players.push(H.botSeat('normal', r.players.map((p) => p.name))); r.bot = 'normal'; } }
          s.beginning = true;
          Promise.resolve(H.begin(r)).catch((e) => console.error('[group] begin', e));
        } else if (!s.opened.size && now - s.createdAt > EXPIRE_MS) { H.rooms.delete(r.code); this.finish(s, 'expired'); }
        continue;
      }
      if (r.status === 'playing' && r.game && !s.begun) {
        s.begun = true;
        // hali ilovani ochmaganlar o'rniga vaqtincha avto-rejim o'ynaydi; kirishi bilan boshqaruv o'ziga qaytadi
        for (const p of r.game.players) if (!p.isBot && !s.opened.has(p.id)) { p.auto = true; p.connected = false; }
      }
      if (r.status === 'over') this.finish(s, 'over');
      else if (!H.rooms.has(r.code)) this.finish(s, s.begun ? 'over' : 'expired');
    }
  }
  finish(s, state) {
    s.done = true; s.state = state;
    this.live.delete(s);
    if (s.tour) { this.hub.tour?.matchDone(s, state); return; } // turnir o'yini: natija turnirga, guruhga alohida xabar yo'q
    const res = state === 'over' && this.resultText(s);
    if (res) {
      const t = T[s.L];
      this.bot.api('sendMessage', { chat_id: s.chatId, ...(s.thread ? { message_thread_id: s.thread } : {}), parse_mode: 'HTML',
        text: `${s.g.e} <b>${s.g.name[s.L]}</b> — ${t.over}\n\n${res}\n\n${t.again}` }).catch((e) => console.error('[group] result', e.message));
    }
    this.update(s);
  }
  // [{ name, isBot, place }] — har bir o'yin natijasini o'zicha saqlaydi
  resultText(s) {
    const g = s.room.game;
    if (!g) return null;
    let list;
    if (g.result?.ranking) list = g.result.ranking.map((x) => ({ ...g.players[x.p], place: x.place, note: `💰 ${x.worth}` }));
    else if (g.players.some((p) => p.place)) list = g.players.filter((p) => p.place).sort((a, b) => a.place - b.place);
    else if (g.winner != null) list = g.players.map((p, i) => ({ ...p, place: i === g.winner ? 1 : 2 })).sort((a, b) => a.place - b.place);
    if (!list?.length) return null;
    return list.map((p) => `${['🥇', '🥈', '🥉'][p.place - 1] || `${p.place}.`} ${p.isBot ? `${esc(p.name)} 🤖` : mention(p)}${p.note ? ` — ${p.note}` : ''}`).join('\n');
  }

  // ---------- guruhdagi xabar ----------
  view(s) {
    const t = T[s.L];
    const title = `${s.g.e} <b>${s.g.name[s.L]}</b>`;
    const list = s.players.map((p, i) => `${i + 1}. ${mention(p)}${p.vip ? ' 👑' : ''}${p.id === s.hostId ? ' ⭐' : ''}`).join('\n');
    let text, kb = [];
    if (s.state === 'reg') {
      const two = s.players.length > 1;
      text = `${title} — ${t.reg}\n\n👥 ${t.players}: <b>${s.players.length}/${s.max}</b>\n${list}\n\n${two ? t.wait('⭐ ' + esc(s.players[0].name), s.max) : t.alone(Math.round(ALONE_MS / 1000))}`;
      kb = [[{ text: `${s.g.e} ${t.join}`, callback_data: `gj:${s.sid}`, style: 'primary' }]];
      if (two) kb.push([{ text: `▶️ ${t.start} (${s.players.length})`, callback_data: `gs:${s.sid}`, style: 'success' }]);
    } else if (s.state === 'opening') {
      const bots = s.room.players.filter((p) => p.isBot).map((p) => `🤖 ${esc(p.name)} (${t.bot})`).join('\n');
      text = `${title} — ${t.started}\n\n${list}${bots ? '\n' + bots : ''}\n\n${t.openHint}`;
      kb = [[{ text: `🎮 ${t.open}`, url: `https://t.me/${this.bot.username || 'TycoonWorldBot'}?startapp=${s.g.link}${s.room.code}`, style: 'success' }]];
    } else if (s.state === 'over') text = `${title} — ${t.over}\n\n${list}\n\n${t.again}`;
    else text = `${title}\n\n${t.expired}\n${t.again}`;
    return { text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: kb } };
  }
  // tahrirlar navbat bilan ketadi — eski holat yangisining ustiga yozilib qolmaydi
  update(s) {
    s.chain = s.chain.then(async () => {
      if (!s.msgId) return;
      const v = this.view(s), key = JSON.stringify(v);
      if (key === s.lastKey) return;
      for (let k = 0; k < 2; k++) {
        try { await this.bot.api('editMessageText', { chat_id: s.chatId, message_id: s.msgId, ...v }); s.lastKey = key; return; } catch (e) {
          if (/not modified/.test(e.message)) return;
          console.error('[group] edit', e.message);
          const wait = Number((/retry after (\d+)/i.exec(e.message) || [])[1]);
          if (!wait || wait > 60) return;
          await new Promise((res) => setTimeout(res, wait * 1000));
        }
      }
    });
    return s.chain;
  }
}
