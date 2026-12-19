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
  let tradeTried = false, tradeDone = false, auctions = 0;
  // 60 harakat: navbatdagi odam tugmalarni bosadi
  for (let i = 0; i < 110; i++) {
    st = a.last.game.state;
    if (st.phase === 'over') break;
    const cur = st.players[st.turn];
    const c = cur.id === 'dev_ali' ? a : cur.id === 'dev_vali' ? b : null;
    if (c) {
      // bir marta savdo: Ali o'z joyini Valining joyiga almashtirishni taklif qiladi
      if (!tradeTried && c === a && st.phase === 'end' && !st.trade) {
        const mine = Object.keys(st.props).filter((k) => st.props[k].owner === st.turn && !st.props[k].houses).map(Number);
        const vi = st.players.findIndex((p) => p.id === 'dev_vali');
        const his = Object.keys(st.props).filter((k) => st.props[k].owner === vi && !st.props[k].houses).map(Number);
        if (mine.length && his.length) {
          tradeTried = true;
          a.send({ t: 'act', a: 'trade', arg: { to: vi, give: { money: 100, cells: [mine[0]] }, want: { money: 0, cells: [his[0]] } } });
          await sleep(200);
          assert(b.last.game.state.trade?.to === vi, 'savdo taklifi yetib keldi');
          b.send({ t: 'act', a: 'tradeAccept' });
          await sleep(200);
          const s2 = a.last.game.state;
          assert(s2.props[mine[0]].owner === vi && s2.props[his[0]].owner === st.turn, 'savdo bajarildi');
          tradeDone = true;
        }
      }
      const act = st.phase === 'roll' ? 'roll' : st.phase === 'buy' ? (i % 3 ? 'buy' : 'skip') : 'end';
      c.send({ t: 'act', a: act });
      // qurishga urinish
      for (const k of Object.keys(st.props)) c.send({ t: 'act', a: 'build', cell: Number(k) });
    }
    if (st.phase === 'auction') { auctions++; (st.auction.by === 0 ? b : a).send({ t: 'act', a: 'bid', arg: Math.max(10, st.auction.bid + 10) }); await sleep(300); continue; }
    await sleep(c ? 120 : 1500);
  }
  st = a.last.game.state;
  const owned = Object.keys(st.props).length;
  assert(owned > 0 || auctions > 0, 'kimdir mulk sotib olgan yoki auksion bo\'ldi');
  const errs = [...a.msgs, ...b.msgs].filter((m) => m.t === 'error' && !['cant_build', 'not_your_turn', 'phase', 'money', 'hotel_group', 'bid_top', 'bid_low'].includes(m.code));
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
  // g'ildirak VIP sovg'a qilsa, kuniga 2 marta aylantirish mumkin — shuning uchun 3 marta urinamiz
  for (let k = 0; k < 2 && !a.msgs.some((m) => m.t === 'error' && m.code === 'no_spins'); k++) { a.send({ t: 'spin' }); await sleep(200); }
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
  b.send({ t: 'top', game: 'durak' }); await sleep(200);
  assert(b.last.top.game === 'durak' && Array.isArray(b.last.top.list), 'durak reytingi');
  b.send({ t: 'setScene', game: 'durak', id: 'aurora' }); await sleep(200);
  assert(b.last.me.me.scenes.durak === 'aurora', 'xona ko\'rinishi');
  a.send({ t: 'setScene', game: 'sea', id: 'newyear' });
  for (let k = 0; k < 40 && !a.msgs.some((m) => m.t === 'error' && m.code === 'need_vip'); k++) await sleep(50);
  assert(a.msgs.some((m) => m.t === 'error' && m.code === 'need_vip'), 'premium ko\'rinish faqat VIP');
  b.send({ t: 'setScene', game: 'sea', id: 'newyear' }); await sleep(200);
  assert(b.last.me.me.scenes.sea === 'newyear', 'VIP premium ko\'rinish');
  b.send({ t: 'top', by: 'weekly' }); await sleep(200);
  assert(b.last.top.by === 'weekly' && b.last.top.list.length >= 1, 'weekly top');
  // narxlarni admin o'zgartiradi — hamma userlarga darhol yetib boradi
  adm.send({ t: 'admin', op: 'setPrices', m1: 10, m3: 25, packs: { d1: 30 }, gems: { d1: 160 }, custom: { min: 120, per100: 9 } }); await sleep(300);
  assert(adm.last.admin.prices?.m1 === 10 && b.last.prices?.prices?.m1 === 10 && b.last.prices.packs.find((p) => p.id === 'd1').stars === 30 && b.last.prices.packs.find((p) => p.id === 'd1').diamonds === 160 && b.last.prices.prices.custom.min === 120, 'narxlar jonli yangilandi');
  adm.send({ t: 'admin', op: 'setPrices', m1: 69, m3: 199, packs: { d1: 15 }, gems: { d1: 150 }, custom: { min: 100, per100: 10 } }); await sleep(200);
  // reklama havolasi
  adm.send({ t: 'admin', op: 'adCreate', name: 'Kanal 1', cost: 100 }); await sleep(250);
  const ad = adm.last.admin.ads?.[0];
  assert(ad && ad.id === 'kanal_1', 'ad create ' + JSON.stringify(adm.last.admin));
  const newbie = await new Promise((res, rej) => { const w = new WebSocket(`ws://localhost:${PORT}/ws?dev=AdUser&ad=ad_kanal_1`); w.on('open', () => res(w)); w.on('error', rej); });
  await sleep(300); newbie.close();
  adm.send({ t: 'admin', op: 'ads' }); await sleep(250);
  const ad2 = adm.last.admin.ads[0];
  assert(ad2.opens === 1 && ad2.users === 1, 'ad tracking ' + JSON.stringify(ad2));
  const img = await fetch(`http://localhost:${PORT}/api/img?m=uz&c=15&s=s`, { redirect: 'manual' });
  assert([302, 404].includes(img.status), 'img endpoint ' + img.status);
  const health = await (await fetch(`http://localhost:${PORT}/health`)).json();
  assert(health.ok, 'health');
  const html = await (await fetch(`http://localhost:${PORT}/`)).text();
  assert(html.includes('/js/app.js'), 'index.html');
  console.log(`smoke OK: xona ${code}, ${owned} mulk, savdo=${tradeDone}, auksion bosqichi=${auctions}, health=${JSON.stringify(health)}`);
} finally {
  srv.kill();
}
process.exit(0);
