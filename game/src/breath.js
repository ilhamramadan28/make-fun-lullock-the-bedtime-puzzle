// The closing cue: three slow breaths — in for five seconds, a short hold,
// out for five — then the night is over. Nothing here rushes; the swell in
// sound.js plays on the same clock.
export function makeBreath() {
  return { active: false, phase: 'in', t: 0, cycle: 0, done: false };
}

export function startBreath(breath) {
  breath.active = true;
  breath.phase = 'in';
  breath.t = 0;
  breath.cycle = 0;
  breath.done = false;
}

// Advance the cue by dt seconds. Returns 'swell' when a new inhale or exhale
// begins (so sound can swell with it), 'done' when the third breath ends,
// and null otherwise.
export function updateBreath(breath, dt) {
  if (!breath.active || breath.done) return null;
  breath.t += dt;
  const phaseLength = breath.phase === 'hold' ? 1.5 : 5;
  if (breath.t < phaseLength) return null;
  breath.t = 0;
  if (breath.phase === 'in') {
    breath.phase = 'hold';
    return null;
  }
  if (breath.phase === 'hold') {
    breath.phase = 'out';
    return 'swell';
  }
  // An exhale just ended.
  breath.cycle += 1;
  if (breath.cycle >= 3) {
    breath.done = true;
    breath.active = false;
    return 'done';
  }
  breath.phase = 'in';
  return 'swell';
}
