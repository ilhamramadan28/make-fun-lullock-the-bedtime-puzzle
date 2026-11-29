// Hands on the dial: drag a ring to turn it, or choose a ring and nudge it
// with the arrow keys. The turn is always gentle — a fast flick still eases
// to a stop instead of spinning.
import { spinRing } from './dial.js';
import { TAU } from './render.js';

function angleAt(cx, cy, x, y) {
  return Math.atan2(y - cy, x - cx);
}

function ringAtPoint(state, x, y) {
  const cx = state.w / 2;
  const cy = state.h / 2 - 8;
  const unit = Math.min(state.w, state.h);
  const dx = x - cx;
  const dy = y - cy;
  const r = Math.hypot(dx, dy);
  const outer = unit * 0.30;
  const inner = unit * 0.185;
  const tile = unit * 0.042;
  if (Math.abs(r - outer) < tile * 2.2) return 0;
  if (Math.abs(r - inner) < tile * 2.2) return 1;
  return null;
}

export function bindInput(canvas, state, hooks) {
  let dragging = null;
  let lastAngle = 0;
  let velocity = 0;
  let lastMove = 0;

  canvas.addEventListener('pointerdown', (e) => {
    if (state.done || state.breath.active) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ring = ringAtPoint(state, x, y);
    if (ring === null) return;
    state.selected = ring;
    const cx = state.w / 2;
    const cy = state.h / 2 - 8;
    dragging = ring;
    lastAngle = angleAt(cx, cy, x, y);
    velocity = 0;
    lastMove = performance.now();
    canvas.classList.add('dragging');
    canvas.setPointerCapture(e.pointerId);
    hooks.onFirstTouch();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (dragging === null) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = state.w / 2;
    const cy = state.h / 2 - 8;
    const a = angleAt(cx, cy, x, y);
    let d = a - lastAngle;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    const now = performance.now();
    const dt = Math.max(1, now - lastMove);
    velocity = d / (dt / 1000);
    lastMove = now;
    lastAngle = a;
    spinRing(state.rings[dragging], d);
    hooks.onTurn();
  });

  function endDrag() {
    if (dragging === null) return;
    dragging = null;
    canvas.classList.remove('dragging');
    // A gentle flick coasts to a stop instead of snapping dead.
    state.coast = Math.max(-0.6, Math.min(0.6, velocity));
    velocity = 0;
  }

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (e) => {
    if (e.key === '1') state.selected = 0;
    else if (e.key === '2') state.selected = 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (state.done || state.breath.active) return;
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      spinRing(state.rings[state.selected], dir * 0.06);
      hooks.onFirstTouch();
      hooks.onTurn();
      e.preventDefault();
    } else if (e.key === 'm' || e.key === 'M') {
      hooks.onMuteKey();
    }
  });
}
