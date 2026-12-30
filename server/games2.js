import { priceList } from './prices.js';
// Yangi navbatli o'yinlar ro'yxati (Nardi, Shashka, Shaxmat, Uno, Viktorina, Mafia).
// Hammasi TableHub ustida ishlaydi; hub, admin, guruh, turnir va boshqalar shu ro'yxatdan o'qiydi.
import { TableHub, partyProfile } from './tablehub.js';
import { NardiGame } from './nardi.js';
import { CheckersGame } from './checkers.js';
import { ChessGame } from './chess.js';
import { UnoGame } from './uno.js';
import { QuizGame } from './quiz.js';
import { MafiaGame } from './mafia.js';

const std = (id) => ({ id, price: 0, tier: 'std' });
const med = (id, price) => ({ id, price, tier: 'med' });
const vip = (id) => ({ id, price: 0, vip: true, tier: 'vip' });

// ---- Nardi ----
export const ND_BOARDS = [std('classic'), std('green'), vip('royal')];
export const ND_SKINS = [std('classic'), std('wood'), med('marble', 150), med('jade', 250), med('amber', 300), vip('gold'), vip('ruby')];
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
export const CK_SKINS = [std('classic'), std('wood'), med('marble', 150), med('jade', 250), med('amber', 300), vip('gold'), vip('ruby')];
export const CHECKERS_CFG = {
  key: 'checkers', prefix: 'ck', minN: 2, maxN: 2, botEnv: 'CK_BOT_MS', botMs: 900, Game: CheckersGame,
  kinds: [{ kind: 'board', plural: 'boards', list: CK_BOARDS, vipDefault: 'royal' }, { kind: 'skin', plural: 'skins', list: CK_SKINS, vipDefault: 'gold' }],
  boostItems: [],
  async boosts() { return {}; },
  act(g, pi, msg) { return msg.a === 'move' ? g.move(pi, msg.from, msg.to) : { err: 'bad' }; },
};
// ---- Shaxmat ----
export const CH_BOARDS = [std('classic'), std('green'), med('blue', 150), vip('marble')];
export const CH_SKINS = [std('classic'), med('ice', 200), med('emerald', 250), med('sand', 300), vip('gold'), vip('ruby')];
export const CHESS_CFG = {
  key: 'chess', prefix: 'ch', minN: 2, maxN: 2, botEnv: 'CH_BOT_MS', botMs: 900, Game: ChessGame,
  kinds: [{ kind: 'board', plural: 'boards', list: CH_BOARDS, vipDefault: 'marble' }, { kind: 'skin', plural: 'skins', list: CH_SKINS, vipDefault: 'gold' }],
  boostItems: [],
  async boosts() { return {}; },
  act(g, pi, msg) { return msg.a === 'move' ? g.move(pi, msg.from, msg.to, msg.promo) : { err: 'bad' }; },
};

// ---- Rangli (Uno uslubida) ----
export const UN_BACKS = [std('classic'), med('neon', 150), med('galaxy', 250), med('candy', 300), vip('gold')];
export const UNO_CFG = {
  key: 'uno', prefix: 'un', minN: 2, maxN: 6, botEnv: 'UN_BOT_MS', botMs: 1000, Game: UnoGame,
  kinds: [{ kind: 'back', plural: 'backs', list: UN_BACKS, vipDefault: 'gold' }],
  boostItems: [],
  async boosts(th, u, isVip) { return { back: partyProfile(UNO_CFG, u, isVip).back }; },
  act(g, pi, msg) {
    if (msg.a === 'play') return g.play(pi, msg.id, msg.color);
    if (msg.a === 'color') return g.setColor(pi, msg.c);
    if (msg.a === 'draw') return g.drawCard(pi);
    if (msg.a === 'pass') return g.pass(pi);
    if (msg.a === 'one') return g.sayOne(pi);
    return { err: 'bad' };
  },
};

// ---- Viktorina ----
export const QZ_THEMES = [std('classic'), std('ocean'), med('sunset', 150), vip('gold')];
export const QUIZ_CFG = {
  key: 'quiz', prefix: 'qz', minN: 2, maxN: 6, botEnv: 'QZ_BOT_MS', botMs: 700, Game: QuizGame,
  kinds: [{ kind: 'theme', plural: 'themes', list: QZ_THEMES, vipDefault: 'gold' }],
  boostItems: [],
  async boosts() { return {}; },
  act(g, pi, msg) { return msg.a === 'ans' ? g.answer(pi, msg.k) : { err: 'bad' }; },
};

// ---- Mafia ----
export const MF_CARDS = [std('classic'), std('noir'), med('neon', 150), vip('gold')];
export const MAFIA_CFG = {
  key: 'mafia', prefix: 'mf', minN: 5, maxN: 8, botEnv: 'MF_BOT_MS', botMs: 900, Game: MafiaGame,
  kinds: [{ kind: 'card', plural: 'cards', list: MF_CARDS, vipDefault: 'gold' }],
  boostItems: [],
  async boosts() { return {}; },
  act(g, pi, msg) {
    if (msg.a === 'act') return g.act(pi, msg.t);
    if (msg.a === 'vote') return g.vote(pi, msg.t);
    return { err: 'bad' };
  },
};

// key, prefix (xabar boshi), guruhdagi /game uchun: emoji, nom, max o'yinchi, havola
export const GAMES2 = [
  { key: 'nardi', prefix: 'nd', cfg: NARDI_CFG, e: '🎲', name: { uz: 'Nardi', ru: 'Нарды', en: 'Nardi' }, max: 2, catalog: { boards: ND_BOARDS, skins: ND_SKINS, dice: ND_DICE, boosts: [] } },
  { key: 'checkers', prefix: 'ck', cfg: CHECKERS_CFG, e: '⚪', name: { uz: 'Shashka', ru: 'Шашки', en: 'Checkers' }, max: 2, catalog: { boards: CK_BOARDS, skins: CK_SKINS, boosts: [] } },
  { key: 'chess', prefix: 'ch', cfg: CHESS_CFG, e: '♟', name: { uz: 'Shaxmat', ru: 'Шахматы', en: 'Chess' }, max: 2, catalog: { boards: CH_BOARDS, skins: CH_SKINS, boosts: [] } },
  { key: 'uno', prefix: 'un', cfg: UNO_CFG, e: '🌈', name: { uz: 'Rangli', ru: 'Цвета', en: 'Colors' }, max: 4, catalog: { backs: UN_BACKS, boosts: [] } },
  { key: 'quiz', prefix: 'qz', cfg: QUIZ_CFG, e: '❓', name: { uz: 'Viktorina', ru: 'Викторина', en: 'Quiz' }, max: 6, catalog: { themes: QZ_THEMES, boosts: [] } },
  { key: 'mafia', prefix: 'mf', cfg: MAFIA_CFG, e: '🎭', name: { uz: 'Mafia', ru: 'Мафия', en: 'Mafia' }, max: 8, groupBots: 4, catalog: { cards: MF_CARDS, boosts: [] } },
];
export const GAMES2_KEYS = GAMES2.map((g) => g.key);
export const makeGames2 = (hub) => Object.fromEntries(GAMES2.map((g) => [g.key, new TableHub(hub, g.cfg)]));
export const games2Profiles = (u, isVip) => Object.fromEntries(GAMES2.map((g) => [g.key, partyProfile(g.cfg, u, isVip)]));
export const GAMES2_CATALOG = Object.fromEntries(GAMES2.map((g) => [g.key, g.catalog]));

// yangi narxlar: standart pullik — o'yin olmosi yoki haqiqiy olmos, VIP — haqiqiy olmos
for (const l of [ND_BOARDS, ND_SKINS, ND_DICE, CK_BOARDS, CK_SKINS, CH_BOARDS, CH_SKINS, UN_BACKS, QZ_THEMES, MF_CARDS]) priceList(l);
