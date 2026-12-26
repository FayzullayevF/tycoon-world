// Yangi navbatli o'yinlar ro'yxati (Nardi, Shashka, Shaxmat, Uno, Viktorina, Mafia).
// Hammasi TableHub ustida ishlaydi; hub, admin, guruh, turnir va boshqalar shu ro'yxatdan o'qiydi.
import { TableHub, partyProfile } from './tablehub.js';
import { NardiGame } from './nardi.js';
import { CheckersGame } from './checkers.js';
import { ChessGame } from './chess.js';

const std = (id) => ({ id, price: 0, tier: 'std' });
const med = (id, price) => ({ id, price, tier: 'med' });
const vip = (id) => ({ id, price: 0, vip: true, tier: 'vip' });

// ---- Nardi ----
export const ND_BOARDS = [std('classic'), std('green'), vip('royal')];
export const ND_SKINS = [std('classic'), std('wood'), med('marble', 150), med('jade', 250), vip('gold'), vip('ruby')];
export const ND_DICE = [std('classic'), med('wood', 120), med('ruby', 220), vip('shadow'), vip('gold'), vip('crystal')];
export const NARDI_CFG = {
  key: 'nardi', prefix: 'nd', minN: 2, maxN: 2, botEnv: 'ND_BOT_MS', botMs: 1100, Game: NardiGame,
  kinds: [{ kind: 'board', plural: 'boards', list: ND_BOARDS, vipDefault: 'royal' }, { kind: 'skin', plural: 'skins', list: ND_SKINS, vipDefault: 'gold' }, { kind: 'die', plural: 'dice', list: ND_DICE, vipDefault: 'gold' }],
  boostItems: [],
  async boosts(th, u, isVip) { const pr = partyProfile(NARDI_CFG, u, isVip); return { dice: pr.die }; },
  act(g, pi, msg) {
    if (msg.a === 'roll') return g.roll(pi);
    if (msg.a === 'move') return g.move(pi, msg.from, msg.to, msg.d);
    return { err: 'bad' };
  },
};

// ---- Shashka ----
export const CK_BOARDS = [std('classic'), std('green'), vip('royal')];
export const CK_SKINS = [std('classic'), std('wood'), med('marble', 150), med('jade', 250), vip('gold'), vip('ruby')];
export const CHECKERS_CFG = {
  key: 'checkers', prefix: 'ck', minN: 2, maxN: 2, botEnv: 'CK_BOT_MS', botMs: 900, Game: CheckersGame,
  kinds: [{ kind: 'board', plural: 'boards', list: CK_BOARDS, vipDefault: 'royal' }, { kind: 'skin', plural: 'skins', list: CK_SKINS, vipDefault: 'gold' }],
  boostItems: [],
  async boosts() { return {}; },
  act(g, pi, msg) { return msg.a === 'move' ? g.move(pi, msg.from, msg.to) : { err: 'bad' }; },
};
// ---- Shaxmat ----
export const CH_BOARDS = [std('classic'), std('green'), med('blue', 150), vip('marble')];
export const CH_SKINS = [std('classic'), med('ice', 200), vip('gold'), vip('ruby')];
export const CHESS_CFG = {
  key: 'chess', prefix: 'ch', minN: 2, maxN: 2, botEnv: 'CH_BOT_MS', botMs: 900, Game: ChessGame,
  kinds: [{ kind: 'board', plural: 'boards', list: CH_BOARDS, vipDefault: 'marble' }, { kind: 'skin', plural: 'skins', list: CH_SKINS, vipDefault: 'gold' }],
  boostItems: [],
  async boosts() { return {}; },
  act(g, pi, msg) { return msg.a === 'move' ? g.move(pi, msg.from, msg.to, msg.promo) : { err: 'bad' }; },
};

// key, prefix (xabar boshi), guruhdagi /game uchun: emoji, nom, max o'yinchi, havola
export const GAMES2 = [
  { key: 'nardi', prefix: 'nd', cfg: NARDI_CFG, e: '🎲', name: { uz: 'Nardi', ru: 'Нарды', en: 'Nardi' }, max: 2, catalog: { boards: ND_BOARDS, skins: ND_SKINS, dice: ND_DICE, boosts: [] } },
  { key: 'checkers', prefix: 'ck', cfg: CHECKERS_CFG, e: '⚪', name: { uz: 'Shashka', ru: 'Шашки', en: 'Checkers' }, max: 2, catalog: { boards: CK_BOARDS, skins: CK_SKINS, boosts: [] } },
  { key: 'chess', prefix: 'ch', cfg: CHESS_CFG, e: '♟', name: { uz: 'Shaxmat', ru: 'Шахматы', en: 'Chess' }, max: 2, catalog: { boards: CH_BOARDS, skins: CH_SKINS, boosts: [] } },
];
export const GAMES2_KEYS = GAMES2.map((g) => g.key);
export const makeGames2 = (hub) => Object.fromEntries(GAMES2.map((g) => [g.key, new TableHub(hub, g.cfg)]));
export const games2Profiles = (u, isVip) => Object.fromEntries(GAMES2.map((g) => [g.key, partyProfile(g.cfg, u, isVip)]));
export const GAMES2_CATALOG = Object.fromEntries(GAMES2.map((g) => [g.key, g.catalog]));
