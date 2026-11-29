// Sound, all synthesised in the browser: a low hum that quiets as the night
// deepens, soft chimes when a ring locks, and a slow swell for the breathing
// cue. Nothing is loaded from a file, and nothing plays before the player
// first touches the page.
let ctx = null;
let humGain = null;
let humOscA = null;
let humOscB = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 1;
  master.connect(ctx.destination);

  // The hum: two low sines a fifth apart, through a gentle low-pass, with a
  // slow swell that never hurries.
  humGain = ctx.createGain();
  humGain.gain.value = 0.0;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  humOscA = ctx.createOscillator();
  humOscA.type = 'sine';
  humOscA.frequency.value = 110;
  humOscB = ctx.createOscillator();
  humOscB.type = 'sine';
  humOscB.frequency.value = 164.81;
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.012;
  lfo.connect(lfoGain);
  lfoGain.connect(humGain.gain);
  humOscA.connect(filter);
  humOscB.connect(filter);
  filter.connect(humGain);
  humGain.connect(master);
  humOscA.start();
  humOscB.start();
  lfo.start();
  return ctx;
}

export function startSound() {
  const c = ensureContext();
  if (!c) return;
  if (c.state === 'suspended') c.resume();
  if (humGain && !muted) {
    humGain.gain.cancelScheduledValues(c.currentTime);
    humGain.gain.setTargetAtTime(0.05, c.currentTime, 2.0);
  }
}

// dusk is 0 at the start of the night and 1 when the last ring locks.
export function setDusk(dusk) {
  if (!ctx || !humGain) return;
  const level = muted ? 0 : 0.05 * (1 - dusk * 0.7);
  humGain.gain.setTargetAtTime(level, ctx.currentTime, 1.5);
}

export function toggleMute() {
  muted = !muted;
  if (ctx && humGain) {
    humGain.gain.setTargetAtTime(muted ? 0 : 0.05, ctx.currentTime, 0.4);
  }
  return muted;
}

export function isMuted() {
  return muted;
}

// A lock chime: three soft notes that fade slowly, quieter late in the night.
export function playChime(dusk) {
  const c = ensureContext();
  if (!c || muted) return;
  if (c.state === 'suspended') c.resume();
  const base = 0.09 * (1 - dusk * 0.5);
  [659.25, 830.61, 987.77].forEach((freq, i) => {
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = c.createGain();
    const t0 = c.currentTime + i * 0.22;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(base, t0 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + 2.5);
  });
}

// One slow breath swell, timed to the cue: in for five seconds, out for five.
export function playBreathSwell(inhale) {
  const c = ensureContext();
  if (!c || muted) return;
  if (c.state === 'suspended') c.resume();
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = inhale ? 220 : 196;
  const gain = c.createGain();
  const t0 = c.currentTime;
  const peak = 0.045;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(peak, t0 + 2.5);
  gain.gain.linearRampToValueAtTime(0.0001, t0 + 5.0);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + 5.1);
}
