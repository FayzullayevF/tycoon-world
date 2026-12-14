// Doska ma'lumotlari (server/maps.js bilan bir xil) va chizish yordamchilari
export const BOARD = [
  { kind: 'start' }, { kind: 'prop', g: 0, i: 0, price: 60 }, { kind: 'chance' }, { kind: 'prop', g: 0, i: 1, price: 60 },
  { kind: 'tax', amount: 100 }, { kind: 'rail', i: 0, price: 200 }, { kind: 'jail' }, { kind: 'prop', g: 1, i: 0, price: 100 },
  { kind: 'prop', g: 1, i: 1, price: 120 }, { kind: 'prop', g: 2, i: 0, price: 140 }, { kind: 'prop', g: 2, i: 1, price: 160 },
  { kind: 'rail', i: 1, price: 200 }, { kind: 'free' }, { kind: 'prop', g: 3, i: 0, price: 180 }, { kind: 'chance' },
  { kind: 'prop', g: 3, i: 1, price: 200 }, { kind: 'prop', g: 4, i: 0, price: 220 }, { kind: 'rail', i: 2, price: 200 },
  { kind: 'gotojail' }, { kind: 'prop', g: 4, i: 1, price: 240 }, { kind: 'chance' }, { kind: 'prop', g: 5, i: 0, price: 280 },
  { kind: 'prop', g: 5, i: 1, price: 320 }, { kind: 'rail', i: 3, price: 200 },
];
export const GROUP_COLORS = ['#9A6A48', '#4FB3E8', '#D9468F', '#F08A24', '#E5484D', '#5B7CF0'];
export const RENT_MULT = [1, 2, 5, 15, 30]; // oddiy, guruh, 1 uy, 2 uy, mehmonxona

// 7x7 perimetr: indeks -> [qator, ustun] (1..7). START pastki o'ng burchakda, soat strelkasiga teskari emas — chapga yuradi.
export const POS = (() => {
  const o = [[7, 7]];
  for (let c = 6; c >= 1; c--) o.push([7, c]);
  for (let r = 6; r >= 1; r--) o.push([r, 1]);
  for (let c = 2; c <= 7; c++) o.push([1, c]);
  for (let r = 2; r <= 6; r++) o.push([r, 7]);
  return o;
})();

export const houseCost = (idx) => Math.round(BOARD[idx].price / 2);
export const baseRent = (idx) => Math.round(BOARD[idx].price * 0.1);

export function cellName(map, idx) {
  const c = BOARD[idx];
  if (!map) return '';
  if (c.kind === 'prop') return map.groups[c.g][c.i];
  if (c.kind === 'rail') return map.rails[c.i];
  return '';
}

export const DIE_DOTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
export function dieHtml(n, cls = '') {
  const dots = DIE_DOTS[n] || [];
  let s = `<div class="die ${cls}">`;
  for (let i = 0; i < 9; i++) s += dots.includes(i) ? '<i></i>' : '<span></span>';
  return s + '</div>';
}

// Figura skinlari (inline SVG)
export const SKIN_SVG = {
  classic: '',
  car: '<path d="M3 15l2-6h14l2 6v3H3z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  star: '<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/>',
  crown: '<path d="M2 18h20M4 18l-1-11 5 4 4-7 4 7 5-4-1 11z"/>',
  rocket: '<path d="M12 2c4 3 5 8 4 13H8C7 10 8 5 12 2z"/><path d="M8 15l-3 4h4M16 15l3 4h-4"/><circle cx="12" cy="9" r="1.5"/>',
  gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20"/>',
};
export function skinSvg(skin, stroke = '#fff', size = 9) {
  const p = SKIN_SVG[skin];
  if (!p) return '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="3" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
