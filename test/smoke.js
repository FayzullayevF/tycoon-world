// WebSocket smoke test: server ishga tushadi, 2 o'yinchi xona ochadi, o'ynaydi
import { spawn } from 'node:child_process';
import WebSocket from 'ws';

const PORT = 3999;
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: String(PORT), DEV_MODE: '1', ADMIN_USERNAMES: 'boss', BOT_TOKEN: '', DATABASE_URL: process.env.TEST_DB || '' }, stdio: ['ignore', 'pipe', 'pipe'] });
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
  const errs = [...a.msgs, ...b.msgs].filter((m) => m.t === 'error' && !['cant_build', 'not_your_turn', 'phase', 'money', 'hotel_group'].includes(m.code));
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
  // v2: kunlik bonus, g'ildirak, vazifalar, admin
  const d0 = a.last.me.me.diamonds;
  assert(a.last.me.me.daily && !a.last.me.me.daily.claimed, 'daily state');
  a.send({ t: 'claimDaily' }); await sleep(200);
  assert(a.last.reward?.kind === 'daily' && a.last.me.me.daily.claimed, 'daily claim');
  a.send({ t: 'claimDaily' }); await sleep(150);
  a.send({ t: 'spin' }); await sleep(200);
  assert(a.last.spin && typeof a.last.spin.idx === 'number', 'spin');
  a.send({ t: 'spin' }); await sleep(200);
  assert(a.msgs.some((m) => m.t === 'error' && m.code === 'no_spins'), 'spin limit');
  assert(Array.isArray(a.last.me.me.quests) && a.last.me.me.quests.length === 3, 'quests');
  assert(a.last.me.me.badges.includes('first_game'), 'badge first_game');
  // admin emas -> forbidden
  b.send({ t: 'admin', op: 'stats' }); await sleep(150);
  assert(b.msgs.some((m) => m.t === 'error' && m.code === 'forbidden'), 'admin forbidden');
  const adm = await client('Boss'); await sleep(300); // ADMIN_USERNAMES=boss
  adm.send({ t: 'admin', op: 'stats' }); await sleep(200);
  assert(adm.last.admin?.stats?.users >= 3, 'admin stats ' + JSON.stringify(adm.last.admin));
  adm.send({ t: 'admin', op: 'users', q: 'val' }); await sleep(200);
  assert(adm.last.admin.list.length === 1 && adm.last.admin.list[0].id === 'dev_vali', 'admin search');
  adm.send({ t: 'admin', op: 'diamonds', id: 'dev_vali', n: 500 }); await sleep(250);
  assert(adm.last.admin.op === 'user' && b.msgs.some((m) => m.t === 'toast' && m.key === 'giftDiamonds'), 'gift diamonds');
  adm.send({ t: 'admin', op: 'vip', id: 'dev_vali', days: 7 }); await sleep(250);
  assert(b.last.me.me.vip === true, 'gift vip');
  adm.send({ t: 'admin', op: 'games' }); await sleep(200);
  assert(adm.last.admin.history.length >= 1 && adm.last.admin.live.length >= 1, 'admin games');
  adm.send({ t: 'admin', op: 'endGame', code: c3.last.room.room.code }); await sleep(500);
  assert(c3.last.room.room.status === 'over', 'admin endGame');
  adm.send({ t: 'admin', op: 'ban', id: 'dev_solo', on: true }); await sleep(300);
  assert(c3.msgs.some((m) => m.t === 'error' && m.code === 'banned'), 'ban');
  b.send({ t: 'top', by: 'weekly' }); await sleep(200);
  assert(b.last.top.by === 'weekly' && b.last.top.list.length >= 1, 'weekly top');
  const img = await fetch(`http://localhost:${PORT}/api/img?m=uz&c=15&s=s`, { redirect: 'manual' });
  assert([302, 404].includes(img.status), 'img endpoint ' + img.status);
  const health = await (await fetch(`http://localhost:${PORT}/health`)).json();
  assert(health.ok, 'health');
  const html = await (await fetch(`http://localhost:${PORT}/`)).text();
  assert(html.includes('/js/app.js'), 'index.html');
  console.log(`smoke OK: xona ${code}, ${owned} mulk sotilgan, health=${JSON.stringify(health)}`);
} finally {
  srv.kill();
}
process.exit(0);
