// WebSocket smoke test: server ishga tushadi, 2 o'yinchi xona ochadi, o'ynaydi
import { spawn } from 'node:child_process';
import WebSocket from 'ws';

const PORT = 3999;
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: String(PORT), DEV_MODE: '1', BOT_TOKEN: '', DATABASE_URL: process.env.TEST_DB || '' }, stdio: ['ignore', 'pipe', 'pipe'] });
srv.stderr.on('data', (d) => process.stderr.write('[srv] ' + d));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function client(name) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://localhost:${PORT}/ws?dev=${name}`);
    const c = { ws, name, msgs: [], last: {} };
    ws.on('message', (b) => { const m = JSON.parse(b); c.msgs.push(m); c.last[m.t] = m; });
    ws.on('open', () => resolve(c));
    ws.on('error', reject);
    c.send = (m) => ws.send(JSON.stringify(m));
  });
}
const assert = (cond, msg) => { if (!cond) { srv.kill(); throw new Error('FAIL: ' + msg); } };

try {
  await sleep(800);
  const a = await client('Ali'), b = await client('Vali');
  await sleep(300);
  assert(a.last.hello && a.last.me, 'hello/me');
  a.send({ t: 'create', mapId: 'ru' });
  await sleep(200);
  const code = a.last.room?.room?.code;
  assert(code && code.length === 4, 'room code');
  b.send({ t: 'join', code });
  await sleep(200);
  assert(a.last.room.room.players.length === 2, 'join');
  a.send({ t: 'addBot' });
  await sleep(100);
  a.send({ t: 'start' });
  await sleep(300);
  let st = a.last.game?.state;
  assert(st && st.players.length === 3 && st.mapId === 'ru', 'game started');
  // 60 harakat: navbatdagi odam tugmalarni bosadi
  for (let i = 0; i < 80; i++) {
    st = a.last.game.state;
    if (st.phase === 'over') break;
    const cur = st.players[st.turn];
    const c = cur.id === 'dev_ali' ? a : cur.id === 'dev_vali' ? b : null;
    if (c) {
      const act = st.phase === 'roll' ? 'roll' : st.phase === 'buy' ? 'buy' : 'end';
      c.send({ t: 'act', a: act });
      // qurishga urinish
      for (const k of Object.keys(st.props)) c.send({ t: 'act', a: 'build', cell: Number(k) });
    }
    await sleep(c ? 120 : 1500);
  }
  st = a.last.game.state;
  const owned = Object.keys(st.props).length;
  assert(owned > 0, 'kimdir mulk sotib olgan');
  const errs = [...a.msgs, ...b.msgs].filter((m) => m.t === 'error' && !['cant_build', 'not_your_turn', 'phase', 'money'].includes(m.code));
  assert(!errs.length, 'kutilmagan xatolar: ' + JSON.stringify(errs.slice(0, 3)));
  // reaksiya
  b.send({ t: 'react', e: '😂' });
  await sleep(150);
  assert(a.msgs.some((m) => m.t === 'react'), 'reaksiya');
  // Ali taslim, Vali chiqadi -> bot va...
  a.send({ t: 'act', a: 'resign' });
  b.send({ t: 'act', a: 'resign' });
  await sleep(1200);
  const room = b.last.room.room;
  assert(room.status === 'over', 'o\'yin tugadi: ' + room.status);
  assert(b.last.game.state.result.rewards['dev_vali'], 'mukofot');
  b.send({ t: 'top' });
  await sleep(150);
  assert(b.last.top.list.length >= 2, 'reyting');
  // tezkor o'yin: yolg'iz -> 12 soniyada botlar bilan
  const c3 = await client('Solo');
  await sleep(200);
  c3.send({ t: 'quick', mapId: 'uz' });
  await sleep(13500);
  assert(c3.last.game?.state?.players.length === 3, 'quick + bots');
  const health = await (await fetch(`http://localhost:${PORT}/health`)).json();
  assert(health.ok, 'health');
  const html = await (await fetch(`http://localhost:${PORT}/`)).text();
  assert(html.includes('/js/app.js'), 'index.html');
  console.log(`smoke OK: xona ${code}, ${owned} mulk sotilgan, health=${JSON.stringify(health)}`);
} finally {
  srv.kill();
}
process.exit(0);
