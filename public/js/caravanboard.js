// Ludo 2 taxtasi — klassik 15×15 Ludo (Ludo King kabi). Yo'l 52 katak, har o'yinchiga 5 katakli yo'lak, markazda uy.
// Koordinatalar: [qator, ustun], 0..14 (katakning yuqori-chap burchagi). Taxta aylanish bo'yicha simmetrik,
// shuning uchun ekranda o'yinchi har doim chap pastda ko'rinishi uchun faqat "ko'rinadigan o'rin" (vseat) almashtiriladi.
// O'rinlar: 0 — o'ng yuqori, 1 — o'ng past, 2 — chap past, 3 — chap yuqori (soat mili bo'yicha).
export const TRACK = 52, LANE = 5, HOME = 56;
export const BOARDS = ['classic', 'ludo', 'neon', 'garden'];

const rot = ([r, c]) => [c, 14 - r]; // soat mili bo'yicha 90°
export const spin = (p, n) => { for (let i = 0; i < ((n % 4) + 4) % 4; i++) p = rot(p); return p; };
const qOf = (seat) => (seat + 1) % 4; // chap yuqori burchakdan necha marta burilgan
export const startOf = (seat) => qOf(seat) * 13;
export const STARTS = [0, 13, 26, 39];
export const STARS = [8, 21, 34, 47];

// chap yuqori o'yinchi chorak yo'li (13 katak), qolganlari — shuning burilgani
const Q = [[6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 7], [0, 8]];
export const CELLS = [];
for (let k = 0; k < 4; k++) Q.forEach((p, i) => { CELLS[k * 13 + i] = spin(p, k); });

export const laneRC = (seat, k) => spin([7, 1 + k], qOf(seat));
const BASE = [[1.75, 1.75], [1.75, 3.25], [3.25, 1.75], [3.25, 3.25]];
export const baseRC = (seat, ci) => spin(BASE[ci % 4], qOf(seat));
const HOMES = [[6.55, 6.2], [7.45, 6.2], [6.55, 6.75], [7.45, 6.75]];
export const homeRC = (seat, ci) => spin(HOMES[ci % 4], qOf(seat));
export function posRC(seat, pos, ci) {
  if (pos < 0) return baseRC(seat, ci);
  if (pos >= HOME) return homeRC(seat, ci);
  if (pos <= TRACK - 2) return CELLS[(startOf(seat) + pos) % TRACK];
  return laneRC(seat, pos - (TRACK - 1));
}
// ekranda: o'zim chap pastda (2-o'rin) bo'lishim uchun burish
export const rotFor = (mySeat) => (mySeat == null ? 0 : (2 - mySeat + 4) % 4);

// ---------- donalar (pawn) — bir marta sahifaga qo'shiladigan SVG belgilari ----------
const PAWN_BODY = 'M4.2 26.2c0-3.6 2.4-6 5.6-7.1l.9-3.6h2.6l.9 3.6c3.2 1.1 5.6 3.5 5.6 7.1z';
const sym = (id, inner) => `<symbol id="lp-${id}" viewBox="0 0 24 30">${inner}</symbol>`;
const shadow = '<ellipse cx="12" cy="27" rx="8.6" ry="2.4" fill="#000" opacity=".28"/>';
const shine = '<ellipse cx="9.6" cy="7.6" rx="2.3" ry="1.6" fill="#fff" opacity=".7"/><path d="M6.4 24.6c.4-2.4 1.9-3.9 3.9-4.6" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".55"/>';
const basePawn = (body = 'currentColor', head = 'currentColor', extra = '', ring = '#fff') => `${shadow}<path d="${PAWN_BODY}" fill="${body}" stroke="${ring}" stroke-width="1.3" stroke-linejoin="round"/>`
  + `<path d="M4.2 26.2c0-1 .2-1.9.6-2.7 2.2 1.5 5.5 2.2 7.2 2.2s5-.7 7.2-2.2c.4.8.6 1.7.6 2.7z" fill="#000" opacity=".18"/>${extra}`
  + `<circle cx="12" cy="10" r="6.4" fill="${head}" stroke="${ring}" stroke-width="1.3"/><circle cx="12" cy="10" r="6.4" fill="url(#lpShade)"/>${shine}`;
const starPts = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2, d = i % 2 ? r : R; return `${(cx + Math.cos(a) * d).toFixed(2)},${(cy + Math.sin(a) * d).toFixed(2)}`; }).join(' ');
// hayvonli (VIP) donalar: pastki qismi — o'yinchi rangida, tepasida hayvon boshi
const animalBase = () => `${shadow}<path d="M4.4 27.2c0-3.6 2.6-6 5.8-6.8h3.6c3.2.8 5.8 3.2 5.8 6.8z" fill="currentColor" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/><path d="M4.4 27.2c0-1 .2-1.8.5-2.6 2.2 1.5 5.4 2.1 7.1 2.1s4.9-.6 7.1-2.1c.3.8.5 1.6.5 2.6z" fill="#000" opacity=".18"/>`;
const crown = (cx, y, s = 1) => `<g transform="translate(${cx} ${y}) scale(${s})"><path d="M-5 2.6l-1.2-5.4 3.4 2.6L0-4.4l2.8 4.2 3.4-2.6L5 2.6z" fill="url(#lpGold)" stroke="#fff" stroke-width=".7" stroke-linejoin="round"/><rect x="-5" y="2" width="10" height="1.6" rx=".5" fill="#E2A322" stroke="#fff" stroke-width=".5"/><circle cx="0" cy=".4" r=".9" fill="#E5484D"/><circle cx="-3.2" cy="1.2" r=".6" fill="#2F8FE8"/><circle cx="3.2" cy="1.2" r=".6" fill="#2FB34A"/></g>`;
export const PAWN_SPRITE = `<svg class="lpsprite" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="lpShade" cx=".35" cy=".3" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>
<linearGradient id="lpGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1B0"/><stop offset=".45" stop-color="#F5C542"/><stop offset="1" stop-color="#B9831C"/></linearGradient>
<linearGradient id="lpFire" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#B8160C"/><stop offset=".45" stop-color="#FF5A1F"/><stop offset="1" stop-color="#FFC23A"/></linearGradient><radialGradient id="lpFireCore" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="#FFF6B0"/><stop offset="1" stop-color="#FFB020" stop-opacity="0"/></radialGradient>
<pattern id="lpSilk" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="2" height="4" fill="#fff" opacity=".35"/></pattern>
<pattern id="lpIkat" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M2.5 0l2.5 2.5-2.5 2.5L0 2.5z" fill="#fff" opacity=".38"/></pattern>
</defs>
${sym('classic', basePawn())}
${sym('desert', `${shadow}<path d="M12 27.6C9.2 23.4 4.4 18.6 4.4 12.4a7.6 7.6 0 0 1 15.2 0c0 6.2-4.8 11-7.6 15.2z" fill="currentColor" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 7.4a6 6 0 0 1 4-1.6" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="12" cy="12.4" r="3.6" fill="#fff"/><circle cx="12" cy="12.4" r="1.6" fill="currentColor"/>`)}
${sym('silk', `${shadow}<circle cx="12" cy="21.4" r="6.4" fill="#FFFFFF" stroke="#fff" stroke-width="1.2"/><circle cx="12" cy="21.4" r="6.4" fill="none" stroke="#B9CBE0" stroke-width=".6"/><circle cx="12" cy="12" r="4.8" fill="#FFFFFF" stroke="#B9CBE0" stroke-width=".6"/>`
  + '<rect x="7" y="6" width="10" height="1.9" rx=".9" fill="currentColor" stroke="#fff" stroke-width=".5"/><path d="M8.6 6.3l.7-4.6h5.4l.7 4.6z" fill="currentColor" stroke="#fff" stroke-width=".5"/><rect x="9.2" y="4.2" width="5.6" height="1.1" fill="#fff" opacity=".85"/>'
  + '<path d="M7.6 15.6q4.4 2.4 8.8 0v2q-4.4 2.4-8.8 0z" fill="currentColor"/><path d="M14.6 16.8l1.6 4-2.2.3z" fill="currentColor"/>'
  + '<circle cx="10.3" cy="11.4" r=".85" fill="#1C1C1C"/><circle cx="13.7" cy="11.4" r=".85" fill="#1C1C1C"/><path d="M12 12.6l2.8 1-2.8.5z" fill="#F07A12"/><circle cx="12" cy="20.6" r=".9" fill="#1C1C1C"/><circle cx="12" cy="23.4" r=".9" fill="#1C1C1C"/>')}
${sym('ikat', `${shadow}<rect x="10.4" y="23" width="3.2" height="3.6" rx=".6" fill="#7A4A22" stroke="#fff" stroke-width=".8"/>`
  + '<path d="M12 2.6L5.6 11h3L4.6 17h3.4L3.8 23.6h16.4L16 17h3.4l-4-6h3z" fill="currentColor" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>'
  + '<path d="M12 2.6L5.6 11h3L4.6 17h3.4L3.8 23.6H12z" fill="#000" opacity=".14"/>'
  + '<circle cx="9.6" cy="14.6" r="1" fill="#FFD54A"/><circle cx="14.6" cy="19.6" r="1" fill="#fff"/><circle cx="9" cy="20.4" r="1" fill="#FFD54A"/><circle cx="14" cy="10.6" r="1" fill="#fff"/>'
  + `<polygon points="${starPts(12, 2.8, 2.6, 1.1)}" fill="#FFD54A" stroke="#fff" stroke-width=".5"/>`)}
${sym('star', `${shadow}<polygon points="${starPts(12, 15, 10.4, 4.6)}" fill="currentColor" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><polygon points="${starPts(12, 15, 10.4, 4.6)}" fill="#000" opacity=".12" transform="translate(12 15) scale(.55) translate(-12 -15)"/>`
  + '<circle cx="9.9" cy="14.2" r="1.05" fill="#1C1C1C"/><circle cx="14.1" cy="14.2" r="1.05" fill="#1C1C1C"/><circle cx="10.3" cy="13.8" r=".35" fill="#fff"/><circle cx="14.5" cy="13.8" r=".35" fill="#fff"/><path d="M10.4 16.6q1.6 1.4 3.2 0" stroke="#1C1C1C" stroke-width=".8" fill="none" stroke-linecap="round"/><circle cx="8.6" cy="16.4" r=".9" fill="#FF8FA3" opacity=".8"/><circle cx="15.4" cy="16.4" r=".9" fill="#FF8FA3" opacity=".8"/>')}
${sym('shadow', animalBase() + '<circle cx="6.4" cy="6.8" r="2.7" fill="#1E1E22" stroke="#fff" stroke-width="1"/><circle cx="17.6" cy="6.8" r="2.7" fill="#1E1E22" stroke="#fff" stroke-width="1"/>'
  + '<circle cx="12" cy="12.4" r="7" fill="#FFFFFF" stroke="#fff" stroke-width="1.3"/><circle cx="12" cy="12.4" r="7" fill="none" stroke="#2A2A30" stroke-width=".6"/>'
  + '<ellipse cx="9.1" cy="12" rx="2" ry="2.7" transform="rotate(-25 9.1 12)" fill="#1E1E22"/><ellipse cx="14.9" cy="12" rx="2" ry="2.7" transform="rotate(25 14.9 12)" fill="#1E1E22"/>'
  + '<circle cx="9.4" cy="11.6" r=".9" fill="#fff"/><circle cx="14.6" cy="11.6" r=".9" fill="#fff"/><ellipse cx="12" cy="15.2" rx="1.4" ry="1" fill="#1E1E22"/><path d="M10.8 16.6q1.2 1 2.4 0" stroke="#1E1E22" stroke-width=".6" fill="none" stroke-linecap="round"/>')}
${sym('gold', animalBase() + `<polygon points="${starPts(12, 12.6, 8.4, 6.6).replace(/ /g, ' ')}" fill="#C8701E" stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/>`
  + `<polygon points="${starPts(12, 12.6, 7.6, 6.2)}" transform="rotate(18 12 12.6)" fill="#A9561A"/>`
  + '<circle cx="12" cy="12.8" r="5.4" fill="#F6C04A"/><ellipse cx="12" cy="15" rx="2.8" ry="2.1" fill="#FFE7AE"/><circle cx="10" cy="11.8" r=".8" fill="#2A1A08"/><circle cx="14" cy="11.8" r=".8" fill="#2A1A08"/><path d="M11 13.9h2l-1 1.2z" fill="#5A2E10"/>'
  + crown(12, 4.2, 1))}
${sym('snow', animalBase() + '<circle cx="12" cy="12.4" r="7" fill="#1F2330" stroke="#fff" stroke-width="1.3"/><path d="M12 8.4c-1.6-1.4-4.6-.6-4.6 2.6 0 3.2 2.4 5.6 4.6 5.6s4.6-2.4 4.6-5.6c0-3.2-3-4-4.6-2.6z" fill="#FFFFFF"/>'
  + '<circle cx="10.2" cy="11.4" r=".9" fill="#1F2330"/><circle cx="13.8" cy="11.4" r=".9" fill="#1F2330"/><path d="M10.6 13.4h2.8L12 15.4z" fill="#FF9A1F" stroke="#E0700A" stroke-width=".3"/>'
  + '<path d="M5.6 18.6q6.4 2.6 12.8 0v2.2q-6.4 2.6-12.8 0z" fill="currentColor" stroke="#fff" stroke-width=".6"/><path d="M15.2 20l1.8 4.2-2.4.4z" fill="currentColor" stroke="#fff" stroke-width=".5"/>'
  + '<path d="M6.8 7.2q5.2-4.8 10.4 0" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="12" cy="3.6" r="1.6" fill="#fff"/>')}
${sym('fire', `${shadow}<ellipse cx="12" cy="25.4" rx="7.8" ry="2.4" fill="currentColor" stroke="#fff" stroke-width="1"/>`
  + '<path d="M12 1.2c1.2 3.3 4.6 4.8 5.8 8.8 1.1 3.6-.2 6.4-1.3 7.6 1.6-.4 2.8-1.8 3.2-3.2 1.6 3.6.8 8.6-3.4 10.6-2.4 1.1-6.2 1.1-8.6 0-4.2-2-5-7-3.4-10.6.4 1.4 1.6 2.8 3.2 3.2-1.1-1.2-2.4-4-1.3-7.6C7.4 6 10.8 4.5 12 1.2z" fill="url(#lpFire)" stroke="#FFE08A" stroke-width=".7"/>'
  + '<path d="M12 9.6c.8 2 2.8 3 3 5.6.2 2.4-1.2 4.4-3 4.4s-3.2-2-3-4.4c.2-2.6 2.2-3.6 3-5.6z" fill="url(#lpFireCore)"/><circle cx="12" cy="16.6" r="2.4" fill="currentColor" stroke="#fff" stroke-width=".8"/>')}
${sym('sultan', animalBase() + '<circle cx="6.6" cy="7" r="2.6" fill="#F28C28" stroke="#fff" stroke-width="1"/><circle cx="17.4" cy="7" r="2.6" fill="#F28C28" stroke="#fff" stroke-width="1"/><circle cx="6.6" cy="7" r="1.2" fill="#FFB6A8"/><circle cx="17.4" cy="7" r="1.2" fill="#FFB6A8"/>'
  + '<circle cx="12" cy="12.6" r="7" fill="#F28C28" stroke="#fff" stroke-width="1.3"/>'
  + '<path d="M12 6.2v2.6M9.6 6.8l.6 2.2M14.4 6.8l-.6 2.2M5.4 11.6l2.4.6M5.6 14.2l2.2-.2M18.6 11.6l-2.4.6M18.4 14.2l-2.2-.2" stroke="#1E1308" stroke-width="1" stroke-linecap="round"/>'
  + '<ellipse cx="12" cy="15.2" rx="3.4" ry="2.6" fill="#FFF4E6"/><circle cx="9.6" cy="11.8" r=".9" fill="#1E1308"/><circle cx="14.4" cy="11.8" r=".9" fill="#1E1308"/><path d="M11 13.8h2l-1 1.1z" fill="#E0566A"/>'
  + crown(12, 4, 1.05))}
</svg>`;
export function ensureSprite() {
  if (typeof document === 'undefined' || document.querySelector('.lpsprite')) return;
  document.body.insertAdjacentHTML('beforeend', PAWN_SPRITE);
}

// ---------- taxta rasmi (SVG, 1 katak = 10 birlik). Faqat yaratilganda chiziladi (morph data-fill) ----------
const THEMES = {
  classic: { bg: '#FFFFFF', cell: '#FFFFFF', line: '#C7D0DC', inner: '#FFFFFF', frame: '#2A3348', star: '#9AA6B8' },
  ludo: { bg: '#F2F8FF', cell: '#FAFDFF', line: '#BCD0E8', inner: '#FFFFFF', frame: '#1F3A5F', star: '#8FB3D9' },
  neon: { bg: '#0C1030', cell: '#141A45', line: '#3A4590', inner: '#0C1030', frame: '#5A66FF', star: '#7C88FF' },
  garden: { bg: '#E9F6DF', cell: '#FBFFF6', line: '#B5D6A2', inner: '#F4FBEC', frame: '#2F6B2A', star: '#8DBB76' },
};
const tree = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><rect x="-1.4" y="7" width="2.8" height="3.4" rx=".6" fill="#7A4A22"/>`
  + '<path d="M0-11L-6.2-2.4h3L-8 4.2h4.2L-9.6 8.6h19.2L4 4.2h4.2L3.2-2.4h3z" fill="#1F9A4A"/><path d="M0-11L-6.2-2.4h3L-8 4.2h4.2L-9.6 8.6H0z" fill="#16803C"/>'
  + '<path d="M-6 3.4q6 2.6 12-.8M-7.6 7.4q7.6 2.4 15.2-.6" stroke="#FFD54A" stroke-width=".7" fill="none"/>'
  + '<circle cx="-3" cy="1" r="1" fill="#FF4D5E"/><circle cx="3.6" cy="5.6" r="1" fill="#4FD1FF"/><circle cx="-4.6" cy="6.6" r="1" fill="#FFD54A"/><circle cx="2" cy="-3.6" r="1" fill="#FF4D5E"/>'
  + `<polygon points="${starPts(0, -11.6, 2.6, 1.1)}" fill="#FFD54A"/></g>`;
const flower = (x, y, c) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="1.3" ry="2.3" cy="-2" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="1.2" fill="#FFD54A"/></g>`;
const flake = (x, y, s, o = 0.5) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#9CC3EA" stroke-width=".9" stroke-linecap="round" opacity="${o}">${[0, 60, 120].map((a) => `<path transform="rotate(${a})" d="M0-4V4M-1.3-3L0-1.8 1.3-3M-1.3 3L0 1.8 1.3 3"/>`).join('')}</g>`;

/** cols: ko'rinadigan o'rin (vseat) bo'yicha ranglar, on: band o'rinlar, theme: stol, winter: qishki bezak */
export function ludoSvg(cols, on, theme = 'classic', winter = false) {
  const T = THEMES[theme] || THEMES.classic;
  const neon = theme === 'neon';
  let s = `<rect x="0" y="0" width="150" height="150" rx="5" fill="${T.bg}"/>`;
  // yo'l kataklari
  const cell = ([r, c], fill, extra = '') => `<rect x="${c * 10 + 0.25}" y="${r * 10 + 0.25}" width="9.5" height="9.5" rx="${neon ? 1.6 : 0.8}" fill="${fill}" stroke="${neon && fill !== T.cell ? fill : T.line}" stroke-width="${neon ? 0.7 : 0.5}"${extra}/>`;
  for (let i = 0; i < TRACK; i++) {
    const vs = STARTS.indexOf(i) >= 0 ? (STARTS.indexOf(i) + 3) % 4 : -1; // abs 0 — chap yuqori (3-o'rin)
    s += cell(CELLS[i], vs >= 0 ? cols[vs] : T.cell, vs >= 0 && !on.includes(vs) ? ' opacity=".55"' : '');
  }
  for (let v = 0; v < 4; v++) for (let k = 0; k < LANE; k++) s += cell(laneRC(v, k), cols[v], on.includes(v) ? '' : ' opacity=".55"');
  // yulduzlar (xavfsiz) va boshlanish strelkalari
  for (const i of STARS) { const [r, c] = CELLS[i]; s += `<polygon points="${starPts(c * 10 + 5, r * 10 + 5, 3.7, 1.6)}" fill="none" stroke="${T.star}" stroke-width=".8" stroke-linejoin="round"/>`; }
  for (let v = 0; v < 4; v++) {
    const [r, c] = CELLS[startOf(v)];
    s += `<polygon points="${starPts(c * 10 + 5, r * 10 + 5, 3.4, 1.5)}" fill="#fff" opacity=".9"/>`;
    // yo'lakka kirish strelkasi (yo'lak oldidagi katakda)
    const q = qOf(v);
    s += `<g transform="rotate(${q * 90} 75 75)"><path d="M2.4 75h5.4M5.6 72.6l2.4 2.4-2.4 2.4" stroke="${cols[v]}" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  // bazalar
  for (let v = 0; v < 4; v++) {
    const q = qOf(v), col = cols[v], off = on.includes(v) ? '' : ' opacity=".45"';
    s += `<g transform="rotate(${q * 90} 75 75)"${off}><rect x="0.4" y="0.4" width="59.2" height="59.2" rx="5" fill="${col}"/>`
      + `<rect x="0.4" y="0.4" width="59.2" height="59.2" rx="5" fill="url(#ldGloss)"/>`
      + `<rect x="9" y="9" width="42" height="42" rx="6" fill="${T.inner}" stroke="${neon ? col : 'rgba(0,0,0,.08)'}" stroke-width="${neon ? 1.2 : 0.6}"/>`
      + BASE.map(([r, c]) => `<circle cx="${c * 10 + 5}" cy="${r * 10 + 5}" r="6.2" fill="${col}" fill-opacity="${neon ? 0.22 : 0.16}" stroke="${col}" stroke-width="1.6"/>`).join('') + '</g>';
    const [cr, cc] = spin([2.5, 2.5], q);
    if (winter) s += tree(cc * 10 + 5, cr * 10 + 6, 0.5);
    else if (theme === 'garden') s += flower(cc * 10 + 5, cr * 10 + 5, '#fff');
    else s += `<polygon points="${starPts(cc * 10 + 5, cr * 10 + 5, 3.2, 1.4)}" fill="${col}" opacity=".35"/>`;
  }
  // markaz: to'rt rangli uchburchak va bezak
  for (let v = 0; v < 4; v++) s += `<path transform="rotate(${qOf(v) * 90} 75 75)" d="M60 60L60 90L75 75Z" fill="${cols[v]}"${on.includes(v) ? '' : ' opacity=".45"'} stroke="${T.bg}" stroke-width=".6"/>`;
  s += `<rect x="60" y="60" width="30" height="30" fill="url(#ldGloss)"/>`;
  s += `<circle cx="75" cy="75" r="5.6" fill="${neon ? '#0C1030' : '#fff'}" stroke="${neon ? '#FFD66B' : 'rgba(0,0,0,.12)'}" stroke-width=".8"/>`;
  s += winter ? flake(75, 75, 0.95, 1).replace('#9CC3EA', '#4F8FD8') : `<polygon points="${starPts(75, 75, 3.8, 1.6)}" fill="#FFC93C" stroke="#E0A21A" stroke-width=".5"/>`;
  // qishki bezak: bazalar ustida qor, kataklarda qor parchalari
  if (winter) {
    const cap = (x, y) => `<path d="M${x + 1} ${y + 2.6}q2-3 5-1t5-.6 5 .8 5-1 5 .9 5-.8 5 1 5-.7 5 .6 5-.4 3 .9V${y + 1.2}q0-1.2-1.4-1.2H${x + 2.4}Q${x + 1} ${y} ${x + 1} ${y + 1.2}z" fill="#fff"/>`;
    s += cap(0, 0) + cap(90, 0) + cap(0, 90) + cap(90, 90);
    for (const [r, c] of [[6, 3], [3, 8], [8, 11], [11, 6], [7, 12], [12, 8], [2, 6], [8, 2]]) s += flake(c * 10 + 5, r * 10 + 5, 0.55, 0.35);
  }
  if (theme === 'garden') for (const [x, y, c] of [[64, 4, '#FF7A9A'], [86, 146, '#FFB84D'], [4, 86, '#B57BFF'], [146, 64, '#FF7A9A']]) s += flower(x, y, c);
  s += `<rect x=".5" y=".5" width="149" height="149" rx="5" fill="none" stroke="${T.frame}" stroke-width="1"/>`;
  const defs = '<defs><linearGradient id="ldGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient></defs>';
  return `<svg class="ludosvg" viewBox="0 0 150 150" aria-hidden="true">${defs}${s}</svg>`;
}
