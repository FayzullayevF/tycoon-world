// Turnir setkasi rasmi (PNG): guruh bosqichi → pley-off raundlari → chempion.
// SVG chiziladi va @resvg/resvg-js bilan PNG ga aylantiriladi (shriftlar server/fonts ichida).
import { Resvg } from '@resvg/resvg-js';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const FONT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fonts');
const FONTS = fs.existsSync(FONT_DIR) ? fs.readdirSync(FONT_DIR).filter((f) => f.endsWith('.ttf')).map((f) => path.join(FONT_DIR, f)) : [];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// shriftda yo'q belgilar (emoji va h.k.) olib tashlanadi
export function cleanName(s, max = 18) {
  let t = String(s || '').normalize('NFC').replace(/[^\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{N}\s.,'’`_\-!?()#@&+:]/gu, '').replace(/\s+/g, ' ').trim();
  if (!t) t = 'Player';
  return t.length > max ? t.slice(0, max - 1) + '…' : t;
}

const C = {
  bg1: '#0E1222', bg2: '#151B33', box: '#1A2140', boxLine: '#2C3660', text: '#E9EDF8', muted: '#7F8AAE', dim: '#4E587A',
  win: '#2BC48A', winBg: '#17382E', gold: '#F5B942', live: '#F5B942', line: '#3A4572', lose: '#8A93B2',
};

const nextPow2 = (k) => { let p = 1; while (p < k) p *= 2; return p; };
function seedOrder(size) {
  let order = [1];
  while (order.length < size) { const m = order.length * 2 + 1; order = order.flatMap((s) => [s, m - s]); }
  return order;
}

// model: { title, subtitle, labels: {group, groupStage, champion, live, winnerOf}, groups: [{name, players:[{name}], winner:{name}|null|undefined, live}],
//          rounds: [{ label, matches: [{ a, b, winner, live }] }]  — a/b/winner: {name}|null|undefined }
export function bracketSvg(m) {
  const k = m.groups.length;
  const P = nextPow2(Math.max(2, k));
  const R = Math.log2(P);
  const order = seedOrder(P);
  const leaves = order.map((s) => (s - 1 < k ? s - 1 : null)); // bracket tartibidagi guruhlar

  const PAD = 36, TOP = 150, ROW = 24, HEAD = 30, GAP = 16;
  const COL0 = 300, COLW = 236, SLOTW = 196, SLOTH = 58, CHAMPW = 220;
  // 1-ustun: guruhlar (bracket tartibida)
  let y = TOP;
  const leafY = [];
  let body = '';
  for (const gi of leaves) {
    if (gi == null) {
      const h = 34;
      body += `<rect x="${PAD}" y="${y}" width="${COL0 - 24}" height="${h}" rx="10" fill="${C.bg2}" stroke="${C.boxLine}" stroke-dasharray="4 4"/><text x="${PAD + 14}" y="${y + 22}" class="m" fill="${C.dim}">—</text>`;
      leafY.push(y + h / 2); y += h + GAP; continue;
    }
    const g = m.groups[gi];
    const h = HEAD + g.players.length * ROW + 10;
    const border = g.live ? C.live : C.boxLine;
    body += `<rect x="${PAD}" y="${y}" width="${COL0 - 24}" height="${h}" rx="12" fill="${C.box}" stroke="${border}" stroke-width="${g.live ? 2 : 1}"/>`;
    body += `<text x="${PAD + 14}" y="${y + 21}" class="h" fill="${C.gold}">${esc(g.name)}</text>`;
    if (g.live) body += `<rect x="${PAD + COL0 - 24 - 64}" y="${y + 8}" width="52" height="18" rx="9" fill="${C.live}"/><text x="${PAD + COL0 - 24 - 38}" y="${y + 21}" text-anchor="middle" class="t" fill="#1A1305">${esc(m.labels.live)}</text>`;
    g.players.forEach((p, i) => {
      const ty = y + HEAD + i * ROW + 16;
      const isWin = g.winner && g.winner.id === p.id;
      const lost = g.winner !== undefined && !isWin;
      if (isWin) body += `<rect x="${PAD + 6}" y="${ty - 16}" width="${COL0 - 36}" height="${ROW - 2}" rx="7" fill="${C.winBg}"/>`;
      body += `<text x="${PAD + 14}" y="${ty}" class="m" fill="${isWin ? C.win : lost ? C.lose : C.text}"${lost ? ' text-decoration="line-through"' : ''}>${esc(cleanName(p.name, 22))}</text>`;
      if (isWin) body += `<path d="M${PAD + COL0 - 48} ${ty - 5} l5 5 l9 -10" stroke="${C.win}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    leafY.push(y + h / 2); y += h + GAP;
  }
  const H = Math.max(y + 30, TOP + 2 * SLOTH + 120);
  const colX = (r) => PAD + COL0 + 24 + r * COLW; // r-raund ustunining chap cheti

  // pley-off: har raundda node'lar markazi — ikki bolasining o'rtasi
  let prevY = leafY, prevRight = (j) => PAD + COL0 - 24;
  const slotName = (p, fallback) => (p ? cleanName(p.name) : p === null ? '—' : fallback);
  for (let r = 0; r < R; r++) {
    const ys = [];
    const rd = m.rounds[r];
    const x = colX(r);
    for (let j = 0; j < prevY.length / 2; j++) {
      const y1 = prevY[2 * j], y2 = prevY[2 * j + 1], cy = (y1 + y2) / 2;
      ys.push(cy);
      const mx = x - 12;
      // ulovchi chiziqlar
      body += `<path d="M${prevRight(2 * j)} ${y1} H${mx} V${y2} M${prevRight(2 * j + 1)} ${y2} H${mx} M${mx} ${cy} H${x}" stroke="${C.line}" stroke-width="2" fill="none"/>`;
      const mt = rd?.matches[j];
      let a, b, win, live;
      if (mt) { a = mt.a; b = mt.b; win = mt.winner; live = mt.live; }
      else if (r > 0 && m.rounds[r - 1]) { a = m.rounds[r - 1].matches[2 * j]?.winner; b = m.rounds[r - 1].matches[2 * j + 1]?.winner; }
      else if (r === 0) {
        const ga = leaves[2 * j] != null ? m.groups[leaves[2 * j]] : null, gb = leaves[2 * j + 1] != null ? m.groups[leaves[2 * j + 1]] : null;
        a = ga ? (ga.winner !== undefined ? ga.winner : { name: m.labels.winnerOf(ga.name), ph: true }) : null;
        b = gb ? (gb.winner !== undefined ? gb.winner : { name: m.labels.winnerOf(gb.name), ph: true }) : null;
      }
      const top = cy - SLOTH / 2;
      body += `<rect x="${x}" y="${top}" width="${SLOTW}" height="${SLOTH}" rx="11" fill="${C.box}" stroke="${live ? C.live : C.boxLine}" stroke-width="${live ? 2 : 1}"/>`;
      body += `<line x1="${x + 8}" y1="${cy}" x2="${x + SLOTW - 8}" y2="${cy}" stroke="${C.boxLine}"/>`;
      [[a, top + 19], [b, top + SLOTH / 2 + 19]].forEach(([p, ty]) => {
        const isWin = win && p && win.id === p.id;
        const lost = win !== undefined && p && !isWin;
        const fill = !p || p.ph ? C.dim : isWin ? C.win : lost ? C.lose : C.text;
        if (isWin) body += `<rect x="${x + 4}" y="${ty - 15}" width="${SLOTW - 8}" height="${SLOTH / 2 - 6}" rx="7" fill="${C.winBg}"/>`;
        body += `<text x="${x + 12}" y="${ty}" class="${p && !p.ph ? 'm' : 's'}" fill="${fill}"${lost ? ' text-decoration="line-through"' : ''}>${esc(slotName(p, '…'))}</text>`;
        if (isWin) body += `<path d="M${x + SLOTW - 24} ${ty - 5} l5 5 l9 -10" stroke="${C.win}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      });
      if (live) body += `<circle cx="${x + SLOTW - 10}" cy="${top + 10}" r="4" fill="${C.live}"/>`;
    }
    prevY = ys;
    prevRight = () => x + SLOTW;
  }
  // chempion
  const cx = colX(R), cy = prevY[0];
  const champ = m.champion;
  body += `<path d="M${prevRight(0)} ${cy} H${cx}" stroke="${C.gold}" stroke-width="2"/>`;
  body += `<rect x="${cx}" y="${cy - 46}" width="${CHAMPW}" height="92" rx="16" fill="url(#gold)" stroke="${C.gold}" stroke-width="2"/>`;
  // kubok
  body += `<g transform="translate(${cx + 30} ${cy - 18})" fill="${C.gold}"><path d="M-14 -14 H14 V0 C14 12 6 18 0 18 C-6 18 -14 12 -14 0 Z"/><rect x="-4" y="18" width="8" height="8"/><rect x="-12" y="26" width="24" height="6" rx="2"/><path d="M-14 -10 C-26 -10 -24 8 -10 8" stroke="${C.gold}" stroke-width="3" fill="none"/><path d="M14 -10 C26 -10 24 8 10 8" stroke="${C.gold}" stroke-width="3" fill="none"/></g>`;
  body += `<text x="${cx + 62}" y="${cy - 14}" class="t" fill="${C.gold}">${esc(m.labels.champion)}</text>`;
  body += `<text x="${cx + 62}" y="${cy + 12}" class="c" fill="${champ ? '#FFFFFF' : C.dim}">${esc(champ ? cleanName(champ.name, 14) : '?')}</text>`;
  const W = cx + CHAMPW + PAD;

  // sarlavhalar
  let heads = `<text x="${PAD}" y="${TOP - 26}" class="k" fill="${C.muted}">${esc(m.labels.groupStage)}</text>`;
  for (let r = 0; r < R; r++) heads += `<text x="${colX(r)}" y="${TOP - 26}" class="k" fill="${C.muted}">${esc(m.rounds[r]?.label || m.roundLabel(P / 2 ** r))}</text>`;
  heads += `<text x="${cx}" y="${TOP - 26}" class="k" fill="${C.gold}">${esc(m.labels.champion)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bg1}"/><stop offset="1" stop-color="#1B1236"/></linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2C0E"/><stop offset="1" stop-color="#221A08"/></linearGradient>
  <style>text{font-family:Inter}.h{font-size:15px;font-weight:900}.m{font-size:14.5px;font-weight:700}.s{font-size:13px;font-weight:500}.t{font-size:12px;font-weight:900;letter-spacing:.5px}.k{font-size:13px;font-weight:900;letter-spacing:1.5px}.c{font-size:20px;font-weight:900}.T{font-size:30px;font-weight:900}.S{font-size:15px;font-weight:500}</style></defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <text x="${PAD}" y="50" class="T" fill="#FFFFFF">${esc(m.title)}</text>
  <text x="${PAD}" y="76" class="S" fill="${C.muted}">${esc(m.subtitle)}</text>
  <line x1="${PAD}" y1="${TOP - 52}" x2="${W - PAD}" y2="${TOP - 52}" stroke="${C.boxLine}"/>
  ${heads}${body}</svg>`;
}

export function renderPng(svg) {
  const r = new Resvg(svg, { font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Inter' }, fitTo: { mode: 'original' } });
  return r.render().asPng();
}
