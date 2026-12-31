// Xonalar, tezkor o'yin navbati, botlar, mukofotlar, vazifalar, admin — WebSocket orqali boshqariladi
import { Game } from './engine.js';
import { pay } from './prices.js';
import { SeaHub, seaProfile } from './seahub.js';
import { DurakHub, durakProfile, DK_BACKS, DK_TABLES, DK_FACES, STAKES } from './durakhub.js';
import { MatchHub, matchProfile, MT_SKINS, MT_SETS, MT_BOOSTS } from './matchhub.js';
import { G2048Hub, tfProfile, TF_SKINS, TF_BOOSTS } from './g2048hub.js';
import { SudokuHub, sdProfile, SD_SKINS, SD_BOOSTS } from './sudokuhub.js';
import { BlastHub, blastProfile, BL_SKINS, BL_BOOSTS } from './blasthub.js';
import { GroupGames } from './group.js';
import { Tournaments } from './tournament.js';
import { Watchers } from './watch.js';
import { makeBoomHub, makeCaravanHub, boomProfile, caravanProfile, PARTY_CATALOG } from './party.js';
import { GAMES2, GAMES2_KEYS, makeGames2, games2Profiles, GAMES2_CATALOG } from './games2.js';

// Xona ko'rinishlari (har o'yin uchun): 2 standart, 2 o'rta (hamma uchun), 2 premium — VIP, qishki / Yangi yil
export const SCENES = [{ id: 'classic', tier: 'std' }, { id: 'slate', tier: 'std' }, { id: 'aurora', tier: 'med' }, { id: 'sunset', tier: 'med' }, { id: 'snow', tier: 'vip' }, { id: 'newyear', tier: 'vip' }];
const SCENE_GAMES = ['tycoon', 'sea', 'durak', 'boom', 'caravan', 'blast', 'match', 'g2048', 'sudoku', ...GAMES2_KEYS];
export const RATED_GAMES = ['sea', 'durak', 'boom', 'caravan', 'blast', 'match', 'g2048', 'sudoku', ...GAMES2_KEYS];
function scenesOf(u, vip) {
  const m = (u.meta || {}).scenes || {};
  const out = {};
  for (const g of SCENE_GAMES) {
    let id = m[g] || (vip ? 'newyear' : 'classic');
    if (SCENES.find((x) => x.id === id)?.tier === 'vip' && !vip) id = 'classic';
    out[g] = id;
  }
  return out;
}
import { SEA_SKINS, SEA_ITEMS } from './sea.js';
import { publicPacks, setStarPrices, priceState, planTitle } from './telegram.js';
import { MAPS, BOARD, publicMaps } from './maps.js';
import {
  tzDay, weekKey, dailyState, questsFor, applyQuestProgress, WHEEL, spinState, rollWheel,
  newBadges, BADGE_REWARD, BADGES, allBadgesDone, ALL_BADGES_VIP_DAYS, leagueOf, WEEKLY_POINTS, WEEKLY_PRIZES, DAILY_REWARDS,
} from './progress.js';
const FIRST_GIFT = Number(process.env.FIRST_GIFT || 100);
import { CATALOG, UI_THEMES, FONT_SIZES, item, owns, prefs } from './shop.js';

export const PLAYER_COLORS = ['#E5484D', '#2BC48A', '#F5B942', '#4FB3E8', '#A06CF0', '#F08A24'];
export const SKINS = CATALOG.skin.map((x) => x.id);
const FREE_REACTIONS = ['👍', '😂', '😡', '😱'];
const VIP_REACTIONS = ['🍅', '💣', '🎉', '👑', '💸', '🔥'];
const BOT_NAMES = ['Bot Ali', 'Bot Zara', 'Bot Olim', 'Bot Max', 'Bot Lola'];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const QUICK_WAIT_MS = 8_000;   // boshqa odam kutish
const QUICK_BOTS_MS = 12_000;  // yolg'iz bo'lsa botlar bilan boshlash
const BOT_DELAY_MS = 1_300;
const REF_BONUS = 100;

// Reyting: g'alaba +100, mag'lubiyat −50 (o'rtadagilar oraliq)
const RATING = { 2: [100, -50], 3: [100, 30, -50], 4: [100, 50, -20, -50] };
const DIAMONDS = [20, 10, 5, 5, 5, 5];
const GAME_MINUTES = [5, 10, 15, 20, 25, 30];

export class Hub {
  constructor({ store, payments, adminUsernames = [], adminIds = [], prices = { m1: 69, m3: 199 }, links = () => ({}) }) {
    this.store = store;
    this.payments = payments; // Telegram bot (to'lov, xabar)
    this.prices = prices;
    this.applyPrices({}, false);
    // admin saqlagan narxlar (bazadan) — env narxlaridan ustun
    store.getSetting('prices').then((v) => { if (v) this.applyPrices(v, false); }).catch(() => {});
    this.links = links;
    this.admins = { usernames: adminUsernames.map((s) => s.toLowerCase()), ids: adminIds.map(String) };
    this.clients = new Map();   // userId -> { sockets:Set, user }
    this.rooms = new Map();     // code -> room
    this.userRoom = new Map();  // userId -> code
    this.queue = [];            // { id, mapId, at }
    this.images = null; // index.js beradi
    this.sea = new SeaHub(this); // Dengiz Jangi+
    this.durak = new DurakHub(this); // Durak
    this.boom = makeBoomHub(this); // Portla!
    this.caravan = makeCaravanHub(this); // Karvon
    this.blast = new BlastHub(this); // Blok Master
    this.match = new MatchHub(this); // Animal Match
    this.g2048 = new G2048Hub(this); // 2048
    this.sudoku = new SudokuHub(this); // Sudoku
    // yangi o'yinlar (Nardi, Shashka, Shaxmat, Uno, Viktorina, Mafia) — games2.js ro'yxatidan
    this.g2 = makeGames2(this);
    for (const [k, h] of Object.entries(this.g2)) this[k] = h;
    this.subs = [this.sea, this.durak, this.boom, this.caravan, this.blast, this.match, this.g2048, this.sudoku, ...Object.values(this.g2)];
    this.group = new GroupGames(this); // guruhdagi /game
    this.tour = new Tournaments(this); // guruhdagi /tournament
    this.watch = new Watchers(this); // turnir o'yinlarini tomosha qilish
    this.today = 0;
    this.imgV = 1;
    store.getSetting('imgV').then((v) => { if (v) this.imgV = Number(v) || 1; }).catch(() => {});
    this.timer = setInterval(() => this.loop(), 500);
    this.slowTimer = setInterval(() => { this.slowLoop(); this.liveLoop(); }, 60_000);
    setTimeout(() => { this.slowLoop(); this.liveLoop(); }, 3000);
  }

  stop() { clearInterval(this.timer); clearInterval(this.slowTimer); }

  // ---------- foydalanuvchi ----------
  applyPrices(v, broadcast = true) {
    const cur = setStarPrices(v);
    this.prices = { m1: cur.m1, m3: cur.m3, custom: cur.custom };
    if (broadcast) for (const id of this.clients.keys()) this.send(id, { t: 'prices', prices: this.prices, packs: publicPacks() });
    return cur;
  }

  isAdmin(u) {
    return (u.username && this.admins.usernames.includes(u.username.toLowerCase())) || this.admins.ids.includes(String(u.id));
  }
  isVip(u) { return this.isAdmin(u) || (u.vip_until || 0) > Date.now(); }
  // Birinchi o'yin sovg'asi: hali hech narsa o'ynamagan odam birinchi o'yinini tugatsa — +FIRST_GIFT olmos
  firstState(u) {
    const meta = u.meta || {};
    if (meta.firstGift) return 'done';
    const played = (u.games || 0) > 0 || Object.values(meta).some((v) => v && typeof v === 'object' && (v.games || 0) > 0);
    if (played) return 'old';
    (this.firstTodo ||= new Set()).add(String(u.id));
    return 'todo';
  }
  async giveFirstGift(id) {
    id = String(id);
    if (!this.firstTodo?.has(id)) return;
    this.firstTodo.delete(id);
    try {
      const u = await this.store.get(id);
      if (!u || (u.meta || {}).firstGift) return;
      await this.setUser(id, { meta: { ...(u.meta || {}), firstGift: Date.now() } });
      await this.addDiamonds(id, FIRST_GIFT);
      this.send(id, { t: 'firstGift', n: FIRST_GIFT });
      this.sendMe(id);
    } catch (e) { console.error('[firstGift]', e.message); }
  }

  me(u) {
    const vip = this.isVip(u);
    const meta = u.meta || {};
    return {
      id: u.id, name: u.name, username: u.username, photo_url: u.photo_url, lang: u.lang,
      rating: u.rating, games: u.games, wins: u.wins, best_streak: u.best_streak, diamonds: u.diamonds, gems: u.gems || 0,
      vip, vip_until: u.vip_until, admin: this.isAdmin(u), skin: u.skin, skins: u.skins, color: u.color,
      league: leagueOf(u.rating), badges: u.badges || [], allBadgesVip: !!meta.allBadgesVip, stats: u.stats || {},
      weekly: u.week === weekKey() ? u.weekly : 0,
      ...prefs(u, vip),
      daily: dailyState(meta, vip),
      spins: spinState(meta, vip),
      quests: questsFor(meta, u.id).list,
      refs: (u.stats || {}).refs || 0,
      firstGame: this.firstState(u), firstGiftN: FIRST_GIFT,
      sea: seaProfile(u, vip),
      durak: durakProfile(u, vip),
      boom: boomProfile(u, vip),
      caravan: caravanProfile(u, vip),
      blast: blastProfile(u, vip),
      match: matchProfile(u, vip),
      g2048: tfProfile(u, vip),
      sudoku: sdProfile(u, vip),
      ...games2Profiles(u, vip),
      scenes: scenesOf(u, vip),
    };
  }

  async connect(ws, authUser) {
    let user = await this.store.getOrCreate(authUser.id, authUser);
    if (user.banned) { ws.send(JSON.stringify({ t: 'error', code: 'banned' })); ws.close(4003, 'banned'); return false; }
    const created = !!user._created;
    delete user._created;
    let c = this.clients.get(user.id);
    if (!c) { c = { sockets: new Set(), user, since: Date.now() }; this.clients.set(user.id, c); }
    c.user = user;
    c.sockets.add(ws);
    ws.userId = user.id;
    await this.setUser(user.id, { last_seen: Date.now() });
    if (created && authUser.ref) await this.referral(user.id, String(authUser.ref)).catch((e) => console.error('[ref]', e.message));
    if (authUser.ad) await this.trackAd(user, authUser.ad.slice(3), created).catch((e) => console.error('[ad]', e.message));
    this.send(user.id, {
      t: 'hello', maps: publicMaps(), skins: SKINS, catalog: CATALOG, uiThemes: UI_THEMES,
      reactions: { free: FREE_REACTIONS, vip: VIP_REACTIONS }, colors: PLAYER_COLORS, prices: this.prices, links: this.links(),
      wheel: WHEEL.map((w) => ({ type: w.type, n: w.n, days: w.days })), badges: BADGES.map((b) => b.id), badgeGroups: BADGES.map((b) => b.g), badgeVipDays: ALL_BADGES_VIP_DAYS, badgeReward: BADGE_REWARD,
      dailyRewards: DAILY_REWARDS, weeklyPrizes: WEEKLY_PRIZES, refBonus: REF_BONUS, imgV: this.imgV,
      sea: { skins: SEA_SKINS, items: SEA_ITEMS }, durak: { backs: DK_BACKS, tables: DK_TABLES, faces: DK_FACES, stakes: STAKES }, party: { ...PARTY_CATALOG, ...GAMES2_CATALOG, blast: { skins: BL_SKINS, boosts: BL_BOOSTS }, match: { skins: MT_SKINS, sets: MT_SETS, boosts: MT_BOOSTS }, g2048: { skins: TF_SKINS, boosts: TF_BOOSTS }, sudoku: { skins: SD_SKINS, boosts: SD_BOOSTS } }, scenes: SCENES, packs: publicPacks(),
    });
    // boshqa o'yinlardagi oldingi yutuqlar uchun ham nishonlar beriladi
    await this.giveBadges(user.id, null);
    this.sendMe(user.id);
    const code = this.userRoom.get(user.id);
    const room = code && this.rooms.get(code);
    if (room) {
      if (room.game) { const p = room.game.players.find((x) => x.id === user.id); if (p) p.connected = true; }
      this.sendRoom(room);
      this.sendChatHistory(room, user.id);
    } else this.userRoom.delete(user.id);
    for (const h of this.subs) h.onConnect(user.id);
    this.group.resume(user.id);
    this.newYear?.claim(user.id); // Yangi yil sovg'asi (1–10 yanvar)
    this.send(user.id, this.liveMsg());
    return true;
  }

  // ---------- reklama havolalari ----------
  async loadAds() {
    if (!this.ads) this.ads = (await this.store.getSetting('ads')) || [];
    return this.ads;
  }
  async trackAd(user, adId, created) {
    const ads = await this.loadAds();
    if (!ads.some((a) => a.id === adId)) return;
    const meta = { ...(user.meta || {}) };
    const seen = Array.isArray(meta.ads) ? meta.ads : [];
    if (seen.includes(adId) && !created) return;
    meta.ads = [...new Set([...seen, adId])].slice(-10);
    if (created && !meta.src) meta.src = adId;
    await this.setUser(user.id, { meta });
  }

  async referral(newId, ref) {
    const refId = ref.replace(/^ref_?/, '');
    if (!refId || refId === newId) return;
    const r = await this.store.get(refId);
    if (!r) return;
    await this.setUser(newId, { referred_by: refId });
    await this.addDiamonds(newId, REF_BONUS);
    const st = { ...(r.stats || {}) }; st.refs = (st.refs || 0) + 1;
    await this.setUser(refId, { stats: st });
    await this.addDiamonds(refId, REF_BONUS);
    this.send(refId, { t: 'toast', key: 'refJoined', n: REF_BONUS });
    this.sendMe(refId);
  }

  disconnect(ws) {
    const c = this.clients.get(ws.userId);
    if (!c) return;
    c.sockets.delete(ws);
    if (c.sockets.size) return;
    this.clients.delete(ws.userId);
    this.store.update(ws.userId, { last_seen: Date.now() }).catch(() => {});
    this.queue = this.queue.filter((q) => q.id !== ws.userId);
    for (const h of this.subs) h.onDisconnect(ws.userId);
    this.watch.onDisconnect(ws.userId);
    const room = this.rooms.get(this.userRoom.get(ws.userId));
    if (!room) return;
    if (room.status === 'playing') {
      const p = room.game.players.find((x) => x.id === ws.userId);
      if (p) p.connected = false;
      this.broadcast(room);
    } else if (room.status === 'lobby' && !(room.group && !room.group.done)) { // guruh o'yini: joyi saqlanadi
      this.leaveRoom(ws.userId);
    }
  }

  // bot holatini yozib qo'yish (o'zgarganda) — admin paneldagi "Chiqib ketganlar" bo'limi uchun
  async markBot(id, state) {
    id = String(id);
    if (!/^\d+$/.test(id)) return;
    try {
      const u = this.clients.get(id)?.user || await this.store.get(id);
      if (!u || u.bot_state === state) return;
      await this.setUser(id, { bot_state: state, bot_at: Date.now() });
    } catch (e) { console.error('[bot] markBot', e.message); }
  }
  async setUser(id, fields) {
    const u = await this.store.update(id, fields);
    const c = this.clients.get(String(id));
    if (c && u) c.user = u;
    return u;
  }

  async addDiamonds(id, n) {
    const u = await this.store.inc(id, { diamonds: n });
    const c = this.clients.get(String(id));
    if (c && u) c.user = u;
    return u;
  }

  async refreshUser(id) {
    const u = await this.store.get(id);
    const c = this.clients.get(String(id));
    if (c && u) { c.user = u; if (this.isVip(u)) await this.giveBadges(String(id), null); this.sendMe(String(id)); }
  }

  send(id, msg) {
    const c = this.clients.get(String(id));
    if (!c) return;
    const s = JSON.stringify(msg);
    for (const ws of c.sockets) if (ws.readyState === 1) ws.send(s);
  }
  sendMe(id) { const u = this.clients.get(String(id))?.user; if (u) this.send(id, { t: 'me', me: this.me(u) }); }
  err(id, code) { this.send(id, { t: 'error', code }); }

  // ---------- xabarlar ----------
  async handle(id, msg) {
    const c = this.clients.get(id);
    if (!c || !msg || typeof msg.t !== 'string') return;
    const u = c.user;
    if (msg.t.startsWith('sea')) return this.sea.handle(id, msg);
    if (msg.t.startsWith('dk')) return this.durak.handle(id, msg);
    if (msg.t.startsWith('bm')) return this.boom.handle(id, msg);
    if (msg.t.startsWith('cv')) return this.caravan.handle(id, msg);
    for (const g of GAMES2) if (msg.t.startsWith(g.prefix) && /^[A-Z]/.test(msg.t.slice(g.prefix.length))) return this[g.key].handle(id, msg);
    if (msg.t.startsWith('bl')) return this.blast.handle(id, msg);
    if (msg.t.startsWith('mt')) return this.match.handle(id, msg);
    if (msg.t.startsWith('tf')) return this.g2048.handle(id, msg);
    if (msg.t.startsWith('sd')) return this.sudoku.handle(id, msg);
    switch (msg.t) {
      case 'quick': this.exitGames(id); return this.joinQueue(id, msg.mapId);
      case 'create': this.exitGames(id); return this.createRoom(id, msg.mapId);
      case 'cancelQuick': this.queue = this.queue.filter((q) => q.id !== id); return this.send(id, { t: 'queue', on: false });

      case 'join': this.exitGames(id); return this.joinRoom(id, String(msg.code || '').toUpperCase().trim());
      case 'leave': this.leaveRoom(id); return this.send(id, { t: 'room', room: null });
      case 'addBot': return this.addBot(id);
      case 'kick': return this.kick(id, msg.id);
      case 'setMap': return this.setMap(id, msg.mapId);
      case 'setMinutes': return this.setMinutes(id, msg.m);
      case 'start': return this.startRoom(id);
      case 'rematch': return this.rematch(id);
      case 'act': return this.act(id, msg.a, msg.cell, msg.arg);
      case 'react': return this.react(id, msg.e);
      case 'chat': return this.chat(id, msg.text);
      case 'chatHist': { const cr = this.chatRoom(id); if (cr) this.sendChatHistory(cr.room, id); return; }
      case 'prepareShare': {
        if (!this.payments?.prepareShare || !/^\d+$/.test(id)) return this.send(id, { t: 'shareFail' });
        try {
          const kind = ['room', 'invite', 'win', 'sea', 'durak', 'boom', 'caravan', ...GAMES2_KEYS].includes(msg.kind) ? msg.kind : 'invite';
          const code = String(msg.code || '').toUpperCase().slice(0, 4);
          const prepId = await this.payments.prepareShare(id, kind, code, u);
          return this.send(id, { t: 'shareReady', id: prepId });
        } catch (e) {
          console.error('[share]', e.message);
          return this.send(id, { t: 'shareFail' });
        }
      }
      case 'history': {
        const room = this.rooms.get(this.userRoom.get(id));
        if (!room?.game) return;
        return this.send(id, { t: 'history', code: room.code, list: room.history || [] });
      }
      case 'myGames': {
        const list = await this.store.listUserGames(id, 30, Number(msg.offset) || 0);
        return this.send(id, { t: 'myGames', offset: Number(msg.offset) || 0, list });
      }
      case 'groupCheck': { // rasmiy guruhga a'zomi? (bot guruhda bo'lmasa yoki DEV rejimda — null)
        const member = this.payments?.isGroupMember ? await this.payments.isGroupMember(id) : null;
        return this.send(id, { t: 'groupState', member });
      }
      case 'where': { // admin uchun: foydalanuvchi ilovaning qaysi ekranida
        const c = this.clients.get(id);
        if (c) c.where = { s: String(msg.s || '').slice(0, 20), at: Date.now() };
        return;
      }
      case 'unwatch': return this.watch.remove(id);
      case 'gameDetail': {
        const g = await this.store.getGame(msg.id);
        if (!g || (!g.players.some((p) => p.id === id) && !this.isAdmin(u))) return this.err(id, 'not_found');
        return this.send(id, { t: 'gameDetail', game: g });
      }
      case 'top': {
        if (RATED_GAMES.includes(msg.game)) {
          const list = (await this.store.topGame(msg.game, 50)).map((r) => ({ ...r, vip: (r.vip_until || 0) > Date.now() }));
          const myRank = await this.store.rankGame(msg.game, id);
          return this.send(id, { t: 'top', game: msg.game, by: 'rating', list, myRank });
        }
        const by = msg.by === 'weekly' ? 'weekly' : 'rating';
        const list = (await this.store.top(50, by, weekKey())).map((r) => ({ ...r, vip: (r.vip_until || 0) > Date.now(), league: leagueOf(r.rating) }));
        const myRank = by === 'rating' ? await this.store.rankOf(id) : null;
        return this.send(id, { t: 'top', game: 'tycoon', by, list, myRank, week: weekKey() });
      }
      case 'setScene': {
        const sc = SCENES.find((x) => x.id === msg.id);
        if (!sc || !SCENE_GAMES.includes(msg.game)) return;
        if (sc.tier === 'vip' && !this.isVip(u)) return this.err(id, 'need_vip');
        await this.setUser(id, { meta: { ...(u.meta || {}), scenes: { ...((u.meta || {}).scenes || {}), [msg.game]: sc.id } } });
        return this.sendMe(id);
      }
      case 'setLang': if (['uz', 'ru', 'en', 'kk', 'ky', 'tg'].includes(msg.lang)) await this.setUser(id, { lang: msg.lang }); return this.sendMe(id);
      case 'buyItem': return this.buyItem(id, msg.kind, msg.id, msg.cur === 'r' ? 'r' : 'g');
      case 'setItem': {
        const it = item(msg.kind, msg.id);
        if (!it || !['skin', 'dice', 'theme'].includes(msg.kind)) return;
        if (!owns(u, this.isVip(u), msg.kind, msg.id)) return this.err(id, it.vip ? 'need_vip' : 'not_owned');
        if (msg.kind === 'skin') await this.setUser(id, { skin: msg.id });
        else await this.setUser(id, { meta: { ...(u.meta || {}), [msg.kind]: msg.id } });
        return this.sendMe(id);
      }
      case 'equip': {
        if (!['shield', 'jailfree'].includes(msg.id)) return;
        const m = { ...(u.meta || {}) };
        m.equip = { ...(m.equip || {}), [msg.id]: !!msg.on };
        await this.setUser(id, { meta: m }); return this.sendMe(id);
      }
      case 'setPref': {
        const m = { ...(u.meta || {}) };
        if (msg.key === 'ui') {
          const th = UI_THEMES.find((x) => x.id === msg.value);
          if (!th) return;
          if (th.vip && !this.isVip(u)) return this.err(id, 'need_vip');
          m.ui = th.id;
        } else if (msg.key === 'font' && FONT_SIZES.includes(msg.value)) m.font = msg.value;
        else if (msg.key === 'haptics') m.haptics = !!msg.value;
        else if (msg.key === 'sound') m.sound = !!msg.value;
        else if (msg.key === 'sfx' && ['classic', 'gold'].includes(msg.value)) {
          if (msg.value === 'gold' && !this.isVip(u)) return this.err(id, 'need_vip');
          m.sfx = msg.value;
        }
        else return;
        await this.setUser(id, { meta: m }); return this.sendMe(id);
      }
      case 'setColor': {
        if (!this.isVip(u)) return this.err(id, 'need_vip');
        const col = msg.color == null ? null : Number(msg.color);
        if (col != null && !(col >= 0 && col < 4)) return;
        await this.setUser(id, { color: col }); return this.sendMe(id);
      }
      case 'claimDaily': return this.claimDaily(id);
      case 'spin': return this.spin(id);
      case 'claimQuest': return this.claimQuest(id, msg.id);
      case 'buyVip': {
        if (!this.payments) return this.err(id, 'payments_off');
        try {
          const link = await this.payments.invoiceLink(id, msg.plan);
          return this.send(id, { t: 'invoice', link, plan: msg.plan });
        } catch (e) {
          console.error('[pay] invoice', e.message);
          return this.err(id, 'payments_off');
        }
      }
      case 'admin': {
        if (!this.isAdmin(u)) return this.err(id, 'forbidden');
        try { return await this.admin(id, msg); } catch (e) { console.error('[admin]', e); return this.err(id, 'admin_error'); }
      }
      case 'ping': return this.send(id, { t: 'pong' });
      default: return;
    }
  }

  // ---------- do'kon ----------
  async buyItem(id, kind, itemId, cur) {
    const u = this.clients.get(id)?.user;
    const it = item(kind, itemId);
    if (!u || !it) return;
    const vip = this.isVip(u);
    if (it.vip && vip) return;
    // bezaklar — o'yin olmosi yoki haqiqiy olmos; kuchaytirgich va VIP kunlari — faqat o'yin olmosi
    const cosmetic = kind === 'skin' || kind === 'dice' || kind === 'theme';
    const pr = cosmetic ? pay(u, it, cur) : (u.diamonds < it.price ? { err: 'no_diamonds' } : { fields: { diamonds: u.diamonds - it.price } });
    if (pr.err) return this.err(id, pr.err);
    const meta = { ...(u.meta || {}) };
    const fields = { ...pr.fields };
    if (kind === 'skin' || kind === 'dice' || kind === 'theme') {
      if (owns(u, vip, kind, itemId)) return;
      if (kind === 'skin') { fields.skins = [...(u.skins || []), itemId]; fields.skin = itemId; }
      else { meta.owned = { ...(meta.owned || {}) }; meta.owned[kind] = [...(meta.owned[kind] || []), itemId]; meta[kind] = itemId; fields.meta = meta; }
    } else if (kind === 'booster') {
      meta.inv = { ...(meta.inv || {}) }; meta.inv[itemId] = (meta.inv[itemId] || 0) + 1;
      meta.equip = { ...(meta.equip || {}), [itemId]: true };
      fields.meta = meta;
    } else if (kind === 'vipday') {
      fields.vip_until = Math.max(Date.now(), u.vip_until || 0) + it.days * 864e5;
    } else return;
    await this.setUser(id, fields);
    this.send(id, { t: 'bought', kind, id: itemId });
    if (kind === 'vipday') await this.refreshUser(id); else this.sendMe(id);
  }

  // ---------- kunlik bonus / g'ildirak / vazifalar ----------
  async claimDaily(id) {
    const u = this.clients.get(id)?.user;
    const st = dailyState(u.meta || {}, this.isVip(u));
    if (st.claimed) return;
    const n = DAILY_REWARDS[st.day - 1] * st.mult;
    await this.setUser(id, { meta: { ...(u.meta || {}), daily: { last: tzDay(), day: st.day } } });
    await this.addDiamonds(id, n);
    this.send(id, { t: 'reward', kind: 'daily', n, day: st.day });
    this.sendMe(id);
  }

  async spin(id) {
    const u = this.clients.get(id)?.user;
    const vip = this.isVip(u);
    const st = spinState(u.meta || {}, vip);
    if (st.left <= 0) return this.err(id, 'no_spins');
    const idx = rollWheel();
    const prize = WHEEL[idx];
    const meta = { ...(u.meta || {}), spins: { day: tzDay(), used: st.used + 1 } };
    let result = { ...prize };
    if (prize.type === 'diamonds') {
      await this.setUser(id, { meta });
      await this.addDiamonds(id, prize.n);
    } else if (prize.type === 'vip') {
      const until = Math.max(Date.now(), u.vip_until || 0) + prize.days * 864e5;
      await this.setUser(id, { meta, vip_until: until });
    } else if (prize.type === 'skin') {
      const missing = CATALOG.skin.filter((s) => s.price > 0 && !u.skins.includes(s.id)).map((s) => s.id);
      if (missing.length) {
        const sk = missing[Math.floor(Math.random() * missing.length)];
        await this.setUser(id, { meta, skins: [...u.skins, sk] });
        result.skin = sk;
      } else {
        await this.setUser(id, { meta });
        await this.addDiamonds(id, 100);
        result = { type: 'diamonds', n: 100 };
      }
    }
    this.send(id, { t: 'spin', idx, prize: result });
    setTimeout(() => this.sendMe(id), 4700); // g'ildirak aylanib bo'lgach yangilanadi
  }

  async claimQuest(id, qid) {
    const u = this.clients.get(id)?.user;
    const quests = questsFor(u.meta || {}, id);
    const q = quests.list.find((x) => x.id === qid);
    if (!q || q.claimed || q.p < q.target) return;
    q.claimed = true;
    await this.setUser(id, { meta: { ...(u.meta || {}), quests } });
    await this.addDiamonds(id, q.reward);
    this.send(id, { t: 'reward', kind: 'quest', n: q.reward });
    this.sendMe(id);
  }

  async giveBadges(id, gameTrack) {
    const u = await this.store.get(id);
    if (!u) return [];
    const got = newBadges(u, gameTrack, this.isVip(u));
    if (!got.length) return [];
    const all = [...(u.badges || []), ...got];
    const patch = { badges: all };
    // Hamma nishon yig'ildi — bir martalik 1 kunlik VIP (muddati tugagach o'zi o'chadi)
    let vipGift = 0;
    if (allBadgesDone(all) && !(u.meta || {}).allBadgesVip) {
      vipGift = ALL_BADGES_VIP_DAYS;
      patch.vip_until = Math.max(Date.now(), u.vip_until || 0) + vipGift * 864e5;
      patch.meta = { ...(u.meta || {}), allBadgesVip: Date.now() };
    }
    await this.setUser(id, patch);
    await this.addDiamonds(id, BADGE_REWARD * got.length);
    this.send(id, { t: 'badges', ids: got, n: BADGE_REWARD * got.length, vip: vipGift });
    if (vipGift) { this.sendMe(id); setTimeout(() => this.giveBadges(id, null).catch(() => {}), 500); }
    return got;
  }

  // ---------- xonalar ----------
  newCode() {
    let code;
    do { code = Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join(''); }
    while (this.rooms.has(code));
    return code;
  }

  seat(u) {
    const vip = this.isVip(u);
    const skin = owns(u, vip, 'skin', u.skin) ? u.skin : 'classic';
    return { id: u.id, name: u.name, skin, dice: prefs(u, vip).dice, isBot: false, vip, color: u.color, rating: u.rating, photo_url: u.photo_url };
  }

  canUseMap(u, mapId) { const m = MAPS[mapId]; return m && (!m.vip || this.isVip(u)); }

  createRoom(id, mapId, opts = {}) {
    const u = this.clients.get(id)?.user;
    if (!u) return;
    if (!this.canUseMap(u, mapId)) mapId = 'uz';
    this.leaveRoom(id);
    const room = { code: this.newCode(), hostId: id, mapId, players: [this.seat(u)], status: 'lobby', game: null,
      quick: !!opts.quick, max: this.isVip(u) ? 6 : 4, botAt: 0, reactAt: {}, createdAt: Date.now(), minutes: 20, votes: {} };
    this.rooms.set(room.code, room);
    this.userRoom.set(id, room.code);
    this.sendRoom(room);
    return room;
  }

  joinRoom(id, code) {
    const u = this.clients.get(id)?.user;
    const room = this.rooms.get(code);
    if (!u) return;
    if (!room) return this.err(id, 'room_not_found');
    if (room.players.some((p) => p.id === id)) {
      if (this.userRoom.get(id) !== code) this.leaveRoom(id);
      this.userRoom.set(id, code);
      this.group.opened(room, id);
      this.sendChatHistory(room, id);
      return this.sendRoom(room);
    }
    if (room.group?.tour) return this.watch.add(this, room, id); // turnir o'yini: tomoshabin
    if (room.status !== 'lobby') return this.err(id, 'room_started');
    if (room.players.length >= room.max) return this.err(id, 'room_full');
    this.leaveRoom(id);
    room.players.push(this.seat(u));
    this.userRoom.set(id, code);
    this.group.opened(room, id);
    if (!room.players.some((p) => p.id === room.hostId)) room.hostId = room.players.find((p) => !p.isBot)?.id || id;
    this.sendRoom(room);
    this.sendChatHistory(room, id);
  }

  leaveRoom(id) {
    this.queue = this.queue.filter((q) => q.id !== id);
    const code = this.userRoom.get(id);
    this.userRoom.delete(id);
    const room = this.rooms.get(code);
    if (!room) return;
    if (room.status === 'playing') {
      const pi = room.game.idxOf(id);
      if (pi >= 0 && !room.game.players[pi].bankrupt) { room.game.actIdx(pi, 'resign'); }
      if (pi >= 0) room.game.players[pi].connected = false;
      this.afterChange(room);
    } else {
      room.players = room.players.filter((p) => p.id !== id);
    }
    const humans = (room.status === 'playing' ? room.game.players.filter((p) => !p.isBot && this.userRoom.get(p.id) === code)
      : room.players.filter((p) => !p.isBot));
    if (!humans.length) { this.rooms.delete(code); return; }
    if (room.hostId === id && humans.length) room.hostId = humans[0].id;
    this.sendRoom(room);
  }

  addBot(id) {
    const room = this.rooms.get(this.userRoom.get(id));
    if (!room || room.hostId !== id || room.status !== 'lobby') return;
    if (room.players.length >= room.max) return this.err(id, 'room_full');
    this.pushBot(room);
    this.sendRoom(room);
  }

  pushBot(room) {
    const used = new Set(room.players.map((p) => p.name));
    const name = BOT_NAMES.find((n) => !used.has(n)) || 'Bot';
    room.players.push({ id: 'bot_' + Math.random().toString(36).slice(2, 8), name, skin: 'classic', isBot: true, vip: false, color: null, rating: 1000 });
  }

  kick(id, target) {
    const room = this.rooms.get(this.userRoom.get(id));
    if (!room || room.hostId !== id || room.status !== 'lobby' || target === id) return;
    const p = room.players.find((x) => x.id === target);
    if (!p) return;
    room.players = room.players.filter((x) => x.id !== target);
    if (!p.isBot) { this.userRoom.delete(target); this.send(target, { t: 'room', room: null }); this.err(target, 'kicked'); }
    this.sendRoom(room);
  }

  setMap(id, mapId) {
    const room = this.rooms.get(this.userRoom.get(id));
    const u = this.clients.get(id)?.user;
    if (!room || !u || room.hostId !== id || room.status !== 'lobby') return;
    if (!this.canUseMap(u, mapId)) return this.err(id, 'need_vip');
    room.mapId = mapId;
    this.sendRoom(room);
  }

  // O'yin vaqti: xona egasi tanlaydi, boshqalar o'z variantiga ovoz beradi
  setMinutes(id, m) {
    const room = this.rooms.get(this.userRoom.get(id));
    m = Number(m);
    if (!room || room.status !== 'lobby' || room.quick || !GAME_MINUTES.includes(m)) return;
    if (room.hostId === id) room.minutes = m;
    else room.votes[id] = m;
    this.sendRoom(room);
  }

  joinQueue(id, mapId) {
    const u = this.clients.get(id)?.user;
    if (!u) return;
    if (!this.canUseMap(u, mapId)) mapId = 'uz';
    this.leaveRoom(id);
    this.queue = this.queue.filter((q) => q.id !== id);
    this.queue.push({ id, mapId, at: Date.now() });
    this.send(id, { t: 'queue', on: true, mapId });
  }

  processQueue() {
    const now = Date.now();
    const byMap = {};
    for (const q of this.queue) (byMap[q.mapId] ||= []).push(q);
    for (const [mapId, list] of Object.entries(byMap)) {
      const oldest = now - list[0].at;
      let take = null, bots = 0;
      if (list.length >= 4 || (list.length >= 2 && oldest >= QUICK_WAIT_MS)) take = list.slice(0, 4);
      else if (list.length === 1 && oldest >= QUICK_BOTS_MS) { take = list; bots = 2; }
      if (!take) continue;
      const ids = take.map((q) => q.id);
      this.queue = this.queue.filter((q) => !ids.includes(q.id));
      const room = this.createRoom(ids[0], mapId, { quick: true });
      if (!room) continue;
      for (const pid of ids.slice(1)) {
        const u = this.clients.get(pid)?.user;
        if (u) { room.players.push(this.seat(u)); this.userRoom.set(pid, room.code); }
      }
      for (let i = 0; i < bots; i++) this.pushBot(room);
      for (const pid of ids) this.send(pid, { t: 'queue', on: false });
      this.begin(room);
    }
  }

  startRoom(id) {
    const room = this.rooms.get(this.userRoom.get(id));
    if (!room || room.hostId !== id || room.status !== 'lobby') return;
    if (room.players.length < 2) return this.err(id, 'need_players');
    this.begin(room);
  }

  begin(room) {
    // Ranglar: avval VIP o'yinchilarning sevimli rangi (qo'shilish tartibida), keyin qolganlar
    const taken = new Set();
    const colorOf = new Map();
    for (const p of room.players) {
      if (p.vip && p.color != null && !taken.has(p.color)) { taken.add(p.color); colorOf.set(p.id, p.color); }
    }
    let next = 0;
    for (const p of room.players) {
      if (colorOf.has(p.id)) continue;
      while (taken.has(next)) next++;
      taken.add(next); colorOf.set(p.id, next);
    }
    room.game = new Game({
      mapId: room.mapId,
      durationMs: (room.minutes || 20) * 60_000,
      players: room.players.map((p) => ({ id: p.id, name: p.name, color: PLAYER_COLORS[colorOf.get(p.id)], skin: p.skin, dice: p.dice, vip: p.vip, isBot: p.isBot })),
    });
    this.applyBoosters(room).catch((e) => console.error('[boost]', e.message));
    room.history = [];
    room.track = room.game.players.map(() => ({ bought: 0, built: 0, rent: 0, bankrupted: 0, hotel: false, monopoly: false, rails4: false, maxWorth: 0 }));
    room.status = 'playing';
    room.botAt = 0;
    room.rewarded = false;
    room.startedAt = Date.now();
    this.sendRoom(room);
  }

  // O'yin boshida yoqilgan boosterlarni ishlatamiz (har biridan 1 tadan)
  async applyBoosters(room) {
    const g = room.game;
    for (const p of g.players) {
      if (p.isBot) continue;
      const u = this.clients.get(p.id)?.user;
      if (!u) continue;
      const pr = prefs(u, this.isVip(u));
      const meta = { ...(u.meta || {}) };
      let used = false;
      meta.inv = { ...pr.inv };
      for (const b of ['shield', 'jailfree']) {
        if (pr.equip[b] && pr.inv[b] > 0) {
          meta.inv[b]--; used = true;
          if (b === 'shield') p.shield++; else p.jailFree++;
        }
      }
      if (used) { await this.setUser(p.id, { meta }); this.sendMe(p.id); }
    }
    this.broadcast(room);
  }

  rematch(id) {
    const room = this.rooms.get(this.userRoom.get(id));
    if (!room || room.status !== 'over') return;
    room.status = 'lobby';
    room.quick = false;
    room.game = null;
    room.createdAt = Date.now();
    room.players = room.players.filter((p) => p.isBot || this.userRoom.get(p.id) === room.code);
    if (!room.players.some((p) => p.id === room.hostId)) room.hostId = room.players.find((p) => !p.isBot)?.id;
    room.players = room.players.map((p) => {
      const u = !p.isBot && this.clients.get(p.id)?.user;
      return u ? this.seat(u) : p;
    });
    this.sendRoom(room);
  }

  // ---------- o'yin ----------
  act(id, a, cell, arg) {
    const room = this.rooms.get(this.userRoom.get(id));
    if (!room || room.status !== 'playing') return;
    const r = room.game.act(id, a, arg != null && typeof arg === 'object' ? arg : arg != null ? Number(arg) : cell == null ? undefined : Number(cell));
    if (r.err) this.err(id, r.err);
    this.afterChange(room);
  }

  react(id, e) {
    const room = this.rooms.get(this.userRoom.get(id));
    const u = this.clients.get(id)?.user;
    if (!room || !room.game || !u) return;
    const ok = FREE_REACTIONS.includes(e) || (VIP_REACTIONS.includes(e) && this.isVip(u));
    if (!ok) return this.err(id, 'need_vip');
    const now = Date.now();
    if ((room.reactAt[id] || 0) > now - 1500) return;
    room.reactAt[id] = now;
    const p = room.game.idxOf(id);
    for (const pl of room.game.players) if (!pl.isBot) this.send(pl.id, { t: 'react', p, e });
  }

  // ---------- xona chati ----------
  // bir vaqtda faqat bitta o'yin: boshqa barcha o'yinlardan (va Tycoon xonasidan) chiqarish
  exitGames(id, except = null) {
    this.watch?.remove(id);
    for (const h of this.subs) if (h !== except) h.exit(id);
    if (except && this.userRoom.has(id)) { this.leaveRoom(id); this.send(id, { t: 'room', room: null }); }
  }
  codeTaken(c) { return this.rooms.has(c) || this.subs.some((h) => h.rooms.has(c)); }

  chatMembers(room) {
    const ids = new Set(room.players.filter((p) => !p.isBot).map((p) => p.id));
    if (room.game) room.game.players.forEach((p) => !p.isBot && ids.add(p.id));
    return [...ids].filter((x) => this.userRoom.get(x) === room.code);
  }

  // Chat har uchala o'yinda: Tycoon, Dengiz Jangi, Durak xonalari
  chatRoom(id) {
    const tr = this.rooms.get(this.userRoom.get(id));
    if (tr) return { room: tr, members: () => this.chatMembers(tr) };
    for (const h of this.subs) {
      const r = h.roomOf(id);
      if (r) return { room: r, members: () => r.players.filter((p) => !p.isBot && h.userRoom.get(p.id) === r.code).map((p) => p.id) };
    }
    return null;
  }
  chat(id, text) {
    const cr = this.chatRoom(id);
    const room = cr?.room;
    const u = this.clients.get(id)?.user;
    if (!room || !u) return;
    const clean = String(text || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!clean) return;
    const now = Date.now();
    room.chatAt ||= {};
    if ((room.chatAt[id] || 0) > now - 1000) return this.err(id, 'chat_slow');
    room.chatAt[id] = now;
    const gp = room.game?.players.find((p) => p.id === id);
    const idx = room.players.findIndex((p) => p.id === id);
    const msg = {
      id, name: u.name, vip: this.isVip(u), text: clean, at: now,
      color: gp?.color || PLAYER_COLORS[Math.max(0, idx) % PLAYER_COLORS.length],
    };
    room.chat ||= [];
    room.chat.push(msg);
    if (room.chat.length > 60) room.chat.shift();
    for (const m of cr.members()) this.send(m, { t: 'chat', msg, code: room.code });
  }

  sendChatHistory(room, id) {
    this.send(id, { t: 'chatHistory', code: room.code, list: room.chat || [] });
  }

  // O'yin tarixi: muhim hodisalar (kim nima sotib oldi, kimga ijara to'ladi va h.k.)
  recordHistory(room, events) {
    const KEEP = ['buy', 'auctionWon', 'tradeOk', 'pay', 'card', 'jail', 'jailOut', 'build', 'sellHouse', 'mortgage', 'unmortgage', 'bankrupt', 'shield', 'over'];
    room.history ||= [];
    const t0 = room.startedAt || Date.now();
    const fresh = [];
    for (const e of events) {
      if (!KEEP.includes(e.k)) continue;
      if (e.k === 'money' && e.r !== 'start') continue;
      const { n, ...rest } = e;
      const item = { ...rest, t: Math.round((Date.now() - t0) / 1000) };
      room.history.push(item);
      fresh.push(item);
    }
    if (room.history.length > 600) room.history.splice(0, room.history.length - 600);
    return fresh;
  }

  trackEvents(room, events) {
    const tr = room.track;
    if (!tr) return;
    let props = false;
    for (const e of events) {
      if (e.k === 'buy' || e.k === 'auctionWon') { tr[e.p].bought++; props = true; }
      else if (e.k === 'tradeOk') { tr[e.p].trades = (tr[e.p].trades || 0) + 1; tr[e.to].trades = (tr[e.to].trades || 0) + 1; props = true; }
      else if (e.k === 'build') { tr[e.p].built++; if (e.h === 3) tr[e.p].hotel = true; }
      else if (e.k === 'pay' && e.r?.t === 'rent' && e.to != null) tr[e.to].rent += e.a;
      else if (e.k === 'bankrupt') { if (e.to != null) tr[e.to].bankrupted++; props = true; }
    }
    const g = room.game;
    g.players.forEach((p, i) => { if (!p.bankrupt) tr[i].maxWorth = Math.max(tr[i].maxWorth, g.worth(i)); });
    if (props) {
      g.players.forEach((p, i) => {
        for (let gr = 0; gr < 6; gr++) if (g.ownsGroup(i, gr)) tr[i].monopoly = true;
        const rails = BOARD.reduce((s, c, idx) => s + (c.kind === 'rail' && g.props[idx]?.owner === i ? 1 : 0), 0);
        if (rails === 4) tr[i].rails4 = true;
      });
    }
  }

  afterChange(room) {
    if (!room.game) return;
    const g = room.game;
    // Barcha odamlar bankrot bo'lsa, botlarning o'zaro o'yinini davom ettirmaymiz
    if (g.phase !== 'over' && !g.players.some((p) => !p.isBot && !p.bankrupt)) g.finish('humans');
    const events = g.drainEvents();
    this.trackEvents(room, events);
    this.recordHistory(room, events);
    this.broadcast(room, events);
    if (g.phase === 'over' && !room.rewarded) this.finishRoom(room).catch((e) => console.error('[finish]', e));
  }

  broadcast(room, events = []) {
    const state = room.game.toPublic();
    const ids = room.game.players.filter((p) => !p.isBot).map((p) => p.id);
    for (const id of ids) if (this.userRoom.get(id) === room.code) this.send(id, { t: 'game', state, events });
    for (const id of this.watch.ids(room.code)) this.send(id, { t: 'game', state, events });
  }

  async finishRoom(room) {
    room.rewarded = true;
    room.status = 'over';
    room.overAt = Date.now();
    const g = room.game;
    const n = g.players.length;
    const table = RATING[Math.min(n, 4)];
    const rewards = {};
    const week = weekKey();
    const privateGame = !room.quick;
    const humans = g.players.filter((p) => !p.isBot).length;
    for (const r of g.result.ranking) {
      const p = g.players[r.p];
      if (p.isBot) continue;
      // Admin to'xtatgan o'yin reytingga ta'sir qilmaydi
      const dr = g.result.reason === 'admin' ? 0 : table[Math.min(r.place - 1, table.length - 1)];
      // qisqa o'yinlarda olmos va haftalik ochko kamroq (5 daq — yarmi, 10 daq — 75%)
      const short = (room.minutes || 20) <= 5 ? 0.5 : (room.minutes || 20) <= 10 ? 0.75 : 1;
      const dd = Math.max(1, Math.round((DIAMONDS[r.place - 1] ?? 5) * short));
      const wp = Math.max(1, Math.round((WEEKLY_POINTS[r.place - 1] ?? 2) * (humans > 1 ? 2 : 1) * short)); // odamlar bilan o'ynasa ikki baravar
      rewards[p.id] = { rating: dr, diamonds: dd, weekly: wp };
      try {
        const u = await this.store.get(p.id);
        if (!u) continue;
        const win = r.place === 1;
        const streak = win ? u.streak + 1 : 0;
        const tr = { ...room.track[r.p], private: privateGame, place: r.place };
        const st = { ...(u.stats || {}) };
        st.bought = (st.bought || 0) + tr.bought; st.built = (st.built || 0) + tr.built; st.rent = (st.rent || 0) + tr.rent;
        st.bankrupted = (st.bankrupted || 0) + tr.bankrupted; st.maxWorth = Math.max(st.maxWorth || 0, tr.maxWorth);
        const meta = { ...(u.meta || {}) };
        meta.quests = applyQuestProgress(questsFor(meta, u.id), tr);
        await this.setUser(p.id, {
          rating: Math.max(0, u.rating + dr), games: u.games + 1, wins: u.wins + (win ? 1 : 0),
          streak, best_streak: Math.max(u.best_streak, streak), diamonds: u.diamonds + dd,
          weekly: (u.week === week ? u.weekly : 0) + wp, week, stats: st, meta,
        });
        rewards[p.id].badges = await this.giveBadges(p.id, tr);
        this.sendMe(p.id);
      } catch (e) { console.error('[reward]', e.message); }
    }
    g.result.rewards = rewards;
    this.sendRoom(room);
    this.recordPlay('tycoon', room, g.players.map((p, i) => { const r = g.result.ranking.find((x) => x.p === i); return { id: p.id, name: p.name, bot: !!p.isBot, place: r?.place, win: r?.place === 1, score: r?.worth ?? 0 }; }), { mode: room.mapId, private: privateGame, reason: g.result.reason, info: { group: !!room.group, quick: !!room.quick } });
    try {
      await this.store.addGame({
        code: room.code, map_id: room.mapId, private: privateGame, reason: g.result.reason,
        // o'yinchilar o'yindagi tartibda (tarixdagi p indekslari shunga mos)
        players: g.players.map((p, i) => {
          const r = g.result.ranking.find((x) => x.p === i);
          return { id: p.id, name: p.name, bot: p.isBot, color: p.color, place: r?.place, worth: r?.worth ?? 0, rating: rewards[p.id]?.rating ?? null };
        }),
        started_at: room.startedAt, ended_at: Date.now(), log: (room.history || []).slice(-500),
      });
    } catch (e) { console.error('[game save]', e.message); }
  }

  roomPublic(room) {
    return {
      code: room.code, hostId: room.hostId, mapId: room.mapId, status: room.status, quick: room.quick, max: room.max,
      minutes: room.minutes || 20, votes: Object.fromEntries(Object.entries(room.votes || {}).filter(([k]) => room.players.some((p) => p.id === k))),
      players: room.players.map((p) => ({ id: p.id, name: p.name, isBot: p.isBot, vip: p.vip, rating: p.rating, skin: p.skin, photo_url: p.photo_url })),
    };
  }

  sendRoom(room) {
    const pub = this.roomPublic(room);
    const ids = new Set(room.players.filter((p) => !p.isBot).map((p) => p.id));
    if (room.game) room.game.players.forEach((p) => !p.isBot && ids.add(p.id));
    for (const id of ids) {
      if (this.userRoom.get(id) !== room.code) continue;
      this.send(id, { t: 'room', room: pub });
      if (room.game) this.send(id, { t: 'game', state: room.game.toPublic(), events: [] });
    }
    this.watch.room(room, { t: 'room', room: pub });
    this.watch.game(this, room, []);
  }

  loop() {
    try {
      this.processQueue();
      // bitta o'yinning xatosi boshqalarini (va guruh/turnir taymerlarini) to'xtatib qo'ymasin
      for (const h of this.subs) { try { h.loop(); } catch (e) { console.error('[loop]', h.constructor.name, e.message); } }
      try { this.group.tick(); } catch (e) { console.error('[loop] group', e.message); }
      try { this.tour.tick(); } catch (e) { console.error('[loop] tour', e.message); }
      const now = Date.now();
      for (const room of this.rooms.values()) {
        if (room.status !== 'playing') continue;
        const g = room.game;
        let changed = g.tick();
        const cur = g.cur;
        if (g.phase !== 'over' && (cur.isBot || cur.auto)) {
          if (!room.botAt) room.botAt = now + (cur.auto && !cur.isBot ? 600 : BOT_DELAY_MS);
          else if (now >= room.botAt) { g.autoAct(g.turn); room.botAt = 0; changed = true; }
        } else room.botAt = 0;
        if (changed) this.afterChange(room);
        if (!g.players.some((p) => !p.isBot && this.userRoom.get(p.id) === room.code)) this.rooms.delete(room.code);
      }
      for (const [code, room] of this.rooms) {
        if (room.status === 'over' && room.overAt && Date.now() - room.overAt > 30 * 60_000) {
          for (const p of room.players) if (this.userRoom.get(p.id) === code) this.userRoom.delete(p.id);
          this.rooms.delete(code);
        }
        // bo'sh turib qolgan lobbilar (2 soat)
        if (room.status === 'lobby' && Date.now() - room.createdAt > 2 * 3600_000) {
          for (const p of room.players) if (this.userRoom.get(p.id) === code) { this.userRoom.delete(p.id); this.send(p.id, { t: 'room', room: null }); }
          this.rooms.delete(code);
        }
      }
    } catch (e) {
      console.error('[loop]', e);
    }
  }

  // O'yinlar ro'yxati tepasidagi raqamlar: haqiqiy onlayn odamlar, hozir ketayotgan va bugun o'ynalgan o'yinlar
  liveMsg() {
    const solo = [this.blast, this.match, this.g2048, this.sudoku].reduce((n, h) => n + [...h.games].filter(([uid, x]) => !x.rewarded && x.game.phase !== 'paused' && this.clients.has(uid)).length, 0);
    const games = [...this.rooms.values()].filter((r) => r.status === 'playing').length
      + [this.sea, this.durak, this.boom, this.caravan, ...Object.values(this.g2)].reduce((n, h) => n + h.liveCount(), 0) + solo;
    return { t: 'live', online: this.clients.size, games, today: this.today };
  }
  async liveLoop() {
    if (!this.clients.size) return; // hech kim onlayn bo'lmasa bazaga so'rov yo'q — Neon uxlay oladi
    try {
      const t0 = Date.now() - ((Date.now() + 5 * 36e5) % 864e5); // bugun (Toshkent vaqti)
      this.today = Object.values(await this.store.playsSummary(t0)).reduce((n, x) => n + x.games, 0);
    } catch (e) { console.error('[live]', e.message); }
    const m = this.liveMsg();
    for (const id of this.clients.keys()) this.send(id, m);
  }

  // Haftalik reyting: yangi hafta boshlanganda top-3 ga olmos beriladi va hisob nolga tushadi
  async slowLoop() {
    this.greeter?.tick().catch(() => {});
    this.newYear?.tick().catch(() => {});
    try {
      const wk = weekKey();
      // bazani har daqiqa uyg'otmaslik uchun: hafta o'zgarmaguncha DB'ga murojaat qilmaymiz (Neon bepul limiti)
      if (this.weekSeen === wk) return;
      const saved = await this.store.getSetting('week');
      if (saved === wk) { this.weekSeen = wk; return; }
      if (!saved) { await this.store.setSetting('week', wk); return; }
      if (saved === wk) return;
      const winners = await this.store.top(3, 'weekly', saved);
      for (let i = 0; i < winners.length; i++) {
        await this.addDiamonds(winners[i].id, WEEKLY_PRIZES[i]);
        this.send(winners[i].id, { t: 'toast', key: 'weeklyPrize', n: WEEKLY_PRIZES[i], place: i + 1 });
        this.payments?.notify?.(winners[i].id, 'weeklyPrize', { n: WEEKLY_PRIZES[i], place: i + 1 });
        this.sendMe(winners[i].id);
      }
      await this.store.resetWeekly();
      await this.store.setSetting('week', wk);
      console.log(`[weekly] ${saved} -> ${wk}, g'oliblar: ${winners.map((w) => w.name).join(', ')}`);
    } catch (e) { console.error('[weekly]', e.message); }
  }

  // ---------- admin ----------
  // Tugagan o'yinni umumiy tarixga yozish (admin → O'yinlar)
  recordPlay(game, r, players, o = {}) {
    const now = Date.now();
    for (const p of players) if (!p.bot && this.firstTodo?.has(String(p.id))) setTimeout(() => this.giveFirstGift(p.id), 2500); // natija ekrani chiqib bo'lgach
    this.store.addPlay({
      game, code: r?.code || null, mode: o.mode || null, private: !!(o.private ?? (r?.set?.priv || r?.priv)), reason: o.reason || null,
      players, info: o.info || {}, started_at: r?.startedAt || r?.createdAt || now, ended_at: now,
    }).catch((e) => console.error('[play save]', e.message));
  }

  // Admin: hozir kim qayerda va qaysi o'yinda
  activity() {
    const now = Date.now();
    const pl = (p) => ({ id: p.id, name: p.name, bot: !!p.isBot, online: !p.isBot && this.clients.has(p.id) });
    const live = [];
    for (const r of this.rooms.values()) {
      live.push({ game: 'tycoon', code: r.code, status: r.status, mode: r.mapId, quick: !!r.quick, group: !!r.group, bot: (r.game ? r.game.players : r.players).some((p) => p.isBot),
        players: (r.game ? r.game.players : r.players).map((p) => ({ ...pl(p), money: p.money, bankrupt: p.bankrupt })), startedAt: r.startedAt || null, createdAt: r.createdAt || null, endsAt: r.game?.endsAt || null });
    }
    const roomHubs = [[this.sea, 'sea'], [this.durak, 'durak'], [this.boom, 'boom'], [this.caravan, 'caravan'], ...GAMES2_KEYS.map((k) => [this.g2[k], k])];
    for (const [h, key] of roomHubs) for (const r of h.rooms.values()) {
      const ps = r.game ? r.game.players : r.players;
      live.push({ game: key, code: r.code, status: r.status, mode: r.set?.mode || null, quick: !!r.quick, bot: ps.some((p) => p.isBot), botLevel: r.bot || null, stake: r.set?.stake || 0, priv: !!(r.set?.priv || r.priv),
        players: ps.map(pl), startedAt: r.startedAt || null, createdAt: r.createdAt || null });
    }
    for (const [h, key] of [[this.blast, 'blast'], [this.match, 'match'], [this.g2048, 'g2048'], [this.sudoku, 'sudoku']]) for (const [uid, sess] of h.games) {
      if (sess.rewarded) continue;
      const u = this.clients.get(uid)?.user;
      const g = sess.game;
      live.push({ game: key, code: null, status: g.phase === 'paused' ? 'paused' : 'playing', players: [{ id: uid, name: u?.name || uid, bot: false, online: this.clients.has(uid) }],
        score: typeof g.score === 'number' ? g.score : 0, level: typeof g.level === 'number' ? g.level + 1 : null, mode: key === 'sudoku' ? g.level : sess.mode || null,
        maxTile: g.maxTile || null, left: key === 'sudoku' ? g.left() : null, mistakes: key === 'sudoku' ? g.mistakes : null, startedAt: sess.at });
    }
    const gameOf = (uid) => {
      if (this.userRoom.has(uid)) return 'tycoon';
      for (const [h, key] of roomHubs) if (h.userRoom.has(uid)) return key;
      for (const [h, key] of [[this.blast, 'blast'], [this.match, 'match'], [this.g2048, 'g2048'], [this.sudoku, 'sudoku']]) { const ss = h.games.get(uid); if (ss && !ss.rewarded) return key; }
      return null;
    };
    const queues = {};
    if (this.queue.length) queues.tycoon = this.queue.length;
    for (const [h, key] of roomHubs) if (h.queue?.length) queues[key] = h.queue.length;
    const online = [...this.clients.entries()].map(([uid, c]) => ({
      id: uid, name: c.user?.name, username: c.user?.username, vip: this.isVip(c.user || {}), since: c.since || now,
      where: c.where || null, game: gameOf(uid),
    })).sort((a, b) => (b.game ? 1 : 0) - (a.game ? 1 : 0) || a.since - b.since);
    return { live, online, queues, now };
  }

  async gamesData(msg) {
    const game = ['tycoon', 'durak', 'sea', 'boom', 'caravan', 'blast', 'match', 'g2048', 'sudoku', ...GAMES2_KEYS].includes(msg.game) ? msg.game : null;
    const offset = Math.max(0, Number(msg.offset) || 0);
    const t0 = Date.now() - ((Date.now() + 5 * 36e5) % 864e5); // bugun (Toshkent vaqti)
    const [history, today] = await Promise.all([this.store.listPlays(game, 30, offset), this.store.playsSummary(t0)]);
    return { ...this.activity(), history, today, game, offset };
  }

  liveGames() {
    return [...this.rooms.values()].map((r) => ({
      code: r.code, mapId: r.mapId, status: r.status, quick: r.quick,
      players: (r.game ? r.game.players : r.players).map((p) => ({ id: p.id, name: p.name, bot: p.isBot, money: p.money, bankrupt: p.bankrupt, online: !p.isBot && this.clients.has(p.id) })),
      startedAt: r.startedAt || r.createdAt, endsAt: r.game?.endsAt, phase: r.game?.phase,
    }));
  }

  async admin(id, msg) {
    const reply = (data) => this.send(id, { t: 'admin', op: msg.op, ...data });
    const target = msg.id != null ? String(msg.id) : null;
    const notifyUser = (uid, key, vars) => {
      this.send(uid, { t: 'toast', key, ...vars });
      this.payments?.notify?.(uid, key, vars);
    };
    switch (msg.op) {
      case 'prices': return reply({ prices: priceState(), packs: publicPacks() });
      case 'setPrices': {
        const num = (x) => Math.round(Number(x));
        const obj = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, x]) => [k, num(x)]));
        const v = { m1: num(msg.m1), m3: num(msg.m3), packs: obj(msg.packs), gems: obj(msg.gems), custom: obj(msg.custom) };
        const cur = this.applyPrices(v);
        await this.store.setSetting('prices', cur);
        return reply({ prices: cur, packs: publicPacks(), saved: true });
      }
      case 'ads': {
        const ads = await this.loadAds();
        const rep = await this.store.adReport();
        return reply({ ads: ads.map((a) => ({ ...a, ...(rep[a.id] || {}) })) });
      }
      case 'adCreate': {
        const ads = await this.loadAds();
        const name = String(msg.name || '').trim().slice(0, 40);
        if (!name) return;
        let base = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 20) || 'ad';
        let aid = base, k = 1;
        while (ads.some((a) => a.id === aid)) aid = `${base}_${++k}`;
        ads.unshift({ id: aid, name, cost: Math.max(0, Math.round(Number(msg.cost) || 0)), created: Date.now() });
        await this.store.setSetting('ads', ads);
        return this.admin(id, { op: 'ads' });
      }
      case 'adDelete': {
        const ads = await this.loadAds();
        this.ads = ads.filter((a) => a.id !== String(msg.ad));
        await this.store.setSetting('ads', this.ads);
        return this.admin(id, { op: 'ads' });
      }
      case 'stats': {
        const s = await this.store.adminStats();
        const playing = [...this.rooms.values()].filter((r) => r.status === 'playing').length;
        return reply({ stats: { ...s, online: this.clients.size, rooms: this.rooms.size, playing, queue: this.queue.length, db: this.store.kind, seaPlaying: this.sea.liveCount(), durakPlaying: this.durak.liveCount(), boomPlaying: this.boom.liveCount(), caravanPlaying: this.caravan.liveCount() } });
      }
      case 'users': {
        const r = await this.store.listUsers({ q: String(msg.q || '').slice(0, 50), filter: msg.filter, sort: msg.sort, offset: Number(msg.offset) || 0, limit: 30 });
        r.list = r.list.map((u) => ({ ...u, vip: (u.vip_until || 0) > Date.now(), online: this.clients.has(u.id) }));
        return reply(r);
      }
      case 'user': {
        const u = await this.store.get(target);
        if (!u) return this.err(id, 'not_found');
        const payments = await this.store.listPayments(target, 20);
        return reply({ user: { ...this.me(u), banned: u.banned, created_at: u.created_at, last_seen: u.last_seen, referred_by: u.referred_by, bot_state: u.bot_state || null, bot_at: Number(u.bot_at || 0), online: this.clients.has(target), room: this.userRoom.get(target) || null }, payments });
      }
      case 'vip': {
        const u = await this.store.get(target); if (!u) return;
        const days = Number(msg.days) || 0;
        const until = days > 0 ? Math.max(Date.now(), u.vip_until || 0) + days * 864e5 : 0;
        await this.setUser(target, { vip_until: until });
        if (days > 0) notifyUser(target, 'giftVip', { days });
        await this.refreshUser(target);
        return this.admin(id, { op: 'user', id: target });
      }
      case 'diamonds': {
        const n = Math.trunc(Number(msg.n) || 0);
        if (!n) return;
        await this.addDiamonds(target, n);
        if (n > 0) notifyUser(target, 'giftDiamonds', { n });
        this.sendMe(target);
        return this.admin(id, { op: 'user', id: target });
      }
      case 'gems': { // 💎 haqiqiy olmos berish/olish (masalan, to'lov muammosida qaytarish)
        const n = Math.trunc(Number(msg.n) || 0);
        if (!n) return;
        const u = await this.store.inc(target, { gems: n });
        const c = this.clients.get(String(target)); if (c && u) c.user = u;
        this.sendMe(target);
        return this.admin(id, { op: 'user', id: target });
      }
      case 'rating': {
        const v = Math.max(0, Math.trunc(Number(msg.value) || 0));
        await this.setUser(target, { rating: v });
        this.sendMe(target);
        return this.admin(id, { op: 'user', id: target });
      }
      case 'ban': {
        await this.setUser(target, { banned: !!msg.on });
        if (msg.on) {
          this.leaveRoom(target);
          const c = this.clients.get(target);
          if (c) for (const ws of c.sockets) { ws.send(JSON.stringify({ t: 'error', code: 'banned' })); ws.close(4003, 'banned'); }
        }
        return this.admin(id, { op: 'user', id: target });
      }
      case 'message': {
        const text = String(msg.text || '').slice(0, 2000);
        if (!text) return;
        const ok = await this.payments?.sendText?.(target, text);
        this.send(target, { t: 'toast', text });
        return reply({ ok: !!ok });
      }
      case 'stars': {
        const offset = Math.max(0, Number(msg.offset) || 0);
        const t0 = Date.now() - ((Date.now() + 5 * 36e5) % 864e5);
        const [list, sum] = await Promise.all([this.store.listPaymentsAll(40, offset), this.store.starsSummary(t0)]);
        return reply({
          stars: { list: list.map((p) => ({ ...p, title: planTitle(p.plan) })), sum: { ...sum, plans: sum.plans.map((x) => ({ ...x, title: planTitle(x.plan) })) }, offset },
        });
      }
      case 'games': {
        return reply(await this.gamesData(msg));
      }
      case 'endGame': {
        const room = this.rooms.get(String(msg.code));
        if (room?.status === 'playing') { room.game.finish('admin'); this.afterChange(room); }
        else if (room) {
          for (const p of room.players) if (this.userRoom.get(p.id) === room.code) { this.userRoom.delete(p.id); this.send(p.id, { t: 'room', room: null }); }
          this.rooms.delete(room.code);
        }
        return reply(await this.gamesData(msg));
      }
      case 'botCheck': {
        if (!this.payments?.probe) return this.err(id, 'payments_off');
        if (this.botChecking) return reply({ running: true });
        this.botChecking = true;
        const ids = (await this.store.allUserIds()).filter((x) => /^\d+$/.test(x));
        reply({ started: true, total: ids.length });
        this.payments.probe(ids, (n, r) => this.send(id, { t: 'admin', op: 'botCheckProg', n, ...r }))
          .then((r) => this.send(id, { t: 'admin', op: 'botCheckDone', ...r }))
          .finally(() => { this.botChecking = false; });
        return;
      }
      case 'broadcast': {
        const text = String(msg.text || '').slice(0, 3500);
        if (!text || !this.payments?.broadcast) return this.err(id, 'payments_off');
        const ids = (await this.store.allUserIds()).filter((x) => /^\d+$/.test(x));
        reply({ started: true, total: ids.length });
        const res = await this.payments.broadcast(ids, text);
        return this.send(id, { t: 'admin', op: 'broadcastDone', ...res });
      }
      case 'images': {
        const mapId = MAPS[msg.mapId] ? msg.mapId : 'uz';
        return reply({ mapId, status: await this.images.status(mapId), imgV: this.imgV });
      }
      case 'imgUpload': case 'imgReset': {
        const mapId = MAPS[msg.mapId] ? msg.mapId : null;
        const c = Number(msg.c);
        if (!mapId || BOARD[c]?.kind !== 'prop') return this.err(id, 'admin_error');
        if (msg.op === 'imgUpload') await this.images.setCustom(mapId, c, msg.l, msg.s);
        else await this.images.reset(mapId, c);
        this.imgV++;
        await this.store.setSetting('imgV', this.imgV);
        return this.send(id, { t: 'admin', op: 'images', mapId, status: await this.images.status(mapId), imgV: this.imgV });
      }
      default: return;
    }
  }

  stats() { return { online: this.clients.size, rooms: this.rooms.size, queue: this.queue.length }; }
}
