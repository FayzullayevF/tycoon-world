// Userni ushlab qolish: kunlik bonus, vazifalar, omad g'ildiragi, nishonlar, ligalar, haftalik reyting

const TZ_OFFSET = 5 * 3600_000; // Toshkent vaqti (UTC+5)

export function tzDay(ts = Date.now()) {
  return new Date(ts + TZ_OFFSET).toISOString().slice(0, 10);
}
export function prevDay(day) {
  const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
// ISO hafta: "2026-W51" (Toshkent vaqti bo'yicha, dushanbadan boshlanadi)
export function weekKey(ts = Date.now()) {
  const d = new Date(ts + TZ_OFFSET);
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((t - y0) / 864e5 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(w).padStart(2, '0')}`;
}

// ---------- kunlik bonus (7 kunlik kalendar) ----------
export const DAILY_REWARDS = [20, 30, 40, 50, 70, 100, 200];

export function dailyState(meta, vip) {
  const today = tzDay();
  const d = meta.daily || {};
  if (d.last === today) return { day: d.day, claimed: true, rewards: DAILY_REWARDS, mult: vip ? 2 : 1 };
  const day = d.last === prevDay(today) ? (d.day % 7) + 1 : 1;
  return { day, claimed: false, rewards: DAILY_REWARDS, mult: vip ? 2 : 1 };
}

// ---------- kunlik vazifalar ----------
export const QUEST_POOL = [
  { id: 'play2', target: 2, reward: 30 },
  { id: 'play3', target: 3, reward: 50 },
  { id: 'win1', target: 1, reward: 50 },
  { id: 'buy5', target: 5, reward: 30 },
  { id: 'build3', target: 3, reward: 40 },
  { id: 'rent500', target: 500, reward: 40 },
  { id: 'friends1', target: 1, reward: 40 },
  { id: 'top2', target: 1, reward: 30 },
];

function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

export function questsFor(meta, userId) {
  const today = tzDay();
  if (meta.quests?.day === today) return meta.quests;
  const pool = QUEST_POOL.slice();
  let h = hash(userId + today);
  const pick = [];
  // play2 va play3 birga tushmasin
  while (pick.length < 3 && pool.length) {
    const i = h % pool.length; h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0;
    const q = pool.splice(i, 1)[0];
    if (q.id.startsWith('play') && pick.some((x) => x.id.startsWith('play'))) continue;
    pick.push({ id: q.id, target: q.target, reward: q.reward, p: 0, claimed: false });
  }
  return { day: today, list: pick };
}

// Bitta o'yin natijasini vazifalarga qo'shish
export function applyQuestProgress(quests, g) {
  const add = { play2: 1, play3: 1, win1: g.place === 1 ? 1 : 0, buy5: g.bought, build3: g.built, rent500: g.rent, friends1: g.private ? 1 : 0, top2: g.place <= 2 ? 1 : 0 };
  for (const q of quests.list) if (!q.claimed) q.p = Math.min(q.target, q.p + (add[q.id] || 0));
  return quests;
}

// ---------- omad g'ildiragi ----------
export const WHEEL = [
  { type: 'diamonds', n: 15, w: 20 },
  { type: 'diamonds', n: 100, w: 9 },
  { type: 'diamonds', n: 25, w: 20 },
  { type: 'diamonds', n: 250, w: 3 },
  { type: 'diamonds', n: 40, w: 16 },
  { type: 'vip', days: 1, w: 4 },
  { type: 'diamonds', n: 60, w: 12 },
  { type: 'diamonds', n: 500, w: 1 },
  { type: 'skin', w: 9 },
  { type: 'diamonds', n: 150, w: 6 },
]
export const spinsPerDay = (vip) => (vip ? 2 : 1);

export function spinState(meta, vip) {
  const today = tzDay();
  const used = meta.spins?.day === today ? meta.spins.used : 0;
  return { left: Math.max(0, spinsPerDay(vip) - used), used, total: spinsPerDay(vip) };
}

export function rollWheel(rnd = Math.random) {
  const total = WHEEL.reduce((s, x) => s + x.w, 0);
  let r = rnd() * total;
  for (let i = 0; i < WHEEL.length; i++) { r -= WHEEL[i].w; if (r < 0) return i; }
  return 0;
}

// ---------- nishonlar ----------
export const BADGE_REWARD = 25;
// Barcha o'yinlar bo'yicha umumiy hisob (Tycoon — u.games/u.wins, qolganlari — u.meta[o'yin])
const GAME_KEYS = ['durak', 'sea', 'boom', 'caravan', 'blast', 'match', 'g2048', 'sudoku', 'nardi', 'checkers', 'chess', 'uno', 'quiz', 'mafia'];
const gm = (u, k) => (u.meta || {})[k] || {};
export const totalGames = (u) => (u.games || 0) + GAME_KEYS.reduce((s, k) => s + (gm(u, k).games || 0), 0);
export const totalWins = (u) => (u.wins || 0) + GAME_KEYS.reduce((s, k) => s + (gm(u, k).wins || 0), 0);
// Hamma nishon (VIP nishonidan tashqari) olinsa — bir martalik sovg'a: 1 kunlik VIP
export const ALL_BADGES_VIP_DAYS = 1;
export const BADGES = [
  // umumiy — hamma o'yinlar hisoblanadi
  { id: 'first_game', g: 'all', test: (u) => totalGames(u) >= 1 },
  { id: 'first_win', g: 'all', test: (u) => totalWins(u) >= 1 },
  { id: 'games10', g: 'all', test: (u) => totalGames(u) >= 10 },
  { id: 'games100', g: 'all', test: (u) => totalGames(u) >= 100 },
  { id: 'wins10', g: 'all', test: (u) => totalWins(u) >= 10 },
  { id: 'wins50', g: 'all', test: (u) => totalWins(u) >= 50 },
  { id: 'all7', g: 'all', test: (u) => (u.games || 0) >= 1 && GAME_KEYS.every((k) => (gm(u, k).games || 0) >= 1) },
  { id: 'vip', g: 'all', test: (u, g, vip) => vip },
  // Tycoon World
  { id: 'streak3', g: 'tycoon', test: (u) => u.best_streak >= 3 },
  { id: 'monopoly', g: 'tycoon', test: (u, g) => g?.monopoly },
  { id: 'hotel', g: 'tycoon', test: (u, g) => g?.hotel },
  { id: 'rails4', g: 'tycoon', test: (u, g) => g?.rails4 },
  { id: 'tycoon', g: 'tycoon', test: (u, g) => (g?.maxWorth || 0) >= 5000 || ((u.stats || {}).maxWorth || 0) >= 5000 },
  { id: 'bankrupter', g: 'tycoon', test: (u, g) => (g?.bankrupted || 0) >= 1 || ((u.stats || {}).bankrupted || 0) >= 1 },
  { id: 'rent1000', g: 'tycoon', test: (u, g) => (g?.rent || 0) >= 1000 },
  { id: 'friends', g: 'tycoon', test: (u, g) => g?.private },
  // Animal Match
  { id: 'match_lvl3', g: 'match', test: (u) => (gm(u, 'match').maxLevel || 0) >= 3 },
  { id: 'match_games20', g: 'match', test: (u) => (gm(u, 'match').games || 0) >= 20 },
  { id: 'match_all', g: 'match', test: (u) => (gm(u, 'match').wins || 0) >= 1 },
  // 2048
  { id: 'tf_512', g: 'g2048', test: (u) => (gm(u, 'g2048').maxTile || 0) >= 512 },
  { id: 'tf_2048', g: 'g2048', test: (u) => (gm(u, 'g2048').maxTile || 0) >= 2048 },
  { id: 'tf_10k', g: 'g2048', test: (u) => (gm(u, 'g2048').best || 0) >= 10000 },
  // Sudoku
  { id: 'sd_first', g: 'sudoku', test: (u) => (gm(u, 'sudoku').wins || 0) >= 1 },
  { id: 'sd_hard', g: 'sudoku', test: (u) => ((gm(u, 'sudoku').solved || {}).hard || 0) + ((gm(u, 'sudoku').solved || {}).expert || 0) >= 1 },
  { id: 'sd_wins20', g: 'sudoku', test: (u) => (gm(u, 'sudoku').wins || 0) >= 20 },
  // Blok Master
  { id: 'blast_1000', g: 'blast', test: (u) => (gm(u, 'blast').best || 0) >= 1000 },
  { id: 'blast_lines100', g: 'blast', test: (u) => (gm(u, 'blast').lines || 0) >= 100 },
  { id: 'blast_5000', g: 'blast', test: (u) => (gm(u, 'blast').best || 0) >= 5000 },
  // Durak
  { id: 'durak_win1', g: 'durak', test: (u) => (gm(u, 'durak').wins || 0) >= 1 },
  { id: 'durak_win10', g: 'durak', test: (u) => (gm(u, 'durak').wins || 0) >= 10 },
  { id: 'durak_games50', g: 'durak', test: (u) => (gm(u, 'durak').games || 0) >= 50 },
  // Dengiz Jangi+
  { id: 'sea_win1', g: 'sea', test: (u) => (gm(u, 'sea').wins || 0) >= 1 },
  { id: 'sea_streak3', g: 'sea', test: (u) => (gm(u, 'sea').streak || 0) >= 3 },
  { id: 'sea_win10', g: 'sea', test: (u) => (gm(u, 'sea').wins || 0) >= 10 },
  // Portla!
  { id: 'boom_win1', g: 'boom', test: (u) => (gm(u, 'boom').wins || 0) >= 1 },
  { id: 'boom_win10', g: 'boom', test: (u) => (gm(u, 'boom').wins || 0) >= 10 },
  // Karvon
  { id: 'caravan_win1', g: 'caravan', test: (u) => (gm(u, 'caravan').wins || 0) >= 1 },
  { id: 'caravan_win10', g: 'caravan', test: (u) => (gm(u, 'caravan').wins || 0) >= 10 },
];

// Hamma nishon olinganmi (VIP nishoni sotib olinadigan bo'lgani uchun hisobga kirmaydi)
export const allBadgesDone = (have) => BADGES.every((b) => b.id === 'vip' || have.includes(b.id));

export function newBadges(u, g, vip) {
  const have = new Set(u.badges || []);
  return BADGES.filter((b) => !have.has(b.id) && b.test(u, g, vip)).map((b) => b.id);
}

// ---------- ligalar ----------
export const LEAGUES = [
  { id: 'bronze', min: 0 },
  { id: 'silver', min: 1100 },
  { id: 'gold', min: 1250 },
  { id: 'platinum', min: 1450 },
  { id: 'diamond', min: 1700 },
];
export function leagueOf(rating) {
  let l = LEAGUES[0];
  for (const x of LEAGUES) if (rating >= x.min) l = x;
  return l.id;
}

// ---------- haftalik reyting ----------
export const WEEKLY_POINTS = [30, 15, 8, 4, 2, 2];
export const WEEKLY_PRIZES = [500, 300, 200];
