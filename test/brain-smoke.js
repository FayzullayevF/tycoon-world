// 2048 va Sudoku: server yurishlarni tekshiradi, klient bilan bir xil natija, ortga qaytarish/bolg'a, maslahat, xato, reyting, do'kon
import { spawn } from 'node:child_process';
import WebSocket from 'ws';
import { Game2048 } from '../public/js/g2048core.js';
import { makePuzzle, countSolutions } from '../public/js/sudokucore.js';

const PORT = 3993;
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: String(PORT), DEV_MODE: '1', ADMIN_USERNAMES: 'bradm', SOLO_OFFLINE_MS: '1500', BOT_TOKEN: '', DATABASE_URL: process.env.TEST_DB || '' }, stdio: ['ignore', 'pipe', 'pipe'] });
srv.stderr.on('data', (d) => process.stderr.write('[srv] ' + d));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const assert = (c, m) => { if (!c) { srv.kill(); console.error('FAIL: ' + m); process.exit(1); } };
function client(name) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://localhost:${PORT}/ws?dev=${name}`);
    const c = { ws, msgs: [], last: {} };
    ws.on('message', (b) => { const m = JSON.parse(b); c.msgs.push(m); c.last[m.t] = m; });
    ws.on('open', () => resolve(c)); ws.on('error', reject);
    c.send = (m) => ws.send(JSON.stringify(m));
  });
}
async function waitFor(fn, ms = 8000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await sleep(10); } return false; }
async function req(c, m, t) { const n = c.msgs.length; c.send(m); await waitFor(() => c.msgs.slice(n).some((x) => x.t === t)); return c.msgs.slice(n).find((x) => x.t === t); }

(async () => {
  // jumboq yagona yechimli
  for (const lv of ['easy', 'medium', 'hard', 'expert']) {
    const t0 = Date.now();
    const { puzzle, solution } = makePuzzle(lv, 1000 + lv.length);
    assert(countSolutions(puzzle.slice(), 2) === 1 && solution.every((v) => v >= 1 && v <= 9), 'yagona yechim ' + lv);
    assert(Date.now() - t0 < 3000, 'tez yaratiladi ' + lv);
  }

  await sleep(1200);
  const a = await client('BrainA');
  await waitFor(() => a.last.me);
  const adm = await client('BrAdm'); await waitFor(() => adm.last.me);
  adm.send({ t: 'admin', op: 'diamonds', id: 'dev_braina', n: 1000 });
  assert(a.last.hello.party.g2048.skins.length === 8 && a.last.hello.party.sudoku.skins.length === 8, 'katalog');

  // ---- 2048 ----
  let st = (await req(a, { t: 'tfStart', mode: 'classic' }, 'tfState')).state;
  assert(st.n === 4 && st.cells.filter(Boolean).length === 2 && st.undos === 3 && st.hammers === 1, '2048 boshlanishi');
  const local = Game2048.from(st);
  let seq = 0, moved = 0;
  const dirs = ['left', 'up', 'right', 'down'];
  for (let k = 0; k < 60 && local.phase === 'play'; k++) {
    const d = dirs[k % 4];
    const r = local.move(d);
    if (!r.moved) continue;
    moved++;
    a.send({ t: 'tfMove', dir: d, seq: ++seq });
  }
  await waitFor(() => a.msgs.some((m) => m.t === 'tfState' && m.seq === seq));
  const srvSt = a.msgs.filter((m) => m.t === 'tfState' && m.seq === seq).pop().state;
  assert(srvSt.score === local.score && JSON.stringify(srvSt.cells) === JSON.stringify(local.cells), 'klient va server bir xil hisobladi');
  assert(moved > 5, 'yurishlar bo\'ldi');
  let u = (await req(a, { t: 'tfUndo', seq: ++seq }, 'tfState'));
  assert(u.res?.undo && u.state.undos === 2 && u.state.moves === srvSt.moves - 1, 'ortga qaytarish');
  const ti = u.state.cells.findIndex(Boolean);
  const h = await req(a, { t: 'tfHammer', i: ti, seq: ++seq }, 'tfState');
  assert(h.res?.hammer === ti && h.state.hammers === 0 && !h.state.cells[ti], "bolg'a");
  const h2 = await req(a, { t: 'tfHammer', i: h.state.cells.findIndex(Boolean), seq: ++seq }, 'tfState');
  assert(h2.res?.err === 'tf_no_hammer', "bolg'a tugadi");
  const ov = await req(a, { t: 'tfEnd' }, 'tfOver');
  assert(ov.rewards.score === h2.state.score && ov.rewards.mode === 'classic', '2048 tugadi');
  await waitFor(() => a.last.me?.me?.g2048?.games === 1);
  assert(a.last.me.me.g2048.best === ov.rewards.score, '2048 rekordi');
  // do'kon
  let ver = a.msgs.length;
  a.send({ t: 'tfBuy', kind: 'skin', id: 'candy' });
  await waitFor(() => a.msgs.slice(ver).some((m) => m.t === 'tfBought' || m.t === 'error'));
  assert(a.msgs.slice(ver).some((m) => m.t === 'tfBought'), 'plitka sotib olindi');
  await waitFor(() => a.last.me.me.g2048.skin === 'candy');
  ver = a.msgs.length;
  a.send({ t: 'tfUse', kind: 'skin', id: 'gold' });
  await waitFor(() => a.msgs.slice(ver).some((m) => m.t === 'error'));
  assert(a.msgs.slice(ver).some((m) => m.t === 'error' && m.code === 'need_vip'), 'VIP plitka faqat VIP');

  // ---- Sudoku ----
  let s = (await req(a, { t: 'sdStart', level: 'easy' }, 'sdState')).state;
  assert(s.level === 'easy' && s.given.filter(Boolean).length === 40 && s.hints === 3 && s.lives === 3 && s.sol === undefined, 'sudoku boshlanishi (yechim yuborilmaydi)');
  const empty = s.cur.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  // maslahat bilan bitta katakni ochamiz — to'g'ri raqamni bilib olamiz
  const hr = await req(a, { t: 'sdHint', i: empty[0], seq: 1 }, 'sdState');
  assert(hr.res?.hint && hr.state.cur[empty[0]] && hr.state.hints === 2, 'maslahat');
  // ataylab xato: boshqa katakka mavjud bo'lmagan raqam (shu qatorda bor raqam)
  const i2 = empty[1], row = Math.floor(i2 / 9);
  const rowVals = hr.state.cur.slice(row * 9, row * 9 + 9).filter(Boolean);
  const w = await req(a, { t: 'sdPlace', i: i2, v: rowVals[0], seq: 2 }, 'sdState');
  assert(w.res?.wrong && w.state.mistakes === 1 && w.state.bad[i2] === rowVals[0], 'xato hisoblanadi');
  const er = await req(a, { t: 'sdErase', i: i2, seq: 3 }, 'sdState');
  assert(er.state.bad[i2] === undefined, "xatoni o'chirish");
  // hammasini maslahatsiz yechib bo'lmaydi (yechim yo'q) — 2 ta xato qilib o'yinni tugatamiz
  await req(a, { t: 'sdPlace', i: i2, v: rowVals[0], seq: 4 }, 'sdState');
  const lose = await req(a, { t: 'sdPlace', i: i2, v: rowVals[0], seq: 5 }, 'sdState');
  assert(lose.state.phase === 'over' && lose.state.mistakes === 3, '3 xato — imkon tugadi');
  const noLife = a.msgs.length; a.send({ t: 'sdLife', seq: 6 });
  await waitFor(() => a.msgs.slice(noLife).some((m) => m.t === 'error'));
  assert(a.msgs.slice(noLife).some((m) => m.code === 'sd_no_life'), "zaxirada imkon yo'q");
  ver = a.msgs.length;
  a.send({ t: 'sdBuy', kind: 'boost', id: 'life3' });
  await waitFor(() => a.last.me?.me?.sudoku?.inv?.life === 3);
  const lf = await req(a, { t: 'sdLife', seq: 7 }, 'sdState');
  assert(lf.res?.life && lf.state.phase === 'play' && lf.state.lives === 4, 'imkon bilan davom');
  const so = await req(a, { t: 'sdEnd' }, 'sdOver');
  assert(so.rewards.won === false && so.rewards.diamonds === 0, 'sudoku tugadi (yutqazish)');
  await waitFor(() => a.last.me?.me?.sudoku?.games === 1);

  // admin tarixida ikkala o'yin bor
  const g = await req(adm, { t: 'admin', op: 'games' }, 'admin');
  assert(g.history.some((x) => x.game === 'g2048') && g.history.some((x) => x.game === 'sudoku'), 'admin tarixi');
  // ilovani yopib ketgan o'yinchining yakka o'yini avtomatik yakunlanadi (admin "hozir o'ynayapti"da qolib ketmaydi)
  const c = await client('BrainC'); await waitFor(() => c.last.me);
  await req(c, { t: 'sdStart', level: 'easy' }, 'sdState');
  let live = (await req(adm, { t: 'admin', op: 'games' }, 'admin')).live;
  assert(live.some((x) => x.game === 'sudoku' && x.players[0].id === 'dev_brainc'), "o'yin ko'rinadi");
  c.ws.close();
  await sleep(2600);
  live = (await req(adm, { t: 'admin', op: 'games' }, 'admin')).live;
  assert(!live.some((x) => x.players[0].id === 'dev_brainc'), "oflayn o'yin yakunlandi");
  console.log(`brain-smoke OK: 2048 ${moved} yurish, ochko ${ov.rewards.score}; sudoku xato/imkon/maslahat ishladi; oflayn o'yin avto-yakun`); 
  srv.kill(); process.exit(0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
