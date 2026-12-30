// Dengiz Jangi+ WebSocket testi: bot bilan o'yin, do'st bilan xona, tezkor o'yin, do'kon, maxfiylik
import { spawn } from 'node:child_process';
import WebSocket from 'ws';

const PORT = 3998;
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: String(PORT), DEV_MODE: '1', BOT_TOKEN: '', DATABASE_URL: process.env.TEST_DB || '', SEA_BOT_MS: '40' }, stdio: ['ignore', 'pipe', 'pipe'] });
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
// navbat kelganda otib turadi
async function playOut(c, maxMs = 90_000) {
  const t0 = Date.now();
  let fired = 0;
  while (Date.now() - t0 < maxMs) {
    const g = c.last.seaGame?.state;
    if (g?.phase === 'over') return fired;
    if (g?.phase === 'battle' && g.turn === g.me) {
      const free = g.shots.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      const i = free[Math.floor(Math.random() * free.length)];
      c.send({ t: 'seaFire', x: i % 10, y: Math.floor(i / 10) }); fired++;
    }
    await sleep(60);
  }
  return fired;
}

try {
  await sleep(800);
  const a = await client('SeaA'), b = await client('SeaB');
  await sleep(300);
  assert(a.last.hello?.sea?.skins?.length && a.last.hello.packs?.length, 'hello sea katalog');
  assert(a.last.me.me.sea && a.last.me.me.sea.rating === 1000, 'me.sea profil');

  // 1) bot bilan
  a.send({ t: 'seaBot', level: 'easy' }); await sleep(300);
  let g = a.last.seaGame?.state;
  assert(g && g.phase === 'place' && g.myShips.length === 10 && g.enemyShips === null, 'bot o\'yini boshlandi, raqib kemalari yashirin');
  assert(!JSON.stringify(a.last.seaGame).includes('"ships"'), 'raqib floti yuborilmagan');
  a.send({ t: 'seaShuffle' }); await sleep(150);
  a.send({ t: 'seaReady', ships: a.last.seaGame.state.myShips }); await sleep(300);
  assert(a.last.seaGame.state.phase === 'battle', 'jang boshlandi');
  // radar (bepul)
  for (let k = 0; k < 40 && a.last.seaGame.state.turn !== a.last.seaGame.state.me; k++) await sleep(200);
  a.send({ t: 'seaPower', p: 'radar', x: 4, y: 4 }); await sleep(200);
  assert(a.last.seaGame.state.used.radar === 1, 'radar ishladi');
  const fired = await playOut(a);
  g = a.last.seaGame.state;
  assert(g.phase === 'over' && g.enemyShips?.length === 10, 'bot o\'yini tugadi, kemalar ochildi');
  await sleep(400);
  assert(a.last.seaRewards, 'mukofot keldi');
  const games1 = a.last.me.me.sea.games;
  assert(games1 === 1, 'sea statistika ' + games1);

  // 2) do'st bilan xona
  a.send({ t: 'seaCreate' }); await sleep(200);
  const code = a.last.seaRoom?.room?.code;
  assert(code && a.last.seaRoom.room.status === 'lobby', 'xona ochildi');
  b.send({ t: 'seaJoin', code }); await sleep(200);
  assert(a.last.seaRoom.room.players.length === 2, 'do\'st qo\'shildi');
  a.send({ t: 'chat', text: 'Dengizda salom' }); await sleep(200);
  assert(b.msgs.some((m) => m.t === 'chat' && m.msg.text === 'Dengizda salom'), 'dengiz xonasida chat');
  a.send({ t: 'seaStart' }); await sleep(300);
  assert(a.last.seaGame.state.phase === 'place' && b.last.seaGame.state.phase === 'place', 'ikkalasida joylashtirish');
  // noto'g'ri flot rad etiladi
  b.send({ t: 'seaFleet', ships: [{ x: 0, y: 0, len: 4, dir: 'h' }] }); await sleep(150);
  assert(b.msgs.some((m) => m.t === 'error' && m.code === 'sea_fleet'), 'noto\'g\'ri flot');
  a.send({ t: 'seaReady' }); b.send({ t: 'seaReady' }); await sleep(300);
  assert(a.last.seaGame.state.phase === 'battle', 'odamlar jangi');
  // navbati bo'lmagan o'yinchi otolmaydi
  const st = a.last.seaGame.state;
  const notTurn = st.turn === st.me ? b : a;
  notTurn.send({ t: 'seaFire', x: 0, y: 0 }); await sleep(150);
  assert(notTurn.msgs.some((m) => m.t === 'error' && m.code === 'not_your_turn'), 'navbat tekshiruvi');
  await Promise.all([playOut(a), playOut(b)]);
  await sleep(400);
  const ga = a.last.seaGame.state, gb = b.last.seaGame.state;
  assert(ga.phase === 'over' && ga.winner === gb.winner, 'odamlar o\'yini tugadi');
  const winner = ga.winner === ga.me ? a : b, loser = winner === a ? b : a;
  assert(winner.last.seaRewards.rewards.rating === 100 && loser.last.seaRewards.rewards.rating === -50, 'reyting');
  // qayta o'ynash: ikkalasi ham bosadi
  a.send({ t: 'seaRematch' }); await sleep(150);
  assert(b.last.seaAgain?.ids?.length === 1, 'qayta taklifi');
  b.send({ t: 'seaRematch' }); await sleep(300);
  assert(a.last.seaGame.state.phase === 'place', 'qayta o\'yin boshlandi');
  a.send({ t: 'seaResign' }); await sleep(300);
  assert(b.last.seaGame.state.phase === 'over' && b.last.seaGame.state.reason === 'resign', 'taslim');
  a.send({ t: 'seaLeave' }); b.send({ t: 'seaLeave' }); await sleep(200);

  // 3) tezkor o'yin: ikki odam bir-birini topadi
  a.send({ t: 'seaQuick' }); b.send({ t: 'seaQuick' }); await sleep(400);
  assert(a.last.seaGame?.state?.phase === 'place' && a.last.seaRoom.room.quick && a.last.seaRoom.room.players.every((p) => !p.isBot), 'tezkor juftlik');
  a.send({ t: 'seaLeave' }); await sleep(200);
  b.send({ t: 'seaLeave' }); await sleep(200);

  // 4) do'kon
  const d0 = a.last.me.me.diamonds;
  a.send({ t: 'seaBuy', id: 'radar' }); await sleep(250);
  assert(a.last.me.me.sea.inv.radar === 1 && a.last.me.me.diamonds === d0 - 25, 'radar sotib olindi');
  a.send({ t: 'seaBuy', id: 'gold' }); await sleep(150);
  assert(a.msgs.some((m) => m.t === 'error' && m.code === 'no_gems'), 'VIP skin faqat haqiqiy olmosga');
  // to'langan radar o'yinda ishlatilsa inventardan ayiriladi (bepul birinchi)
  a.send({ t: 'seaBot', level: 'normal' }); await sleep(300);
  assert(a.last.seaGame.state.powers.radar === 2, 'bepul+sotib olingan radar ' + a.last.seaGame.state.powers.radar);
  a.send({ t: 'seaReady' }); await sleep(300);
  for (let k = 0; k < 2; k++) {
    for (let w = 0; w < 50 && a.last.seaGame.state.turn !== a.last.seaGame.state.me; w++) await sleep(150);
    a.send({ t: 'seaPower', p: 'radar', x: 2 + k * 4, y: 2 }); await sleep(250);
  }
  assert(a.last.me.me.sea.inv.radar === 0, 'inventar kamaydi ' + a.last.me.me.sea.inv.radar);

  // 5) Tycoon'ga o'tsa dengiz xonasidan chiqadi
  a.send({ t: 'create', mapId: 'uz' }); await sleep(300);
  assert(a.last.seaRoom?.room === null && a.last.room?.room?.code, 'tycoon xonasiga o\'tish');
  console.log(`sea-smoke OK: bot o'yini (${fired} o'q), do'st xonasi ${code}, tezkor juftlik, do'kon, inventar`);
} finally { srv.kill(); }
process.exit(0);
