import { botErrState } from './telegram.js';
// Har kuni ertalab (Toshkent vaqti bilan 9:00) bot foydalanuvchilarga qiziqarli salom va o'yinga taklif yozadi.
// Har kuni boshqa matn; "🔕" tugmasi bilan o'chirib qo'yish mumkin (meta.greetOff).
// Bazaga faqat 9:00 atrofida murojaat qilinadi (Neon bepul limiti uchun).

const HOUR = Number(process.env.GREET_HOUR ?? 9);
const TZ_MIN = Number(process.env.GREET_TZ_MIN ?? 300); // UTC+5
const WINDOW_MIN = 20; // server shu oraliqda qayta yonsa ham yuboradi

const TEXTS = {
  uz: [
    "☀️ Xayrli tong, {name}! Choy damlandimi? Unda bir partiya Durak — kayfiyat kafolat 🃏",
    "🌅 Assalomu alaykum, {name}! Bugun omadli kun: kunlik sovg'ang seni kutyapti 🎁",
    "😎 Tong muborak, {name}! Kecha kim seni yutgan edi? Bugun qasos olish vaqti ⚔️",
    "🐪 Xayrli tong! Tuyalaring karvonsaroyga yo'l olishga tayyor — Ludo 2 da birinchi bo'l!",
    "🏙 Salom, {name}! Bugun shaharni sotib olib, millioner bo'lamizmi? Tycoon seni kutyapti 💰",
    "⚓ Tong otdi, kapitan {name}! Dushman floti yaqinlashmoqda — Dengiz Jangiga shoshil!",
    "💣 Xayrli tong! Bugun bomba kimga tushadi? Portla! da asabingni sinab ko'r 😅",
    "🧩 Tong — miya uchun eng yaxshi vaqt. Bitta Sudoku yoki 2048 bilan kunni boshla 🧠",
    "🔥 Salom, {name}! Reytingda o'rning bo'shab qolmasin — bugun ham bir-ikki o'yin!",
    "🎲 Xayrli tong! Do'stlaringni chaqir, guruhda o'ynash yanada qiziq — ishon, zerikmaysan!",
    "🌞 Assalomu alaykum! 5 daqiqa vaqting bormi? Shu 5 daqiqani zo'r o'tkazamiz 😉",
    "🏆 Tong muborak, {name}! Bugungi g'olib sen bo'lishing mumkin — sinab ko'rmaysanmi?",
    "🐼 Xayrli tong! Animal Match'dagi hayvonchalar seni sog'inishdi 🐾",
    "☕ Kofe + bitta partiya = mukammal tong. Kirib ket, {name}!",
  ],
  ru: [
    "☀️ Доброе утро, {name}! Чай заварен? Тогда партия в Дурака — настроение гарантировано 🃏",
    "🌅 Привет, {name}! Сегодня удачный день: тебя ждёт ежедневный подарок 🎁",
    "😎 С добрым утром! Кто вчера тебя обыграл? Сегодня время реванша ⚔️",
    "🐪 Доброе утро! Верблюды готовы в путь — будь первым в Ludo 2!",
    "🏙 Привет, {name}! Скупим сегодня весь город? Tycoon ждёт тебя 💰",
    "⚓ Рассвет, капитан {name}! Вражеский флот близко — скорее в Морской бой!",
    "💣 Доброе утро! Кому сегодня достанется бомба? Проверь нервы в Портла! 😅",
    "🧩 Утро — лучшее время для мозга. Начни день с Судоку или 2048 🧠",
    "🔥 Привет, {name}! Не отдавай своё место в рейтинге — сыграй пару партий!",
    "🎲 Доброе утро! Зови друзей — в группе играть ещё веселее, скучно не будет!",
    "🌞 Привет! Есть 5 минут? Проведём их отлично 😉",
    "🏆 С добрым утром, {name}! Сегодняшним победителем можешь стать ты!",
    "🐼 Доброе утро! Зверушки из Animal Match по тебе соскучились 🐾",
    "☕ Кофе + одна партия = идеальное утро. Заходи, {name}!",
  ],
  en: [
    "☀️ Good morning, {name}! Tea ready? Then a round of Durak — good mood guaranteed 🃏",
    "🌅 Hi {name}! Lucky day: your daily gift is waiting 🎁",
    "😎 Morning! Who beat you yesterday? Time for revenge ⚔️",
    "🐪 Good morning! Your camels are ready to go — be first in Ludo 2!",
    "🏙 Hi {name}! Shall we buy the whole city today? Tycoon is waiting 💰",
    "⚓ Sunrise, captain {name}! The enemy fleet is close — to Sea Battle!",
    "💣 Good morning! Who gets the bomb today? Test your nerves in Boom! 😅",
    "🧩 Morning is the best time for your brain. Start with Sudoku or 2048 🧠",
    "🔥 Hi {name}! Keep your spot on the leaderboard — play a game or two!",
    "🎲 Good morning! Invite friends — playing in groups is even more fun!",
    "🌞 Hi! Got 5 minutes? Let's make them great 😉",
    "🏆 Morning, {name}! Today's winner could be you!",
    "🐼 Good morning! The Animal Match critters miss you 🐾",
    "☕ Coffee + one game = the perfect morning. Jump in, {name}!",
  ],
};
const BTN = {
  uz: { play: "🎮 O'ynash", off: "🔕 Ertalabki xabarlarni o'chirish", offDone: "🔕 Ertalabki xabarlar o'chirildi. Qayta yoqish: /salom" , onDone: '🔔 Ertalabki xabarlar yoqildi! Har kuni 9:00 da ko\'rishamiz ☀️' },
  ru: { play: '🎮 Играть', off: '🔕 Отключить утренние сообщения', offDone: '🔕 Утренние сообщения отключены. Включить снова: /salom', onDone: '🔔 Утренние сообщения включены! До встречи в 9:00 ☀️' },
  en: { play: '🎮 Play', off: '🔕 Turn off morning messages', offDone: '🔕 Morning messages are off. Turn back on: /salom', onDone: '🔔 Morning messages are on! See you at 9:00 ☀️' },
};
const langOf = (l) => (l === 'ru' || l === 'kk' || l === 'ky' || l === 'tg' ? 'ru' : l === 'en' ? 'en' : 'uz');
export const greetBtn = (l) => BTN[langOf(l)];

// mahalliy sana va daqiqa (UTC+5)
function local(now = Date.now()) {
  const d = new Date(now + TZ_MIN * 60_000);
  return { day: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes(), dayNum: Math.floor((now + TZ_MIN * 60_000) / 86_400_000) };
}

export function greetText(u, dayNum) {
  const L = langOf(u.lang);
  const list = TEXTS[L];
  const name = String(u.name || '').split(' ')[0].slice(0, 24) || { uz: "do'stim", ru: 'друг', en: 'friend' }[L];
  return list[(dayNum + (Number(String(u.id).slice(-2)) || 0)) % list.length].replace('{name}', name);
}

export class DailyGreeter {
  constructor({ store, bot, now = Date.now }) { this.store = store; this.bot = bot; this.now = now; this.doneDay = null; this.running = false; }

  // har daqiqada chaqiriladi; faqat 9:00–9:20 oralig'ida va kuniga bir marta ishlaydi
  async tick() {
    if (!this.bot?.token || this.running) return;
    const t = local(this.now());
    if (this.doneDay === t.day || t.min < HOUR * 60 || t.min >= HOUR * 60 + WINDOW_MIN) return;
    this.running = true;
    try {
      if ((await this.store.getSetting('greet_day')) === t.day) { this.doneDay = t.day; return; }
      await this.store.setSetting('greet_day', t.day);
      this.doneDay = t.day;
      const users = await this.store.greetTargets();
      let off = []; try { off = JSON.parse((await this.store.getSetting('greet_off')) || '[]'); } catch { off = []; }
      const offSet = new Set(off);
      let ok = 0, fail = 0;
      for (let i = 0; i < users.length; i++) {
        const u = users[i];
        if (offSet.has(String(u.id)) || !/^\d+$/.test(String(u.id))) continue;
        (await this.send(u, t.dayNum)) ? ok++ : fail++;
        if (i % 20 === 19) await new Promise((r) => setTimeout(r, 1100)); // Telegram limiti: ~30 xabar/s
      }
      console.log(`[greet] ${t.day}: ok=${ok} fail=${fail}`);
    } catch (e) { console.error('[greet]', e.message); } finally { this.running = false; }
  }

  async send(u, dayNum) {
    const b = greetBtn(u.lang);
    try {
      await this.bot.api('sendMessage', {
        chat_id: Number(u.id), text: greetText(u, dayNum),
        reply_markup: { inline_keyboard: [
          ...(this.bot.webAppUrl ? [[{ text: b.play, web_app: { url: this.bot.webAppUrl } }]] : []),
          [{ text: b.off, callback_data: 'greet:off' }],
        ] },
      });
      if (u.bot_state !== 'ok') this.bot.hub?.markBot(u.id, 'ok');
      return true;
    } catch (e) { const st = botErrState(e.message); if (st) this.bot.hub?.markBot(u.id, st); return false; } // botni boshlamagan yoki bloklagan
  }
}
