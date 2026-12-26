// Yangi navbatli o'yinlar (klient ro'yxati): app.js shu ro'yxat orqali ulaydi.
import * as Nd from './nardi.js';
import * as Ck from './checkers.js';
import * as Ch from './chess.js';
import * as Un from './uno.js';
import * as Qz from './quiz.js';
import * as Mf from './mafia.js';

// key, prefix (xabar), attr (data-*), emoji, modul, nom, VIP namunasi
export const G2 = [
  { key: 'nardi', prefix: 'nd', attr: 'nd', e: '🎲', mod: Nd, name: () => Nd.ndT('name'), vip: () => Nd.vipNardiPreview() },
  { key: 'checkers', prefix: 'ck', attr: 'ck', e: '⚪', mod: Ck, name: () => Ck.ckT('name'), vip: () => Ck.vipPreview() },
  { key: 'chess', prefix: 'ch', attr: 'chs', e: '♟', mod: Ch, name: () => Ch.chT('name'), vip: () => Ch.vipPreview() },
  { key: 'uno', prefix: 'un', attr: 'un', e: '🌈', mod: Un, name: () => Un.unT('name'), vip: () => Un.vipPreview() },
  { key: 'quiz', prefix: 'qz', attr: 'qz', e: '❓', mod: Qz, name: () => Qz.qzT('name'), vip: () => Qz.vipPreview() },
  { key: 'mafia', prefix: 'mf', attr: 'mf', e: '🎭', mod: Mf, name: () => Mf.mfT('name'), vip: () => Mf.vipPreview() },
];
export const G2_KEYS = G2.map((g) => g.key);
// xabar turi: prefiks + Katta harf (masalan ndGame); 'chat', 'unwatch' kabilar bilan adashmaslik uchun
export const g2ByPrefix = (t) => G2.find((g) => t.startsWith(g.prefix) && /^[A-Z]/.test(t.slice(g.prefix.length)));
export const g2Active = () => G2.find((g) => g.mod.active());
