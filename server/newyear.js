import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { botErrState } from './telegram.js';
// Yangi yil 2027: 1-yanvar 00:00 (Toshkent) da hammaga bir marta tabrik (rasm + matn) yuboriladi.
// Sovg'a: 1–10 yanvar orasida botga kirgan har kimga bir marta +500 o'yin olmosi (meta.ny2027).

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'img', 'ny');
export const NY_AT = Date.parse(process.env.NY_AT || '2027-01-01T00:00:00+05:00');
export const NY_UNTIL = Date.parse('2027-01-11T00:00:00+05:00');
export const NY_GIFT = 500;
const WINDOW_MS = 3 * 3600_000; // server shu oraliqda qayta yonsa ham yuboradi (keyin — yo'q)

const langOf = (l) => (l === 'ru' || l === 'kk' || l === 'ky' || l === 'tg' ? 'ru' : l === 'en' ? 'en' : 'uz');
const TXT = {
  uz: (n) => `🎄✨ <b>Yangi yil muborak, ${n}!</b> ✨🎄

2026-yilda biz bilan bo'lganing, o'ynaganing va har safar qaytib kelganing uchun katta rahmat 🤍

🎁 <b>Yangi yil sovg'asi: +${NY_GIFT} olmos!</b>
Botga kir — sovg'a hisobingga o'zi tushadi (10-yanvargacha).

🥂 2027 — yangi o'yinlar, yangi do'stlar va katta g'alabalar yili bo'lsin. Biz seni har kuni shu yerda kutamiz!

<i>— Tycoon World jamoasi</i>`,
  ru: (n) => `🎄✨ <b>С Новым годом, ${n}!</b> ✨🎄

Спасибо, что был с нами в 2026-м, играл и каждый раз возвращался 🤍

🎁 <b>Новогодний подарок: +${NY_GIFT} алмазов!</b>
Зайди в бота — подарок сам придёт на счёт (до 10 января).

🥂 Пусть 2027-й будет годом новых игр, новых друзей и больших побед. Ждём тебя здесь каждый день!

<i>— Команда Tycoon World</i>`,
  en: (n) => `🎄✨ <b>Happy New Year, ${n}!</b> ✨🎄

Thank you for being with us in 2026 — for playing and for always coming back 🤍

🎁 <b>New Year gift: +${NY_GIFT} diamonds!</b>
Open the bot — the gift lands in your balance automatically (until Jan 10).

🥂 May 2027 bring new games, new friends and big wins. We'll be waiting for you here every day!

<i>— The Tycoon World team</i>`,
};
const BTN = { uz: "🎁 Sovg'ani olish", ru: '🎁 Забрать подарок', en: '🎁 Claim the gift' };
const nameOf = (u, L) => String(u.name || '').split(' ')[0].slice(0, 24).replace(/[<>&]/g, '') || { uz: "do'stim", ru: 'друг', en: 'friend' }[L];

export class NewYear {
  constructor({ store, bot, hub, now = Date.now }) { this.store = store; this.bot = bot; this.hub = hub; this.now = now; this.done = false; this.running = false; }

  async send(u) {
    const L = langOf(u.lang);
    const file = path.join(DIR, `ny2027_${L}.jpg`);
    const reply_markup = { inline_keyboard: this.bot.webAppUrl ? [[{ text: BTN[L], web_app: { url: this.bot.webAppUrl } }]] : [] };
    try {
      await this.bot.apiForm('sendPhoto', { chat_id: Number(u.id), caption: TXT[L](nameOf(u, L)), parse_mode: 'HTML', reply_markup },
        { field: 'photo', data: fs.readFileSync(file), name: `ny2027_${L}.jpg`, type: 'image/jpeg' });
      if (u.bot_state !== 'ok') this.hub?.markBot(u.id, 'ok');
      return true;
    } catch (e) { const st = botErrState(e.message); if (st) this.hub?.markBot(u.id, st); else console.error('[ny]', u.id, e.message); return false; }
  }

  // har daqiqada chaqiriladi: 00:00 dan keyin (3 soat ichida) bir marta hammaga
  async tick() {
    const now = this.now();
    if (this.done || this.running || !this.bot?.token || now < NY_AT || now > NY_AT + WINDOW_MS) return;
    this.running = true;
    try {
      if (await this.store.getSetting('ny2027_sent')) { this.done = true; return; }
      await this.store.setSetting('ny2027_sent', now);
      this.done = true;
      const users = (await this.store.greetTargets()).filter((u) => /^\d+$/.test(String(u.id)));
      let ok = 0, fail = 0;
      for (let i = 0; i < users.length; i++) {
        (await this.send(users[i])) ? ok++ : fail++;
        if (i % 15 === 14) await new Promise((r) => setTimeout(r, 1100)); // Telegram limiti
      }
      console.log(`[ny] Yangi yil tabrigi: ok=${ok} fail=${fail}`);
      const admins = [...(this.hub?.clients?.values() || [])].map((c) => c.user).filter((u) => u && this.hub.isAdmin(u)).map((u) => u.id);
      for (const a of admins) this.bot.api('sendMessage', { chat_id: Number(a), text: `🎄 Yangi yil tabrigi yuborildi: ${ok} ta yetdi, ${fail} ta yetmadi (bloklagan yoki /start bosmagan).` }).catch(() => {});
    } catch (e) { console.error('[ny]', e.message); } finally { this.running = false; }
  }

  // botga kirganda: 1–10 yanvar oralig'ida bir marta +500 olmos
  async claim(id) {
    const now = this.now();
    if (now < NY_AT || now >= NY_UNTIL) return;
    try {
      const u = await this.store.get(String(id));
      if (!u || (u.meta || {}).ny2027) return;
      await this.hub.setUser(String(id), { meta: { ...(u.meta || {}), ny2027: now } });
      await this.hub.addDiamonds(String(id), NY_GIFT);
      this.hub.send(String(id), { t: 'nyGift', n: NY_GIFT });
      this.hub.sendMe(String(id));
    } catch (e) { console.error('[ny] claim', e.message); }
  }
}
