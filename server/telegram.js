// Telegram bot: /start xabari, Mini App tugmasi, Stars to'lovlari (long polling — webhook sozlash shart emas)

const PLANS = {
  m1: { stars: Number(process.env.VIP_PRICE_1M || 69), days: 30, subscription: true },
  m3: { stars: Number(process.env.VIP_PRICE_3M || 199), days: 90, subscription: false },
};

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
    desc: "🎲 Tycoon World — do'stlar bilan biznes o'yini!\n\n🏙 Mashhur joylarni sotib oling: Registon, Qizil maydon, Burj Khalifa va boshqalar\n💰 Ijara yig'ing, uy va mehmonxona quring\n🔥 Raqiblarni bankrot qiling va reytingda 1-o'ringa chiqing\n🎁 Kunlik bonus, omad g'ildiragi, vazifalar va nishonlar\n👑 VIP: premium stol, 13 ta xarita, eksklyuziv figuralar\n\n👇 START tugmasini bosing va o'ynang!",
    short: "🎲 Shaharlarni sotib ol, ijara yig', do'stlarni bankrot qil! 13 xarita, kunlik bonuslar.",
  },
  ru: {
    desc: '🎲 Tycoon World — бизнес-игра с друзьями!\n\n🏙 Скупайте знаменитые места: Регистан, Красная площадь, Бурдж-Халифа и другие\n💰 Собирайте аренду, стройте дома и отели\n🔥 Разоряйте соперников и поднимайтесь на 1-е место в рейтинге\n🎁 Ежедневный бонус, колесо удачи, задания и значки\n👑 VIP: премиум-стол, 13 карт, эксклюзивные фишки\n\n👇 Нажмите СТАРТ и играйте!',
    short: '🎲 Покупай города, собирай аренду, разоряй друзей! 13 карт, ежедневные бонусы.',
  },
  en: {
    desc: '🎲 Tycoon World — a business board game with friends!\n\n🏙 Buy famous landmarks: Registan, Red Square, Burj Khalifa and more\n💰 Collect rent, build houses and hotels\n🔥 Bankrupt your rivals and climb to #1 on the leaderboard\n🎁 Daily bonus, lucky wheel, quests and badges\n👑 VIP: premium board, 13 maps, exclusive pieces\n\n👇 Tap START and play!',
    short: '🎲 Buy cities, collect rent, bankrupt your friends! 13 maps, daily bonuses.',
  },
};

const tr = (lang) => TEXT[lang] || (lang === 'ru' || lang === 'uk' || lang === 'be' || lang === 'kk' ? TEXT.ru : lang === 'uz' ? TEXT.uz : TEXT.en);

export class TelegramBot {
  constructor({ token, webAppUrl, store, onVip, isAdmin = () => false }) {
    this.isAdmin = isAdmin; // (telegramUser) => boolean
    this.adminCmdSet = new Set();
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
        await this.api('setChatMenuButton', { menu_button: { type: 'web_app', text: '🎮 Play', web_app: { url: this.webAppUrl } } });
      }
      await this.api('setMyCommands', { commands: [{ command: 'start', description: "🎲 O'ynash / Играть / Play" }] });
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
    const admin = m.from && this.isAdmin({ id: String(m.from.id), username: m.from.username });
    // Adminning chatida /admin buyrug'ini menyuga qo'shamiz (faqat unga ko'rinadi)
    if (admin && !this.adminCmdSet.has(m.chat.id)) {
      this.adminCmdSet.add(m.chat.id);
      this.api('setMyCommands', {
        commands: [{ command: 'start', description: "🎲 O'ynash" }, { command: 'admin', description: '🛡 Admin panel' }],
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
    if (typeof m.text === 'string' && m.text.startsWith('/start')) {
      const t = tr(m.from?.language_code);
      // /start K7Q2 — do'st yuborgan xona kodi; /start ref_123 — taklif havolasi
      const arg = m.text.split(' ')[1] || '';
      const code = arg.toUpperCase();
      const valid = /^[A-Z0-9]{4}$/.test(code);
      const ref = /^ref_\d+$/.test(arg) ? arg : null;
      const url = this.webAppUrl ? this.webAppUrl + (valid ? `/?code=${code}` : ref ? `/?ref=${ref}` : '') : null;
      const caption = t.start + (valid ? `\n\n🔑 <b>${code}</b>` : '');
      const reply_markup = url ? { inline_keyboard: [[{ text: t.play, web_app: { url } }]] } : undefined;
      if (this.webAppUrl) {
        try {
          return await this.api('sendPhoto', { chat_id: m.chat.id, photo: `${this.webAppUrl}/img/banner.jpg?v=3`, caption, parse_mode: 'HTML', reply_markup });
        } catch (e) { console.error('[bot] sendPhoto', e.message); }
      }
      return this.api('sendMessage', { chat_id: m.chat.id, text: caption, parse_mode: 'HTML', reply_markup });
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
