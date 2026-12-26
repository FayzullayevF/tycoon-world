// Mafia — 5–8 o'yinchi (kam bo'lsa botlar qo'shiladi). Rollar: Mafia (1–2), Shifokor, Komissar, Tinch aholi.
// Tun: mafia qurbon tanlaydi, shifokor bittasini davolaydi, komissar bittasini tekshiradi.
// Tong: kim halok bo'lgani e'lon qilinadi. Kun: muhokama (chat) va ovoz berish — eng ko'p ovoz olgan chiqariladi (teng bo'lsa — hech kim).
// Mafia qolmasa — aholi yutadi; mafia soni qolganlarga teng yoki ko'p bo'lsa — mafia yutadi.
import { TurnBase } from './turnbase.js';

export const NIGHT_MS = Number(process.env.MF_NIGHT_MS || 25_000);
export const DAY_MS = Number(process.env.MF_DAY_MS || 45_000);
export const SHOW_MS = Number(process.env.MF_SHOW_MS || 5_000);
const MIN = 5;
const BOT_NAMES = ['Akmal', 'Dilnoza', 'Sardor', 'Malika', 'Jasur', 'Nodira', 'Bekzod', 'Laylo'];

export class MafiaGame extends TurnBase {
  constructor(opts) {
    const players = opts.players.slice();
    // kamida 5 kishi: yetmasa botlar qo'shiladi
    let b = 0;
    while (players.length < MIN) {
      const used = new Set(players.map((p) => p.name));
      const name = BOT_NAMES.find((x) => !used.has(x)) || `Bot ${++b}`;
      players.push({ id: `mfbot_${players.length}`, name, isBot: true, level: 'normal' });
    }
    super({ ...opts, players }, () => ({ role: 'civ', dead: false, vote: null, act: null, checked: {} }));
    const n = this.players.length;
    const roles = ['mafia', 'doctor', 'sheriff', ...(n >= 7 ? ['mafia'] : [])];
    while (roles.length < n) roles.push('civ');
    for (let i = roles.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [roles[i], roles[j]] = [roles[j], roles[i]]; }
    this.players.forEach((p, i) => { p.role = roles[i]; });
    this.day = 0;
    this.lastSaved = null;
    this.log = [];
    this.startNight();
  }
  live() { return this.players.map((_, i) => i).filter((i) => !this.players[i].dead && !this.players[i].out); }
  mafiaAlive() { return this.live().filter((i) => this.players[i].role === 'mafia'); }
  startNight() {
    this.phase = 'night';
    this.day++;
    for (const p of this.players) { p.act = null; p.vote = null; }
    this.deadline = this.now() + NIGHT_MS;
    this.emit({ k: 'night', day: this.day });
  }
  nightRole(i) { const r = this.players[i].role; return r === 'mafia' || r === 'doctor' || r === 'sheriff' ? r : null; }
  act(pi, target) {
    const p = this.players[pi];
    if (this.phase !== 'night' || !p || p.dead || p.out || !this.nightRole(pi)) return { err: 'bad' };
    target = Number(target);
    const t = this.players[target];
    if (!t || t.dead || t.out) return { err: 'bad' };
    if (p.role === 'mafia' && t.role === 'mafia') return { err: 'bad' };
    if (p.role === 'sheriff' && target === pi) return { err: 'bad' };
    if (p.role === 'doctor' && target === this.lastSaved) return { err: 'mf_same_save' };
    p.act = target;
    if (p.role === 'sheriff') { p.checked[target] = t.role === 'mafia'; this.emit({ k: 'checked', p: pi, t: target }); }
    if (p.role === 'mafia') this.emit({ k: 'mafiaPick', p: pi, t: target });
    if (this.waitingFor().length === 0) this.resolveNight();
    return { ok: true };
  }
  resolveNight() {
    // mafia ovozlari: ko'pchilik, teng bo'lsa — birinchisi
    const picks = this.mafiaAlive().map((i) => this.players[i].act).filter((x) => x != null);
    let victim = null;
    if (picks.length) {
      const cnt = new Map(); for (const x of picks) cnt.set(x, (cnt.get(x) || 0) + 1);
      victim = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0][0];
    }
    const doc = this.live().find((i) => this.players[i].role === 'doctor');
    const saved = doc != null ? this.players[doc].act : null;
    this.lastSaved = saved;
    let killed = null;
    if (victim != null && victim !== saved) { killed = victim; this.players[victim].dead = true; }
    this.phase = 'morning';
    this.deadline = this.now() + SHOW_MS;
    const e = { k: 'morning', day: this.day, killed, saved: victim != null && victim === saved, role: killed != null ? this.players[killed].role : null };
    this.log.push(e);
    this.emit(e);
    this.checkWin();
  }
  vote(pi, target) {
    const p = this.players[pi];
    if (this.phase !== 'day' || !p || p.dead || p.out) return { err: 'bad' };
    if (target === 'skip') p.vote = 'skip';
    else {
      target = Number(target);
      const t = this.players[target];
      if (!t || t.dead || t.out || target === pi) return { err: 'bad' };
      p.vote = target;
    }
    this.emit({ k: 'vote', p: pi, t: p.vote });
    if (this.waitingFor().length === 0) this.resolveDay();
    return { ok: true };
  }
  tally() {
    const cnt = new Map();
    for (const i of this.live()) { const v = this.players[i].vote; if (v != null && v !== 'skip') cnt.set(v, (cnt.get(v) || 0) + 1); }
    return cnt;
  }
  resolveDay() {
    const cnt = [...this.tally().entries()].sort((a, b) => b[1] - a[1]);
    let out = null;
    if (cnt.length && (cnt.length === 1 || cnt[0][1] > cnt[1][1])) out = cnt[0][0];
    if (out != null) this.players[out].dead = true;
    this.phase = 'verdict';
    this.deadline = this.now() + SHOW_MS;
    const e = { k: 'verdict', day: this.day, out, role: out != null ? this.players[out].role : null, votes: Object.fromEntries(cnt) };
    this.log.push(e);
    this.emit(e);
    this.checkWin();
  }
  checkWin() {
    const maf = this.mafiaAlive().length, town = this.live().length - maf;
    if (maf === 0) return this.finishTeam('town');
    if (maf >= town) return this.finishTeam('mafia');
    return null;
  }
  finishTeam(team) {
    this.phase = 'over';
    this.team = team;
    this.players.forEach((p) => { const win = (p.role === 'mafia') === (team === 'mafia') && !p.resigned; p.place = win ? 1 : 2; });
    this.winner = this.players.findIndex((p) => p.place === 1);
    this.emit({ k: 'over', team });
    return team;
  }
  resign(pi) {
    const p = this.players[pi];
    if (!p || p.out || this.phase === 'over') return { err: 'bad' };
    p.resigned = true; p.out = true; p.dead = true;
    this.emit({ k: 'resign', p: pi, role: p.role });
    if (!this.checkWin() && this.waitingFor().length === 0) this.tick(true);
    return { ok: true };
  }
  waitingFor() {
    if (this.phase === 'night') return this.live().filter((i) => this.nightRole(i) && this.players[i].act == null);
    if (this.phase === 'day') return this.live().filter((i) => this.players[i].vote == null);
    return [];
  }
  // ---- botlar ----
  botAct(pi) {
    const p = this.players[pi];
    if (!p || p.dead || p.out || this.phase === 'over') return false;
    const live = this.live();
    const think = 2500 + ((pi * 7919 + this.day * 104729) % 9000);
    const since = (this.phase === 'night' ? NIGHT_MS : DAY_MS) - (this.deadline - this.now());
    if (since < Math.min(think, (this.phase === 'night' ? NIGHT_MS : DAY_MS) - 3000)) return false;
    const pick = (arr) => arr[Math.floor(this.rnd() * arr.length)];
    if (this.phase === 'night' && this.nightRole(pi) && p.act == null) {
      if (p.role === 'mafia') {
        const mateAct = this.mafiaAlive().map((i) => this.players[i].act).find((x) => x != null);
        const opts = live.filter((i) => this.players[i].role !== 'mafia');
        return !!this.act(pi, mateAct ?? pick(opts)).ok;
      }
      if (p.role === 'doctor') { const opts = live.filter((i) => i !== this.lastSaved); return !!this.act(pi, opts.includes(pi) && this.rnd() < 0.3 ? pi : pick(opts)).ok; }
      if (p.role === 'sheriff') { const opts = live.filter((i) => i !== pi && !(i in p.checked)); return !!this.act(pi, pick(opts.length ? opts : live.filter((i) => i !== pi))).ok; }
    }
    if (this.phase === 'day' && p.vote == null) {
      const others = live.filter((i) => i !== pi);
      let t;
      if (p.role === 'sheriff') t = others.find((i) => p.checked[i] === true);
      if (t == null && p.role === 'mafia') t = pick(others.filter((i) => this.players[i].role !== 'mafia'));
      if (t == null) {
        // ko'pchilikka qo'shiladi yoki tasodifiy
        const cnt = [...this.tally().entries()].filter(([x]) => x !== pi).sort((a, b) => b[1] - a[1]);
        t = cnt.length && this.rnd() < 0.6 ? cnt[0][0] : this.rnd() < 0.12 ? 'skip' : pick(others);
      }
      return !!this.vote(pi, t).ok;
    }
    return false;
  }
  tick(force = false) {
    if (this.phase === 'over' || (!force && this.now() < this.deadline)) return false;
    if (this.phase === 'night') {
      // vaqt tugadi: tanlamagan mafia o'rniga tasodifiy, qolganlar o'tkazib yuboriladi
      const live = this.live();
      for (const i of this.mafiaAlive()) if (this.players[i].act == null && !this.mafiaAlive().some((j) => this.players[j].act != null)) {
        const opts = live.filter((x) => this.players[x].role !== 'mafia');
        this.players[i].act = opts[Math.floor(this.rnd() * opts.length)];
      }
      this.resolveNight();
    } else if (this.phase === 'morning') {
      this.phase = 'day'; this.deadline = this.now() + DAY_MS; this.emit({ k: 'day', day: this.day });
    } else if (this.phase === 'day') this.resolveDay();
    else if (this.phase === 'verdict') this.startNight();
    return true;
  }
  view(i) {
    const me = this.players[i];
    const over = this.phase === 'over';
    const myRole = me?.role;
    const tally = this.phase === 'day' || this.phase === 'verdict' ? Object.fromEntries(this.tally()) : {};
    return {
      me: i, phase: this.phase, day: this.day, winner: over ? (me && me.place === 1 ? i : this.winner) : null, team: this.team || null,
      role: myRole || null, lastSaved: myRole === 'doctor' ? this.lastSaved : null,
      myAct: me?.act ?? null, myVote: me?.vote ?? null,
      checked: myRole === 'sheriff' ? me.checked : {},
      mates: myRole === 'mafia' ? this.players.map((p, k) => (p.role === 'mafia' ? k : -1)).filter((k) => k >= 0) : [],
      mafiaPicks: myRole === 'mafia' && this.phase === 'night' ? this.players.map((p, k) => (p.role === 'mafia' && p.act != null ? [k, p.act] : null)).filter(Boolean) : [],
      tally, log: this.log.slice(-6),
      deadline: this.deadline, serverNow: this.now(), waiting: this.waitingFor(),
      players: this.pubPlayers((p, k) => ({ dead: p.dead, role: p.dead || over || k === i ? p.role : null, voted: this.phase === 'day' ? p.vote != null : false, vote: this.phase === 'verdict' || this.phase === 'day' ? p.vote : null })),
    };
  }
}
