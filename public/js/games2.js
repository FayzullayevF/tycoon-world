// Yangi navbatli o'yinlar (klient ro'yxati): app.js shu ro'yxat orqali ulaydi.
import * as Nd from './nardi.js';

// key, prefix, emoji, modul, nom funksiyasi, VIP ko'rinish namunasi
export const G2 = [
  { key: 'nardi', prefix: 'nd', e: '🎲', mod: Nd, name: () => Nd.ndT('name'), vip: () => Nd.vipNardiPreview() },
];
export const G2_KEYS = G2.map((g) => g.key);
// xabar turi: prefiks + Katta harf (masalan ndGame); 'chat', 'unwatch' kabilar bilan adashmaslik uchun
export const g2ByPrefix = (t) => G2.find((g) => t.startsWith(g.prefix) && /^[A-Z]/.test(t.slice(g.prefix.length)));
export const g2Active = () => G2.find((g) => g.mod.active());
