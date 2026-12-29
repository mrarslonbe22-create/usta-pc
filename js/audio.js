// Barcha tovushlar kodda sintez qilinadi (tashqi fayl yo'q).
let ctx, master, music, sfxBus, noiseBuf, fan, musicTimer;
let muted = false, musicOn = true, vib = true;
export const setMusic = (o) => { musicOn = o; if (music) music.gain.setTargetAtTime(o ? 0.16 : 0, ctx.currentTime, 0.2); };
export const setVib = (o) => { vib = o; };
const buzz = (p) => { if (vib) try { navigator.vibrate?.(p); } catch { /* qo'llanmaydi */ } };

export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp); comp.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  music = ctx.createGain(); music.gain.value = musicOn ? 0.16 : 0; music.connect(master);
  // Xona aks-sadosi
  const len = ctx.sampleRate * 0.5, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4); }
  const rev = ctx.createConvolver(); rev.buffer = ir;
  const wet = ctx.createGain(); wet.gain.value = 0.16;
  sfxBus.connect(rev); music.connect(rev); rev.connect(wet); wet.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  startMusic();
}
export function setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.05); }

function tone(f, dur, { type = 'sine', vol = 0.2, to = f, at = 0, bus = sfxBus, attack = 0.004 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, { f = 2000, q = 1, vol = 0.2, type = 'bandpass', to = f, at = 0 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; b.type = type; b.Q.value = q;
  b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(b); b.connect(g); g.connect(sfxBus); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}

export const sfx = {
  tap() { tone(620, 0.05, { type: 'triangle', vol: 0.08, to: 480 }); },
  pick() { noise(0.09, { f: 1400, to: 2600, vol: 0.1 }); tone(300, 0.07, { vol: 0.08, to: 420 }); },
  place() { buzz(10); tone(150, 0.16, { vol: 0.4, to: 70 }); noise(0.05, { f: 2600, q: 2, vol: 0.22 }); noise(0.03, { f: 5200, q: 3, vol: 0.12, at: 0.04 }); },
  snap() { buzz(22); noise(0.025, { f: 4200, q: 4, vol: 0.5 }); tone(950, 0.04, { type: 'square', vol: 0.07, to: 500 }); noise(0.03, { f: 2300, q: 4, vol: 0.45, at: 0.06 }); tone(190, 0.1, { vol: 0.3, to: 90, at: 0.06 }); },
  ratchet() { noise(0.02, { f: 3300 + Math.random() * 500, q: 6, vol: 0.28 }); tone(120, 0.03, { type: 'sawtooth', vol: 0.05 }); },
  tight() { buzz(14); noise(0.07, { f: 1500, q: 5, vol: 0.4 }); tone(230, 0.12, { type: 'triangle', vol: 0.22, to: 120 }); },
  squish() { noise(0.12, { f: 500 + Math.random() * 300, to: 260, q: 3, vol: 0.13 }); },
  error() { buzz([35, 45, 35]); tone(210, 0.16, { type: 'square', vol: 0.08, to: 150 }); tone(150, 0.22, { type: 'square', vol: 0.08, to: 100, at: 0.13 }); },
  drill() { noise(0.09, { f: 1250, q: 7, vol: 0.12 }); tone(168, 0.1, { type: 'sawtooth', vol: 0.05, to: 176 }); },
  blow() { noise(0.2, { f: 2600, to: 1500, q: 0.7, vol: 0.16 }); },
  meter(ok) { tone(ok ? 1320 : 520, 0.1, { vol: 0.1 }); tone(ok ? 1760 : 390, 0.16, { vol: 0.1, at: 0.1 }); },
  cash() { noise(0.05, { f: 5000, q: 2, vol: 0.2 }); [1319, 1760, 2637].forEach((f, i) => tone(f, 0.5, { vol: 0.1, at: 0.06 + i * 0.07 })); },
  truck() { tone(330, 0.22, { type: 'sawtooth', vol: 0.05 }); tone(415, 0.22, { type: 'sawtooth', vol: 0.05 }); tone(330, 0.35, { type: 'sawtooth', vol: 0.05, at: 0.3 }); tone(415, 0.35, { type: 'sawtooth', vol: 0.05, at: 0.3 }); },
  thud() { tone(95, 0.3, { vol: 0.6, to: 38 }); noise(0.16, { f: 420, to: 150, vol: 0.4, type: 'lowpass' }); },
  bell() { [2093, 2637].forEach((f, i) => tone(f, 0.9, { vol: 0.07, at: i * 0.16 })); },
  step(v = 0.5) { noise(0.045, { f: 260 + Math.random() * 120, type: 'lowpass', vol: 0.4 * v }); noise(0.025, { f: 1900, q: 1.5, vol: 0.05 * v }); },
  level() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35 + i * 0.08, { type: 'square', vol: 0.05, at: i * 0.085 })); tone(131, 1.1, { type: 'triangle', vol: 0.25, at: 0.34 }); },
  door() { noise(0.35, { f: 420, to: 900, q: 1.2, vol: 0.1 }); [1760, 2217].forEach((f, i) => tone(f, 1.1, { vol: 0.06, at: 0.15 + i * 0.13 })); },
  whoosh() { noise(0.6, { f: 200, to: 1600, q: 0.8, vol: 0.14 }); },
  engine() { tone(62, 2.6, { type: 'sawtooth', vol: 0.09, to: 38, attack: 0.3 }); noise(2.4, { f: 190, to: 110, type: 'lowpass', vol: 0.2 }); },
  speak(hi) { const b = hi ? 215 : 118; for (let i = 0; i < 7; i++) tone(b * (0.9 + Math.random() * 0.35), 0.075, { type: 'triangle', vol: 0.05, at: i * 0.105 }); },
  power() { tone(80, 0.5, { type: 'triangle', vol: 0.25, to: 190 }); noise(0.04, { f: 2000, q: 3, vol: 0.35 }); tone(1000, 0.16, { type: 'square', vol: 0.045, at: 0.75 }); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.5, { type: 'triangle', vol: 0.16, at: i * 0.1 }); tone(f / 2, 0.6, { vol: 0.08, at: i * 0.1 }); }); },
  fans(on) {
    if (!ctx) return;
    if (on && !fan) {
      const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf; s.loop = true; b.type = 'lowpass'; b.frequency.value = 160; b.frequency.setTargetAtTime(620, ctx.currentTime, 0.9);
      g.gain.value = 0; g.gain.setTargetAtTime(0.075, ctx.currentTime, 0.7);
      s.connect(b); b.connect(g); g.connect(sfxBus); s.start(); fan = { s, g };
    } else if (!on && fan) { const f = fan; fan = null; f.g.gain.setTargetAtTime(0, ctx.currentTime, 0.4); f.s.stop(ctx.currentTime + 2.5); }
  },
};

// Sokin fon musiqasi
function startMusic() {
  const chords = [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392], [164.8, 196, 246.9, 329.6]];
  let bar = 0;
  const play = () => {
    if (!ctx || muted || document.hidden) return;
    const c = chords[bar++ % 4];
    c.forEach((f) => tone(f, 4.2, { type: 'triangle', vol: 0.13, bus: music, attack: 0.9 }));
    tone(c[0] / 2, 3.2, { vol: 0.4, bus: music, attack: 0.05 });
    for (let i = 0; i < 6; i++) if (Math.random() < 0.6) tone(c[Math.floor(Math.random() * 4)] * 2, 0.9, { vol: 0.17, at: i * 0.66 + 0.02, bus: music });
  };
  play(); clearInterval(musicTimer); musicTimer = setInterval(play, 4000);
}
