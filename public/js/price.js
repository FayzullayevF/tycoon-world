// Ikki xil olmos va do'kondagi narx tugmalari (hamma o'yinlar uchun bir xil).
//   GI  — 🔶 o'yin olmosi (o'ynab yig'iladi) — oltin chiziqli belgi, tepada balans yonida turgani
//   💎  — haqiqiy olmos (faqat Telegram Stars bilan sotib olinadi)
import { getLang } from './i18n.js';

export const GI = '<svg class="gi" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F5B942" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 18 3-18" stroke-width="1.4" opacity=".7"/></svg>';
export const RI = '<span class="ri">💎</span>';
const fmt = (n) => Number(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ');

const W = {
  uz: { pick: "o'yin olmosi yoki 💎 bilan", or: 'yoki', vip: 'VIP bilan tekin', game: "o'yin olmosi", real: 'haqiqiy olmos' },
  ru: { pick: 'за игровые или 💎', or: 'или', vip: 'бесплатно с VIP', game: 'игровые алмазы', real: 'настоящие алмазы' },
  en: { pick: 'game diamonds or 💎', or: 'or', vip: 'free with VIP', game: 'game diamonds', real: 'real diamonds' },
};
const w = (k) => (W[getLang()] || W.ru)[k];

/** Nom ostidagi kichik yozuv (narx tugmalarda ko'rinadi, bu yerda qisqa izoh) */
export function priceLine(it) {
  if (it.vip) return `👑 ${w('vip')}`;
  if (it.real) return w('pick');
  return `${GI} ${fmt(it.price)}`;
}

/**
 * Sotib olish tugmalari: o'yin olmosi va haqiqiy olmos yonma-yon — user qaysini bossa, o'shandan yechiladi.
 * attrs — tugmaning data-atributlari (masalan: data-gk="buy" data-kind="skin" data-id="x"); cur qo'shiladi.
 * vipAttrs — VIP narsa uchun "VIP" tugmasi atributlari.
 */
export function buyBtns(me, it, attrs, vipAttrs = 'data-act="vipAll"') {
  const g = me?.diamonds || 0, r = me?.gems || 0;
  const real = `<button class="btn sm pbtn real" ${attrs} data-cur="r" ${r < it.real ? 'data-short="1"' : ''}>${RI}<b>${fmt(it.real)}</b></button>`;
  if (it.vip) return `<div class="pbtns">${real}<button class="btn sm pbtn vipb" ${vipAttrs}>👑 VIP</button></div>`;
  if (!it.real) return `<div class="pbtns"><button class="btn sm pbtn game" ${attrs} data-cur="g" ${g < it.price ? 'disabled' : ''}>${GI}<b>${fmt(it.price)}</b></button></div>`;
  return `<div class="pbtns"><button class="btn sm pbtn game" ${attrs} data-cur="g" ${g < it.price ? 'disabled' : ''}>${GI}<b>${fmt(it.price)}</b></button>${real}</div>`;
}
