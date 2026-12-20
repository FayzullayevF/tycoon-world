// Turnir: rejalash (teng guruhlar), joylashtirish (bo'sh o'tishlar), to'liq turnir oqimi, durang/qur'a, ilovani ochmaganlar, sovrinlar.
process.env.GROUP_OPEN_MS = '300'; process.env.GROUP_EXPIRE_MS = '800'; process.env.TOUR_NEXT_MS = '50'; process.env.TOUR_REG_MS = '600000'; process.env.TOUR_BRACKET_MS = '50';
import assert from 'node:assert';
const { createStore } = await import('../server/db.js');
const { Hub } = await import('../server/hub.js');
const { TelegramBot } = await import('../server/telegram.js');
const { planGroups, firstRound, seedOrder, minPlayers, prizesFor } = await import('../server/tournament.js');

// ---- 1. rejalash ----
const P = (n, max) => { const p = planGroups(n, max); return p && `${p.groups}x${p.size}+${p.extra}`; };
assert.equal(P(16, 4), '4x4+0');   // foydalanuvchi misoli: durak, 16 kishi → 4 guruh
assert.equal(P(12, 4), '4x3+0');   // 4 tadan yig'ilmasa — 3 tadan
assert.equal(P(8, 4), '4x2+0');
assert.equal(P(7, 4), null);       // kamida 8
assert.equal(minPlayers(), 8);
assert.equal(P(18, 4), '6x3+0');   // hamma sig'adi, guruhlar teng
assert.equal(P(32, 4), '8x4+0');
assert.equal(P(64, 4), '16x4+0');
assert.equal(P(8, 2), '4x2+0');    // dengiz jangi — 1×1 guruhlar
assert.equal(P(130, 4), '32x4+2');
for (let n = 8; n <= 140; n++) for (const max of [2, 4, 5, 6]) {
  const p = planGroups(n, max);
  assert(p && p.groups >= 4 && p.groups <= 32 && p.size >= 2 && p.size <= max && p.groups * p.size === p.used && p.used + p.extra === n, `reja ${n}/${max}`);
  // hech bir boshqa teng bo'linish ko'proq odamni sig'dira olmaydi
  for (let k = 4; k <= 32; k++) { const sz = Math.min(max, Math.floor(n / k)); if (sz >= 2) assert(k * sz <= p.used); }
}
assert.deepEqual(seedOrder(8), [1, 8, 4, 5, 2, 7, 3, 6]);
{ // 6 ta guruh g'olibi → 8 lik setka, 2 ta bo'sh o'tish, bo'sh-bo'sh juftlik yo'q
  const pairs = firstRound(['A', 'B', 'C', 'D', 'E', 'F']);
  assert.equal(pairs.length, 4);
  assert.equal(pairs.filter((p) => p.includes(null)).length, 2);
  assert(pairs.every((p) => p[0] || p[1]));
  assert.deepEqual(pairs.flat().filter(Boolean).sort(), ['A', 'B', 'C', 'D', 'E', 'F']);
}
assert.deepEqual(firstRound(['A', 'B', 'C', 'D']), [['A', 'D'], ['B', 'C']]);

// ---- 2. Telegram'siz to'liq oqim ----
const store = await createStore();
const hub = new Hub({ store, payments: null });
const bot = new TelegramBot({ token: 'x', webAppUrl: '', store, onVip() {} });
bot.username = 'TestBot'; bot.hub = hub; hub.payments = bot;
const calls = []; const msgs = new Map(); let mid = 100;
bot.api = async (method, b) => {
  calls.push({ method, b });
  if (method === 'sendMessage') {
    if (b.ephemeral_message_parameters) return { message_id: 0, ephemeral_message_id: ++mid, chat: { id: b.chat_id } };
    msgs.set(++mid, b); return { message_id: mid, chat: { id: b.chat_id } };
  }
  if (method === 'editMessageText') msgs.set(b.message_id, { ...msgs.get(b.message_id), ...b });
  if (method === 'getChatMember') return { status: b.user_id === 1 ? 'administrator' : 'member' };
  return true;
};
bot.apiForm = async (method, b, file) => { calls.push({ method, b, file }); assert(file.data.length > 1000 && file.data.slice(1, 4).toString() === 'PNG', 'PNG rasm'); return { message_id: ++mid }; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, what, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = fn(); if (v) return v; await sleep(15); } assert.fail('kutildi: ' + what); };
const chat = { id: -700, type: 'supergroup', title: 'T' };
const from = (id) => ({ id, first_name: 'P' + id, language_code: 'uz' });
const cmd = (id, text = '/tournament') => bot.onUpdate({ update_id: 1, message: { message_id: 1, chat, from: from(id), text } });
const press = async (id, data) => {
  await bot.onUpdate({ callback_query: { id: 'q', from: from(id), data, message: { message_id: 0, ephemeral_message_id: 5, chat } } });
  return calls.filter((c) => c.method === 'answerCallbackQuery').at(-1).b.text;
};
const lastSent = () => calls.filter((c) => c.method === 'sendMessage').at(-1).b;
const kbData = (v) => v.reply_markup?.inline_keyboard.flat().map((b) => b.callback_data).filter(Boolean) || [];
const sockets = new Map();
const connect = async (id) => {
  const ws = { readyState: 1, out: [], send(s) { this.out.push(JSON.parse(s)); }, close() {} };
  await hub.connect(ws, { id: String(id), name: 'P' + id, lang: 'uz' });
  sockets.set(String(id), ws);
  return ws;
};
// o'yinni natija bilan tugatish: order — id'lar 1-o'rindan boshlab; draw — Durak 1×1 durang
const H = (T) => (T.g.key === 'tycoon' ? hub : hub[T.g.key]);
function endMatch(s, order, { draw = false, open = order } = {}) {
  for (const id of open) s.opened.add(id);
  const r = s.room;
  const players = r.players.map((p) => ({ id: p.id, name: p.name, isBot: p.isBot, out: true, place: draw ? 0 : order.indexOf(p.id) + 1 }));
  r.game = s.g.key === 'sea' ? { players, winner: draw ? null : players.findIndex((p) => p.id === order[0]) } : { players, durak: draw ? null : players.length - 1 };
  if (draw) players.forEach((p, i) => { p.place = i + 1; });
  r.status = 'over';
}
const tourOf = () => [...hub.tour.tours.values()].at(-1);
const liveSlots = (T) => (T.rounds.length ? T.rounds.at(-1) : T.groups).filter((x) => x.s && x.winner === undefined);

// faqat admin
await cmd(5);
assert.match(lastSent().text, /adminlari/);
await cmd(1);
const menu = lastSent();
assert(kbData(menu).includes('tp:durak:1') && kbData(menu).includes('tp:sea:1'));
assert.match(await press(5, 'tp:durak:1'), /admin/);
await press(1, 'tp:durak:1');
let T = tourOf();
assert.equal(T.state, 'reg');
await cmd(1);
assert.match(lastSent().text, /allaqachon/); // bitta guruhda bitta turnir
const tid = T.tid;
for (let id = 100; id < 106; id++) await press(id, `tj:${tid}`);
assert.match(await press(100, `tj:${tid}`), /allaqachon/);
assert.match(await press(100, `tl:${tid}`), /chiqdingiz/);
assert.match(await press(1, `ts:${tid}`), /Kamida 8/);
assert.match(await press(100, `ts:${tid}`), /admin/);
for (let id = 100; id < 118; id++) await press(id, `tj:${tid}`); // jami 18
assert.equal(T.players.length, 18);
assert.match(msgs.get(T.msgId).text, /6 guruh × 3/);
// yarmi ilovani oldindan ochib qo'ygan — boshlanganda o'zi xonaga kiradi
for (let id = 100; id < 109; id++) await connect(id);
await press(1, `ts:${tid}`);
await until(() => T.groups.length === 6 && T.groups.every((g) => g.s), 'guruhlar ochildi');
assert(T.groups.every((g) => g.players.length === 3 && g.s.room.players.length === 3 && g.s.room.players.every((p) => !p.isBot)), 'guruhlar teng, botsiz');
assert.equal(new Set(T.groups.flatMap((g) => g.players.map((p) => p.id))).size, 18);
const go = sockets.get('100').out.find((m) => m.t === 'gGo');
assert(go && go.game === 'durak' && /Turnir/.test(go.note), 'gGo + izoh');
assert(calls.some((c) => c.method === 'sendPhoto'), 'setka rasmi yuborildi');
assert(calls.some((c) => c.method === 'pinChatMessage'), 'setka pin qilindi');
assert(calls.some((c) => /Guruh bosqichi/.test(c.b?.text || '') && /boshlandi/.test(c.b.text)), "bosqich e'loni");
const matchMsgs = calls.filter((c) => c.method === 'sendMessage' && /Turnir — . guruh/.test(c.b.text || ''));
assert.equal(matchMsgs.length, 6, "har guruhga alohida xabar");
assert(matchMsgs.every((c) => /startapp=dk_/.test(c.b.reply_markup.inline_keyboard[0][0].url)), 'kirish/tomosha tugmasi');

// guruh natijalari:
//  A — 1-o'rin ilovani ochmagan → 2-o'rin chiqadi; B — hech kim ochmadi (muddati o'tdi) → g'olib yo'q; qolganlar — oddiy
const [A, B, ...rest] = T.groups;
const ids = (g) => g.players.map((p) => p.id);
endMatch(A.s, ids(A), { open: ids(A).slice(1) });
for (const g of rest) endMatch(g.s, ids(g));
await until(() => A.winner !== undefined, 'A');
assert.equal(A.winner.id, ids(A)[1], 'ochmagan g\'olib o\'rniga ochgan keyingisi');
await until(() => B.winner !== undefined, 'B muddati o\'tdi', 5000);
assert.equal(B.winner, null);
// pley-off: 6 g'olib (biri null) → 8 lik setka
await until(() => T.rounds.length === 1 && T.state === 'ko', 'chorak final');
let R = T.rounds[0];
assert.equal(R[0].round, 'Chorak final');
assert.equal(R.length, 4);
const byes = R.filter((m) => !m.a || !m.b);
assert(byes.every((m) => (m.a || m.b ? m.winner && /bo'sh/.test(m.note) : m.winner === null)), "bo'sh o'tish");
for (const m of liveSlots(T)) assert.equal(m.s.room.players.length, 2, '1x1');
// durang → qayta o'yin; 3-durangda qur'a
const M = liveSlots(T)[0];
const pair = [M.a.id, M.b.id];
endMatch(M.s, pair, { draw: true });
await until(() => M.replays === 1 && M.s && M.s.room.status === 'lobby', 'qayta o\'yin 1');
endMatch(M.s, pair, { draw: true });
await until(() => M.replays === 2 && M.s && M.s.room.status === 'lobby', 'qayta o\'yin 2');
endMatch(M.s, pair, { draw: true });
await until(() => M.winner !== undefined, "qur'a");
assert(pair.includes(M.winner.id) && /qur'a/.test(M.note));
for (const m of liveSlots(T)) endMatch(m.s, [m.a.id, m.b.id]);
await until(() => T.rounds.length === 2, 'yarim final');
assert.equal(T.rounds[1][0].round, 'Yarim final');
const dBefore = {}; for (const p of T.players) dBefore[p.id] = (await store.get(p.id))?.diamonds || 0; // final bo'sh o'tish bo'lsa turnir shu zahoti tugaydi
for (const m of liveSlots(T)) endMatch(m.s, [m.b.id, m.a.id]);
await until(() => T.rounds.length === 3, 'final');
const F = T.rounds[2][0];
assert.match(F.round, /Final/);
const champ = F.a && F.b ? F.a : F.a || F.b; // final bo'sh o'tish bo'lishi ham mumkin (B guruhidan g'olib chiqmadi)
const before = dBefore[champ.id];
if (F.s) endMatch(F.s, [F.a.id, F.b.id]);
await until(() => T.state === 'done', 'turnir tugadi');
await until(() => calls.filter((c) => c.method === 'editMessageMedia').length >= 2, 'setka rasmi yangilandi');
assert.equal(T.champion.id, champ.id);
{ let got = 0; for (let k = 0; k < 200 && got < before + prizesFor(18)[1]; k++) { got = (await store.get(champ.id))?.diamonds || 0; await sleep(20); } assert.equal(got - before, prizesFor(18)[1], 'sovrin'); }
assert.deepEqual(prizesFor(8), { 1: 180, 2: 90, 3: 50 }); assert.deepEqual(prizesFor(16), { 1: 260, 2: 130, 3: 70 }); assert.equal(prizesFor(100)[1], 500);
const fin = calls.filter((c) => c.method === 'sendMessage').at(-1).b.text;
assert(/chempioni/.test(fin) && /280/.test(fin), 'yakuniy xabar');

// ---- 3. Dengiz jangi: 8 kishi → 4 guruh × 2, bekor qilish ----
await cmd(1);
await press(1, 'tp:sea:1');
const S = tourOf();
assert.notEqual(S.tid, T.tid);
for (let id = 200; id < 208; id++) await press(id, `tj:${S.tid}`);
assert.match(msgs.get(S.msgId).text, /4 guruh × 2/);
await press(1, `ts:${S.tid}`);
await until(() => S.groups.every((g) => g.s), 'dengiz guruhlari');
assert(S.groups.every((g) => g.s.room.players.length === 2));
assert.match(await press(200, `tx:${S.tid}`), /admin/);
await press(1, `tx:${S.tid}`);
assert.equal(S.state, 'cancelled');
endMatch(S.groups[0].s, ids(S.groups[0]));
await sleep(300);
assert.equal(S.groups[0].winner, undefined, 'bekor qilingan turnir natijasi hisoblanmaydi');

// ---- 4. haqiqiy o'yinlar bilan: Karvon, 8 kishi (4 × 2) — har o'yinda bittasi taslim bo'ladi ----
{
  await cmd(1);
  await press(1, 'tp:caravan:1');
  const K = tourOf();
  for (let id = 300; id < 308; id++) { await connect(id); await press(id, `tj:${K.tid}`); }
  await press(1, `ts:${K.tid}`);
  const losers = new Set();
  const playStage = async (n) => {
    const slots = await until(() => { const l = liveSlots(K); return l.length === n && l.every((x) => x.s.room) && l; }, 'bosqich');
    const info = slots.map((sl) => ({ sl, code: sl.s.room.code, pl: sl.s.room.players.map((p) => p.id) }));
    for (const { code, pl } of info) for (const id of pl) await hub.handle(id, { t: 'cvJoin', code }); // hamma kiradi
    for (const { sl, code, pl } of info) {
      await until(() => hub.caravan.rooms.get(code)?.game, "karvon o'yini boshlandi");
      await hub.handle(pl[1], { t: 'cvResign' }); // ikkinchisi taslim
      losers.add(pl[1]);
      await until(() => sl.winner !== undefined, 'natija');
      assert.equal(sl.winner?.id, pl[0], "taslim bo'lmagan g'olib");
    }
  };
  await playStage(4);                                  // guruhlar
  await until(() => K.rounds.length === 1, 'yarim final'); await playStage(2);
  await until(() => K.rounds.length === 2, 'final'); await playStage(1);
  await until(() => K.state === 'done', 'karvon turniri tugadi');
  assert(!losers.has(K.rounds[1][0].winner.id));
}

// ---- 5. har natija guruhga (✅/✖️), 3 ta o'tkazib yuborish — avto mag'lubiyat, tomoshabinlar ----
{
  const said = () => calls.filter((c) => c.method === 'sendMessage').map((c) => c.b.text || '');
  assert(said().some((x) => /🏁/.test(x) && /✅/.test(x) && /✖️/.test(x)), "natija xabari: ✅ va ✖️");
  await cmd(1);
  await press(1, 'tp:caravan:1');
  const K = tourOf();
  for (let id = 400; id < 408; id++) { await connect(id); await press(id, `tj:${K.tid}`); }
  await press(1, `ts:${K.tid}`);
  const slots = await until(() => { const l = liveSlots(K); return l.length === 4 && l; }, 'guruhlar');
  for (const sl of slots) for (const p of sl.s.room.players) await hub.handle(p.id, { t: 'cvJoin', code: sl.s.room.code });
  const sl = slots[0];
  const code = sl.s.room.code;
  const r = await until(() => hub.caravan.rooms.get(code)?.game && hub.caravan.rooms.get(code), "o'yin boshlandi");
  // tomoshabin
  const fan = await connect(499);
  await hub.handle('499', { t: 'cvJoin', code });
  const sp = await until(() => fan.out.find((m) => m.t === 'spectate' && m.on), 'tomosha rejimi');
  assert.equal(sp.code, code);
  const st = await until(() => fan.out.filter((m) => m.t === 'cvGame').at(-1), 'tomoshabinga o\'yin holati');
  assert(st.state.spectator && st.state.movable.length === 0);
  assert(!r.players.some((p) => p.id === '499'), "tomoshabin o'yinchi bo'lib qo'shilmadi");
  const p0 = sockets.get(r.players[0].id);
  await until(() => p0.out.some((m) => m.t === 'watchN' && m.code === code && m.n === 1), "o'yinchiga tomoshabinlar soni");
  await hub.handle('499', { t: 'cvAct', a: 'roll' }); // harakat qila olmaydi
  await hub.handle('499', { t: 'unwatch' });
  await until(() => p0.out.filter((m) => m.t === 'watchN').at(-1).n === 0, 'tomoshabin chiqdi');
  // 3 ta yurish o'tkazib yuborildi → darhol mag'lubiyat, raqib g'olib
  const loser = r.game.players[0], other = r.game.players[1];
  loser.timeouts = 3;
  await until(() => sl.winner !== undefined, "avto mag'lubiyat");
  assert.equal(sl.winner.id, other.id);
  assert(said().some((x) => /o'tkazib yubordi/.test(x) && /avtomatik mag'lubiyat/.test(x)), "guruhga e'lon");
  await until(() => r.status === 'over' || !hub.caravan.rooms.has(code), "xona yopildi");
  hub.tour.cancel(K, 'test');
}
// ---- 6. Durak 4 kishilik guruh: o'yindan chiqqan mag'lub, o'yin qolganlar uchun davom etadi ----
{
  await cmd(1);
  await press(1, 'tp:durak:1');
  const D = tourOf();
  for (let id = 500; id < 516; id++) { await connect(id); await press(id, `tj:${D.tid}`); }
  await press(1, `ts:${D.tid}`);
  const slots = await until(() => { const l = liveSlots(D); return l.length === 4 && l; }, 'durak guruhlari');
  const g0 = slots[0], code = g0.s.room.code;
  for (const p of g0.s.room.players) await hub.handle(p.id, { t: 'dkJoin', code });
  const r = await until(() => hub.durak.rooms.get(code)?.game && hub.durak.rooms.get(code), 'durak boshlandi');
  assert.equal(r.game.players.length, 4);
  const quitter = r.game.players[2].id;
  await hub.handle(quitter, { t: 'dkLeave' });
  await until(() => g0.s?.tour.out?.get(quitter) === 'left', 'chiqdi deb belgilandi');
  assert.equal(r.status, 'playing', "o'yin qolganlar uchun davom etadi");
  assert(calls.some((c) => /o'yindan chiqdi/.test(c.b?.text || '')), "e'lon");
  hub.tour.cancel(D, 'test');
}

hub.stop();
console.log('tournament-smoke OK: teng guruhlar, bo\'sh o\'tishlar, ochmaganlar, durang/qur\'a, final, sovrinlar, bekor qilish, natijalar, avto mag\'lubiyat, tomoshabinlar');
process.exit(0);
