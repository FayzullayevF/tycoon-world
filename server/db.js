// Ma'lumotlar bazasi: DATABASE_URL bo'lsa Postgres (Neon/Supabase), bo'lmasa xotirada (faqat test uchun)
import pg from 'pg';

const COLS = ['name', 'username', 'photo_url', 'lang', 'rating', 'games', 'wins', 'streak', 'best_streak',
  'diamonds', 'vip_until', 'skin', 'skins', 'color', 'last_daily'];

function defaults(id) {
  return {
    id: String(id), name: 'Player', username: null, photo_url: null, lang: null, rating: 1000, games: 0, wins: 0,
    streak: 0, best_streak: 0, diamonds: 50, vip_until: 0, skin: 'classic', skins: ['classic'], color: null, last_daily: null,
  };
}

class MemoryStore {
  constructor() { this.users = new Map(); this.payments = new Set(); this.kind = 'memory'; }
  async init() {}
  async getOrCreate(id, patch) {
    let u = this.users.get(String(id));
    if (!u) { u = defaults(id); this.users.set(u.id, u); }
    Object.assign(u, patch);
    return { ...u, skins: [...u.skins] };
  }
  async get(id) { const u = this.users.get(String(id)); return u ? { ...u, skins: [...u.skins] } : null; }
  async update(id, fields) {
    const u = this.users.get(String(id));
    if (u) Object.assign(u, fields);
    return u ? { ...u } : null;
  }
  async top(limit = 50) {
    return [...this.users.values()].sort((a, b) => b.rating - a.rating).slice(0, limit)
      .map((u) => ({ id: u.id, name: u.name, rating: u.rating, wins: u.wins, games: u.games, vip_until: u.vip_until }));
  }
  async addPayment(chargeId) {
    if (this.payments.has(chargeId)) return false;
    this.payments.add(chargeId); return true;
  }
}

class PgStore {
  constructor(url) {
    const local = /localhost|127\.0\.0\.1/.test(url);
    this.pool = new pg.Pool({ connectionString: url, ssl: local ? false : { rejectUnauthorized: false }, max: 5 });
    this.kind = 'postgres';
  }
  async init() {
    await this.pool.query(`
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
      CREATE INDEX IF NOT EXISTS users_rating_idx ON users (rating DESC);
      CREATE TABLE IF NOT EXISTS payments (
        charge_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        plan TEXT NOT NULL,
        amount INT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);
  }
  row(r) { return r ? { ...r, vip_until: Number(r.vip_until), skins: r.skins || ['classic'] } : null; }
  async getOrCreate(id, patch) {
    const d = { ...defaults(id), ...patch };
    const { rows } = await this.pool.query(
      `INSERT INTO users (id, name, username, photo_url, lang) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, username=EXCLUDED.username, photo_url=EXCLUDED.photo_url,
         lang=COALESCE(users.lang, EXCLUDED.lang)
       RETURNING *`, [String(id), d.name, d.username, d.photo_url, d.lang]);
    return this.row(rows[0]);
  }
  async get(id) {
    const { rows } = await this.pool.query('SELECT * FROM users WHERE id=$1', [String(id)]);
    return this.row(rows[0]);
  }
  async update(id, fields) {
    const keys = Object.keys(fields).filter((k) => COLS.includes(k));
    if (!keys.length) return this.get(id);
    const sets = keys.map((k, i) => `${k}=$${i + 2}`).join(', ');
    const vals = keys.map((k) => (k === 'skins' ? JSON.stringify(fields[k]) : fields[k]));
    const { rows } = await this.pool.query(`UPDATE users SET ${sets} WHERE id=$1 RETURNING *`, [String(id), ...vals]);
    return this.row(rows[0]);
  }
  async top(limit = 50) {
    const { rows } = await this.pool.query(
      'SELECT id, name, rating, wins, games, vip_until FROM users ORDER BY rating DESC LIMIT $1', [limit]);
    return rows.map((r) => ({ ...r, vip_until: Number(r.vip_until) }));
  }
  async addPayment(chargeId, userId, plan, amount) {
    const { rowCount } = await this.pool.query(
      'INSERT INTO payments (charge_id, user_id, plan, amount) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING',
      [chargeId, String(userId), plan, amount]);
    return rowCount > 0;
  }
}

export async function createStore() {
  const url = process.env.DATABASE_URL;
  const store = url ? new PgStore(url) : new MemoryStore();
  await store.init();
  console.log(`[db] ${store.kind}`);
  return store;
}
