// Durak WebSocket testi: bot bilan (2 va 4 kishi), do'stlar xonasi, tezkor juftlik, do'kon
import { spawn } from 'node:child_process';
import WebSocket from 'ws';

const PORT = 3997;
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: String(PORT), DEV_MODE: '1', BOT_TOKEN: '', DATABASE_URL: process.env.TEST_DB || '', DK_BOT_MS: '30' }, stdio: ['ignore', 'pipe', 'pipe'] });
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
const beats = (g, d, a) => (d.s === a.s && d.r > a.r) || (d.s === g.trump && a.s !== g.trump);
// oddiy o'yinchi: navbati kelsa — tashlaydi / uradi / oladi / bito
async function playOut(c, maxMs = 120_000) {
  const t0 = Date.now();
  let moves = 0, lastSeq = '';
  while (Date.now() - t0 < maxMs) {
    const g = c.last.dkGame?.state;
    if (g?.phase === 'over') return moves;
    const key = JSON.stringify([g?.table, g?.attacker, g?.defender, g?.taking, g?.hand?.length, g?.waiting]);
    if (g && g.waiting?.includes(g.me) && key !== lastSeq) {
      lastSeq = key;
      const me = g.me;
      if (me === g.defender) {
        const slot = g.table.findIndex((t) => !t.d);
        const card = slot >= 0 && g.hand.find((x) => beats(g, x, g.table[slot].a));
        if (card) c.send({ t: 'dkBeat', slot, c: card }); else c.send({ t: 'dkTake' });
      } else if (!g.table.length) c.send({ t: 'dkThrow', c: g.hand[0] });
      else {
        const ranks = new Set(g.table.flatMap((t) => [t.a.r, t.d?.r]));
        const add = g.table.length < g.limit && g.hand.find((x) => ranks.has(x.r) && x.s !== g.trump);
        if (add && Math.random() < 0.5) c.send({ t: 'dkThrow', c: add }); else c.send({ t: 'dkPass' });
      }
      moves++;
    }
    await sleep(40);
  }
  return moves;
}

try {
  await sleep(800);
  const a = await client('DkA'), b = await client('DkB');
  await sleep(300);
  assert(a.last.hello?.durak?.backs?.length && a.last.me.me.durak?.rating === 1000, 'katalog va profil');

  // 1) bot bilan 2 kishi
  a.send({ t: 'dkBot', level: 'easy', set: { n: 2, deck: 36 } }); await sleep(300);
  let g = a.last.dkGame?.state;
  assert(g && g.hand.length === 6 && g.players.length === 2 && g.deck === 24, 'bot o\'yini boshlandi');
  assert(!JSON.stringify(a.last.dkGame).includes('"hand":[{', JSON.stringify(a.last.dkGame).indexOf('"players"')), 'raqib kartalari yashirin');
  const m1 = await playOut(a, 60000);
  assert(a.last.dkGame.state.phase === 'over', 'bot o\'yini tugadi');
  await sleep(300);
  assert(a.last.dkRewards && a.last.me.me.durak.games === 1, 'mukofot va statistika');

  // 2) bot bilan 4 kishi
  a.send({ t: 'dkBot', level: 'hard', set: { n: 6, deck: 52, mode: 'perevodnoy' } }); await sleep(300);
  assert(a.last.dkGame.state.players.length === 6 && a.last.dkGame.state.deck === 16 && a.last.dkGame.state.mode === 'perevodnoy', '6 kishilik, 52 karta, perevodnoy');
  a.send({ t: 'dkResign' }); await sleep(300);
  assert(a.last.dkGame.state.phase === 'over', '6 kishilik — taslim');
  a.send({ t: 'dkBot', level: 'hard', set: { n: 3, deck: 24, mode: 'perevodnoy' } }); await sleep(300);
  await playOut(a);
  assert(a.last.dkGame.state.phase === 'over', '4 kishilik tugadi');

  // 3) onlayn stol: A ochadi (stavka 100, 3 kishi), B ro'yxatda ko'radi va "O'ynash" bilan shu stolga tushadi
  b.send({ t: 'dkTables' }); await sleep(100);
  a.send({ t: 'dkPlay', set: { stake: 100, n: 3, deck: 24, mode: 'podkidnoy' } }); await sleep(1000);
  assert(b.last.dkTables?.list?.some((tb) => tb.code === a.last.dkRoom.room.code && tb.set.stake === 100), 'stol ro\'yxatda ko\'rindi');
  const coinsA0 = a.last.me.me.durak.coins, coinsB0 = b.last.me.me.durak.coins;
  b.send({ t: 'dkPlay', set: { stake: 100, n: 3, deck: 24, mode: 'podkidnoy' } }); await sleep(300);
  assert(b.last.dkRoom?.room?.code === a.last.dkRoom.room.code, 'mos stolga tushdi');
  // chat
  a.send({ t: 'chat', text: 'Salom durak!' }); await sleep(200);
  assert(b.msgs.some((m) => m.t === 'chat' && m.msg.text === 'Salom durak!'), 'durak xonasida chat');
  a.send({ t: 'dkFill' }); await sleep(400);
  assert(a.last.dkGame?.state?.players.length === 3 && a.last.dkGame.state.deckSize === 24, 'bot bilan to\'ldirildi');
  assert(a.last.me.me.durak.coins === coinsA0 - 100 && b.last.me.me.durak.coins === coinsB0 - 100, 'stavka yechildi');
  await Promise.all([playOut(a), playOut(b)]);
  await sleep(500);
  const ga = a.last.dkGame.state;
  assert(ga.phase === 'over', 'stavkali o\'yin tugadi');
  const totalDelta = (a.last.dkRewards.rewards.coins || 0) + (b.last.dkRewards.rewards.coins || 0);
  assert(Number.isFinite(totalDelta), 'tanga natijasi');
  a.send({ t: 'dkLeave' }); b.send({ t: 'dkLeave' }); await sleep(200);

  // 3b) do'stlar xonasi (maxfiy, 2 odam + 1 bot)
  a.send({ t: 'dkCreate', set: { n: 3 } }); await sleep(200);
  const code = a.last.dkRoom?.room?.code;
  b.send({ t: 'dkJoin', code }); await sleep(200);
  a.send({ t: 'dkAddBot' }); await sleep(500);
  assert(b.last.dkGame?.state?.players.length === 3, 'do\'stlar o\'yini');
  // navbati bo'lmagan himoyachi bo'lmagan o'yinchi urolmaydi
  await Promise.all([playOut(a), playOut(b)]);
  await sleep(400);
  assert(a.last.dkGame.state.phase === 'over' && b.last.dkGame.state.phase === 'over', 'do\'stlar o\'yini tugadi');
  assert(a.last.dkRewards?.rewards && typeof a.last.dkRewards.rewards.rating === 'number', 'reyting hisoblandi');
  a.send({ t: 'dkLeave' }); b.send({ t: 'dkLeave' }); await sleep(200);

  // 4) tezkor juftlik
  a.send({ t: 'dkQuick' }); b.send({ t: 'dkQuick' }); await sleep(400);
  assert(a.last.dkRoom?.room?.quick && a.last.dkRoom.room.players.every((p) => !p.isBot), 'tezkor juftlik');
  a.send({ t: 'dkResign' }); await sleep(300);
  assert(b.last.dkGame.state.phase === 'over' && b.last.dkGame.state.durak === a.last.dkGame.state.me, 'taslim — durak');
  a.send({ t: 'dkLeave' }); b.send({ t: 'dkLeave' }); await sleep(200);

  // 5) do'kon
  const d0 = a.last.me.me.diamonds;
  a.send({ t: 'dkBuy', kind: 'back', id: 'red' }); await sleep(250);
  if (d0 >= 1000) assert(a.last.me.me.durak.back === 'red' && a.last.me.me.diamonds === d0 - 1000, 'karta orqasi sotib olindi');
  else assert(a.last.me.me.durak.back !== 'red' && a.msgs.some((m) => m.t === 'error' && m.code === 'no_diamonds'), "olmos yetmasa sotilmaydi");
  a.send({ t: 'dkBuy', kind: 'table', id: 'blue' }); await sleep(200);
  a.send({ t: 'dkBuy', kind: 'back', id: 'gold' }); await sleep(150);
  assert(a.msgs.some((m) => m.t === 'error' && m.code === 'no_gems'), 'VIP orqa');
  a.send({ t: 'dkUse', kind: 'back', id: 'classic' }); await sleep(200);
  assert(a.last.me.me.durak.back === 'classic', 'tanlash');
  a.send({ t: 'dkUse', kind: 'back', id: 'ikat' }); await sleep(150);
  assert(a.msgs.some((m) => m.t === 'error' && m.code === 'not_owned'), 'sotib olinmaganni tanlab bo\'lmaydi');

  // 6) boshqa o'yinga o'tsa durakdan chiqadi
  a.send({ t: 'dkCreate' }); await sleep(200);
  a.send({ t: 'seaBot', level: 'easy' }); await sleep(300);
  assert(a.last.dkRoom?.room === null && a.last.seaGame, 'dengiz jangiga o\'tish');
  console.log(`durak-smoke OK: bot (2 va 4 kishi, ${m1} harakat), do'stlar xonasi ${code}, tezkor, taslim, do'kon`);
} finally { srv.kill(); }
process.exit(0);
