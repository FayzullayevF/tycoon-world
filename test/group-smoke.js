// Guruhdagi /game: ro'yxat, yozilish, Boshlash, to'lganda avto-start, yolg'iz — bot bilan, natija. Telegram API o'rniga soxta api.
process.env.GROUP_ALONE_MS = '400'; process.env.GROUP_START_MS = '5000'; process.env.GROUP_OPEN_MS = '500'; process.env.GROUP_EXPIRE_MS = '1500';
process.env.CV_BOT_MS = '5'; process.env.BM_BOT_MS = '5'; process.env.DK_BOT_MS = '5'; process.env.SEA_BOT_MS = '5';
import assert from 'node:assert';
const { createStore } = await import('../server/db.js');
const { Hub } = await import('../server/hub.js');
const { TelegramBot } = await import('../server/telegram.js');
const { GROUP_GAMES } = await import('../server/group.js');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, what, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = fn(); if (v) return v; await sleep(20); } assert.fail('kutildi: ' + what); };

const store = await createStore();
const hub = new Hub({ store, payments: null });
const bot = new TelegramBot({ token: 'x', webAppUrl: '', store, onVip() {} });
bot.username = 'TestBot'; bot.hub = hub; hub.payments = bot;
const calls = []; const msgs = new Map(); let mid = 100; let ephemeralOk = true;
bot.api = async (method, b) => {
  calls.push({ method, b });
  if (method === 'sendMessage') {
    if (b.ephemeral_message_parameters) { if (!ephemeralOk) throw new Error('Bad Request'); return { message_id: 0, ephemeral_message_id: ++mid, chat: { id: b.chat_id } }; }
    msgs.set(++mid, b); return { message_id: mid, chat: { id: b.chat_id } };
  }
  if (method === 'editMessageText') msgs.set(b.message_id, b);
  if (method === 'getChatMember') { if (b.user_id === 1) return { status: 'member' }; if (b.user_id === 2) return { status: 'left' }; throw new Error('chat not found'); }
  return true;
};
const chat = { id: -500, type: 'supergroup', title: 'G' };
const from = (id) => ({ id, first_name: 'U<' + id + '>', language_code: 'uz' });
const game = (id, extra = {}) => bot.onUpdate({ update_id: 1, message: { message_id: 1, chat, from: from(id), text: '/game', ...extra } });
const press = async (id, data, message = { message_id: 0, ephemeral_message_id: 5, chat }) => {
  await bot.onUpdate({ callback_query: { id: 'q', from: from(id), data, message } });
  return calls.filter((c) => c.method === 'answerCallbackQuery').at(-1).b.text;
};
const last = () => [...msgs.values()].at(-1);
const btns = (v) => v.reply_markup.inline_keyboard.flat();
const find = (v, p) => btns(v).find((b) => b.callback_data?.startsWith(p))?.callback_data;
const code = (v) => btns(v)[0].url.match(/startapp=(?:[a-z]+_)?([A-Z0-9]{4})$/)[1];
async function connect(id) {
  const ws = { readyState: 1, out: [], send(s) { this.out.push(JSON.parse(s)); }, close() {} };
  await hub.connect(ws, { id: String(id), name: 'U' + id, lang: 'uz' });
  ws.last = (t) => ws.out.filter((m) => m.t === t).at(-1);
  return ws;
}

// 1. ro'yxat: 9 ta o'yin, faqat so'ragan odamga; bir kishiliklar — to'g'ridan-to'g'ri havola
await game(11);
let menu = calls.at(-1).b;
assert.equal(menu.ephemeral_message_parameters.receiver_user_id, 11);
assert.equal(btns(menu).length, GROUP_GAMES.length);
assert(btns(menu).find((b) => b.url?.endsWith('startapp=g_match')) && btns(menu).find((b) => b.url?.endsWith('startapp=g_g2048')));
assert.match(await press(12, 'gp:caravan:11'), /boshqa odam/);
ephemeralOk = false; await game(11); assert(!calls.at(-1).b.ephemeral_message_parameters, 'ephemeral ishlamasa — oddiy xabar'); ephemeralOk = true;

// 2. yolg'iz: 0.4s dan keyin bot bilan boshlanadi
await press(11, 'gp:caravan:11');
let v = last();
assert(/1\/4/.test(v.text) && /U&lt;11&gt;/.test(v.text) && !find(v, 'gs'), 'bitta odamda Boshlash yo\'q');
assert(calls.some((c) => c.method === 'deleteEphemeralMessage'));
const regId = [...msgs.keys()].at(-1);
assert.match(await press(11, 'gp:boom:11'), /ochiq yozilish/);
await until(() => btns(msgs.get(regId))[0]?.url, 'bot bilan boshlanish');
v = msgs.get(regId); assert(/🤖/.test(v.text) && /startapp=cv_/.test(btns(v)[0].url));
const a = await connect(11);
await hub.handle('11', { t: 'cvJoin', code: code(v) });
await until(() => a.last('cvGame'), 'karvon o\'yini');
assert.equal(a.last('cvGame').state.players.length, 2);
await hub.handle('11', { t: 'cvAct' }); // noma'lum harakat — yiqilmasin
await hub.handle('11', { t: 'cvResign' });
await until(() => /o'yin tugadi/.test(msgs.get(regId).text), 'tugadi');
assert([...msgs.values()].some((m) => /🥇/.test(m.text)), 'natija xabari');

// 3. ikki kishi: Boshlash faqat egasiga; kirmagan o'yinchi — avto, kirgach boshqaruv qaytadi
for (const key of ['durak', 'caravan', 'boom', 'tycoon']) {
  await press(21, `gp:${key}:21`);
  const id = [...msgs.keys()].at(-1);
  assert.match(await press(22, find(last(), 'gj')), /qo'shildingiz/);
  assert.match(await press(22, find(last(), 'gj')), /allaqachon/);
  const st = await until(() => find(msgs.get(id), 'gs'), 'Boshlash tugmasi');
  assert.match(await press(22, st), /faqat/);
  await press(21, st);
  await until(() => btns(msgs.get(id))[0]?.url, key + ' boshlandi');
  assert.match(await press(23, 'gj:' + st.slice(3)), /allaqachon boshlangan/);
  const c = code(msgs.get(id));
  const pre = { durak: 'dk', caravan: 'cv', boom: 'bm', tycoon: '' }[key];
  const J = pre ? pre + 'Join' : 'join';
  const x = await connect(21);
  await hub.handle('21', { t: J, code: c });
  const H = key === 'tycoon' ? hub : hub[key];
  const r = H.rooms.get(c);
  await until(() => r.game, key + ' o\'yini ochildi');
  await until(() => r.game.players.find((p) => p.id === '22').auto, 'kirmagan o\'yinchi avto');
  const y = await connect(22);
  await hub.handle('22', { t: J, code: c });
  assert.equal(r.game.players.find((p) => p.id === '22').auto, false);
  assert.equal(r.game.players.find((p) => p.id === '22').connected, true);
  await hub.handle('21', key === 'tycoon' ? { t: 'leave' } : { t: pre + 'Leave' });
  await until(() => /o'yin tugadi/.test(msgs.get(id).text), key + ' tugadi', 20000);
  hub.disconnect(Object.assign(x, { userId: '21' })); hub.disconnect(Object.assign(y, { userId: '22' }));
}

// 4. joylar to'lsa — darhol (Dengiz Jangi 2 kishi); hech kim ochmasa — xona yopiladi
await press(31, 'gp:sea:31');
let id = [...msgs.keys()].at(-1);
await press(32, find(last(), 'gj'));
await until(() => btns(msgs.get(id))[0]?.url, 'to\'ldi → start', 300);
const sc = code(msgs.get(id));
assert(hub.sea.rooms.has(sc));
await until(() => /Hech kim/.test(msgs.get(id).text), 'muddati o\'tdi');
assert(!hub.sea.rooms.has(sc));

// 5. guruh a'zoligi va jonli raqamlar (haqiqiy)
assert.deepEqual([await bot.isGroupMember('1'), await bot.isGroupMember('2'), await bot.isGroupMember('3')], [true, false, null]);
assert.equal(hub.liveMsg().online, hub.clients.size);
await hub.liveLoop(); assert(hub.today >= 5, 'bugungi o\'yinlar sanaldi');
// 5. ilovasi ochiq o'yinchi (boshqa ekranda) — boshlanganda o'zi xonaga yuboriladi; keyin ulangan — ulanishi bilan
{
  const on = await connect(41);
  await press(41, 'gp:durak:41');
  const gid = [...msgs.keys()].at(-1);
  await press(42, find(last(), 'gj'));
  await press(41, await until(() => find(msgs.get(gid), 'gs'), 'Boshlash'));
  const go = await until(() => on.last('gGo'), "ochiq ilovaga gGo");
  assert.equal(go.game, 'durak');
  assert.equal(go.code, code(msgs.get(gid)));
  const late = await connect(42);
  const go2 = await until(() => late.last('gGo'), "keyin ulanganga gGo");
  assert.equal(go2.code, go.code);
  await hub.handle('41', { t: 'dkJoin', code: go.code });
  await hub.handle('42', { t: 'dkJoin', code: go.code });
  await until(() => hub.durak.rooms.get(go.code).game, "ikkalasi kirgach o'yin darhol boshlandi", 3000);
}

hub.stop();
console.log('group-smoke OK: ro\'yxat, yozilish, bot bilan, boshlash, to\'lganda start, avto, natija');
process.exit(0);
