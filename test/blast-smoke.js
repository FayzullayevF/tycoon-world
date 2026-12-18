// Blok Master: server yurishlarni tekshiradi, qutqaruv, o'yin tugashi, rekord va reyting, do'kon
import { spawn } from 'node:child_process';
import WebSocket from 'ws';
import { shapeById, fits, N } from '../public/js/blastcore.js';

const PORT = 3995;
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: String(PORT), DEV_MODE: '1', ADMIN_USERNAMES: 'bladm', BOT_TOKEN: '', DATABASE_URL: process.env.TEST_DB || '' }, stdio: ['ignore', 'pipe', 'pipe'] });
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
async function waitFor(fn, ms = 8000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await sleep(20); } return false; }

(async () => {
  await sleep(1200);
  const a = await client('BlastA');
  await waitFor(() => a.last.me);
  assert(a.last.hello.party.blast.skins.length === 7, 'katalog');
  a.send({ t: 'blStart' });
  assert(await waitFor(() => a.last.blState?.state), 'start');
  let st = a.last.blState.state;
  assert(st.pieces.filter(Boolean).length === 3 && st.rescues === 3 && st.score === 0, 'boshlang\'ich holat');
  // noto'g'ri yurish rad etiladi
  const n0 = a.msgs.length;
  a.send({ t: 'blPlace', i: 0, r: 7, c: 7 + 5 });
  await waitFor(() => a.msgs.slice(n0).some((m) => m.t === 'error'));
  assert(a.msgs.slice(n0).some((m) => m.t === 'error' && m.code === 'bl_nofit'), 'joy yo\'q — rad');
  // o'ynaymiz: tasodifiy to'g'ri yurishlar, qutqaruvlarni ishlatamiz
  let rescued = 0, moves = 0;
  for (let k = 0; k < 400; k++) {
    st = a.last.blState.state;
    if (st.phase === 'over') break;
    if (st.phase === 'stuck') {
      const before = a.msgs.length;
      a.send({ t: 'blRescue' }); rescued++;
      await waitFor(() => a.msgs.slice(before).some((m) => m.t === 'blState'));
      const s2 = a.last.blState.state;
      assert(s2.pieces.filter(Boolean).every((p) => p.id === 'o1'), 'qutqaruv: 1 katakli shakllar');
      continue;
    }
    const opts = [];
    st.pieces.forEach((p, i) => { if (!p) return; const sh = shapeById(p.id); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(st.board, sh.cells, r, c)) opts.push([i, r, c]); });
    assert(opts.length, 'play holatida yurish bor');
    const [i, r, c] = opts[Math.floor(Math.random() * opts.length)];
    const before = a.msgs.length;
    a.send({ t: 'blPlace', i, r, c }); moves++;
    await waitFor(() => a.msgs.slice(before).some((m) => m.t === 'blState'));
    const res = a.last.blState.res;
    assert(res?.ok, 'yurish qabul qilindi ' + JSON.stringify(res));
  }
  assert(await waitFor(() => a.last.blOver), 'o\'yin tugadi');
  assert(rescued === 3, 'uchala qutqaruv ishlatildi: ' + rescued);
  const o = a.last.blOver.rewards;
  await waitFor(() => a.last.me.me.blast.games === 1);
  assert(a.last.me.me.blast.best === o.score && o.record, 'rekord saqlandi');
  // reyting sahifasi
  a.send({ t: 'top', game: 'blast' });
  await waitFor(() => a.last.top?.game === 'blast');
  assert(a.last.top.list[0]?.grating === o.score && a.last.top.myRank === 1, 'reyting: eng yaxshi natija');
  // do'kon va VIP qutqaruvi
  const adm = await client('BlAdm');
  await waitFor(() => adm.last.me);
  adm.send({ t: 'admin', op: 'diamonds', id: a.last.me.me.id, n: 500 });
  adm.send({ t: 'admin', op: 'vip', id: a.last.me.me.id, days: 3 });
  await waitFor(() => a.last.me.me.diamonds >= 500 && a.last.me.me.vip);
  a.send({ t: 'blBuy', kind: 'boost', id: 'res3' });
  await waitFor(() => a.last.me.me.blast.inv.rescue === 3);
  a.send({ t: 'blBuy', kind: 'skin', id: 'candy' });
  await waitFor(() => a.last.me.me.blast.skin === 'candy');
  a.send({ t: 'blUse', id: 'gold' }); // VIP bor
  await waitFor(() => a.last.me.me.blast.skin === 'gold');
  const sBefore = a.msgs.length;
  a.send({ t: 'blStart' });
  await waitFor(() => a.msgs.slice(sBefore).some((m) => m.t === 'blState'));
  assert(a.last.blState.state.rescues === 5, 'VIP +1 va zaxiradan +1 = 5 qutqaruv: ' + a.last.blState.state.rescues);
  await waitFor(() => a.last.me.me.blast.inv.rescue === 2);
  console.log('blast-smoke OK:', moves, 'yurish, ochko', o.score, 'olmos', o.diamonds);
  srv.kill(); process.exit(0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
