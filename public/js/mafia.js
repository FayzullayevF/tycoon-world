// Mafia — klient: tun/kun bosqichlari, rol kartasi, o'yinchilarni tanlash, ovoz berish, tonggi xabarlar.
import { makeGame } from './gamekit.js';

const L = {
  uz: {
    name: 'Mafia', tag: "Guruh bilan o'ynash uchun eng zo'r o'yin: mafiani toping!",
    night: '🌙 Tun {n}', morning: '🌅 Tong', day: '☀️ Kun {n} — muhokama va ovoz', verdict: '⚖️ Hukm',
    roles: { mafia: '🔫 Mafia', doctor: '💉 Shifokor', sheriff: '🕵️ Komissar', civ: '👤 Tinch aholi' },
    roleD: { mafia: "Kechasi sherigingiz bilan bitta qurbon tanlang. Kunduzi o'zingizni oshkor qilmang!", doctor: "Kechasi bitta odamni davolang (ketma-ket ikki marta bir kishini emas).", sheriff: "Kechasi bitta odamni tekshiring — mafia yoki yo'qligini bilasiz.", civ: "Kunduzi muhokama qiling va mafiaga ovoz bering." },
    yourRole: 'Sizning rolingiz', doNight: { mafia: 'Qurbonni tanlang', doctor: 'Kimni davolaysiz?', sheriff: 'Kimni tekshirasiz?', civ: "Shahar uxlayapti… Tong otishini kuting 😴" },
    done: '✓ Tanlandi. Tong otishini kuting…', doVote: 'Kim mafia? Ovoz bering', voted: '✓ Ovoz berildi', skip: "🤷 O'tkazib yuborish", dead: "💀 Siz halok bo'ldingiz — kuzatib turing",
    killed: "💀 Kechasi {p} halok bo'ldi. U {r} edi.", saved: '💉 Shifokor kimnidir qutqarib qoldi! Hech kim halok bo\'lmadi.', quiet: "🌙 Tun tinch o'tdi.",
    out: '⚖️ {p} shahardan chiqarildi. U {r} edi.', noOut: "⚖️ Ovozlar teng — hech kim chiqarilmadi.", isMafia: '🔫 mafia!', notMafia: '✅ toza',
    townWin: "🏙 Tinch aholi yutdi!", mafiaWin: '🔫 Mafia yutdi!', mates: 'Sherigingiz', chatHint: '💬 Muhokama uchun chatdan foydalaning',
    cards: 'Kartalar', cardN: { classic: 'Klassik', noir: 'Noir', neon: 'Neon', gold: 'Oltin' }, packT: '', packD: '',
    rulesList: [
      ['🎭', 'Rollar', "O'yin boshida har kim yashirin rol oladi: Mafia, Shifokor, Komissar yoki Tinch aholi."],
      ['🌙', 'Tun', "Mafia qurbon tanlaydi, Shifokor bittasini davolaydi, Komissar bittasini tekshiradi."],
      ['☀️', 'Kun', "Tongda kim halok bo'lgani aytiladi. Hamma chatda muhokama qiladi va gumon qilingan odamga ovoz beradi."],
      ['⚖️', 'Hukm', "Eng ko'p ovoz olgan shahardan chiqariladi va uning roli ochiladi. Ovozlar teng bo'lsa — hech kim."],
      ['🏆', "G'alaba", "Mafia qolmasa — tinch aholi yutadi. Mafia soni qolganlarga teng bo'lsa — mafia yutadi."],
    ],
  },
  ru: {
    name: 'Мафия', tag: 'Лучшая игра для компании: найдите мафию!',
    night: '🌙 Ночь {n}', morning: '🌅 Утро', day: '☀️ День {n} — обсуждение и голосование', verdict: '⚖️ Приговор',
    roles: { mafia: '🔫 Мафия', doctor: '💉 Доктор', sheriff: '🕵️ Комиссар', civ: '👤 Мирный житель' },
    roleD: { mafia: 'Ночью вместе с напарником выберите жертву. Днём не выдайте себя!', doctor: 'Ночью лечите одного игрока (не одного и того же дважды подряд).', sheriff: 'Ночью проверьте одного игрока — узнаете, мафия ли он.', civ: 'Днём обсуждайте и голосуйте против мафии.' },
    yourRole: 'Ваша роль', doNight: { mafia: 'Выберите жертву', doctor: 'Кого лечить?', sheriff: 'Кого проверить?', civ: 'Город спит… Ждите утра 😴' },
    done: '✓ Выбрано. Ждите утра…', doVote: 'Кто мафия? Голосуйте', voted: '✓ Голос принят', skip: '🤷 Пропустить', dead: '💀 Вы погибли — наблюдайте',
    killed: '💀 Ночью погиб {p}. Он был: {r}.', saved: '💉 Доктор кого-то спас! Никто не погиб.', quiet: '🌙 Ночь прошла спокойно.',
    out: '⚖️ {p} изгнан из города. Он был: {r}.', noOut: '⚖️ Голоса разделились — никто не изгнан.', isMafia: '🔫 мафия!', notMafia: '✅ чист',
    townWin: '🏙 Победили мирные!', mafiaWin: '🔫 Победила мафия!', mates: 'Напарник', chatHint: '💬 Обсуждайте в чате',
    cards: 'Карты', cardN: { classic: 'Классика', noir: 'Нуар', neon: 'Неон', gold: 'Золото' }, packT: '', packD: '',
    rulesList: [
      ['🎭', 'Роли', 'Каждый получает тайную роль: Мафия, Доктор, Комиссар или Мирный житель.'],
      ['🌙', 'Ночь', 'Мафия выбирает жертву, Доктор лечит одного, Комиссар проверяет одного.'],
      ['☀️', 'День', 'Утром объявляют погибшего. Все обсуждают в чате и голосуют за подозреваемого.'],
      ['⚖️', 'Приговор', 'Набравший больше голосов изгоняется, его роль раскрывается. При равенстве — никто.'],
      ['🏆', 'Победа', 'Нет мафии — победа мирных. Мафии столько же, сколько остальных — победа мафии.'],
    ],
  },
  en: {
    name: 'Mafia', tag: 'The best party game for groups: find the mafia!',
    night: '🌙 Night {n}', morning: '🌅 Morning', day: '☀️ Day {n} — discuss and vote', verdict: '⚖️ Verdict',
    roles: { mafia: '🔫 Mafia', doctor: '💉 Doctor', sheriff: '🕵️ Sheriff', civ: '👤 Civilian' },
    roleD: { mafia: 'At night pick a victim with your partner. During the day, stay hidden!', doctor: 'At night heal one player (not the same one twice in a row).', sheriff: 'At night check one player — learn if they are mafia.', civ: 'During the day, discuss and vote out the mafia.' },
    yourRole: 'Your role', doNight: { mafia: 'Pick a victim', doctor: 'Who will you heal?', sheriff: 'Who will you check?', civ: 'The town sleeps… Wait for morning 😴' },
    done: '✓ Chosen. Wait for morning…', doVote: 'Who is the mafia? Vote', voted: '✓ Vote cast', skip: '🤷 Skip', dead: "💀 You're dead — keep watching",
    killed: '💀 {p} was killed last night. They were: {r}.', saved: '💉 The doctor saved someone! Nobody died.', quiet: '🌙 A quiet night.',
    out: '⚖️ {p} was voted out. They were: {r}.', noOut: '⚖️ Tied vote — nobody leaves.', isMafia: '🔫 mafia!', notMafia: '✅ clean',
    townWin: '🏙 The town wins!', mafiaWin: '🔫 The mafia wins!', mates: 'Partner', chatHint: '💬 Use the chat to discuss',
    cards: 'Cards', cardN: { classic: 'Classic', noir: 'Noir', neon: 'Neon', gold: 'Gold' }, packT: '', packD: '',
    rulesList: [
      ['🎭', 'Roles', 'Everyone gets a secret role: Mafia, Doctor, Sheriff or Civilian.'],
      ['🌙', 'Night', 'Mafia picks a victim, the Doctor heals one, the Sheriff checks one.'],
      ['☀️', 'Day', 'In the morning the victim is announced. Everyone discusses in chat and votes.'],
      ['⚖️', 'Verdict', 'The most-voted player leaves and their role is revealed. A tie — nobody.'],
      ['🏆', 'Victory', 'No mafia left — the town wins. Mafia equal to the rest — the mafia wins.'],
    ],
  },
};
const ROLE_E = { mafia: '🔫', doctor: '💉', sheriff: '🕵️', civ: '👤' };

const game = makeGame({
  key: 'mafia', prefix: 'mf', attr: 'mf', emoji: '🎭', maxN: 8, minN: 5, L, loseIcon: '🎭', noBoosts: true,
  reactions: ['👍', '😂', '😮', '😡', '🔥', '🤫'],
  kinds: [{ kind: 'card', plural: 'cards', tab: 'cards', preview: (api, id) => `<span class="mfcard mc-${id} pv"><b>🎭</b></span>` }],
  heroHtml: () => '<div class="qzhero"><span>🔫</span><span>🕵️</span><span>💉</span><span>👤</span></div>',
  rulesDemo: () => '<div class="dkrulesdemo qzhero"><span>🌙</span><span>→</span><span>☀️</span><span>→</span><span>⚖️</span></div>',
  resultTag: (api, p) => `<span class="muted" style="font-size:12px">${p.role ? ROLE_E[p.role] : ''}</span>`,
  onGame(api, g, events) {
    const { C, st } = api;
    const s = st();
    for (const e of events) {
      if (e.k === 'night') { C.sfx('turn'); s.target = null; }
      else if (e.k === 'morning' || e.k === 'verdict') { C.sfx(e.killed != null || e.out != null ? 'lose' : 'win'); C.haptic('medium'); }
      else if (e.k === 'day') { C.sfx('turn'); s.target = null; }
    }
  },
  gameView(api) {
    const { C, T, st } = api;
    const s = st(), g = s.game, me = g.me, P = g.players;
    const myP = P[me];
    const alive = !myP.dead;
    const role = g.role;
    const left = Math.max(0, g.deadline - (Date.now() + (s.clockOff || 0)));
    const nm = (i) => C.esc(i === me ? T('you') : P[i]?.name || '');
    const rName = (r) => T('roles.' + r);
    const phaseT = g.phase === 'night' ? T('night', { n: g.day }) : g.phase === 'day' ? T('day', { n: g.day }) : g.phase === 'morning' ? T('morning') : T('verdict');
    // kim tanlanishi mumkin
    let selectable = () => false;
    let actAttr = '';
    if (alive && g.phase === 'night' && ['mafia', 'doctor', 'sheriff'].includes(role) && g.myAct == null) {
      actAttr = 'act';
      selectable = (i) => !P[i].dead && !(role === 'mafia' && g.mates.includes(i)) && !(role === 'sheriff' && i === me) && !(role === 'doctor' && i === g.lastSaved);
    } else if (alive && g.phase === 'day' && g.myVote == null) {
      actAttr = 'vote';
      selectable = (i) => !P[i].dead && i !== me;
    }
    const aims = new Set((g.mafiaPicks || []).map(([, t]) => t));
    const grid = P.map((p, i) => {
      const sel = selectable(i);
      const chk = g.checked?.[i];
      const votes = g.tally?.[i] || 0;
      const mate = g.mates?.includes(i) && i !== me;
      const tags = [
        p.dead ? `<em class="mfrole">${p.role ? ROLE_E[p.role] : '💀'}</em>` : '',
        chk === true ? `<em class="mfchk bad">${T('isMafia')}</em>` : chk === false ? `<em class="mfchk ok">${T('notMafia')}</em>` : '',
        mate ? `<em class="mfchk mate">🔫 ${T('mates')}</em>` : '',
        aims.has(i) ? '<em class="mfaim">🎯</em>' : '',
        votes ? `<em class="mfvotes">${votes}</em>` : '',
        g.phase === 'day' && p.voted && !p.dead ? '<i class="mfdone">✓</i>' : '',
      ].join('');
      const target = g.myAct === i || g.myVote === i;
      return `<button class="mfp ${p.dead ? 'dead' : ''} ${sel ? 'sel' : ''} ${target ? 'tg' : ''} ${i === me ? 'me' : ''}" ${sel ? `data-mf="${actAttr}" data-i="${i}"` : ''}>${C.avatar(p, 44)}<b>${nm(i)}</b>${p.isBot ? '<span class="mfbot">🤖</span>' : ''}${tags}</button>`;
    }).join('');
    // ko'rsatma
    let hint;
    if (!alive) hint = T('dead');
    else if (g.phase === 'night') hint = g.myAct != null ? T('done') : T('doNight.' + role);
    else if (g.phase === 'day') hint = g.myVote != null ? T('voted') : T('doVote');
    else hint = '';
    // so'nggi xabar
    const last = g.log[g.log.length - 1];
    let news = '';
    if (last && (g.phase === 'morning' || g.phase === 'day') && last.k === 'morning') news = last.killed != null ? T('killed', { p: nm(last.killed), r: rName(last.role) }) : last.saved ? T('saved') : T('quiet');
    if (last && g.phase === 'verdict' && last.k === 'verdict') news = last.out != null ? T('out', { p: nm(last.out), r: rName(last.role) }) : T('noOut');
    const card = C.S.me?.mafia?.card || 'classic';
    return `<div class="dktop">
        <button class="icon-btn glass" data-mf="menu" aria-label="menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
        <div class="dkchips"><span>🎭 ${T('name')}</span></div>
        <span class="pill glass" style="font-size:13px;padding:6px 10px">⏱ <span class="pkclock">${Math.ceil(left / 1000)}</span></span>
      </div>
      <div class="mfwrap ph-${g.phase}">
        <div class="mfphase">${phaseT}</div>
        <div class="mfcard mc-${card}" data-mf="peek"><span class="mfrl">${T('yourRole')}</span><b>${s.hide ? '🎭 ••••' : rName(role)}</b><small>${s.hide ? '' : T('roleD.' + role)}</small></div>
        ${news ? `<div class="mfnews">${news}</div>` : ''}
        <div class="mfgrid">${grid}</div>
        ${hint ? `<div class="dkstatus ${actAttr ? 'my' : 'info'}" style="margin:8px 4px 0">${hint}</div>` : ''}
        ${alive && g.phase === 'day' && g.myVote == null ? `<div style="text-align:center;margin-top:8px"><button class="btn sm ghost" style="width:auto" data-mf="vote" data-i="skip">${T('skip')}</button></div>` : ''}
        ${g.phase === 'day' ? `<div class="muted" style="text-align:center;font-size:12px;margin-top:6px">${T('chatHint')}</div>` : ''}
      </div>
      <div class="dkbarline"><i id="mfBar" style="width:${Math.min(100, (left / 45000) * 100)}%"></i></div>`;
  },
  click(api, d) {
    const { C, st, send } = api;
    const s = st();
    switch (d.mf) {
      case 'act': C.haptic('medium'); return send('Act', { a: 'act', t: Number(d.i) });
      case 'vote': C.haptic('medium'); return send('Act', { a: 'vote', t: d.i === 'skip' ? 'skip' : Number(d.i) });
      case 'peek': s.hide = !s.hide; return C.render();
      default: return undefined;
    }
  },
});

export const { init, onMsg, view, click, active, backTarget, shopBody } = game;
export const mfT = (k, v) => game.T(k, v);
export const subT = () => game.T('tag');
export const vipPreview = () => '<span class="mfcard mc-gold pv"><b>🎭</b></span>';
