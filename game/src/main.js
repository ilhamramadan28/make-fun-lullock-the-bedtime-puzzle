// Lullock: one slow rotating puzzle that dims and quiets, then ends on a
// short breathing cue. No score, no timer, no fail state — the whole point
// is a calm wind down.
import { makeRing, updateRing, spinRing } from './dial.js';
import { renderScene } from './render.js';
import { makeBreath, startBreath, updateBreath } from './breath.js';
import { bindInput } from './input.js';
import { startSound, setDusk, playChime, playBreathSwell, toggleMute, isMuted } from './sound.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const muteButton = document.getElementById('mute');
const againButton = document.getElementById('again');

const state = {
  w: 0,
  h: 0,
  rings: [makeRing(3, 23), makeRing(6, 137)],
  selected: 0,
  dusk: 0,
  breath: makeBreath(),
  done: false,
  coast: 0,
  time: 0,
};

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  state.w = window.innerWidth;
  state.h = window.innerHeight;
  canvas.width = Math.round(state.w * dpr);
  canvas.height = Math.round(state.h * dpr);
  canvas.style.width = `${state.w}px`;
  canvas.style.height = `${state.h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// A scene can be chosen from the address bar, so the maker can photograph
// each part of the night: ?scene=start, mid, breath or end.
function applyScene() {
  const scene = new URLSearchParams(window.location.search).get('scene');
  if (scene === 'mid') {
    state.rings[0].angle = state.rings[0].target;
    state.rings[0].locked = true;
    state.dusk = 0.5;
  } else if (scene === 'breath') {
    for (const ring of state.rings) {
      ring.angle = ring.target;
      ring.locked = true;
    }
    state.dusk = 1;
    startBreath(state.breath);
    state.breath.t = 2.5;
  } else if (scene === 'end') {
    for (const ring of state.rings) {
      ring.angle = ring.target;
      ring.locked = true;
    }
    state.dusk = 1;
    state.done = true;
    againButton.style.display = 'block';
  }
}

function refreshDusk() {
  const locked = state.rings.filter((r) => r.locked).length;
  state.dusk = locked / state.rings.length;
  setDusk(state.dusk);
}

function onLock(ring) {
  playChime(state.dusk);
  refreshDusk();
  if (state.rings.every((r) => r.locked) && !state.breath.active && !state.done) {
    startBreath(state.breath);
    playBreathSwell(true);
  }
}

bindInput(canvas, state, {
  onFirstTouch() {
    startSound();
  },
  onTurn() {},
  onMuteKey() {
    const nowMuted = toggleMute();
    muteButton.textContent = nowMuted ? 'sound off' : 'sound on';
  },
});

muteButton.addEventListener('click', () => {
  startSound();
  const nowMuted = toggleMute();
  muteButton.textContent = nowMuted ? 'sound off' : 'sound on';
});

againButton.addEventListener('click', () => {
  state.rings = [makeRing(3, 71), makeRing(6, 203)];
  state.selected = 0;
  state.dusk = 0;
  state.breath = makeBreath();
  state.done = false;
  state.coast = 0;
  againButton.style.display = 'none';
  setDusk(0);
});

applyScene();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  // A flicked ring coasts gently to a stop.
  if (state.coast !== 0 && !state.done && !state.breath.active) {
    spinRing(state.rings[state.selected], state.coast * dt);
    state.coast *= Math.pow(0.15, dt);
    if (Math.abs(state.coast) < 0.01) state.coast = 0;
  }

  for (const ring of state.rings) {
    if (updateRing(ring, dt)) onLock(ring);
  }

  const breathEvent = updateBreath(state.breath, dt);
  if (breathEvent === 'swell') {
    playBreathSwell(state.breath.phase === 'in');
  } else if (breathEvent === 'done') {
    state.done = true;
    againButton.style.display = 'block';
  }

  renderScene(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
