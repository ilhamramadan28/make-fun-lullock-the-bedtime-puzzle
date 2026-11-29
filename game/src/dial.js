// The puzzle itself: two slow rings of moon-phase tiles around a still moon.
// Each ring turns on its own. A ring locks when every tile sits on the slot
// whose phase it carries; the lock is the only progress the session keeps.
import { TAU } from './render.js';

export const TILE_COUNT = 8;
export const STEP = TAU / TILE_COUNT;

// The eight phases, as a lit fraction and the side the light falls on.
const PHASES = [
  { lit: 0.0, waxing: true },
  { lit: 0.2, waxing: true },
  { lit: 0.5, waxing: true },
  { lit: 0.8, waxing: true },
  { lit: 1.0, waxing: true },
  { lit: 0.8, waxing: false },
  { lit: 0.5, waxing: false },
  { lit: 0.2, waxing: false },
];

export function phaseOf(tile) {
  return PHASES[tile % TILE_COUNT];
}

// A ring: tiles in phase order around the circle, a target rotation (in steps)
// that lines every tile up with the slot carrying the same phase, and the
// rotation it sits at now, in radians.
export function makeRing(targetSteps, startDegrees) {
  return {
    tiles: [0, 1, 2, 3, 4, 5, 6, 7],
    target: (targetSteps * STEP) % TAU,
    angle: (startDegrees * Math.PI) / 180,
    locked: false,
    locking: false,
    lockEase: 0,
  };
}

// How far a ring is from its answer, in radians, wrapped to [-PI, PI].
export function distanceToAnswer(ring) {
  let d = (ring.target - ring.angle) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

// Warmth of one tile: 1 when its phase sits on its slot, 0 a full step away.
// The tiles glow warmer as the ring nears its answer, so the player can feel
// the way without any number or arrow telling them.
export function tileWarmth(ring, slot) {
  const d = Math.abs(distanceToAnswer(ring));
  const step = Math.min(d / STEP, 1);
  return 1 - step;
}

export function ringIsAligned(ring) {
  return Math.abs(distanceToAnswer(ring)) < (6 * Math.PI) / 180;
}

// Ease a nearly-aligned ring the last few degrees into its answer.
export function updateRing(ring, dt) {
  if (ring.locked) return false;
  if (ring.locking) {
    ring.lockEase = Math.min(1, ring.lockEase + dt / 1.2);
    const eased = 1 - Math.pow(1 - ring.lockEase, 3);
    ring.angle += distanceToAnswer(ring) * eased * 0.2;
    if (ring.lockEase >= 1) {
      ring.angle = ring.target;
      ring.locked = true;
      ring.locking = false;
      return true;
    }
    return false;
  }
  if (ringIsAligned(ring)) {
    ring.locking = true;
    ring.lockEase = 0;
  }
  return false;
}

export function spinRing(ring, deltaRadians) {
  if (ring.locked || ring.locking) return;
  ring.angle = (ring.angle + deltaRadians) % TAU;
}
