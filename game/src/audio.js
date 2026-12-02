// Soft garden sounds synthesised with the Web Audio API: a pluck for planting, a splash
// for watering, a pop for harvests, coins, a lullaby for nightfall. No files to load.
// The context starts on the first click or key press. M mutes.

let ctx = null;
let master = null;
let noise = null;
let muted = false;

export function unlockAudio() {
  if (ctx !== null) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const Context = window.AudioContext || window.webkitAudioContext;
  if (Context === undefined) return;
  ctx = new Context();
  master = ctx.createGain();
  master.gain.value = 0.3;
  master.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function note(freq, start, duration, type = 'triangle', volume = 0.2) {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

function hiss(duration, from, to, volume) {
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
  src.stop(t + duration);
}

const SOUNDS = {
  plant: () => {
    note(392, 0, 0.12, 'triangle', 0.2);
    note(523, 0.05, 0.14, 'triangle', 0.16);
  },
  water: () => hiss(0.35, 2400, 700, 0.35),
  refill: () => {
    hiss(0.5, 500, 1800, 0.3);
    note(330, 0.3, 0.2, 'sine', 0.15);
  },
  harvest: () => {
    note(659, 0, 0.1, 'square', 0.08);
    note(880, 0.07, 0.16, 'triangle', 0.2);
  },
  clear: () => hiss(0.15, 900, 300, 0.25),
  compost: () => hiss(0.25, 300, 150, 0.4),
  coin: () => {
    note(988, 0, 0.08, 'square', 0.07);
    note(1319, 0.06, 0.18, 'square', 0.07);
  },
  sell: () => [784, 988, 1175, 1568].forEach((f, i) => note(f, i * 0.06, 0.18, 'triangle', 0.16)),
  nope: () => note(196, 0, 0.12, 'sawtooth', 0.06),
  night: () => [523, 440, 392, 330, 262].forEach((f, i) => note(f, i * 0.16, 0.4, 'sine', 0.14)),
  fair: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => note(f, i * 0.12, 0.3, 'triangle', 0.18)),
};

export function playSound(name) {
  if (ctx === null || muted || !SOUNDS[name]) return;
  SOUNDS[name]();
}
