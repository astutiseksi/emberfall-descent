// audio.js — all sound is synthesized with WebAudio: a slow music-box
// waltz in D minor for the descent, and small synth effects for cards,
// hits, block, coins and the tower bell. No audio files, no network.
// Browsers require a user gesture first, so the context is created
// lazily on the first click or keypress (see main.js).

let ctx = null;
let master = null;
let musicTimer = null;
let muted = false;
let step = 0;

// A drowned music-box melody: D minor arpeggios over a slow 3/4 sway.
const MELODY = [
  587.33, 698.46, 880.0, 698.46, 587.33, 523.25, 440.0, 523.25,
  587.33, 698.46, 880.0, 1046.5, 880.0, 698.46, 659.25, 587.33,
  523.25, 587.33, 698.46, 587.33, 440.0, 349.23, 440.0, 523.25,
  466.16, 587.33, 698.46, 587.33, 523.25, 440.0, 392.0, 440.0,
];
const BASS = [146.83, 110.0, 130.81, 116.54];

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

/** One music-box note: bright sine partials with a long decay. */
function pluck(freq, when, gain = 0.16, decay = 1.6) {
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  overtone.type = 'sine';
  overtone.frequency.value = freq * 3.01;
  const og = ctx.createGain();
  og.gain.value = 0.25;
  g.gain.setValueAtTime(gain, when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
  osc.connect(g).connect(master);
  overtone.connect(og).connect(g);
  osc.start(when);
  overtone.start(when);
  osc.stop(when + decay);
  overtone.stop(when + decay);
}

function scheduleMusic() {
  if (!ctx || musicTimer) return;
  const tick = () => {
    if (!ctx) return;
    const now = ctx.currentTime + 0.05;
    pluck(MELODY[step % MELODY.length], now, 0.13, 1.9);
    if (step % 8 === 0) pluck(BASS[(step / 8) % BASS.length | 0], now, 0.2, 3.2);
    if (step % 16 === 8) pluck(MELODY[(step + 4) % MELODY.length] / 2, now, 0.07, 2.4);
    step += 1;
    musicTimer = setTimeout(tick, 420);
  };
  tick();
}

/** Call from the first user gesture; starts context + music. */
export function unlockAudio() {
  if (ensureContext()) scheduleMusic();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() {
  return muted;
}

function noiseBurst(when, seconds, filterFreq, gain) {
  const size = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(when);
}

function tone(freq, when, seconds, type, gain, slideTo) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, when + seconds);
  g.gain.setValueAtTime(gain, when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + seconds);
  osc.connect(g).connect(master);
  osc.start(when);
  osc.stop(when + seconds);
}

/** Named sound effects, all synthesized. */
export function sfx(name) {
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  switch (name) {
    case 'card': noiseBurst(now, 0.12, 1800, 0.25); break;
    case 'hit': tone(160, now, 0.16, 'triangle', 0.4, 60); noiseBurst(now, 0.08, 700, 0.3); break;
    case 'hurt': tone(220, now, 0.22, 'sawtooth', 0.16, 110); break;
    case 'block': tone(880, now, 0.12, 'square', 0.08); tone(1320, now + 0.04, 0.14, 'square', 0.06); break;
    case 'burn': noiseBurst(now, 0.3, 500, 0.22); break;
    case 'heal': pluck(880, now, 0.14, 1.2); pluck(1174.66, now + 0.12, 0.12, 1.4); break;
    case 'coin': tone(1568, now, 0.09, 'square', 0.07); tone(2093, now + 0.07, 0.16, 'square', 0.07); break;
    case 'bell': tone(196, now, 1.8, 'sine', 0.35); tone(294, now, 1.4, 'sine', 0.18); tone(392, now, 1.0, 'sine', 0.1); break;
    case 'turn': pluck(659.25, now, 0.12, 0.9); break;
    case 'win': [587.33, 698.46, 880, 1174.66].forEach((f, i) => pluck(f, now + i * 0.16, 0.16, 1.8)); break;
    case 'lose': [440, 392, 349.23, 293.66].forEach((f, i) => pluck(f, now + i * 0.28, 0.16, 2.2)); break;
    case 'click': tone(660, now, 0.05, 'triangle', 0.1); break;
    default: break;
  }
}
