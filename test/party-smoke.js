// Portla! va Karvon WebSocket testi: bot bilan, do'stlar xonasi + chat, tezkor juftlik, stavka, do'kon, reyting
import { spawn } from 'node:child_process';
import WebSocket from 'ws';

const PORT = 3996;
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: String(PORT), DEV_MODE: '1', ADMIN_USERNAMES: 'partyadm', BOT_TOKEN: '', DATABASE_URL: process.env.TEST_DB || '', BM_BOT_MS: '20', CV_BOT_MS: '20' }, stdio: ['ignore', 'pipe', 'pipe'] });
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
async function waitFor(fn, ms = 20000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await sleep(30); } return false; }

// Portla!: navbat kelsa — ba'zan karta o'ynaydi, keyin karta oladi; bomba chiqsa — tasodifiy joyga qo'yadi
async function playBoom(c, maxMs = 90_000) {
  const t0 = Date.now(); let last = '';
  while (Date.now() - t0 < maxMs) {
    const g = c.last.bmGame?.state;
    if (g?.phase === 'over') return true;
    const key = c.last.bmGame;
    if (g && g.cur === g.me && key !== last) {
      last = key;
      if (g.phase === 'defuse') c.send({ t: 'bmAct', a: 'place', pos: 'rand' });
      else {
        const act = g.hand.find((x) => ['skip', 'future', 'shuffle'].includes(x.k));
        if (act && Math.random() < 0.3) c.send({ t: 'bmAct', a: 'play', c: act.id }); else c.send({ t: 'bmAct', a: 'draw' });
      }
    }
    await sleep(25);
  }
  return false;
}
async function playCaravan(c, maxMs = 120_000) {
  const t0 = Date.now(); let last = '';
  while (Date.now() - t0 < maxMs) {
    const g = c.last.cvGame?.state;
    if (g?.phase === 'over') return true;
    const key = c.last.cvGame;
    if (g && g.cur === g.me && key !== last) {
      last = key;
      if (g.phase === 'roll') c.send({ t: 'cvAct', a: 'roll' });
      else if (g.movable.length) c.send({ t: 'cvAct', a: 'move', c: g.movable[g.movable.length - 1] });
    }
    await sleep(25);
  }
  return false;
}

(async () => {
  await sleep(1200);
  const a = await client('PartyA');
  const b = await client('PartyB');
  await waitFor(() => a.last.me && b.last.me);
  assert(a.last.hello.party?.boom?.backs?.length && a.last.hello.party?.caravan?.skins?.length, 'katalog');
  assert(a.last.me.me.boom.rating === 1000 && a.last.me.me.caravan.rating === 1000, 'profil');

  // 1) Portla! — 3 kishilik bot o'yini
  a.send({ t: 'bmBot', level: 'hard', set: { n: 3 } });
  assert(await waitFor(() => a.last.bmGame?.state), 'bm o\'yin boshlanmadi');
  assert(a.last.bmGame.state.players.length === 3 && a.last.bmGame.state.hand.length >= 5, 'bm qo\'l');
  assert(await playBoom(a), 'bm o\'yin tugamadi');
  assert(await waitFor(() => a.last.bmRewards), 'bm mukofot');
  const r1 = a.last.bmRewards.rewards;
  await waitFor(() => a.last.me.me.boom.games === 1);
  assert(a.last.me.me.boom.rating === 1000 + r1.rating, `bm reyting ${a.last.me.me.boom.rating} ${r1.rating}`);
  assert(r1.win ? r1.rating === 100 : r1.place === 2 ? r1.rating === 0 : r1.rating === -50, 'bm +100/0/-50');
  // qayta o'ynash, keyin taslim bo'lish
  a.send({ t: 'bmRematch' });
  await waitFor(() => a.last.bmGame?.state.phase !== 'over');
  a.send({ t: 'bmResign' });
  await waitFor(() => a.last.bmGame?.state.phase === 'over');
  a.send({ t: 'bmLeave' });

  // 2) Karvon — do'stlar xonasi (2 odam) + chat + stavka
  const coins0 = a.last.me.me.caravan.coins + b.last.me.me.caravan.coins;
  a.send({ t: 'cvCreate', set: { n: 2, stake: 100 } });
  assert(await waitFor(() => a.last.cvRoom?.room?.code), 'cv xona');
  const code = a.last.cvRoom.room.code;
  b.send({ t: 'cvJoin', code });
  assert(await waitFor(() => a.last.cvGame?.state && b.last.cvGame?.state), 'cv o\'yin boshlanmadi');
  a.send({ t: 'chat', text: 'salom karvon' });
  assert(await waitFor(() => b.msgs.some((m) => m.t === 'chat' && m.msg?.text === 'salom karvon')), 'cv chat');
  const [ra, rb] = await Promise.all([playCaravan(a), playCaravan(b)]);
  assert(ra && rb, 'cv o\'yin tugamadi');
  assert(await waitFor(() => a.last.cvRewards && b.last.cvRewards), 'cv mukofot');
  const wa = a.last.cvRewards.rewards, wb = b.last.cvRewards.rewards;
  assert(wa.win !== wb.win, 'bitta g\'olib');
  assert((wa.win ? wa : wb).rating === 100 && (wa.win ? wb : wa).rating === -50, 'cv reyting');
  await sleep(300);
  const coins1 = a.last.me.me.caravan.coins + b.last.me.me.caravan.coins;
  assert(coins0 === coins1 && (wa.win ? wa : wb).coins === 100, `stavka ${coins0} ${coins1}`);
  a.send({ t: 'cvLeave' }); b.send({ t: 'cvLeave' });

  // 3) tezkor juftlik — ikkalasi navbatga
  a.send({ t: 'bmQuick' }); b.send({ t: 'bmQuick' });
  assert(await waitFor(() => a.last.bmGame?.state?.players?.length === 2 && b.last.bmGame?.state?.players?.some((p) => p.name === 'PartyA') && a.last.bmGame.state.phase !== 'over'), 'bm tezkor');
  a.send({ t: 'bmResign' });
  assert(await waitFor(() => b.last.bmRewards?.rewards?.win), 'taslim — raqib yutadi');
  a.send({ t: 'bmLeave' }); b.send({ t: 'bmLeave' });

  // 4) do'kon: kosmetika va kuchaytirgich; VIP narsa VIP'siz olinmaydi
  const adm = await client('PartyAdm');
  await waitFor(() => adm.last.me);
  adm.send({ t: 'admin', op: 'diamonds', id: a.last.me.me.id, n: 1000 });
  await waitFor(() => a.last.me.me.diamonds >= 1000);
  const d0 = a.last.me.me.diamonds;
  a.send({ t: 'bmBuy', kind: 'back', id: 'fire' });
  await waitFor(() => a.last.me.me.boom.backs.includes('fire'));
  assert(a.last.me.me.boom.back === 'fire' && a.last.me.me.diamonds === d0 - 150, 'bm sotib olish ' + d0 + ' ' + a.last.me.me.diamonds + ' ' + JSON.stringify(a.last.error));
  a.send({ t: 'cvBuy', kind: 'boost', id: 'rr3' });
  await waitFor(() => a.last.me.me.caravan.inv.reroll === 3);
  a.send({ t: 'cvBuy', kind: 'skin', id: 'gold' });
  await waitFor(() => a.last.error?.code === 'need_vip');
  assert(a.last.error.code === 'need_vip', 'vip tekshiruvi');
  // kuchaytirgich o'yinda ishlatiladi
  a.send({ t: 'cvBot', level: 'easy', set: { n: 2 } });
  await waitFor(() => a.last.cvGame?.state);
  await waitFor(() => a.last.me.me.caravan.inv.reroll === 2);
  assert(a.last.me.me.caravan.inv.reroll === 2, 'qayta tashlash zaxiradan yechildi');
  a.send({ t: 'cvResign' }); a.send({ t: 'cvLeave' });

  // 5) reyting sahifasi
  a.send({ t: 'top', game: 'boom' });
  await waitFor(() => a.last.top?.game === 'boom');
  assert(a.last.top.list.some((x) => x.name === 'PartyA') && a.last.top.myRank >= 1, 'bm reyting ro\'yxati');
  a.send({ t: 'top', game: 'caravan' });
  await waitFor(() => a.last.top?.game === 'caravan');
  assert(a.last.top.list.length >= 2, 'cv reyting ro\'yxati');
  // bir vaqtda bitta o'yin: Durak'ka o'tsa Karvondan chiqadi
  a.send({ t: 'cvCreate', set: { n: 3 } });
  await waitFor(() => a.last.cvRoom?.room);
  a.send({ t: 'dkCreate', set: { n: 2 } });
  await waitFor(() => a.last.dkRoom?.room && a.last.cvRoom?.room === null);
  assert(a.last.cvRoom.room === null, 'boshqa o\'yinga o\'tganda chiqadi');
  console.log('party-smoke OK: bm', r1, 'cv', wa, wb);
  srv.kill(); process.exit(0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
