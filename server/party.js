// Portla! va Karvon sozlamalari: kosmetika (standart / o'rta / VIP / Stars), bir martalik kuchaytirgichlar, VIP imtiyozlari.
import { TableHub, partyProfile } from './tablehub.js';
import { priceList } from './prices.js';
import { BoomGame } from './boom.js';
import { CaravanGame } from './caravan.js';

// ---- Portla! ----
export const BM_BACKS = [
  { id: 'classic', price: 0, tier: 'std' }, { id: 'mint', price: 0, tier: 'std' },
  { id: 'fire', price: 150, tier: 'med' }, { id: 'candy', price: 200, tier: 'med' }, { id: 'ocean', price: 250, tier: 'med' },
  { id: 'gold', price: 0, vip: true, tier: 'vip' }, { id: 'neon', price: 0, vip: true, tier: 'vip' },
  { id: 'cosmic', price: 0, stars: true, tier: 'stars' },
];
export const BM_BOMBS = [
  { id: 'classic', price: 0, tier: 'std' }, { id: 'dynamite', price: 250, tier: 'med' }, { id: 'cherry', price: 300, tier: 'med' },
  { id: 'nuke', price: 0, vip: true, tier: 'vip' }, { id: 'firework', price: 0, vip: true, tier: 'vip' },
];
export const BM_BOOSTS = [
  { id: 'def3', key: 'defuse', n: 3, price: 90 }, { id: 'def10', key: 'defuse', n: 10, price: 250 },
];

// ---- Karvon ----
export const CV_SKINS = [
  { id: 'classic', price: 0, tier: 'std' }, { id: 'desert', price: 0, tier: 'std' },
  { id: 'silk', price: 150, tier: 'med' }, { id: 'ikat', price: 250, tier: 'med' }, { id: 'star', price: 300, tier: 'med' },
  { id: 'shadow', price: 0, vip: true, tier: 'vip' }, { id: 'gold', price: 0, vip: true, tier: 'vip' }, { id: 'snow', price: 0, vip: true, tier: 'vip' }, { id: 'fire', price: 0, vip: true, tier: 'vip' },
  { id: 'sultan', price: 0, stars: true, tier: 'stars' },
];
export const CV_DICE = [
  { id: 'classic', price: 0, tier: 'std' }, { id: 'wood', price: 120, tier: 'med' }, { id: 'ruby', price: 220, tier: 'med' },
  { id: 'shadow', price: 0, vip: true, tier: 'vip' }, { id: 'gold', price: 0, vip: true, tier: 'vip' }, { id: 'crystal', price: 0, vip: true, tier: 'vip' }, { id: 'fire', price: 0, vip: true, tier: 'vip' },
];
// Stol ko'rinishi (qoidalar bir xil, har kim o'zi uchun tanlaydi)
export const CV_BOARDS = [
  { id: 'classic', price: 0, tier: 'std' }, { id: 'ludo', price: 0, tier: 'std' },
  { id: 'neon', price: 0, tier: 'std' }, { id: 'garden', price: 0, tier: 'std' },
];
export const CV_BOOSTS = [
  { id: 'rr3', key: 'reroll', n: 3, price: 80 }, { id: 'rr10', key: 'reroll', n: 10, price: 220 },
];

export const BOOM_CFG = {
  key: 'boom', prefix: 'bm', minN: 2, maxN: 5, botEnv: 'BM_BOT_MS', botMs: 1100, Game: BoomGame,
  kinds: [{ kind: 'back', plural: 'backs', list: BM_BACKS, vipDefault: 'gold' }, { kind: 'bomb', plural: 'bombs', list: BM_BOMBS, vipDefault: 'nuke' }],
  boostItems: BM_BOOSTS,
  // har o'yinda: zaxirada bo'lsa +1 zararsizlantirish (zaxiradan yechiladi); VIP — +1 "kelajakni ko'rish" bepul
  async boosts(th, u, vip) {
    const extraDefuse = (await th.consume(u, 'defuse')) ? 1 : 0;
    const pr = partyProfile(BOOM_CFG, u, vip);
    return { extraDefuse, extraFuture: vip ? 1 : 0, bomb: pr.bomb };
  },
  act(g, pi, msg) {
    if (msg.a === 'play') return g.play(pi, Number(msg.c), msg.to);
    if (msg.a === 'draw') return g.draw(pi);
    if (msg.a === 'place') return g.place(pi, msg.pos === 'rand' ? 'rand' : Number(msg.pos));
    return { err: 'bad' };
  },
};
export const CARAVAN_CFG = {
  key: 'caravan', prefix: 'cv', minN: 2, maxN: 4, botEnv: 'CV_BOT_MS', botMs: 1300, Game: CaravanGame,
  kinds: [{ kind: 'skin', plural: 'skins', list: CV_SKINS, vipDefault: 'fire' }, { kind: 'die', plural: 'dice', list: CV_DICE, vipDefault: 'fire' }, { kind: 'board', plural: 'boards', list: CV_BOARDS, vipDefault: 'classic' }],
  boostItems: CV_BOOSTS,
  // har o'yinda: VIP — 1 ta bepul qayta tashlash; zaxiradan +1 (yechiladi)
  async boosts(th, u, vip) {
    const extra = (await th.consume(u, 'reroll')) ? 1 : 0;
    return { rerolls: extra + (vip ? 1 : 0), die: partyProfile(CARAVAN_CFG, u, vip).die }; // zar rangi hammaga ko'rinadi
  },
  act(g, pi, msg) {
    if (msg.a === 'roll') return g.roll(pi);
    if (msg.a === 'move') return g.move(pi, Number(msg.c));
    if (msg.a === 'reroll') return g.reroll(pi);
    return { err: 'bad' };
  },
};

export const boomProfile = (u, vip) => partyProfile(BOOM_CFG, u, vip);
export const caravanProfile = (u, vip) => partyProfile(CARAVAN_CFG, u, vip);
export const makeBoomHub = (hub) => new TableHub(hub, BOOM_CFG);
export const makeCaravanHub = (hub) => new TableHub(hub, CARAVAN_CFG);
export const PARTY_CATALOG = {
  boom: { backs: BM_BACKS, bombs: BM_BOMBS, boosts: BM_BOOSTS },
  caravan: { skins: CV_SKINS, dice: CV_DICE, boards: CV_BOARDS, boosts: CV_BOOSTS },
};

// yangi narxlar: standart pullik — o'yin olmosi yoki haqiqiy olmos, VIP — haqiqiy olmos
for (const l of [BM_BACKS, BM_BOMBS, CV_SKINS, CV_DICE]) priceList(l);
