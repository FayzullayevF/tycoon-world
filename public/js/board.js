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
export function dieHtml(n, cls = '', skin = 'classic') {
  const dots = DIE_DOTS[n] || [];
  let s = `<div class="die d-${skin} ${cls}">`;
  for (let i = 0; i < 9; i++) s += dots.includes(i) ? '<i></i>' : '<span></span>';
  return s + '</div>';
}

// ---------- 3D ko'rinishdagi figuralar (SVG) ----------
function shade(hex, amt) {
  const n = parseInt(hex.replace('#', ''), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt > 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

// Har bir figuraning yuqori qismi (asos diskidan tashqari). 40x48 koordinatada, asos markazi (20,40)
const TOP = {
  classic: '<path d="M13 39 C13 32 16.5 30 16.5 25.5 C14 24.5 13 22.5 13.6 20.5 C14.6 17 25.4 17 26.4 20.5 C27 22.5 26 24.5 23.5 25.5 C23.5 30 27 32 27 39 Z" fill="url(#B)"/><circle cx="20" cy="12.5" r="7" fill="url(#B)"/><ellipse cx="17.6" cy="10" rx="2.6" ry="1.8" fill="#fff" opacity=".55"/>',
  car: '<path d="M6 36 L7.5 29 C8 27 9.5 26 11.5 26 L14 21 C15 19.5 16.5 19 18 19 L25 19 C27 19 28 20 29 21.5 L31.5 26 C33 26.3 34 27.5 34 29 L34 36 Z" fill="url(#B)"/><path d="M15.5 25.5 L17.5 21.5 L21 21.5 L21 25.5 Z M23 21.5 L26 21.5 L28.5 25.5 L23 25.5 Z" fill="#DDEBFF" opacity=".9"/><circle cx="12" cy="36" r="3.6" fill="#1B1F2E"/><circle cx="28" cy="36" r="3.6" fill="#1B1F2E"/><circle cx="12" cy="36" r="1.4" fill="#C9CEDB"/><circle cx="28" cy="36" r="1.4" fill="#C9CEDB"/><rect x="8" y="29" width="24" height="1.4" rx=".7" fill="#fff" opacity=".35"/>',
  plane: '<path d="M18.5 37 L18.5 8 C18.5 5.5 21.5 5.5 21.5 8 L21.5 37 Z" fill="url(#B)"/><path d="M5 23 L18.5 18 L21.5 18 L35 23 L35 25.5 L21.5 23.5 L18.5 23.5 L5 25.5 Z" fill="url(#B)"/><path d="M13 35 L18.5 32 L21.5 32 L27 35 L27 37 L13 37 Z" fill="url(#D)"/><ellipse cx="20" cy="10" rx="1" ry="2.2" fill="#DDEBFF"/>',
  ship: '<path d="M7 31 L33 31 L29.5 38 L10.5 38 Z" fill="url(#D)"/><path d="M19.5 7 L19.5 31 L21 31 L21 7 Z" fill="#5A4636"/><path d="M21 9 L31 27 L21 27 Z" fill="#F7F3EA"/><path d="M19.5 11 L11 27 L19.5 27 Z" fill="url(#B)"/><path d="M21 7 L26 8.5 L21 10 Z" fill="#E5484D"/>',
  tower: '<rect x="14.5" y="16" width="11" height="23" rx="1" fill="url(#B)"/><rect x="12.5" y="14" width="15" height="3.4" rx="1" fill="url(#D)"/><path d="M14 14 C14 7 26 7 26 14 Z" fill="url(#B)"/><path d="M20 3 L20 7" stroke="#F5D58A" stroke-width="1.6"/><circle cx="20" cy="3" r="1.4" fill="#F5D58A"/><path d="M14.5 22 H25.5 M14.5 28 H25.5 M14.5 34 H25.5" stroke="#fff" stroke-opacity=".35" stroke-width="1"/><rect x="18" y="30" width="4" height="9" rx="2" fill="#1B1F2E" opacity=".55"/>',
  crown: '<path d="M7 35 L5 15 L13.5 23 L20 10 L26.5 23 L35 15 L33 35 Z" fill="url(#B)"/><rect x="7" y="32" width="26" height="5" rx="1.5" fill="url(#D)"/><circle cx="20" cy="27" r="2.6" fill="#E5484D" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/><circle cx="12.5" cy="28.5" r="1.7" fill="#4FB3E8"/><circle cx="27.5" cy="28.5" r="1.7" fill="#2BC48A"/><circle cx="5" cy="15" r="1.8" fill="#F5D58A"/><circle cx="20" cy="10" r="1.8" fill="#F5D58A"/><circle cx="35" cy="15" r="1.8" fill="#F5D58A"/>',
  rocket: '<path d="M20 4 C27 9 28.5 19 26.5 33 L13.5 33 C11.5 19 13 9 20 4 Z" fill="url(#B)"/><path d="M13.6 25 L8 33 L8 37 L13.5 34 Z M26.4 25 L32 33 L32 37 L26.5 34 Z" fill="url(#D)"/><circle cx="20" cy="17" r="3.4" fill="#DDEBFF" stroke="#fff" stroke-width="1.2"/><path d="M16 33 L18 39 L22 39 L24 33 Z" fill="#F5B942"/><path d="M18 33 L20 38 L22 33 Z" fill="#E5484D"/>',
  gem: '<path d="M9 18 L14 10 L26 10 L31 18 L20 37 Z" fill="url(#B)"/><path d="M9 18 L31 18 M14 10 L17 18 L20 37 L23 18 L26 10 M17 18 L20 10 L23 18" stroke="#fff" stroke-opacity=".5" stroke-width=".9" fill="none"/><path d="M14 10 L20 10 L17 18 L9 18 Z" fill="#fff" opacity=".35"/>',
};
let tokId = 0;
export function tokenSvg(skin, color, vip = false, w = 26) {
  const id = 't' + (++tokId);
  const top = (TOP[skin] || TOP.classic).replace(/url\(#B\)/g, `url(#${id}B)`).replace(/url\(#D\)/g, `url(#${id}D)`);
  const rim = vip ? '#F5D58A' : shade(color, -0.45);
  return `<svg width="${w}" height="${(w * 48) / 40}" viewBox="0 0 40 48" aria-hidden="true"><defs>
    <linearGradient id="${id}B" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(color, 0.45)}"/><stop offset=".5" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, -0.4)}"/></linearGradient>
    <linearGradient id="${id}D" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(color, 0.15)}"/><stop offset="1" stop-color="${shade(color, -0.5)}"/></linearGradient>
    <radialGradient id="${id}S" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="20" cy="44" rx="16" ry="4" fill="url(#${id}S)"/>
    <path d="M6 39 v2.4 a14 5 0 0 0 28 0 V39" fill="${shade(color, -0.5)}"/>
    <ellipse cx="20" cy="39" rx="14" ry="5" fill="url(#${id}D)" stroke="${rim}" stroke-width="${vip ? 1.6 : 0.8}"/>
    ${top}</svg>`;
}
// eski nom bilan moslik
export function skinSvg(skin, color = '#2BC48A', size = 22, vip = false) { return tokenSvg(skin, color, vip, size); }

export const DICE_SKINS = ['classic', 'ruby', 'emerald', 'gold', 'neon', 'galaxy'];
