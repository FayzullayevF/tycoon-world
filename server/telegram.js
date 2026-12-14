// Telegram bot: /start xabari, Mini App tugmasi, Stars to'lovlari (long polling — webhook sozlash shart emas)

const PLANS = {
  m1: { stars: Number(process.env.VIP_PRICE_1M || 69), days: 30, subscription: true },
  m3: { stars: Number(process.env.VIP_PRICE_3M || 199), days: 90, subscription: false },
};

const TEXT = {
  uz: {
    start: "🎲 <b>Tycoon World</b> ga xush kelibsiz!\n\nShaharlarni sotib ol, ijara yig', do'stlaringni bankrot qil. Pastdagi tugmani bos 👇",
    play: "🎮 O'ynash",
    m1: 'VIP Magnat — 1 oy', m3: 'VIP Magnat — 3 oy',
    desc: "Skinlar, 6 kishilik xona, Dunyo xaritasi, reaksiyalar, har kuni +30 olmos",
    paid: (d) => `👑 VIP faollashtirildi! Amal qilish muddati: ${d}`,
    giftVip: (v) => `🎁 Sizga ${v.days} kunlik VIP sovg'a qilindi!`,
    giftDiamonds: (v) => `🎁 Sizga ${v.n} 💎 olmos sovg'a qilindi!`,
    weeklyPrize: (v) => `🏆 Haftalik reytingda ${v.place}-o'rin! Mukofot: ${v.n} 💎`,
  },
  ru: {
    start: '🎲 Добро пожаловать в <b>Tycoon World</b>!\n\nПокупай города, собирай аренду, разори друзей. Жми кнопку ниже 👇',
    play: '🎮 Играть',
    m1: 'VIP Магнат — 1 месяц', m3: 'VIP Магнат — 3 месяца',
    desc: 'Скины, комнаты на 6 игроков, карта «Столицы мира», реакции, +30 алмазов ежедневно',
    paid: (d) => `👑 VIP активирован! Действует до: ${d}`,
    giftVip: (v) => `🎁 Вам подарили VIP на ${v.days} дн.!`,
    giftDiamonds: (v) => `🎁 Вам подарили ${v.n} 💎 алмазов!`,
    weeklyPrize: (v) => `🏆 ${v.place} место в недельном рейтинге! Награда: ${v.n} 💎`,
  },
  en: {
    start: '🎲 Welcome to <b>Tycoon World</b>!\n\nBuy cities, collect rent, bankrupt your friends. Tap the button below 👇',
    play: '🎮 Play',
    m1: 'VIP Tycoon — 1 month', m3: 'VIP Tycoon — 3 months',
    desc: 'Skins, 6-player rooms, World map, reactions, +30 diamonds daily',
    paid: (d) => `👑 VIP activated! Valid until: ${d}`,
    giftVip: (v) => `🎁 You got ${v.days} days of VIP as a gift!`,
    giftDiamonds: (v) => `🎁 You got ${v.n} 💎 diamonds as a gift!`,
    weeklyPrize: (v) => `🏆 #${v.place} in the weekly leaderboard! Prize: ${v.n} 💎`,
  },
};
const tr = (lang) => TEXT[lang] || (lang === 'ru' || lang === 'uk' || lang === 'be' || lang === 'kk' ? TEXT.ru : lang === 'uz' ? TEXT.uz : TEXT.en);

export class TelegramBot {
  constructor({ token, webAppUrl, store, onVip }) {
    this.token = token;
    this.webAppUrl = webAppUrl;
    this.store = store;
    this.onVip = onVip; // (userId) => void — klientga yangi holatni yuborish
    this.offset = 0;
    this.running = false;
  }

  async api(method, body = {}) {
    const res = await fetch(`https://api.telegram.org/bot${this.token}/${method}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    const j = await res.json();
    if (!j.ok) throw new Error(`${method}: ${j.description}`);
    return j.result;
  }

  async setup() {
    try {
      await this.api('deleteWebhook', { drop_pending_updates: false });
      if (this.webAppUrl) {
        await this.api('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Play', web_app: { url: this.webAppUrl } } });
      }
      await this.api('setMyCommands', { commands: [{ command: 'start', description: 'Tycoon World' }] });
      const me = await this.api('getMe');
      this.username = me.username;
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
          offset: this.offset, timeout: 25, allowed_updates: ['message', 'pre_checkout_query'],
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
    if (u.pre_checkout_query) {
      const q = u.pre_checkout_query;
      const ok = typeof q.invoice_payload === 'string' && q.invoice_payload.startsWith('vip:');
      return this.api('answerPreCheckoutQuery', { pre_checkout_query_id: q.id, ok, error_message: ok ? undefined : 'Invalid' });
    }
    const m = u.message;
    if (!m) return;
    if (m.successful_payment) return this.onPaid(m);
    if (typeof m.text === 'string' && m.text.startsWith('/start')) {
      const t = tr(m.from?.language_code);
      // /start K7Q2 — do'st yuborgan xona kodi; /start ref_123 — taklif havolasi
      const arg = m.text.split(' ')[1] || '';
      const code = arg.toUpperCase();
      const valid = /^[A-Z0-9]{4}$/.test(code);
      const ref = /^ref_\d+$/.test(arg) ? arg : null;
      const url = this.webAppUrl ? this.webAppUrl + (valid ? `/?code=${code}` : ref ? `/?ref=${ref}` : '') : null;
      return this.api('sendMessage', {
        chat_id: m.chat.id, text: t.start + (valid ? `\n\n🔑 <b>${code}</b>` : ''), parse_mode: 'HTML',
        reply_markup: url ? { inline_keyboard: [[{ text: t.play, web_app: { url } }]] } : undefined,
      });
    }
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
      return true;
    } catch (e) {
      return false;
    }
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
    const p = PLANS[plan];
    if (!p) throw new Error('plan');
    const u = await this.store.get(userId);
    const t = tr(u?.lang);
    const body = {
      title: t[plan], description: t.desc, payload: `vip:${plan}:${userId}`, currency: 'XTR',
      prices: [{ label: t[plan], amount: p.stars }],
    };
    if (p.subscription) body.subscription_period = 2592000; // 30 kun, Telegram faqat shuni qabul qiladi
    return this.api('createInvoiceLink', body);
  }

  async onPaid(m) {
    const sp = m.successful_payment;
    const [, plan, userId] = String(sp.invoice_payload).split(':');
    const p = PLANS[plan];
    if (!p || !userId) return;
    const fresh = await this.store.addPayment(sp.telegram_payment_charge_id, userId, plan, sp.total_amount);
    if (!fresh) return; // takroriy xabar
    const u = await this.store.get(userId);
    if (!u) return;
    // Obuna yangilanganda Telegram yana successful_payment yuboradi (is_recurring) — har safar +30 kun
    const until = Math.max(Date.now(), u.vip_until || 0) + p.days * 86400_000;
    await this.store.update(userId, { vip_until: until });
    this.onVip?.(userId);
    const d = new Date(until).toISOString().slice(0, 10);
    await this.api('sendMessage', { chat_id: m.chat.id, text: tr(u.lang).paid(d) }).catch(() => {});
    console.log(`[pay] ${userId} ${plan} ${sp.total_amount}⭐ → ${d}`);
  }
}
