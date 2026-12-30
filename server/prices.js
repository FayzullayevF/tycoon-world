// Ikki xil olmos:
//   diamonds — 🔷 o'yin olmosi: o'ynab yig'iladi (mukofot, kunlik bonus, topshiriqlar)
//   gems     — 💎 haqiqiy olmos: faqat Telegram Stars bilan sotib olinadi
// Do'kon narxlari:
//   standart (tekin)  — hammaga ochiq
//   standart (pullik) — o'yin olmosi YOKI haqiqiy olmos (user o'zi tanlaydi); har o'yinda 3 tadan
//   VIP               — VIP obunada tekin; obunasiz — faqat haqiqiy olmosga (yoki Stars to'plamlari)
export const MED_GAME = [1000, 1500, 2000];
export const MED_REAL = [50, 75, 100];
export const VIP_REAL = 150;

const isMed = (it) => it.tier === 'med' || (!it.tier && it.price > 0 && !it.vip && !it.stars);

/** Kosmetika ro'yxatiga yangi narxlarni qo'yadi (joyida o'zgartiradi) */
export function priceList(list) {
  let k = 0;
  for (const it of list) {
    if (isMed(it)) { const j = Math.min(k++, MED_GAME.length - 1); it.price = MED_GAME[j]; it.real = MED_REAL[j]; it.tier = it.tier || 'med'; }
    else if (it.vip) it.real = VIP_REAL;
  }
  return list;
}

/**
 * To'lov: cur === 'r' — haqiqiy olmos (gems), aks holda o'yin olmosi (diamonds).
 * VIP narsa faqat haqiqiy olmosga. Qaytaradi: { err } yoki { fields } (setUser uchun).
 */
export function pay(u, it, cur) {
  const real = cur === 'r' || (it.vip && !it.price);
  if (it.stars && !it.real) return { err: 'sea_stars' };
  const n = real ? it.real : it.price;
  if (n == null || n <= 0) return { err: it.vip ? 'need_vip' : 'bad' };
  const bal = real ? (u.gems || 0) : (u.diamonds || 0);
  if (bal < n) return { err: real ? 'no_gems' : 'no_diamonds' };
  return { fields: real ? { gems: bal - n } : { diamonds: bal - n } };
}

/** VIP narsaga egami: VIP obunasi bo'lsa yoki alohida sotib olgan bo'lsa */
export const vipOwned = (it, owned, vip, id) => vip || (owned || []).includes(id);
