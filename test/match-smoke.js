// Animal Match: yo'l tekshiruvi (to'g'ri/1 burilish), bosqich o'tishi, maslahat, aralashtirish, pauza, reyting, do'kon
import { spawn } from 'node:child_process';
import WebSocket from 'ws';
import { findAnyPair, findPath } from '../public/js/matchcore.js';

const PORT = 3994;
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: String(PORT), DEV_MODE: '1', ADMIN_USERNAMES: 'mtadm', BOT_TOKEN: '', DATABASE_URL: process.env.TEST_DB || '' }, stdio: ['ignore', 'pipe', 'pipe'] });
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
async function waitFor(fn, ms = 8000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await sleep(15); } return false; }
async function req(c, m, t = 'mtState') { const n = c.msgs.length; c.send(m); await waitFor(() => c.msgs.slice(n).some((x) => x.t === t)); return c.last[t]; }

(async () => {
  // yo'l qoidasi: 2 burilish kerak bo'lsa — yo'q, 1 burilish — bor
  const b = [[1, 2, 1], [3, 3, 2]];
  assert(findPath(b, [0, 0], [0, 2])?.length === 4, 'chetdagilar tashqaridan ulanadi');
  assert(findPath([[9, 0, 0, 0, 9], [9, 1, 2, 1, 9], [9, 9, 9, 9, 9]], [1, 1], [1, 3])?.length === 4, 'ichkarida bo\'sh qator orqali 2 burilish (rasmdagi holat)');
  assert(findPath([[9, 9, 9, 9, 9], [9, 1, 2, 0, 9], [9, 3, 0, 1, 9], [9, 9, 9, 9, 9]], [1, 1], [2, 3]) === null, '3 burilish — yo\'q');
  assert(findPath([[1, 0], [2, 1]], [0, 0], [1, 1])?.length === 3, '1 burilish');
  assert(findPath([[1, 2], [3, 4], [5, 1]], [0, 0], [2, 1]) === null, '3 burilish — yo\'q');
  assert(findPath([[1], [2], [1]], [0, 0], [2, 0])?.length === 4 && findPath([[1, 2], [3, 1]], [0, 0], [1, 1]) === null, 'chetdan aylanib');
  assert(findPath([[9, 9, 9, 9], [9, 1, 2, 9], [9, 3, 1, 9], [9, 9, 9, 9]], [1, 1], [2, 2]) === null, 'ichkarida to\'siq');
  assert(findPath([[1, 3], [2, 1]], [0, 0], [1, 1]) === null, 'ikki burchak ham band');

  await sleep(1200);
  const a = await client('MatchA');
  await waitFor(() => a.last.me);
  assert(a.last.hello.party.match.sets.length === 6, 'katalog');
  let st = (await req(a, { t: 'mtStart' })).state;
  assert(st.level === 1 && st.hints === 3 && st.shuffles === 3 && st.board.flat().filter(Boolean).length === 48, 'boshlang\'ich holat');
  // noto'g'ri juftlik
  const kinds = st.board.flat();
  const r0 = await req(a, { t: 'mtPick', a: [0, 0], b: [0, 0] });
  assert(r0.res?.err, 'bir xil katak rad');
  // maslahat
  const h = await req(a, { t: 'mtHint' });
  assert(h.res?.hint?.length === 2 && h.state.hints === 2, 'maslahat');
  // pauza vaqtni to'xtatadi
  const p1 = (await req(a, { t: 'mtPause' })).state;
  await sleep(600);
  const p2 = (await req(a, { t: 'mtPause' })).state;
  assert(p1.phase === 'paused' && p1.timeLeft === p2.timeLeft, 'pauza');
  await req(a, { t: 'mtResume' });
  // 1-bosqichni tozalaymiz
  for (let k = 0; k < 40; k++) {
    st = a.last.mtState.state;
    if (st.level > 1) break;
    const p = findAnyPair(st.board);
    assert(p, 'juftlik bor (avto aralashtirish)');
    const r = await req(a, { t: 'mtPick', a: p[0], b: p[1], seq: k + 1 });
    assert(r.res?.ok && r.seq === k + 1, 'juftlik qabul (seq qaytadi) ' + JSON.stringify(r.res));
  }
  st = a.last.mtState.state;
  assert(st.level === 2 && st.grav === 'down' && st.score > 240, '2-bosqich: ' + st.level + ' ' + st.score);
  // aralashtirish
  const sh = await req(a, { t: 'mtShuffle' });
  assert(sh.res?.shuffled && sh.state.shuffles === 2, 'aralashtirish');
  // tugatish
  await req(a, { t: 'mtEnd' }, 'mtOver');
  const o = a.last.mtOver.rewards;
  assert(o.level === 2 && o.diamonds === 2 && o.record, 'mukofot: ' + JSON.stringify(o));
  await waitFor(() => a.last.me.me.match.best === o.score);
  const top = await req(a, { t: 'top', game: 'match' }, 'top');
  assert(top.game === 'match' && top.list[0].grating === o.score && top.myRank === 1, 'reyting');
  // do'kon: zaxiradagi maslahat o'yinda ishlatiladi
  const adm = await client('MtAdm');
  await waitFor(() => adm.last.me);
  adm.send({ t: 'admin', op: 'diamonds', id: a.last.me.me.id, n: 1500 });
  await waitFor(() => a.last.me.me.diamonds >= 1500);
  a.send({ t: 'mtBuy', kind: 'boost', id: 'hint5' });
  await waitFor(() => a.last.me.me.match.inv.hint === 5);
  a.send({ t: 'mtBuy', kind: 'set', id: 'sea' });
  await waitFor(() => a.last.me.me.match.set === 'sea');
  a.send({ t: 'mtBuy', kind: 'set', id: 'xmas' });
  await waitFor(() => a.last.error?.code === 'no_gems');
  await req(a, { t: 'mtStart' });
  for (let k = 0; k < 3; k++) await req(a, { t: 'mtHint' });
  const h4 = await req(a, { t: 'mtHint' });
  assert(h4.res?.hint && h4.state.hints === 0, '4-maslahat zaxiradan');
  await waitFor(() => a.last.me.me.match.inv.hint === 4);
  assert(a.last.me.me.match.inv.hint === 4, 'zaxira kamaydi');
  void kinds;
  console.log('match-smoke OK: ochko', o.score, 'olmos', o.diamonds);
  srv.kill(); process.exit(0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
