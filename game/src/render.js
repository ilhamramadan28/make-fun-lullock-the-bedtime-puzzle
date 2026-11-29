// Everything the player sees, drawn on one canvas: the night sky, the still
// moon, the two rings of phase tiles, and the closing breathing circle.
// No images are loaded; every moon, star and glow is drawn here.
export const TAU = Math.PI * 2;

const PHASE_LIT = [0.0, 0.2, 0.5, 0.8, 1.0, 0.8, 0.5, 0.2];
const PHASE_WAXING = [true, true, true, true, true, false, false, false];

// Stars placed once, in fixed positions, so the sky never shimmers or jumps.
const STARS = [];
{
  let seed = 20261130;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 140; i++) {
    STARS.push({ x: rnd(), y: rnd(), r: 0.5 + rnd() * 1.3, tw: rnd() * TAU });
  }
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixColor(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

// One moon phase: a dark disc with the lit part carved by a terminator ellipse.
export function drawPhase(ctx, x, y, r, phase, glow) {
  const lit = PHASE_LIT[phase];
  const waxing = PHASE_WAXING[phase];
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.clip();
  ctx.fillStyle = '#232c4a';
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  if (lit > 0) {
    const light = `rgba(245, 230, 184, ${0.55 + 0.45 * glow})`;
    ctx.fillStyle = light;
    if (waxing) ctx.fillRect(x, y - r, r, r * 2);
    else ctx.fillRect(x - r, y - r, r, r * 2);
    // The terminator: an ellipse that widens the light past half, or carves
    // the dark back into it below half.
    const rx = r * Math.abs(2 * lit - 1);
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(rx, 0.01), r, 0, 0, TAU);
    if (lit > 0.5) {
      ctx.fillStyle = light;
      ctx.fill();
    } else {
      ctx.fillStyle = '#232c4a';
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.strokeStyle = `rgba(245, 230, 184, ${0.25 + 0.45 * glow})`;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawSky(ctx, w, h, dusk, time) {
  const top = mixColor([26, 36, 80], [4, 6, 15], dusk);
  const bottom = mixColor([58, 66, 118], [10, 13, 30], dusk);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, `rgb(${top[0]},${top[1]},${top[2]})`);
  g.addColorStop(1, `rgb(${bottom[0]},${bottom[1]},${bottom[2]})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Stars come out as the night deepens.
  const starAlpha = 0.15 + 0.75 * dusk;
  for (const s of STARS) {
    const twinkle = 0.7 + 0.3 * Math.sin(time * 0.6 + s.tw);
    ctx.fillStyle = `rgba(230, 236, 255, ${(starAlpha * twinkle * 0.8).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x * w, s.y * h, s.r, 0, TAU);
    ctx.fill();
  }
}

function drawMoon(ctx, cx, cy, r, dusk, time) {
  const breathe = 1 + 0.02 * Math.sin(time * 0.5);
  const glowR = r * 2.6 * breathe;
  const g = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, glowR);
  g.addColorStop(0, `rgba(245, 230, 184, ${0.22 + 0.1 * dusk})`);
  g.addColorStop(1, 'rgba(245, 230, 184, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, glowR, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fillStyle = '#f2e3ae';
  ctx.fill();
  // Two quiet craters, so the moon is a place and not a disc.
  ctx.fillStyle = 'rgba(203, 184, 130, 0.55)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.3, cy - r * 0.15, r * 0.16, 0, TAU);
  ctx.arc(cx + r * 0.25, cy + r * 0.3, r * 0.11, 0, TAU);
  ctx.fill();
}

function drawRing(ctx, cx, cy, radius, ring, tileR, dusk, selected) {
  const targetSteps = Math.round(ring.target / (TAU / 8));
  // Ghost slots: the phases each position wants, drawn faint and still.
  for (let slot = 0; slot < 8; slot++) {
    const a = slot * (TAU / 8) - Math.PI / 2;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    const wanted = (((slot - targetSteps) % 8) + 8) % 8;
    ctx.globalAlpha = 0.28;
    drawPhase(ctx, x, y, tileR * 0.82, wanted, 0);
    ctx.globalAlpha = 1;
  }
  // The ring itself, a thin track the tiles ride on.
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.strokeStyle = selected ? 'rgba(245, 230, 184, 0.5)' : 'rgba(200, 210, 235, 0.22)';
  ctx.lineWidth = selected ? 2.5 : 1.5;
  ctx.stroke();
  // The tiles, each glowing warmer as the ring nears its answer.
  const warmth = 1 - Math.min(Math.abs(ring.target - ring.angle + TAU) % TAU, TAU - ((ring.target - ring.angle + TAU) % TAU)) / (TAU / 8);
  for (let i = 0; i < 8; i++) {
    const a = i * (TAU / 8) + ring.angle - Math.PI / 2;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    const glow = ring.locked ? 1 : Math.max(0, Math.min(1, warmth));
    if (glow > 0.03) {
      const g = ctx.createRadialGradient(x, y, tileR * 0.2, x, y, tileR * 2.2);
      g.addColorStop(0, `rgba(245, 214, 130, ${0.35 * glow})`);
      g.addColorStop(1, 'rgba(245, 214, 130, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, tileR * 2.2, 0, TAU);
      ctx.fill();
    }
    drawPhase(ctx, x, y, tileR, ring.tiles[i], glow);
  }
}

function drawBreath(ctx, cx, cy, maxR, breath, time) {
  const cycle = breath.cycle;
  const t = breath.t;
  let radius;
  let label;
  if (breath.phase === 'in') {
    const k = t / 5;
    radius = maxR * (0.25 + 0.55 * k);
    label = 'breathe in';
  } else if (breath.phase === 'hold') {
    radius = maxR * 0.8;
    label = 'hold';
  } else {
    const k = t / 5;
    radius = maxR * (0.8 - 0.55 * k);
    label = 'breathe out';
  }
  const pulse = 1 + 0.015 * Math.sin(time * 1.2);
  const g = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.6);
  g.addColorStop(0, 'rgba(190, 215, 255, 0.20)');
  g.addColorStop(1, 'rgba(190, 215, 255, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.6, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, radius * pulse, 0, TAU);
  ctx.fillStyle = 'rgba(214, 228, 255, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 238, 255, 0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(238, 242, 251, 0.95)';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(200, 212, 232, 0.8)';
  ctx.fillText(`breath ${cycle + 1} of 3`, cx, cy + maxR * 0.95);
}

export function renderScene(ctx, state) {
  const { w, h, dusk, time, rings, selected, breath, done } = state;
  const cx = w / 2;
  const cy = h / 2 - 8;
  const unit = Math.min(w, h);
  drawSky(ctx, w, h, dusk, time);
  drawMoon(ctx, cx, cy, unit * 0.085, dusk, time);
  drawRing(ctx, cx, cy, unit * 0.30, rings[0], unit * 0.042, dusk, selected === 0 && !done);
  drawRing(ctx, cx, cy, unit * 0.185, rings[1], unit * 0.042, dusk, selected === 1 && !done);
  if (breath.active) {
    ctx.fillStyle = `rgba(3, 5, 12, ${0.45 * dusk})`;
    ctx.fillRect(0, 0, w, h);
    drawBreath(ctx, cx, cy, unit * 0.22, breath, time);
  }
  if (done) {
    ctx.fillStyle = 'rgba(3, 5, 12, 0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(238, 242, 251, 0.95)';
    ctx.font = 'italic 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Sleep well.', cx, cy - 10);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = 'rgba(200, 212, 232, 0.85)';
    ctx.fillText('the moons are resting now', cx, cy + 32);
  }
  // A soft vignette, so the edges fall away like the end of a day.
  const v = ctx.createRadialGradient(cx, cy, unit * 0.35, cx, cy, unit * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, `rgba(0,0,0,${0.35 + 0.3 * dusk})`);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}
