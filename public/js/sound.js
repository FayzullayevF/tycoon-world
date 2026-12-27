// Tycoon World — o'yin ovozlari. Fayl yuklanmaydi: hammasi WebAudio bilan shu yerning o'zida yasaladi.
// Ikki to'plam: 'classic' (hamma uchun) va 'gold' (VIP — yumshoqroq, qo'ng'iroqli tembr).

let ctx = null;
let master = null;
let enabled = true;
let pack = 'classic';

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

// Telefonlarda ovoz faqat birinchi bosishdan keyin ochiladi
const unlock = () => { ac(); window.removeEventListener('pointerdown', unlock, true); };
window.addEventListener('pointerdown', unlock, true);

export function setSound(on, p) { enabled = on !== false; pack = p === 'gold' ? 'gold' : 'classic'; }

// Bitta nota: chastota, boshlanish (s), uzunlik (s), to'lqin, balandlik
function tone(f, at, dur, type = 'sine', vol = 0.3, slideTo = null) {
  const c = ctx;
  const t0 = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
  if (pack === 'gold' && type !== 'noise') {
    // VIP: yuqori oktavada yengil "qo'ng'iroq" qatlami
    const o2 = c.createOscillator(), g2 = c.createGain();
    o2.type = 'sine'; o2.frequency.setValueAtTime(f * 2.01, t0);
    g2.gain.setValueAtTime(0.0001, t0);
    g2.gain.exponentialRampToValueAtTime(vol * 0.35, t0 + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 1.6);
    o2.connect(g2); g2.connect(master);
    o2.start(t0); o2.stop(t0 + dur * 1.6 + 0.02);
  }
}

// Qisqa shovqin (kubik taqillashi, bolg'a)
function noise(at, dur, vol = 0.25, freq = 1800) {
  const c = ctx;
  const t0 = c.currentTime + at;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const s = c.createBufferSource();
  s.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
  const g = c.createGain();
  g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master);
  s.start(t0);
}

const W = () => (pack === 'gold' ? 'triangle' : 'square');

const SFX = {
  dice() { for (let i = 0; i < 5; i++) noise(i * 0.07 + Math.random() * 0.02, 0.05, 0.35, 1400 + Math.random() * 1600); },
  step() { tone(pack === 'gold' ? 880 : 660, 0, 0.06, 'triangle', 0.12); },
  coinIn() { tone(988, 0, 0.09, W(), 0.12); tone(1319, 0.08, 0.22, W(), 0.12); },
  coinOut() { tone(523, 0, 0.12, 'triangle', 0.18); tone(392, 0.1, 0.22, 'triangle', 0.16); },
  buy() { tone(659, 0, 0.1, W(), 0.12); tone(784, 0.08, 0.1, W(), 0.12); tone(1047, 0.16, 0.25, W(), 0.12); },
  build() { noise(0, 0.08, 0.4, 600); noise(0.14, 0.08, 0.4, 700); tone(784, 0.26, 0.2, 'triangle', 0.15); },
  jail() { tone(330, 0, 0.18, 'sawtooth', 0.1, 220); tone(247, 0.2, 0.35, 'sawtooth', 0.1, 165); },
  turn() { tone(880, 0, 0.12, 'sine', 0.2); tone(1175, 0.12, 0.2, 'sine', 0.2); },
  tick() { tone(1600, 0, 0.03, 'square', 0.06); },
  gavel() { noise(0, 0.06, 0.5, 500); tone(196, 0, 0.15, 'triangle', 0.2); },
  bid() { tone(1046, 0, 0.06, 'triangle', 0.12); },
  trade() { tone(587, 0, 0.1, 'sine', 0.15); tone(740, 0.1, 0.1, 'sine', 0.15); tone(880, 0.2, 0.2, 'sine', 0.15); },
  no() { tone(311, 0, 0.18, 'triangle', 0.15, 233); },
  card() { noise(0, 0.12, 0.2, 3000); tone(1319, 0.05, 0.12, 'sine', 0.1); },
  fire() { tone(220, 0, 0.12, 'triangle', 0.18, 90); noise(0, 0.1, 0.25, 900); },
  splash() { noise(0.05, 0.35, 0.3, 700); tone(660, 0.05, 0.18, 'sine', 0.06, 330); },
  boom() { noise(0.02, 0.45, 0.55, 260); tone(110, 0.02, 0.4, 'sawtooth', 0.12, 45); },
  sunk() { noise(0.02, 0.6, 0.55, 220); tone(196, 0.05, 0.5, 'sawtooth', 0.1, 60); [392, 330, 262].forEach((f, i) => tone(f, 0.45 + i * 0.12, 0.2, 'triangle', 0.1)); },
  radar() { [0, 0.35].forEach((at) => tone(1320, at, 0.25, 'sine', 0.12, 1250)); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, i === 5 ? 0.6 : 0.16, W(), 0.13)); },
  lose() { [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.2, 0.3, 'triangle', 0.15)); },
};

// ---- Premium donalar uchun o'z ovozlari (Ludo): har bir VIP dona yurganda, zar tashlaganda va navbati kelganda
// boshqacha eshitiladi — buni xonadagi hamma eshitadi
function crackle(at, n, vol = 0.22) { for (let i = 0; i < n; i++) noise(at + i * 0.028 + Math.random() * 0.02, 0.025, vol * (0.6 + Math.random() * 0.6), 2500 + Math.random() * 3500); }
function whoosh(at, dur, vol, f0, f1) {
  const c = ctx, t0 = c.currentTime + at, len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t0);
}
const bell = (f, at, dur = 0.35, vol = 0.12) => { tone(f, at, dur, 'sine', vol); tone(f * 2.76, at, dur * 0.5, 'sine', vol * 0.35); };
const THEMES = {
  fire: {
    step() { crackle(0, 3, 0.2); whoosh(0, 0.16, 0.35, 500, 1400); },
    dice() { whoosh(0, 0.45, 0.5, 300, 2200); crackle(0.05, 8, 0.18); },
    turn() { whoosh(0, 0.5, 0.55, 200, 1800); crackle(0.1, 10, 0.2); tone(196, 0.05, 0.35, 'sawtooth', 0.06, 392); },
    cap() { noise(0, 0.5, 0.6, 300); whoosh(0, 0.6, 0.6, 1800, 200); crackle(0.1, 12, 0.25); },
    home() { whoosh(0, 0.7, 0.5, 300, 3000); [392, 523, 659, 784].forEach((f, i) => tone(f, 0.1 + i * 0.08, 0.25, 'sawtooth', 0.05)); crackle(0.2, 14, 0.2); },
  },
  snow: {
    step() { bell(2093, 0, 0.18, 0.07); bell(2637, 0.04, 0.16, 0.05); noise(0, 0.05, 0.12, 6000); },
    dice() { for (let i = 0; i < 6; i++) bell([2093, 2349, 2637][i % 3], i * 0.06, 0.15, 0.05); },
    turn() { [1319, 1568, 2093, 2637].forEach((f, i) => bell(f, i * 0.09, 0.45, 0.08)); },
    cap() { noise(0, 0.35, 0.35, 5000); [1568, 1319, 1047].forEach((f, i) => bell(f, 0.05 + i * 0.1, 0.3, 0.08)); },
    home() { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => bell(f, i * 0.1, 0.6, 0.09)); },
  },
  gold: {
    step() { tone(1976, 0, 0.12, 'sine', 0.08); tone(2637, 0.03, 0.15, 'sine', 0.05); },
    dice() { for (let i = 0; i < 5; i++) tone(1800 + Math.random() * 1400, i * 0.06, 0.1, 'sine', 0.06); },
    turn() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.4, 'triangle', 0.09)); },
    cap() { [1568, 1175, 784].forEach((f, i) => tone(f, i * 0.08, 0.3, 'triangle', 0.1)); noise(0, 0.2, 0.3, 4000); },
    home() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, i * 0.09, 0.5, 'triangle', 0.1)); for (let i = 0; i < 8; i++) tone(2000 + Math.random() * 1500, 0.3 + i * 0.05, 0.1, 'sine', 0.05); },
  },
  shadow: {
    step() { tone(110, 0, 0.14, 'sine', 0.25, 70); whoosh(0, 0.14, 0.25, 900, 300); },
    dice() { whoosh(0, 0.4, 0.45, 1200, 200); tone(82, 0, 0.4, 'sine', 0.2, 55); },
    turn() { tone(65, 0, 0.6, 'sawtooth', 0.08, 98); whoosh(0, 0.6, 0.4, 200, 900); tone(311, 0.25, 0.4, 'sine', 0.06); },
    cap() { tone(55, 0, 0.6, 'sawtooth', 0.15, 35); whoosh(0, 0.5, 0.6, 2000, 150); },
    home() { tone(98, 0, 0.8, 'sawtooth', 0.08, 196); [311, 392, 466].forEach((f, i) => tone(f, 0.2 + i * 0.12, 0.5, 'sine', 0.08)); },
  },
  sultan: {
    step() { tone(147, 0, 0.12, 'sine', 0.25, 110); noise(0, 0.04, 0.3, 2500); },
    dice() { [0, 0.1, 0.16, 0.26].forEach((at, i) => { tone(i % 2 ? 220 : 147, at, 0.1, 'sine', 0.22, 110); noise(at, 0.04, 0.25, 2500); }); },
    turn() { [587, 622, 740, 784, 880].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle', 0.09)); tone(147, 0, 0.5, 'sine', 0.2, 110); },
    cap() { tone(110, 0, 0.4, 'sine', 0.3, 60); [880, 784, 622].forEach((f, i) => tone(f, 0.1 + i * 0.09, 0.2, 'triangle', 0.09)); },
    home() { [587, 740, 880, 1175].forEach((f, i) => tone(f, i * 0.1, 0.4, 'triangle', 0.1)); [0, 0.15, 0.3].forEach((at) => noise(at, 0.05, 0.3, 2500)); },
  },
};
export const SOUND_THEMES = Object.keys(THEMES);
/** Premium ovoz: theme — dona turi (fire/snow/gold/shadow/sultan), ev — step/dice/turn/cap/home. Mavzu bo'lmasa — false */
export function sfxTheme(theme, ev) {
  const fn = THEMES[theme]?.[ev];
  if (!fn) return false;
  if (!enabled) return true;
  if (!ac() || ctx.state !== 'running') return true;
  try { fn(); } catch { /* */ }
  return true;
}

export function sfx(name) {
  if (!enabled || !SFX[name]) return;
  if (!ac() || ctx.state !== 'running') return;
  try { SFX[name](); } catch { /* ovoz muhim emas */ }
}
