// Karvon stollari. Ikkala stolda ham yo'l bir xil: 40 katak, 4 katakli yo'lak, markaz (43-qadam) — faqat kataklarning joylashuvi boshqa.
//  classic — sahro: 11×11 maydonning cheti bo'ylab
//  ludo    — xochsimon Ludo taxtasi (11×11)
export const TRACK = 40, HOME = 43;
export const OASES = [2, 12, 22, 32];
export const START = [7, 17, 27, 37];

const rot = ([r, c]) => [c, 10 - r]; // soat mili bo'yicha 90°
const spin = (p, n) => { for (let i = 0; i < n; i++) p = rot(p); return p; };

const LUDO = [];
{
  // 5-katakdan boshlab chorak aylana, qolgani — shuning burilgani
  const q = [[0, 5], [0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [4, 7], [4, 8], [4, 9], [4, 10]];
  for (let s = 0; s < 4; s++) q.forEach((p, i) => { LUDO[(5 + s * 10 + i) % TRACK] = spin(p, s); });
}

export function cellRC(i, board = 'classic') {
  if (board === 'ludo') return LUDO[i];
  if (i < 10) return [0, i];
  if (i < 20) return [i - 10, 10];
  if (i < 30) return [10, 10 - (i - 20)];
  return [10 - (i - 30), 0];
}
// o'yinchi yo'lagi (markazga), k = 0..3
export const laneRC = (seat, k) => spin([1 + k, 5], seat);
// baza: burchakdagi 3 ta joy
export function baseRC(seat, ci, board = 'classic') {
  if (board === 'ludo') { const [r, c] = spin([1.5, 8.5], seat); return [[r - 0.6, c - 0.62], [r - 0.6, c + 0.62], [r + 0.6, c]][ci]; }
  const b = [[1, 7], [7, 7], [7, 1], [1, 1]][seat];
  return [b[0] + (ci >> 1), b[1] + (ci & 1) + (ci === 2 ? 0.5 : 0)];
}
export function posRC(seat, pos, ci, board = 'classic') {
  if (pos < 0) return baseRC(seat, ci, board);
  if (pos >= HOME) {
    if (board !== 'ludo') return [5, 5];
    const [r, c] = spin([4.72, 5], seat); // markazdagi o'z uchburchagi
    return [r, c];
  }
  if (pos <= TRACK - 2) return cellRC((START[seat] + pos) % TRACK, board);
  return laneRC(seat, pos - (TRACK - 1));
}

// Ludo taxtasi (SVG, 1 katak = 10 birlik)
const star = (r, c) => {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2, R = i % 2 ? 1.5 : 3.4; return `${(c * 10 + 5 + Math.cos(a) * R).toFixed(2)},${(r * 10 + 5 + Math.sin(a) * R).toFixed(2)}`; });
  return `<polygon class="lst" points="${pts.join(' ')}"/>`;
};
export function ludoSvg(colors, seats, winter) {
  const cell = ([r, c], fill = '') => `<rect class="lc" x="${c * 10}" y="${r * 10}" width="10" height="10"${fill ? ` style="fill:${fill}"` : ''}/>`;
  let s = '';
  for (let i = 0; i < TRACK; i++) { const k = START.indexOf(i); s += cell(LUDO[i], k >= 0 ? colors[k] : ''); }
  for (let seat = 0; seat < 4; seat++) {
    const col = colors[seat], off = seats.includes(seat) ? '' : ' class="loff"';
    for (let k = 0; k < 4; k++) s += cell(laneRC(seat, k), col);
    const [r, c] = spin([1.5, 8.5], seat);
    s += `<g${off}><rect x="${c * 10 - 15}" y="${r * 10 - 15}" width="40" height="40" style="fill:${col}"/><rect class="lin" x="${c * 10 - 8.5}" y="${r * 10 - 8.5}" width="27" height="27" rx="4"/>`
      + [0, 1, 2].map((ci) => { const [br, bc] = baseRC(seat, ci, 'ludo'); return `<circle cx="${bc * 10 + 5}" cy="${br * 10 + 5}" r="4.4" style="fill:${col};fill-opacity:.18;stroke:${col};stroke-width:.9"/>`; }).join('') + '</g>';
    // yo'lakka kirish strelkasi va markazdagi uchburchak
    s += `<g transform="rotate(${seat * 90} 55 55)"><path d="M55 2.6v4.6M53 5.4l2 2 2-2" style="stroke:${col}" class="lar"/><path d="M50 50h10L55 55z" style="fill:${col}"/></g>`;
  }
  for (const o of OASES) s += star(...LUDO[o]);
  if (winter) {
    const cap = (x, y, w) => `<path class="lsn" d="M${x} ${y}h${w}v2.6q-2.5 3-5 .6t-5 .8-5-1.2-5 1.4-5-.8-5 1.2-5-1.4-5 .6z"/>`;
    s += [[0, 0], [70, 0], [0, 70], [70, 70]].map(([x, y]) => cap(x, y, 40)).join('');
  }
  return `<svg class="ludosvg" viewBox="0 0 110 110" aria-hidden="true">${s}</svg>`;
}
