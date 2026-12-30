import { priceList } from './prices.js';
// Do'kon katalogi: olmosga sotiladigan narsalar.
// price: olmos narxi; vip: true — faqat VIP (olmosga sotilmaydi). VIP'ga barcha bezaklar tekin.
export const CATALOG = {
  skin: [
    { id: 'classic', price: 0 },
    { id: 'car', price: 0 },
    { id: 'plane', price: 250 },
    { id: 'ship', price: 250 },
    { id: 'tower', price: 300 },
    { id: 'crown', price: 400 },
    { id: 'rocket', vip: true },
    { id: 'gem', vip: true },
  ],
  dice: [
    { id: 'classic', price: 0 },
    { id: 'ruby', price: 200 },
    { id: 'emerald', price: 200 },
    { id: 'gold', price: 350 },
    { id: 'neon', vip: true },
    { id: 'galaxy', vip: true },
  ],
  theme: [
    { id: 'classic', price: 0 },
    { id: 'night', price: 300 },
    { id: 'casino', price: 300 },
    { id: 'sunset', price: 400 },
    { id: 'gold', vip: true, premium: true },
    { id: 'neon', vip: true, premium: true },
  ],
  booster: [
    { id: 'shield', price: 60 },   // bitta ijaradan ozod
    { id: 'jailfree', price: 40 }, // turmadan bepul chiqish kartasi bilan boshlash
  ],
  vipday: [
    { id: 'vip1', price: 500, days: 1 },
    { id: 'vip3', price: 1200, days: 3 },
  ],
};

export const UI_THEMES = [
  { id: 'night', vip: false },
  { id: 'ocean', vip: false },
  { id: 'royal', vip: true },
  { id: 'amethyst', vip: true },
];
export const FONT_SIZES = ['s', 'm', 'l'];

export function item(kind, id) { return CATALOG[kind]?.find((x) => x.id === id) || null; }

// Foydalanuvchi bu narsaga egami (VIP — hamma bezaklarga)
export function owns(u, vip, kind, id) {
  const it = item(kind, id);
  if (!it) return false;
  if (it.price === 0) return true;
  if (vip) return true;
  if (kind === 'skin') return (u.skins || []).includes(id);
  return ((u.meta?.owned || {})[kind] || []).includes(id);
}

export function prefs(u, vip) {
  const m = u.meta || {};
  // eski "board" sozlamasini yangi temaga o'tkazamiz
  let theme = m.theme || (vip && m.board !== 'standard' ? 'gold' : 'classic');
  if (!owns(u, vip, 'theme', theme)) theme = 'classic';
  let dice = m.dice || (vip ? 'gold' : 'classic');
  if (!owns(u, vip, 'dice', dice)) dice = 'classic';
  let ui = m.ui || (vip ? 'royal' : 'night');
  if (UI_THEMES.find((x) => x.id === ui)?.vip && !vip) ui = 'night';
  return {
    theme, dice, ui, font: FONT_SIZES.includes(m.font) ? m.font : 'm', haptics: m.haptics !== false, sound: m.sound !== false, sfx: vip && m.sfx !== 'classic' ? 'gold' : 'classic',
    owned: { dice: (m.owned || {}).dice || [], theme: (m.owned || {}).theme || [] },
    inv: { shield: 0, jailfree: 0, ...(m.inv || {}) },
    equip: { shield: false, jailfree: false, ...(m.equip || {}) },
  };
}

// yangi narxlar: standart pullik — o'yin olmosi yoki haqiqiy olmos, VIP — haqiqiy olmos
for (const l of [CATALOG.skin, CATALOG.dice, CATALOG.theme]) priceList(l);
