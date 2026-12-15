// Haqiqiy kartaga o'xshash SVG kartalar: burchak belgisi, pip joylashuvi (2–10), Tuz va rasmli kartalar (Valet, Dama, Qirol).
// 3 uslub: classic (standart), elegant (o'rta, fil suyagi rangi + oltin hoshiya), frost (VIP — qishki oltin, qor naqshlari).
// Har bir karta bir marta chiziladi va keshlanadi — qayta chizish arzon.

const P = {
  // 24×24 maydondagi mast shakllari (markazi 12,12)
  0: 'M12 2.2C9.2 6.4 3.2 9.4 3.2 14c0 2.8 2.2 4.6 4.6 4.6 1.6 0 2.9-.7 3.6-1.8-.3 2-1.2 3.7-2.7 5.1h7.6c-1.5-1.4-2.4-3.1-2.7-5.1.7 1.1 2 1.8 3.6 1.8 2.4 0 4.6-1.8 4.6-4.6 0-4.6-6-7.6-8.8-11.8z',
  1: 'M12 21.4s-7.6-4.7-9.7-9.3C.9 8.7 3 5 6.6 5c2.2 0 3.7 1.3 5.4 3.4C13.7 6.3 15.2 5 17.4 5 21 5 23.1 8.7 21.7 12.1 19.6 16.7 12 21.4 12 21.4z',
  2: 'M12 1.8 20.2 12 12 22.2 3.8 12z',
  3: 'M12 2.4a4.3 4.3 0 0 0-4 5.9A4.3 4.3 0 1 0 9.6 16.4c.6 0 1.3-.2 1.8-.4-.3 2.3-1.2 4.1-2.9 5.6h7c-1.7-1.5-2.6-3.3-2.9-5.6.5.2 1.2.4 1.8.4a4.3 4.3 0 1 0 1.6-8.1A4.3 4.3 0 0 0 12 2.4z',
};
const RANK = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const STYLE = {
  classic: { bg: '#FFFFFF', edge: '#C9CED8', red: '#D3122A', black: '#141922', frame: '#1D4E9E', gold: '#E0B24A', robeA: '#C8102E', robeB: '#1D4E9E', skin: '#F6D7B8' },
  elegant: { bg: '#FBF5E6', edge: '#C9A24A', red: '#A80F2B', black: '#0E1A2C', frame: '#7A1F2E', gold: '#C9A24A', robeA: '#8E1630', robeB: '#163A6B', skin: '#F3D2B0', inner: true },
  frost: { bg: 'url(#fbg)', edge: '#E8C46A', red: '#C8102E', black: '#0B2148', frame: '#0B2148', gold: '#E8C46A', robeA: '#B3122E', robeB: '#0E3A7A', skin: '#F7DCC4', inner: true, frost: true },
};

const pip = (s, x, y, size, color, flip = false) => {
  const k = size / 24;
  return `<path d="${P[s]}" fill="${color}" transform="translate(${x} ${y}) ${flip ? 'rotate(180)' : ''} scale(${k}) translate(-12 -12)"/>`;
};

// pip joylashuvlari (60×86 kartada): [x, y, ag'darilganmi]
const L = 18.5, CX = 30, R = 41.5, T = 19, B = 67;
const PIPS = {
  2: [[CX, T], [CX, B, 1]], 3: [[CX, T], [CX, 43], [CX, B, 1]],
  4: [[L, T], [R, T], [L, B, 1], [R, B, 1]], 5: [[L, T], [R, T], [CX, 43], [L, B, 1], [R, B, 1]],
  6: [[L, T], [R, T], [L, 43], [R, 43], [L, B, 1], [R, B, 1]],
  7: [[L, T], [R, T], [CX, 31], [L, 43], [R, 43], [L, B, 1], [R, B, 1]],
  8: [[L, T], [R, T], [CX, 31], [L, 43], [R, 43], [CX, 55, 1], [L, B, 1], [R, B, 1]],
  9: [[L, T], [R, T], [L, 35], [R, 35], [CX, 43], [L, 51, 1], [R, 51, 1], [L, B, 1], [R, B, 1]],
  10: [[L, T], [R, T], [CX, 27], [L, 35], [R, 35], [L, 51, 1], [R, 51, 1], [CX, 59, 1], [L, B, 1], [R, B, 1]],
};

// Rasmli karta: ikki boshli (yuqori va pastki yarmi ko'zgu), toj/qalpoq, kiyim, qo'lidagi narsa
function court(r, s, st) {
  const col = s === 1 || s === 2 ? st.red : st.black;
  const robe = s === 1 || s === 2 ? st.robeA : st.robeB;
  const robe2 = s === 1 || s === 2 ? st.robeB : st.robeA;
  const hat = r === 13
    ? `<path d="M22 17l2-6 3 4 3-6 3 6 3-4 2 6z" fill="${st.gold}" stroke="#7A5A10" stroke-width=".5"/><rect x="22" y="17" width="16" height="2.4" fill="${st.gold}" stroke="#7A5A10" stroke-width=".4"/><circle cx="30" cy="12" r="1.1" fill="${st.red}"/>`
    : r === 12
      ? `<path d="M23 18q7-9 14 0z" fill="${st.gold}" stroke="#7A5A10" stroke-width=".5"/><circle cx="26" cy="15.5" r=".9" fill="#fff"/><circle cx="30" cy="13.3" r="1" fill="${st.red}"/><circle cx="34" cy="15.5" r=".9" fill="#fff"/>`
      : `<path d="M22.5 18.5q1-6 7.5-6.5 6.5.5 7.5 6.5z" fill="${robe2}"/><path d="M36 13q5-3 6 1-3-1-5 1z" fill="${st.gold}"/>`;
  const hair = r === 12 ? `<path d="M23.5 19q-1.5 6 1 9M36.5 19q1.5 6-1 9" stroke="#6B3A12" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : r === 13 ? `<path d="M26 26q4 4.5 8 0" stroke="#EDEDED" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : '';
  const item = r === 13
    ? `<path d="M41 22v18" stroke="#C9CED8" stroke-width="1.6"/><path d="M38.5 24h5" stroke="${st.gold}" stroke-width="1.6"/>`
    : r === 12
      ? `<path d="M19 35q2-4 0-8" stroke="#2E7D32" stroke-width="1"/><circle cx="19" cy="26" r="2.2" fill="${st.red}"/><circle cx="19" cy="26" r=".8" fill="${st.gold}"/>`
      : `<path d="M41 24l-1 14" stroke="#7A4B2A" stroke-width="1.4"/><path d="M40 22l3-3 1 4z" fill="#C9CED8"/>`;
  const half = `${hat}
    <ellipse cx="30" cy="22.5" rx="5" ry="5.6" fill="${st.skin}" stroke="#8A6A4A" stroke-width=".4"/>
    <circle cx="28.2" cy="22" r=".55" fill="#222"/><circle cx="31.8" cy="22" r=".55" fill="#222"/><path d="M28.6 25q1.4 1 2.8 0" stroke="#A33" stroke-width=".5" fill="none"/>
    ${hair}
    <path d="M18 43q1-12 7-14.5 5 3 10 0 6 2.5 7 14.5z" fill="${robe}"/>
    <path d="M25 28.5 30 43l5-14.5" fill="${robe2}"/>
    <path d="M25 28.5q5 3 10 0" stroke="${st.gold}" stroke-width="1.2" fill="none"/>
    <path d="M30 31v12" stroke="${st.gold}" stroke-width=".8" stroke-dasharray="1 1.2"/>
    ${pip(s, 22.5, 37, 6, col)}
    ${item}`;
  return `<clipPath id="cf"><rect x="12" y="10" width="36" height="66" rx="2"/></clipPath>
    <rect x="12" y="10" width="36" height="66" rx="2" fill="${st.frost ? '#F4F8FF' : st.bg === '#FFFFFF' ? '#FFFDF7' : '#FFF8E8'}" stroke="${st.gold}" stroke-width=".9"/>
    <g clip-path="url(#cf)"><g>${half}</g><g transform="rotate(180 30 43)">${half}</g>
    <path d="M12 43h36" stroke="${st.gold}" stroke-width=".6"/></g>
    ${pip(s, 16.5, 15, 6, col)}${pip(s, 43.5, 71, 6, col, true)}`;
}

function frostDeco(st) {
  const flake = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#9CC9F5" stroke-width="1" stroke-linecap="round" opacity=".7"><path d="M0-5v10M-4.3-2.5l8.6 5M-4.3 2.5l8.6-5"/></g>`;
  return flake(53, 9, 0.55) + flake(7, 77, 0.55) + flake(51, 79, 0.35) + flake(9, 7, 0.0);
}

const cache = new Map();
export function cardSvg(c, style = 'classic') {
  const key = `${c.r}-${c.s}-${style}`;
  if (cache.has(key)) return cache.get(key);
  const st = STYLE[style] || STYLE.classic;
  const col = c.s === 1 || c.s === 2 ? st.red : st.black;
  const rank = RANK[c.r];
  const idx = (flip) => `<g ${flip ? 'transform="rotate(180 30 43)"' : ''}><text x="6.6" y="13.6" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${rank === '10' ? 9.5 : 11.5}" fill="${col}" ${rank === '10' ? 'letter-spacing="-.8"' : ''}>${rank}</text>${pip(c.s, 6.6, 20.5, 7.2, col)}</g>`;
  let body = '';
  if (c.r >= 11 && c.r <= 13) body = court(c.r, c.s, st);
  else if (c.r === 14) {
    body = (st.inner ? `<circle cx="30" cy="43" r="15" fill="none" stroke="${st.gold}" stroke-width=".8"/><circle cx="30" cy="43" r="17" fill="none" stroke="${st.gold}" stroke-width=".4" stroke-dasharray="1 1.4"/>` : '')
      + pip(c.s, 30, 43, c.s === 0 ? 30 : 26, col);
  } else body = (PIPS[c.r] || []).map(([x, y, f]) => pip(c.s, x, y, 10.5, col, !!f)).join('');
  const defs = st.frost ? `<defs><linearGradient id="fbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E3F0FF"/></linearGradient></defs>` : '';
  const inner = st.inner ? `<rect x="2.6" y="2.6" width="54.8" height="80.8" rx="4" fill="none" stroke="${st.gold}" stroke-width=".7"/>` : '';
  const svg = `<svg viewBox="0 0 60 86" class="csvg" aria-hidden="true" shape-rendering="geometricPrecision">${defs}
    <rect x=".5" y=".5" width="59" height="85" rx="5.5" fill="${st.bg}" stroke="${st.edge}" stroke-width="${st.inner ? 1.2 : .8}"/>${inner}${st.frost ? frostDeco(st) : ''}
    ${body}${idx(false)}${idx(true)}</svg>`;
  cache.set(key, svg);
  return svg;
}
