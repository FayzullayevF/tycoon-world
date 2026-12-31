// Yangi yil tabrigi: faqat 00:00 dan keyin, bir marta; sovg'a 1–10 yanvarda bir marta
import assert from 'assert';
process.env.DATABASE_URL = '';
const { createStore } = await import('../server/db.js');
const { NewYear, NY_AT, NY_GIFT } = await import('../server/newyear.js');
const store = await createStore();
for (const [id, lang] of [['101', 'uz'], ['102', 'ru'], ['103', 'en'], ['104', 'uz']]) await store.getOrCreate(id, { id, name: 'User ' + id, lang });
await store.update('104', { bot_state: 'blocked' });
const sent = [];
const bot = { token: 'x', webAppUrl: 'https://x', apiForm: async (m, p, f) => { if (p.chat_id === 102) throw new Error('sendPhoto: Forbidden: bot was blocked by the user'); sent.push([m, p.chat_id, f.name, p.caption.slice(0, 30)]); }, api: async () => {} };
const marks = [];
let now = NY_AT - 60_000;
const hub = { clients: new Map(), isAdmin: () => false, markBot: async (id, st) => marks.push([String(id), st]),
  setUser: (id, f) => store.update(id, f), addDiamonds: (id, n) => store.inc(id, { diamonds: n }), send() {}, sendMe() {} };
const ny = new NewYear({ store, bot, hub, now: () => now });
await ny.tick(); assert.equal(sent.length, 0, 'yarim tungacha yuborilmaydi');
await ny.claim('101'); assert.equal((await store.get('101')).diamonds, (await store.get('103')).diamonds, "yarim tungacha sovg'a yo'q");
now = NY_AT + 30_000;
await ny.tick();
assert.equal(sent.length, 2, '101 va 103 ga yuborildi (104 bloklagan, 102 xato)');
assert.deepEqual(sent.map((s) => s[2]).sort(), ['ny2027_en.jpg', 'ny2027_uz.jpg']);
assert(marks.some(([id, st]) => id === '102' && st === 'blocked'), '102 bloklagan deb belgilandi');
await ny.tick(); const ny2 = new NewYear({ store, bot, hub, now: () => now }); await ny2.tick();
assert.equal(sent.length, 2, 'qayta yuborilmaydi (server qayta yonsa ham)');
const d0 = (await store.get('101')).diamonds;
await ny.claim('101'); await ny.claim('101');
assert.equal((await store.get('101')).diamonds, d0 + NY_GIFT, "sovg'a bir marta");
console.log('newyear-sim OK', sent.map((s) => s[1] + ':' + s[2]).join(' '));
