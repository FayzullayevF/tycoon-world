// Haqiqiy o'yin kartasi — SVG. Rasmli kartalar (Valet, Dama, Qirol) haqiqiy kolodadagidek:
// diagonal bo'lingan ikki boshli figura, toj, sochi, yoqa, naqshli to'n, qo'lida qilich / gul / nayza.
// 6 uslub: standart (classic, blue) · o'rta (elegant, four) · VIP (frost, royal).
// Har karta bir marta chiziladi va keshlanadi.

const SUITP = {
  0: 'M12 1.6C9 6.2 2.8 9.3 2.8 14.1c0 2.9 2.3 4.8 4.8 4.8 1.7 0 3-.7 3.7-1.9-.3 2.1-1.2 3.8-2.8 5.3h7c-1.6-1.5-2.5-3.2-2.8-5.3.7 1.2 2 1.9 3.7 1.9 2.5 0 4.8-1.9 4.8-4.8 0-4.8-6.2-7.9-9.2-12.5z',
  1: 'M12 21.6s-7.8-4.8-9.9-9.5C.7 8.6 2.9 4.8 6.6 4.8c2.2 0 3.8 1.3 5.4 3.5C13.6 6.1 15.2 4.8 17.4 4.8c3.7 0 5.9 3.8 4.5 7.3-2.1 4.7-9.9 9.5-9.9 9.5z',
  2: 'M12 1.4 20.6 12 12 22.6 3.4 12z',
  3: 'M12 2.2a4.4 4.4 0 0 0-4.1 6A4.4 4.4 0 1 0 9.5 16.6c.7 0 1.3-.2 1.9-.4-.3 2.3-1.2 4.2-2.9 5.7h7c-1.7-1.5-2.6-3.4-2.9-5.7.6.2 1.2.4 1.9.4a4.4 4.4 0 1 0 1.6-8.3A4.4 4.4 0 0 0 12 2.2z',
};

// Ranglar: red/black — mastlar; four — 4 rangli koloda (♦ ko'k, ♣ yashil)
const STYLES = {
  classic: { tier: 'std', bg: '#FFFFFF', edge: '#B9BFCB', suit: ['#121722', '#D0102B', '#D0102B', '#121722'], pal: { r: '#C8102E', b: '#1F4FA8', y: '#F2C230', k: '#111', skin: '#F7D6B6', hair: '#E3A92B', frame: '#FFFDF7' }, font: 'Georgia,serif' },
  blue: { tier: 'std', bg: '#FFFFFF', edge: '#9DB4D8', inner: '#1F4FA8', suit: ['#0F1C3A', '#C8102E', '#C8102E', '#0F1C3A'], pal: { r: '#B3122E', b: '#163C8C', y: '#E9B92C', k: '#0B1530', skin: '#F5D2B0', hair: '#C9892A', frame: '#F4F8FF' }, font: 'Georgia,serif' },
  elegant: { tier: 'med', bg: '#FBF5E6', edge: '#C9A24A', inner: '#C9A24A', suit: ['#0E1A2C', '#A80F2B', '#A80F2B', '#0E1A2C'], pal: { r: '#8E1630', b: '#163A6B', y: '#D9A93A', k: '#1A1208', skin: '#F3D2B0', hair: '#B07A22', frame: '#FFF8E8' }, font: 'Georgia,serif', ornament: true },
  four: { tier: 'med', bg: '#FFFFFF', edge: '#B9BFCB', suit: ['#111111', '#D0102B', '#1565D8', '#13874B'], pal: { r: '#D0102B', b: '#1565D8', y: '#F2C230', k: '#111', skin: '#F7D6B6', hair: '#E3A92B', frame: '#FFFFFF' }, font: 'Arial,Helvetica,sans-serif', jumbo: true },
  frost: { tier: 'vip', bg: 'url(#g_frost)', edge: '#E8C46A', inner: '#E8C46A', suit: ['#0B2148', '#C8102E', '#C8102E', '#0B2148'], pal: { r: '#B3122E', b: '#0E3A7A', y: '#E8C46A', k: '#0B1A33', skin: '#F7DCC4', hair: '#E8C46A', frame: '#F3F8FF' }, font: 'Georgia,serif', frost: true, ornament: true },
  royal: { tier: 'vip', bg: 'url(#g_royal)', edge: '#F5C542', inner: '#F5C542', suit: ['#F5D77A', '#FF4258', '#FF4258', '#F5D77A'], pal: { r: '#C41E3A', b: '#1B3F8F', y: '#F5C542', k: '#2A1A00', skin: '#F5D3B0', hair: '#F5C542', frame: '#1A1020' }, font: 'Georgia,serif', dark: true, ornament: true },
};
export const CARD_STYLES = Object.keys(STYLES);

const pip = (s, x, y, size, color, flip = false, stroke = '') =>
  `<path d="${SUITP[s]}" fill="${color}" ${stroke} transform="translate(${x} ${y})${flip ? ' rotate(180)' : ''} scale(${size / 24}) translate(-12 -12)"/>`;

const L = 18.5, CX = 30, R = 41.5, T = 19.5, B = 66.5;
const PIPS = {
  2: [[CX, T], [CX, B, 1]], 3: [[CX, T], [CX, 43], [CX, B, 1]],
  4: [[L, T], [R, T], [L, B, 1], [R, B, 1]], 5: [[L, T], [R, T], [CX, 43], [L, B, 1], [R, B, 1]],
  6: [[L, T], [R, T], [L, 43], [R, 43], [L, B, 1], [R, B, 1]],
  7: [[L, T], [R, T], [CX, 31], [L, 43], [R, 43], [L, B, 1], [R, B, 1]],
  8: [[L, T], [R, T], [CX, 31], [L, 43], [R, 43], [CX, 55, 1], [L, B, 1], [R, B, 1]],
  9: [[L, T], [R, T], [L, 35.2], [R, 35.2], [CX, 43], [L, 50.8, 1], [R, 50.8, 1], [L, B, 1], [R, B, 1]],
  10: [[L, T], [R, T], [CX, 27.2], [L, 35.2], [R, 35.2], [L, 50.8, 1], [R, 50.8, 1], [CX, 58.8, 1], [L, B, 1], [R, B, 1]],
};

// Rasmli karta figurasi (yuqori yarmi). r: 11 J, 12 Q, 13 K; s: mast
function figure(r, s, st) {
  const p = st.pal;
  const redSuit = s === 1 || s === 2;
  const A = redSuit ? p.r : p.b, Bc = redSuit ? p.b : p.r; // asosiy va ikkinchi rang
  const k = p.k;
  const o = `stroke="${k}" stroke-width=".55" stroke-linejoin="round"`;
  // bosh kiyim
  const hat = r === 13
    ? `<path d="M19.5 16.5l1-6.2 3 3.3 3.5-5.4 3.5 5.4 3-3.3 1 6.2z" fill="${p.y}" ${o}/><rect x="19.3" y="15.8" width="15.4" height="2.6" rx=".6" fill="${A}" ${o}/>
       <circle cx="27" cy="8.6" r="1.1" fill="${p.r}" ${o}/><circle cx="21.2" cy="11" r=".7" fill="${p.b}"/><circle cx="32.8" cy="11" r=".7" fill="${p.b}"/><path d="M22 17.1h10" stroke="${p.y}" stroke-width=".7" stroke-dasharray=".9 .9"/>`
    : r === 12
      ? `<path d="M20.5 17q1.5-8 6.5-8.6 5 .6 6.5 8.6z" fill="${p.y}" ${o}/><path d="M21.5 14.5h11" stroke="${A}" stroke-width="1.6"/><circle cx="27" cy="9.4" r="1.2" fill="${p.r}" ${o}/>
         <circle cx="23.3" cy="12.2" r=".6" fill="#fff"/><circle cx="30.7" cy="12.2" r=".6" fill="#fff"/><path d="M19.8 17.3q7.2-2.6 14.4 0" fill="none" stroke="${k}" stroke-width=".5"/>`
      : `<path d="M19.6 17.4q.6-6.6 7.4-7.2 6.8.6 7.4 7.2z" fill="${A}" ${o}/><path d="M19.6 17.4h14.8v1.8H19.6z" fill="${p.y}" ${o}/>
         <path d="M33.2 12.6q5.6-4.4 8.4.4-3.4-1.2-5.6 1.4z" fill="${Bc}" ${o}/><path d="M34 13.6q4-1.8 6.6-.4" stroke="${p.y}" stroke-width=".5" fill="none"/>`;
  // soch
  const hair = r === 12
    ? `<path d="M21.2 18.2q-2.6 7.4.6 12.4l2-1.2q-1.8-5 .2-10.4zM32.8 18.2q2.6 7.4-.6 12.4l-2-1.2q1.8-5-.2-10.4z" fill="${p.hair}" ${o}/>`
    : r === 13
      ? `<path d="M21.6 18.6q-1.6 4.6-.2 9l1.8-.4q-.8-4.6.4-8.4zM32.4 18.6q1.6 4.6.2 9l-1.8-.4q.8-4.6-.4-8.4z" fill="#F1F1F1" ${o}/>`
      : `<path d="M21.6 19q-2 5 0 9.4l1.6-.6q-1.2-4.4.4-8.6zM32.4 19q2 5 0 9.4l-1.6-.6q1.2-4.4-.4-8.6z" fill="${p.hair}" ${o}/>`;
  const face = `<path d="M22.4 19.4q0-1.4 4.6-1.4t4.6 1.4v5q0 5-4.6 5.4-4.6-.4-4.6-5.4z" fill="${p.skin}" ${o}/>
    <path d="M24.2 22.3q.9-.6 1.7 0M28.1 22.3q.9-.6 1.7 0" stroke="${k}" stroke-width=".55" fill="none"/>
    <circle cx="25" cy="23.1" r=".45" fill="${k}"/><circle cx="29" cy="23.1" r=".45" fill="${k}"/>
    <path d="M27 23.4v2.4l-.8.4" stroke="${k}" stroke-width=".45" fill="none"/><path d="M25.6 27q1.4.8 2.8 0" stroke="${p.r}" stroke-width=".7" fill="none"/>
    <circle cx="24.4" cy="25.4" r=".8" fill="#F0A090" opacity=".55"/><circle cx="29.6" cy="25.4" r=".8" fill="#F0A090" opacity=".55"/>`;
  const beard = r === 13 ? `<path d="M23 26.2q4 6.6 8 0q-.6 4.4-4 5.4-3.4-1-4-5.4z" fill="#F1F1F1" ${o}/><path d="M25 27.6q2 1.4 4 0" stroke="#BDBDBD" stroke-width=".4" fill="none"/>` : '';
  // yoqa va to'n
  const ruff = `<path d="M20 30.6q7-3.6 14 0-1 2.4-7 2.6-6-.2-7-2.6z" fill="#fff" ${o}/><path d="M21.4 31.2l.4 1.2M23.6 31.8l.2 1.2M26 32.1v1.1M28.4 32l-.2 1.2M30.8 31.7l-.4 1.2M32.8 31.1l-.6 1.1" stroke="${k}" stroke-width=".35"/>`;
  const robe = `<path d="M11 50V36.8q2.2-4.6 9.6-5.6 3 3.6 7 3.6t7-3.6q7.4 1 9.4 5.6V50z" fill="${A}" ${o}/>
    <path d="M23.4 33.4 27 50l3.6-16.6q-1.8 1.4-3.6 1.4t-3.6-1.4z" fill="${p.y}" ${o}/>
    <path d="M24.9 38l2.1 2.2 2.1-2.2-2.1-2.2zM25.3 44l1.7 1.8 1.7-1.8-1.7-1.8z" fill="${Bc}" ${o}/>
    <path d="M11 41.5q5-1.6 9.6-.8M43.6 41.5q-5-1.6-9.6-.8" stroke="${p.y}" stroke-width="1.6" fill="none"/>
    <path d="M13.5 45.6h4.4M15.7 43.4v4.4M37.3 45.6h4.4M39.5 43.4v4.4" stroke="${p.y}" stroke-width=".8"/>
    <path d="M11 36.8q4.4 1.6 9.6-5.6" fill="none" stroke="${Bc}" stroke-width="1.8"/><path d="M44 36.8q-4.4 1.6-9.4-5.6" fill="none" stroke="${Bc}" stroke-width="1.8"/>`;
  // qo'lidagi narsa
  const item = r === 13
    ? `<path d="M41.8 13.4v26" stroke="#D8DDE6" stroke-width="1.5" ${''}/><path d="M41.8 13.4v26" stroke="${k}" stroke-width=".35"/><path d="M39 36.4h5.6" stroke="${p.y}" stroke-width="1.6" ${o}/><circle cx="41.8" cy="38.6" r=".9" fill="${p.y}" ${o}/>`
    : r === 12
      ? `<path d="M15.6 38q.6-5.4-.6-9" stroke="#2E7D32" stroke-width=".9" fill="none"/><path d="M15.4 33.6q-2-.4-2.6 1 1.8.6 2.6-1z" fill="#2E7D32"/>
         <circle cx="15" cy="27.4" r="2.6" fill="${p.r}" ${o}/><circle cx="15" cy="27.4" r="1" fill="${p.y}"/><path d="M13.2 25.6l3.6 3.6M16.8 25.6l-3.6 3.6" stroke="${p.k}" stroke-width=".25" opacity=".5"/>`
      : `<path d="M42.2 12l-.8 27" stroke="#8A5A2A" stroke-width="1.3" ${''}/><path d="M42.2 8.6l2 3.6h-4z" fill="#D8DDE6" ${o}/><path d="M40.4 14.6q1.8 1 3.6 0" stroke="${p.r}" stroke-width="1"/>`;
  return `${robe}${ruff}${hair}${face}${beard}${hat}${item}${pip(s, 15.4, 14.2, 5.8, st.suit[s])}`;
}

function court(c, st) {
  // ramka 11..49 × 9..77; diagonal bo'linish (11,48)→(49,38), markaz (30,43)
  const half = figure(c.r, c.s, st);
  const clip = `cl${c.r}${c.s}${st.dark ? 'd' : ''}`;
  return `<clipPath id="${clip}"><path d="M11 9h38v29L11 48z"/></clipPath>
    <rect x="11" y="9" width="38" height="68" rx="1.6" fill="${st.pal.frame}" stroke="${st.inner || '#8A8F99'}" stroke-width=".8"/>
    <g clip-path="url(#${clip})">${half}</g><g transform="rotate(180 30 43)" clip-path="url(#${clip})">${half}</g>
    <path d="M11 48 49 38" stroke="${st.inner || '#8A8F99'}" stroke-width=".7"/>`;
}

function deco(st) {
  if (st.frost) {
    const f = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#8EC2F2" stroke-width="1" stroke-linecap="round" opacity=".75"><path d="M0-5v10M-4.3-2.5l8.6 5M-4.3 2.5l8.6-5M-1.4-4.2 0-3 1.4-4.2M-1.4 4.2 0 3 1.4 4.2"/></g>`;
    return f(52.5, 8, .6) + f(7.5, 78, .6) + f(52, 78.5, .4);
  }
  if (st.ornament) {
    const c = st.inner;
    return `<path d="M5 5q3 0 3 3M55 5q-3 0-3 3M5 81q3 0 3-3M55 81q-3 0-3-3" stroke="${c}" stroke-width=".7" fill="none"/>`;
  }
  return '';
}

const RANKS = {
  lat: { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' },
  cyr: { 11: 'В', 12: 'Д', 13: 'К', 14: 'Т' },
};
const cache = new Map();
// c: {r,s}; style: CARD_STYLES; letters: 'lat' | 'cyr'
export function cardSvg(c, style = 'classic', letters = 'lat') {
  const key = `${c.r}-${c.s}-${style}-${letters}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const st = STYLES[style] || STYLES.classic;
  const col = st.suit[c.s];
  const rank = RANKS[letters]?.[c.r] || String(c.r);
  const big = st.jumbo;
  const fs = big ? (rank.length > 1 ? 12 : 15) : rank.length > 1 ? 9.6 : 12;
  const idx = (flip) => `<g ${flip ? 'transform="rotate(180 30 43)"' : ''}>
    <text x="${big ? 9 : 7}" y="${big ? 16 : 13.8}" text-anchor="middle" font-family="${st.font}" font-weight="700" font-size="${fs}" fill="${col}" ${rank.length > 1 ? 'letter-spacing="-.9"' : ''}>${rank}</text>
    ${pip(c.s, big ? 9 : 7, big ? 24.5 : 20.6, big ? 9.5 : 7.4, col)}</g>`;
  let body;
  if (c.r >= 11 && c.r <= 13) body = court(c, st);
  else if (c.r === 14) {
    const ring = st.ornament ? `<circle cx="30" cy="43" r="16" fill="none" stroke="${st.inner}" stroke-width=".8"/><circle cx="30" cy="43" r="18.2" fill="none" stroke="${st.inner}" stroke-width=".45" stroke-dasharray="1.2 1.4"/>` : '';
    const sz = c.s === 0 ? 32 : 27;
    body = ring + pip(c.s, 30, 43, sz, col, false, st.dark ? `stroke="#F5C542" stroke-width=".6"` : c.s === 0 && !st.dark ? 'stroke="#000" stroke-width=".2"' : '');
  } else body = (PIPS[c.r] || []).map(([x, y, f]) => pip(c.s, x, y, big ? 11.5 : 10.6, col, !!f)).join('');
  const defs = st.frost
    ? `<defs><linearGradient id="g_frost" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#F1F7FF"/><stop offset="1" stop-color="#DCEBFF"/></linearGradient></defs>`
    : st.dark ? `<defs><radialGradient id="g_royal" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#2A1838"/><stop offset="1" stop-color="#0E0814"/></radialGradient></defs>` : '';
  const inner = st.inner ? `<rect x="2.7" y="2.7" width="54.6" height="80.6" rx="4" fill="none" stroke="${st.inner}" stroke-width="${st.dark ? 1 : .7}"/>` : '';
  const gloss = `<path d="M1 6Q1 1 6 1h48q5 0 5 5v10Q30 24 1 14z" fill="#fff" opacity="${st.dark ? .06 : .18}"/>`;
  const svg = `<svg viewBox="0 0 60 86" class="csvg" aria-hidden="true" shape-rendering="geometricPrecision" text-rendering="geometricPrecision">${defs}
    <rect x=".5" y=".5" width="59" height="85" rx="5.5" fill="${st.bg}" stroke="${st.edge}" stroke-width="${st.inner ? 1.2 : .8}"/>${inner}${deco(st)}
    ${body}${idx(false)}${idx(true)}${gloss}</svg>`;
  cache.set(key, svg);
  return svg;
}
