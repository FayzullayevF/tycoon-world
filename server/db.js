// Ma'lumotlar bazasi: DATABASE_URL bo'lsa Postgres (Neon), bo'lmasa xotirada (faqat test uchun)
import pg from 'pg';

const JSON_COLS = ['skins', 'meta', 'stats', 'badges'];
// bot holati: 'ok' — xabar boradi, 'blocked' — botni bloklagan (chiqib ketgan), 'deleted' — akkaunt o'chirilgan,
// 'nostart' — mini appga kirgan, lekin botda /start bosmagan (xabar yuborib bo'lmaydi), null — hali tekshirilmagan
export const LEFT = ['blocked', 'deleted'];
const funnel = (us, now) => {
  const w = now - 7 * 864e5;
  return {
    left: us.filter((u) => LEFT.includes(u.bot_state)).length, left7d: us.filter((u) => LEFT.includes(u.bot_state) && (u.bot_at || 0) >= w).length,
    noStart: us.filter((u) => u.bot_state === 'nostart').length, active7d: us.filter((u) => (u.last_seen || 0) >= w).length,
    inactive: us.filter((u) => !LEFT.includes(u.bot_state) && (u.last_seen || 0) < w).length, noPlay: us.filter((u) => !u.games).length,
    unknown: us.filter((u) => !u.bot_state).length,
  };
};
const COLS = ['name', 'username', 'photo_url', 'lang', 'rating', 'games', 'wins', 'streak', 'best_streak',
  'diamonds', 'vip_until', 'skin', 'skins', 'color', 'last_daily', 'banned', 'last_seen', 'weekly', 'week',
  'referred_by', 'meta', 'stats', 'badges', 'bot_state', 'bot_at', 'gems'];

function defaults(id) {
  return {
    id: String(id), name: 'Player', username: null, photo_url: null, lang: null, rating: 1000, games: 0, wins: 0,
    streak: 0, best_streak: 0, diamonds: 50, vip_until: 0, skin: 'classic', skins: ['classic'], color: null, last_daily: null,
    banned: false, last_seen: 0, weekly: 0, week: null, referred_by: null, meta: {}, stats: {}, badges: [], bot_state: null, bot_at: 0, gems: 0, created_at: new Date(),
  };
}

const clone = (u) => (u === undefined ? undefined : JSON.parse(JSON.stringify(u)));
const todayStart = () => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); return d.getTime(); };

class MemoryStore {
  constructor() {
    this.users = new Map(); this.payments = []; this.games = []; this.plays = []; this.settings = new Map(); this.images = new Map();
    this.kind = 'memory';
  }
  async init() {}
  async getOrCreate(id, patch) {
    let u = this.users.get(String(id));
    let created = false;
    if (!u) { u = defaults(id); this.users.set(u.id, u); created = true; Object.assign(u, patch); }
    else Object.assign(u, { name: patch.name, username: patch.username, photo_url: patch.photo_url, lang: u.lang || patch.lang });
    return { ...clone(u), _created: created };
  }
  async get(id) { return clone(this.users.get(String(id)) ?? null); }
  async update(id, fields) {
    const u = this.users.get(String(id));
    if (!u) return null;
    for (const k of Object.keys(fields)) if (COLS.includes(k) && fields[k] !== undefined) u[k] = clone(fields[k]);
    return clone(u);
  }
  async inc(id, fields) {
    const u = this.users.get(String(id));
    if (!u) return null;
    for (const [k, v] of Object.entries(fields)) u[k] = (u[k] || 0) + v;
    return clone(u);
  }
  // O'yin bo'yicha reyting (Dengiz Jangi, Durak): meta.<game>.rating, faqat kamida 1 o'yin o'ynaganlar
  async topGame(game, limit = 50) {
    const list = [...this.users.values()].filter((u) => !u.banned && (u.meta?.[game]?.games || 0) > 0);
    return list.map((u) => ({ ...this.pub(u), grating: u.meta[game].rating ?? 1000, ggames: u.meta[game].games || 0, gwins: u.meta[game].wins || 0 }))
      .sort((a, b) => b.grating - a.grating).slice(0, limit);
  }
  async rankGame(game, id) {
    const me = this.users.get(String(id));
    if (!me || !(me.meta?.[game]?.games > 0)) return null;
    const r = me.meta[game].rating ?? 1000;
    return 1 + [...this.users.values()].filter((u) => !u.banned && (u.meta?.[game]?.games || 0) > 0 && (u.meta[game].rating ?? 1000) > r).length;
  }
  pub(u) { return { id: u.id, name: u.name, username: u.username, photo_url: u.photo_url, rating: u.rating, wins: u.wins, games: u.games, vip_until: u.vip_until, weekly: u.weekly, diamonds: u.diamonds, gems: u.gems || 0, banned: u.banned, last_seen: u.last_seen, created_at: u.created_at, bot_state: u.bot_state || null, bot_at: u.bot_at || 0 }; }
  async top(limit = 50, by = 'rating', week = null) {
    let list = [...this.users.values()].filter((u) => !u.banned);
    if (by === 'weekly') list = list.filter((u) => u.week === week && u.weekly > 0);
    return list.sort((a, b) => b[by] - a[by]).slice(0, limit).map((u) => this.pub(u));
  }
  async rankOf(id) {
    const u = this.users.get(String(id));
    if (!u) return null;
    return 1 + [...this.users.values()].filter((x) => !x.banned && x.rating > u.rating).length;
  }
  async listUsers({ q = '', filter = 'all', offset = 0, limit = 30, sort = 'new' } = {}) {
    const now = Date.now();
    let list = [...this.users.values()];
    if (q) { const s = q.toLowerCase(); list = list.filter((u) => u.id.includes(s) || (u.name || '').toLowerCase().includes(s) || (u.username || '').toLowerCase().includes(s)); }
    if (filter === 'vip') list = list.filter((u) => u.vip_until > now);
    if (filter === 'banned') list = list.filter((u) => u.banned);
    if (filter === 'left') list = list.filter((u) => LEFT.includes(u.bot_state));
    if (filter === 'inactive') list = list.filter((u) => !LEFT.includes(u.bot_state) && (u.last_seen || 0) < now - 7 * 864e5);
    if (filter === 'noplay') list = list.filter((u) => !u.games);
    const key = { new: (u) => +new Date(u.created_at), rating: (u) => u.rating, games: (u) => u.games, seen: (u) => u.last_seen, diamonds: (u) => u.diamonds }[sort] || ((u) => +new Date(u.created_at));
    list.sort(filter === 'left' ? (a, b) => (b.bot_at || 0) - (a.bot_at || 0) : (a, b) => key(b) - key(a));
    return { total: list.length, list: list.slice(offset, offset + limit).map((u) => this.pub(u)) };
  }
  async adminStats() {
    const now = Date.now(), t0 = todayStart();
    const us = [...this.users.values()];
    const pay = this.payments;
    return {
      users: us.length, newToday: us.filter((u) => +new Date(u.created_at) >= t0).length, new7d: us.filter((u) => +new Date(u.created_at) >= now - 7 * 864e5).length,
      activeToday: us.filter((u) => u.last_seen >= t0).length, ...funnel(us, now), vip: us.filter((u) => u.vip_until > now).length, banned: us.filter((u) => u.banned).length,
      gamesToday: this.games.filter((g) => g.ended_at >= t0).length, gamesTotal: this.games.length,
      starsTotal: pay.reduce((s, p) => s + p.amount, 0), stars30d: pay.filter((p) => p.at >= now - 30 * 864e5).reduce((s, p) => s + p.amount, 0), payments: pay.length,
    };
  }
  async addPayment(chargeId, userId, plan, amount) {
    if (this.payments.some((p) => p.charge_id === chargeId)) return false;
    this.payments.push({ charge_id: chargeId, user_id: String(userId), plan, amount, at: Date.now() }); return true;
  }
  // Admin → Stars: barcha to'lovlar (ism bilan) va jamlanma
  async listPaymentsAll(limit = 40, offset = 0) {
    return this.payments.slice().reverse().slice(offset, offset + limit).map((p) => { const u = this.users.get(p.user_id); return { ...p, name: u?.name || null, username: u?.username || null }; });
  }
  async starsSummary(t0) {
    const now = Date.now(), sum = (since) => { const l = this.payments.filter((p) => p.at >= since); return { stars: l.reduce((x, p) => x + p.amount, 0), n: l.length, buyers: new Set(l.map((p) => p.user_id)).size }; };
    const by = new Map();
    for (const p of this.payments) { const x = by.get(p.user_id) || { user_id: p.user_id, stars: 0, n: 0, last: 0 }; x.stars += p.amount; x.n++; x.last = Math.max(x.last, p.at); by.set(p.user_id, x); }
    const top = [...by.values()].sort((a, b) => b.stars - a.stars).slice(0, 10).map((x) => ({ ...x, name: this.users.get(x.user_id)?.name || null }));
    const plans = {};
    for (const p of this.payments) { const x = (plans[p.plan] ||= { plan: p.plan, stars: 0, n: 0 }); x.stars += p.amount; x.n++; }
    return { today: sum(t0), d7: sum(now - 7 * 864e5), d30: sum(now - 30 * 864e5), all: sum(0), top, plans: Object.values(plans).sort((a, b) => b.stars - a.stars) };
  }
  async listPayments(userId, limit = 30) {
    return this.payments.filter((p) => !userId || p.user_id === String(userId)).slice(-limit).reverse();
  }
  async addGame(g) { this.games.push({ id: this.games.length + 1, ...clone(g) }); }
  // Barcha o'yinlar tarixi (admin uchun): game = tycoon | durak | sea | boom | caravan | blast | match
  async addPlay(p) { this.plays.push({ id: this.plays.length + 1, ...clone(p) }); if (this.plays.length > 5000) this.plays.splice(0, 1000); }
  async listPlays(game, limit = 40, offset = 0) {
    return this.plays.filter((p) => !game || p.game === game).reverse().slice(offset, offset + limit).map(clone);
  }
  async playsSummary(since) {
    const r = {};
    for (const p of this.plays) if (p.ended_at >= since) {
      const x = (r[p.game] ||= { games: 0, players: new Set() });
      x.games++; for (const q of p.players) if (!q.bot) x.players.add(q.id);
    }
    return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { games: v.games, players: v.players.size }]));
  }
  async listGames(limit = 30, offset = 0) { return this.games.slice().reverse().slice(offset, offset + limit).map(({ log, ...r }) => r); }
  async listUserGames(userId, limit = 30, offset = 0) {
    return this.games.filter((g) => g.players.some((p) => p.id === String(userId))).reverse().slice(offset, offset + limit).map(({ log, ...r }) => r);
  }
  async getGame(id) { return clone(this.games.find((g) => g.id === Number(id)) || null); }
  async adReport() {
    const r = {};
    const get = (k) => (r[k] ||= { opens: 0, users: 0, played: 0, returned: 0, buyers: 0, stars: 0 });
    const src = new Map();
    for (const u of this.users.values()) {
      for (const a of (u.meta?.ads || [])) get(a).opens++;
      const a = u.meta?.src;
      if (!a) continue;
      src.set(u.id, a);
      const x = get(a); x.users++;
      if (u.games > 0) x.played++;
      if ((u.last_seen || 0) >= +new Date(u.created_at) + 3 * 864e5) x.returned++;
    }
    const buyers = new Set();
    for (const p of this.payments) {
      const a = src.get(String(p.user_id)); if (!a) continue;
      get(a).stars += p.amount;
      if (!buyers.has(p.user_id)) { buyers.add(p.user_id); get(a).buyers++; }
    }
    return r;
  }
  async allUserIds() { return [...this.users.values()].filter((u) => !u.banned).map((u) => u.id); }
  async greetTargets() { return [...this.users.values()].filter((u) => !u.banned && !LEFT.includes(u.bot_state) && u.bot_state !== 'nostart').map((u) => ({ id: u.id, name: u.name, lang: u.lang, meta: u.meta || {}, bot_state: u.bot_state })); }
  async resetWeekly() { for (const u of this.users.values()) { u.weekly = 0; } }
  async getSetting(k) { return this.settings.get(k) ?? null; }
  async setSetting(k, v) { this.settings.set(k, v); }
  async getImageData(k) { return this.images.get(k) || null; }
  async setImageData(k, v) { this.images.set(k, v); }
  async deleteImage(k) { this.images.delete(k); }
  async listImages(prefix) { return [...this.images.entries()].filter(([k]) => k.startsWith(prefix)).map(([key, v]) => ({ key, source: v.source })); }
}

class PgStore {
  constructor(url) {
    const local = /localhost|127\.0\.0\.1/.test(url);
    // sslmode ni URL'dan olib tashlaymiz — SSL'ni o'zimiz sozlaymiz (pg ogohlantirishi chiqmasin)
    let conn = url;
    try { const u = new URL(url); u.searchParams.delete('sslmode'); u.searchParams.delete('channel_binding'); conn = u.toString(); } catch { /* */ }
    this.pool = new pg.Pool({ connectionString: conn, ssl: local ? false : { rejectUnauthorized: false }, max: 5,
      // osilib qolmaslik: ulanish 15 s, so'rov 20 s dan oshsa xato qaytadi (o'yinchi abadiy "loading"da qolmaydi)
      connectionTimeoutMillis: 15000, query_timeout: 20000, idleTimeoutMillis: 10000, keepAlive: true });
    this.pool.on('error', (e) => console.error('[db] pool', e.message));
    this.kind = 'postgres';
  }
  q(sql, args) { return this.pool.query(sql, args); }
  async ping() { const t = Date.now(); await this.q('SELECT 1'); return Date.now() - t; }
  async init() {
    await this.q(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL DEFAULT 'Player',
        username TEXT,
        photo_url TEXT,
        lang TEXT,
        rating INT NOT NULL DEFAULT 1000,
        games INT NOT NULL DEFAULT 0,
        wins INT NOT NULL DEFAULT 0,
        streak INT NOT NULL DEFAULT 0,
        best_streak INT NOT NULL DEFAULT 0,
        diamonds INT NOT NULL DEFAULT 50,
        vip_until BIGINT NOT NULL DEFAULT 0,
        skin TEXT NOT NULL DEFAULT 'classic',
        skins JSONB NOT NULL DEFAULT '["classic"]',
        color INT,
        last_daily TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      ALTER TABLE users ADD COLUMN IF NOT EXISTS banned BOOLEAN NOT NULL DEFAULT false;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen BIGINT NOT NULL DEFAULT 0;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS weekly INT NOT NULL DEFAULT 0;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS week TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS meta JSONB NOT NULL DEFAULT '{}';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS stats JSONB NOT NULL DEFAULT '{}';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS badges JSONB NOT NULL DEFAULT '[]';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS bot_state TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS gems INT NOT NULL DEFAULT 0;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS bot_at BIGINT NOT NULL DEFAULT 0;
      CREATE INDEX IF NOT EXISTS users_rating_idx ON users (rating DESC);
      CREATE INDEX IF NOT EXISTS users_weekly_idx ON users (weekly DESC);
      CREATE TABLE IF NOT EXISTS payments (
        charge_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        plan TEXT NOT NULL,
        amount INT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS games (
        id SERIAL PRIMARY KEY,
        code TEXT, map_id TEXT, private BOOLEAN, reason TEXT,
        players JSONB NOT NULL DEFAULT '[]',
        started_at BIGINT, ended_at BIGINT
      );
      CREATE INDEX IF NOT EXISTS games_ended_idx ON games (ended_at DESC);
      ALTER TABLE games ADD COLUMN IF NOT EXISTS log JSONB;
      CREATE INDEX IF NOT EXISTS games_players_idx ON games USING GIN (players jsonb_path_ops);
      CREATE TABLE IF NOT EXISTS plays (
        id SERIAL PRIMARY KEY,
        game TEXT NOT NULL, code TEXT, mode TEXT, private BOOLEAN, reason TEXT,
        players JSONB NOT NULL DEFAULT '[]', info JSONB,
        started_at BIGINT, ended_at BIGINT
      );
      CREATE INDEX IF NOT EXISTS plays_ended_idx ON plays (ended_at DESC);
      CREATE INDEX IF NOT EXISTS plays_game_idx ON plays (game, ended_at DESC);
      CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value JSONB);
      CREATE TABLE IF NOT EXISTS images (key TEXT PRIMARY KEY, url TEXT);
      ALTER TABLE images ALTER COLUMN url DROP NOT NULL;
      ALTER TABLE images ADD COLUMN IF NOT EXISTS mime TEXT;
      ALTER TABLE images ADD COLUMN IF NOT EXISTS data_s BYTEA;
      ALTER TABLE images ADD COLUMN IF NOT EXISTS data_l BYTEA;
      ALTER TABLE images ADD COLUMN IF NOT EXISTS source TEXT;
      ALTER TABLE images ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();
    `);
    // bir martalik: eski Tycoon o'yinlarini umumiy tarixga ko'chirish
    await this.q(`INSERT INTO plays (game, code, mode, private, reason, players, info, started_at, ended_at)
      SELECT 'tycoon', code, map_id, private, reason, players, jsonb_build_object('gameId', id), started_at, ended_at FROM games
      WHERE NOT EXISTS (SELECT 1 FROM plays LIMIT 1)`);
  }
  row(r) {
    if (!r) return null;
    const u = { ...r, vip_until: Number(r.vip_until), last_seen: Number(r.last_seen || 0) };
    u.skins = r.skins || ['classic']; u.meta = r.meta || {}; u.stats = r.stats || {}; u.badges = r.badges || [];
    return u;
  }
  async getOrCreate(id, patch) {
    const { rows } = await this.q(
      `INSERT INTO users (id, name, username, photo_url, lang) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, username=EXCLUDED.username, photo_url=EXCLUDED.photo_url,
         lang=COALESCE(users.lang, EXCLUDED.lang)
       RETURNING *, (xmax = 0) AS _created`, [String(id), patch.name || 'Player', patch.username, patch.photo_url, patch.lang]);
    return this.row(rows[0]);
  }
  async get(id) {
    const { rows } = await this.q('SELECT * FROM users WHERE id=$1', [String(id)]);
    return this.row(rows[0]);
  }
  async update(id, fields) {
    const keys = Object.keys(fields).filter((k) => COLS.includes(k));
    if (!keys.length) return this.get(id);
    const sets = keys.map((k, i) => `${k}=$${i + 2}`).join(', ');
    const vals = keys.map((k) => (JSON_COLS.includes(k) ? JSON.stringify(fields[k]) : fields[k]));
    const { rows } = await this.q(`UPDATE users SET ${sets} WHERE id=$1 RETURNING *`, [String(id), ...vals]);
    return this.row(rows[0]);
  }
  async inc(id, fields) {
    const keys = Object.keys(fields).filter((k) => COLS.includes(k));
    const sets = keys.map((k, i) => `${k}=${k}+$${i + 2}`).join(', ');
    const { rows } = await this.q(`UPDATE users SET ${sets} WHERE id=$1 RETURNING *`, [String(id), ...keys.map((k) => fields[k])]);
    return this.row(rows[0]);
  }
  pubCols() { return 'id, name, username, photo_url, rating, wins, games, vip_until, weekly, diamonds, gems, banned, last_seen, created_at, bot_state, bot_at'; }
  pub(r) { return { ...r, vip_until: Number(r.vip_until), last_seen: Number(r.last_seen || 0), bot_at: Number(r.bot_at || 0) }; }
  async top(limit = 50, by = 'rating', week = null) {
    const { rows } = by === 'weekly'
      ? await this.q(`SELECT ${this.pubCols()} FROM users WHERE NOT banned AND week=$2 AND weekly>0 ORDER BY weekly DESC LIMIT $1`, [limit, week])
      : await this.q(`SELECT ${this.pubCols()} FROM users WHERE NOT banned ORDER BY rating DESC LIMIT $1`, [limit]);
    return rows.map((r) => this.pub(r));
  }
  async rankOf(id) {
    const { rows } = await this.q('SELECT 1 + COUNT(*)::int AS r FROM users WHERE NOT banned AND rating > (SELECT rating FROM users WHERE id=$1)', [String(id)]);
    return rows[0]?.r ?? null;
  }
  async listUsers({ q = '', filter = 'all', offset = 0, limit = 30, sort = 'new' } = {}) {
    const where = []; const args = [];
    if (q) { args.push(`%${q.toLowerCase()}%`); where.push(`(id LIKE $${args.length} OR lower(name) LIKE $${args.length} OR lower(coalesce(username,'')) LIKE $${args.length})`); }
    if (filter === 'vip') { args.push(Date.now()); where.push(`vip_until > $${args.length}`); }
    if (filter === 'banned') where.push('banned');
    if (filter === 'left') where.push(`bot_state IN ('blocked','deleted')`);
    if (filter === 'inactive') { args.push(Date.now() - 7 * 864e5); where.push(`coalesce(bot_state,'') NOT IN ('blocked','deleted') AND last_seen < $${args.length}`); }
    if (filter === 'noplay') where.push('games = 0');
    const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const order = filter === 'left' ? 'bot_at DESC' : { new: 'created_at DESC', rating: 'rating DESC', games: 'games DESC', seen: 'last_seen DESC', diamonds: 'diamonds DESC' }[sort] || 'created_at DESC';
    const total = (await this.q(`SELECT COUNT(*)::int AS n FROM users ${w}`, args)).rows[0].n;
    const { rows } = await this.q(`SELECT ${this.pubCols()} FROM users ${w} ORDER BY ${order} LIMIT ${Number(limit) | 0} OFFSET ${Number(offset) | 0}`, args);
    return { total, list: rows.map((r) => this.pub(r)) };
  }
  async adminStats() {
    const now = Date.now(), t0 = todayStart();
    const { rows: [u] } = await this.q(`SELECT COUNT(*)::int AS users,
      COUNT(*) FILTER (WHERE created_at >= to_timestamp($1/1000.0))::int AS "newToday",
      COUNT(*) FILTER (WHERE created_at >= to_timestamp($2/1000.0))::int AS "new7d",
      COUNT(*) FILTER (WHERE last_seen >= $1)::int AS "activeToday",
      COUNT(*) FILTER (WHERE vip_until > $3)::int AS vip,
      COUNT(*) FILTER (WHERE banned)::int AS banned,
      COUNT(*) FILTER (WHERE bot_state IN ('blocked','deleted'))::int AS "left",
      COUNT(*) FILTER (WHERE bot_state IN ('blocked','deleted') AND bot_at >= $2)::int AS "left7d",
      COUNT(*) FILTER (WHERE bot_state = 'nostart')::int AS "noStart",
      COUNT(*) FILTER (WHERE last_seen >= $2)::int AS "active7d",
      COUNT(*) FILTER (WHERE coalesce(bot_state,'') NOT IN ('blocked','deleted') AND last_seen < $2)::int AS inactive,
      COUNT(*) FILTER (WHERE games = 0)::int AS "noPlay",
      COUNT(*) FILTER (WHERE bot_state IS NULL)::int AS "unknown" FROM users`, [t0, now - 7 * 864e5, now]);
    const { rows: [g] } = await this.q('SELECT COUNT(*)::int AS "gamesTotal", COUNT(*) FILTER (WHERE ended_at >= $1)::int AS "gamesToday" FROM games', [t0]);
    const { rows: [p] } = await this.q(`SELECT COALESCE(SUM(amount),0)::int AS "starsTotal", COUNT(*)::int AS payments,
      COALESCE(SUM(amount) FILTER (WHERE created_at >= now() - interval '30 days'),0)::int AS "stars30d" FROM payments`);
    return { ...u, ...g, ...p };
  }
  async addPayment(chargeId, userId, plan, amount) {
    const { rowCount } = await this.q(
      'INSERT INTO payments (charge_id, user_id, plan, amount) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING',
      [chargeId, String(userId), plan, amount]);
    return rowCount > 0;
  }
  async listPaymentsAll(limit = 40, offset = 0) {
    const { rows } = await this.q(`SELECT p.*, u.name, u.username FROM payments p LEFT JOIN users u ON u.id = p.user_id
      ORDER BY p.created_at DESC LIMIT $1 OFFSET $2`, [limit, offset]);
    return rows.map((r) => ({ ...r, at: new Date(r.created_at).getTime() }));
  }
  async starsSummary(t0) {
    const per = async (since) => (await this.q(`SELECT COALESCE(SUM(amount),0)::int AS stars, COUNT(*)::int AS n, COUNT(DISTINCT user_id)::int AS buyers
      FROM payments WHERE created_at >= to_timestamp($1 / 1000.0)`, [since])).rows[0];
    const now = Date.now();
    const [today, d7, d30, all] = await Promise.all([per(t0), per(now - 7 * 864e5), per(now - 30 * 864e5), per(0)]);
    const { rows: top } = await this.q(`SELECT p.user_id, u.name, SUM(p.amount)::int AS stars, COUNT(*)::int AS n,
      (EXTRACT(EPOCH FROM MAX(p.created_at)) * 1000)::bigint AS last
      FROM payments p LEFT JOIN users u ON u.id = p.user_id GROUP BY p.user_id, u.name ORDER BY stars DESC LIMIT 10`);
    const { rows: plans } = await this.q('SELECT plan, SUM(amount)::int AS stars, COUNT(*)::int AS n FROM payments GROUP BY plan ORDER BY stars DESC');
    return { today, d7, d30, all, top: top.map((r) => ({ ...r, last: Number(r.last) })), plans };
  }
  async listPayments(userId, limit = 30) {
    const { rows } = userId
      ? await this.q('SELECT * FROM payments WHERE user_id=$1 ORDER BY created_at DESC LIMIT $2', [String(userId), limit])
      : await this.q('SELECT * FROM payments ORDER BY created_at DESC LIMIT $1', [limit]);
    return rows.map((r) => ({ ...r, at: +new Date(r.created_at) }));
  }
  async addGame(g) {
    await this.q('INSERT INTO games (code, map_id, private, reason, players, started_at, ended_at, log) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [g.code, g.map_id, g.private, g.reason, JSON.stringify(g.players), g.started_at, g.ended_at, JSON.stringify(g.log || [])]);
  }
  async addPlay(p) {
    await this.q('INSERT INTO plays (game, code, mode, private, reason, players, info, started_at, ended_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [p.game, p.code || null, p.mode || null, !!p.private, p.reason || null, JSON.stringify(p.players || []), JSON.stringify(p.info || {}), p.started_at || null, p.ended_at || Date.now()]);
  }
  async listPlays(game, limit = 40, offset = 0) {
    const { rows } = game
      ? await this.q('SELECT * FROM plays WHERE game=$1 ORDER BY ended_at DESC LIMIT $2 OFFSET $3', [game, limit, offset])
      : await this.q('SELECT * FROM plays ORDER BY ended_at DESC LIMIT $1 OFFSET $2', [limit, offset]);
    return rows.map((r) => ({ ...r, started_at: Number(r.started_at), ended_at: Number(r.ended_at) }));
  }
  async playsSummary(since) {
    const { rows } = await this.q(`SELECT game, count(*)::int AS games,
      (SELECT count(DISTINCT e->>'id')::int FROM plays p2, jsonb_array_elements(p2.players) e WHERE p2.game = p.game AND p2.ended_at >= $1 AND NOT COALESCE((e->>'bot')::boolean, false)) AS players
      FROM plays p WHERE ended_at >= $1 GROUP BY game`, [since]);
    return Object.fromEntries(rows.map((r) => [r.game, { games: r.games, players: r.players }]));
  }
  gameRow(r) { return r ? { ...r, started_at: Number(r.started_at), ended_at: Number(r.ended_at) } : null; }
  async listGames(limit = 30, offset = 0) {
    const { rows } = await this.q('SELECT id, code, map_id, private, reason, players, started_at, ended_at FROM games ORDER BY id DESC LIMIT $1 OFFSET $2', [limit, offset]);
    return rows.map((r) => this.gameRow(r));
  }
  async listUserGames(userId, limit = 30, offset = 0) {
    const { rows } = await this.q(`SELECT id, code, map_id, private, reason, players, started_at, ended_at FROM games
      WHERE players @> $1::jsonb ORDER BY id DESC LIMIT $2 OFFSET $3`, [JSON.stringify([{ id: String(userId) }]), limit, offset]);
    return rows.map((r) => this.gameRow(r));
  }
  async getGame(id) {
    const { rows } = await this.q('SELECT * FROM games WHERE id=$1', [Number(id)]);
    return this.gameRow(rows[0]);
  }
  async adReport() {
    const r = {};
    const get = (k) => (r[k] ||= { opens: 0, users: 0, played: 0, returned: 0, buyers: 0, stars: 0 });
    const o = await this.q(`SELECT x AS id, count(*)::int AS n FROM users, jsonb_array_elements_text(CASE WHEN jsonb_typeof(meta->'ads')='array' THEN meta->'ads' ELSE '[]'::jsonb END) x GROUP BY x`);
    for (const row of o.rows) get(row.id).opens = row.n;
    const u = await this.q(`SELECT meta->>'src' AS id, count(*)::int AS users, count(*) FILTER (WHERE games>0)::int AS played,
      count(*) FILTER (WHERE last_seen >= extract(epoch from created_at)*1000 + 3*86400000)::int AS returned
      FROM users WHERE meta ? 'src' GROUP BY 1`);
    for (const row of u.rows) Object.assign(get(row.id), { users: row.users, played: row.played, returned: row.returned });
    const p = await this.q(`SELECT u.meta->>'src' AS id, count(DISTINCT p.user_id)::int AS buyers, COALESCE(sum(p.amount),0)::int AS stars
      FROM payments p JOIN users u ON u.id = p.user_id WHERE u.meta ? 'src' GROUP BY 1`);
    for (const row of p.rows) Object.assign(get(row.id), { buyers: row.buyers, stars: row.stars });
    return r;
  }
  async topGame(game, limit = 50) {
    const g = ['sea', 'durak', 'boom', 'caravan', 'blast', 'match', 'g2048', 'sudoku', 'nardi', 'checkers', 'chess', 'uno', 'quiz', 'mafia'].includes(game) ? game : 'durak';
    const { rows } = await this.q(`SELECT ${this.pubCols()}, COALESCE((meta->'${g}'->>'rating')::int, 1000) AS grating,
      COALESCE((meta->'${g}'->>'games')::int, 0) AS ggames, COALESCE((meta->'${g}'->>'wins')::int, 0) AS gwins
      FROM users WHERE NOT banned AND COALESCE((meta->'${g}'->>'games')::int, 0) > 0 ORDER BY grating DESC LIMIT $1`, [limit]);
    return rows;
  }
  async rankGame(game, id) {
    const g = ['sea', 'durak', 'boom', 'caravan', 'blast', 'match', 'g2048', 'sudoku', 'nardi', 'checkers', 'chess', 'uno', 'quiz', 'mafia'].includes(game) ? game : 'durak';
    const { rows } = await this.q(`SELECT CASE WHEN COALESCE((u.meta->'${g}'->>'games')::int,0) = 0 THEN NULL ELSE
      1 + (SELECT count(*) FROM users x WHERE NOT x.banned AND COALESCE((x.meta->'${g}'->>'games')::int,0) > 0
        AND COALESCE((x.meta->'${g}'->>'rating')::int,1000) > COALESCE((u.meta->'${g}'->>'rating')::int,1000)) END::int AS r
      FROM users u WHERE u.id = $1`, [String(id)]);
    return rows[0]?.r ?? null;
  }
  async allUserIds() { return (await this.q('SELECT id FROM users WHERE NOT banned')).rows.map((r) => r.id); }
  async greetTargets() { return (await this.q(`SELECT id, name, lang, meta, bot_state FROM users WHERE NOT banned AND coalesce(bot_state,'') NOT IN ('blocked','deleted','nostart')`)).rows.map((r) => ({ id: r.id, name: r.name, lang: r.lang, bot_state: r.bot_state, meta: typeof r.meta === 'string' ? JSON.parse(r.meta || '{}') : r.meta || {} })); }
  async resetWeekly() { await this.q('UPDATE users SET weekly=0 WHERE weekly<>0'); }
  async getSetting(k) { return (await this.q('SELECT value FROM settings WHERE key=$1', [k])).rows[0]?.value ?? null; }
  async setSetting(k, v) { await this.q('INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value', [k, JSON.stringify(v)]); }
  async getImageData(k) {
    const r = (await this.q('SELECT mime, data_s, data_l, source, url FROM images WHERE key=$1 AND data_l IS NOT NULL', [k])).rows[0];
    return r ? { mime: r.mime, s: r.data_s, l: r.data_l, source: r.source, url: r.url } : null;
  }
  async setImageData(k, v) {
    await this.q(`INSERT INTO images (key, url, mime, data_s, data_l, source, updated_at) VALUES ($1,$2,$3,$4,$5,$6,now())
      ON CONFLICT (key) DO UPDATE SET url=EXCLUDED.url, mime=EXCLUDED.mime, data_s=EXCLUDED.data_s, data_l=EXCLUDED.data_l, source=EXCLUDED.source, updated_at=now()`,
    [k, v.url, v.mime, v.s, v.l, v.source]);
  }
  async deleteImage(k) { await this.q('DELETE FROM images WHERE key=$1', [k]); }
  async listImages(prefix) { return (await this.q("SELECT key, source FROM images WHERE key LIKE $1 AND data_l IS NOT NULL", [prefix + '%'])).rows; }
}

export async function createStore() {
  const url = process.env.DATABASE_URL;
  const store = url ? new PgStore(url) : new MemoryStore();
  await store.init();
  console.log(`[db] ${store.kind}`);
  return store;
}
