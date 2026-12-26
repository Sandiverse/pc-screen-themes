/* JARVIS-style HUD for the NZXT Kraken Elite 360 screen (round, 640×640).
 * Seamless 6 s loop at 25 fps: every ring turns by a multiple of its own
 * symmetry and every pulse is a whole number of cycles per loop, so the last
 * frame flows into the first. Neon comes from a bloom pass, not shadows. */
(function () {
'use strict';

const S = 640, C = 320, TAU = Math.PI * 2;
const LOOP = 6, FPS = 25, FRAMES = LOOP * FPS;
// colours and themes live in palette.js. A theme is [structure, live parts]: rings, bands and dial take the
// first colour; voice, radar, orbiters, reticle and waveform take the second
let { BASE, ACC, HOT, HOT2, gain, gain2 } = Palette.resolve('verde');
const g = a => `rgba(${BASE[0]},${BASE[1]},${BASE[2]},${Math.min(1, a * gain)})`;
const g2 = a => `rgba(${ACC[0]},${ACC[1]},${ACC[2]},${Math.min(1, a * gain2)})`;
const hot = a => `rgba(${HOT[0]},${HOT[1]},${HOT[2]},${a})`;
const hot2 = a => `rgba(${HOT2[0]},${HOT2[1]},${HOT2[2]},${a})`;
const TITLE = 'Orbitron, sans-serif', MONO = '"Share Tech Mono", Consolas, monospace';
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const phase = t => (((t % LOOP) + LOOP) % LOOP) / LOOP;
const spin = (t, turns) => TAU * turns * phase(t);
const wave = (t, k, o = 0) => Math.sin(TAU * k * phase(t) + o);
const deg = d => (d * Math.PI) / 180;

let SCENE, HEX, SCAN;
// CLEAN: the version for NZXT CAM's temperature overlay — dark centre, no text under the numbers.
// CAM: which overlay ('dual' | 'single' | 'triple', geometry in cam-layouts.js); the centre is laid out for it.
let CLEAN = false, CAM = 'dual';
function canvas(w = S, h = S) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function arc(c, r, a0, a1, lw, style) { c.beginPath(); c.arc(C, C, r, a0, a1); c.lineWidth = lw; c.strokeStyle = style; c.stroke(); }
const ring = (c, r, lw, style) => arc(c, r, 0, TAU, lw, style);
function font(c, size, family, weight = 400, spacing = 0) { c.font = `${weight} ${size}px ${family}`; c.letterSpacing = `${spacing}px`; }
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
// text laid along a circle, centred on angle `at` (radians, 0 = right, clockwise)
function arcText(c, text, r, at, color, inward = false) {
  const widths = [...text].map(ch => c.measureText(ch).width), total = widths.reduce((a, b) => a + b, 0);
  let a = at - (inward ? -1 : 1) * (total / r) / 2;
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  [...text].forEach((ch, i) => {
    const step = widths[i] / r, mid = a + (inward ? -1 : 1) * step / 2;
    c.save(); c.translate(C + Math.cos(mid) * r, C + Math.sin(mid) * r); c.rotate(mid + (inward ? -Math.PI / 2 : Math.PI / 2));
    c.fillText(ch, 0, 0); c.restore();
    a += (inward ? -1 : 1) * step;
  });
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
}

// voice envelope: JARVIS "speaking" in phrases
const voice = t => 0.35 + 0.65 * Math.pow(0.5 + 0.5 * wave(t, 2, -1.2), 1.5) * (0.75 + 0.25 * wave(t, 9));

function scene(c, t) {
  c.clearRect(0, 0, S, S);
  c.drawImage(HEX, 0, 0);
  c.lineCap = 'butt';

  // 1 — outer dial: 120 ticks, drifting 6° (two ticks) per loop
  c.save(); c.translate(C, C); c.rotate(spin(t, 6 / 360));
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * TAU, major = i % 5 === 0;
    c.beginPath(); c.moveTo(Math.cos(a) * 300, Math.sin(a) * 300); c.lineTo(Math.cos(a) * (major ? 315 : 307), Math.sin(a) * (major ? 315 : 307));
    c.lineWidth = major ? 2 : 1; c.strokeStyle = g(major ? 0.85 : 0.4); c.stroke();
  }
  c.restore();
  ring(c, 296, 1, g(0.35));

  // orbiters riding the 296 ring, with fading trails (3-fold, one turn per loop)
  for (let k = 0; k < 3; k++) {
    const a = -spin(t, 1) + (k * TAU) / 3;
    for (let s = 0; s < 14; s++) arc(c, 296, a + s * 0.012, a + (s + 1) * 0.012, 2.4, g2(0.9 * (1 - s / 14)));
    c.fillStyle = hot2(1); c.beginPath(); c.arc(C + Math.cos(a) * 296, C + Math.sin(a) * 296, 3.2, 0, TAU); c.fill();
  }

  // 2 — three long arcs, counter-rotating a third of a turn per loop
  for (let k = 0; k < 3; k++) {
    const a0 = -spin(t, 1 / 3) + (k * TAU) / 3 + deg(10);
    arc(c, 284, a0, a0 + deg(78), 3, g(0.85));
    for (const e of [a0, a0 + deg(78)]) { c.fillStyle = g(1); c.beginPath(); c.arc(C + Math.cos(e) * 284, C + Math.sin(e) * 284, 3, 0, TAU); c.fill(); }
  }

  // 3 — dashed ring, 72 dashes, 30° per loop (slow enough not to strobe at 25 fps)
  c.save(); c.translate(C, C); c.rotate(spin(t, 30 / 360));
  c.setLineDash([(272 * TAU) / 72 * 0.55, (272 * TAU) / 72 * 0.45]);
  c.beginPath(); c.arc(0, 0, 272, 0, TAU); c.lineWidth = 2; c.strokeStyle = g(0.5); c.stroke();
  c.setLineDash([]); c.restore();

  // 4 — the thick band (2-fold pattern, half a turn per loop)
  ring(c, 252, 12, g(0.1));
  const band = [[0, 110], [128, 146], [160, 166]];
  for (let k = 0; k < 2; k++) for (const [s0, s1] of band) {
    const a0 = spin(t, 1 / 2) + deg(s0 + k * 180), a1 = spin(t, 1 / 2) + deg(s1 + k * 180);
    arc(c, 252, a0, a1, 12, g(0.42));
    arc(c, 258.5, a0, a1, 1.2, g(1)); arc(c, 245.5, a0, a1, 1.2, g(1));
  }

  // 5 — bearing labels with a pointer running round once per loop
  const pointer = spin(t, 1) - Math.PI / 2;
  font(c, 11, MONO, 400, 1);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < (CLEAN ? 0 : 12); i++) {
    const a = deg(i * 30) - Math.PI / 2;
    let d = Math.abs(((pointer - a) % TAU + TAU) % TAU); d = Math.min(d, TAU - d);
    c.fillStyle = g(0.45 + 0.55 * Math.exp(-d * 6));
    c.fillText(String(i * 30).padStart(3, '0'), C + Math.cos(a) * 230, C + Math.sin(a) * 230);
  }
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.save(); c.translate(C + Math.cos(pointer) * 241, C + Math.sin(pointer) * 241); c.rotate(pointer);
  c.fillStyle = g2(1); c.beginPath(); c.moveTo(-5, 0); c.lineTo(3, -5); c.lineTo(3, 5); c.closePath(); c.fill(); c.restore();

  // 6 — the voice: 96 radial bars, mirrored left/right like a spoken waveform
  const v = voice(t);
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * TAU - Math.PI / 2, j = Math.min(i, 96 - i);
    const amp = clamp(0.45 + 0.22 * Math.sin(TAU * 3 * phase(t) + j * 0.55) + 0.17 * Math.sin(TAU * 17 * phase(t) - j * 0.37 + 1.3) + 0.14 * Math.sin(TAU * 23 * phase(t) + j * 1.17 + 0.4) + 0.1 * Math.sin(TAU * 5 * phase(t) + j * 0.21)) * v;
    const r0 = 186, r1 = r0 + 4 + amp * 28;
    c.beginPath(); c.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0); c.lineTo(C + Math.cos(a) * r1, C + Math.sin(a) * r1);
    // quiet where CAM's text reaches the ring: the sides for dual/triple, top and bottom (logo, label) for single
    const side = !CLEAN ? 1 : 0.2 + 0.8 * Math.abs(CAM === 'single' ? Math.cos(a) : Math.sin(a));
    c.lineWidth = 2.6; c.strokeStyle = g2((0.3 + 0.65 * amp) * side); c.stroke();
  }

  // 7 — reticle: four brackets, a quarter turn per loop
  ring(c, 176, 1, g(0.4));
  for (let k = 0; k < 4; k++) {
    const a = spin(t, 1 / 4) + (k * TAU) / 4 + Math.PI / 4;
    arc(c, 176, a - deg(8), a + deg(8), 3, g2(0.95));
    for (const e of [a - deg(8), a + deg(8)]) {
      c.beginPath(); c.moveTo(C + Math.cos(e) * 176, C + Math.sin(e) * 176); c.lineTo(C + Math.cos(e) * 168, C + Math.sin(e) * 168);
      c.lineWidth = 2; c.strokeStyle = g2(0.95); c.stroke();
    }
  }

  // 8 — inner arc pair, counter-rotating half a turn per loop
  for (let k = 0; k < 2; k++) {
    const a0 = -spin(t, 1 / 2) + k * Math.PI;
    arc(c, 160, a0, a0 + deg(150), 2, g(0.8));
    c.fillStyle = hot(0.9); c.beginPath(); c.arc(C + Math.cos(a0 + deg(150)) * 160, C + Math.sin(a0 + deg(150)) * 160, 2.6, 0, TAU); c.fill();
  }

  // 9 — radar sweep, one turn per loop, with contacts that flare as it passes
  const sw = spin(t, 1) - Math.PI / 2;
  const cg = c.createConicGradient(sw - deg(75), C, C);
  cg.addColorStop(0, g2(0)); cg.addColorStop(75 / 360, g2(0.2)); cg.addColorStop(75 / 360 + 0.0005, g2(0)); cg.addColorStop(1, g2(0));
  c.beginPath(); c.arc(C, C, 296, 0, TAU); c.arc(C, C, 134, 0, TAU, true); c.fillStyle = cg; c.fill();
  c.beginPath(); c.moveTo(C + Math.cos(sw) * 134, C + Math.sin(sw) * 134); c.lineTo(C + Math.cos(sw) * 296, C + Math.sin(sw) * 296);
  c.lineWidth = 1.6; c.strokeStyle = g2(0.75); c.stroke();
  for (let k = 0; k < 7; k++) {
    const a = hash(k) * TAU - Math.PI / 2, r = 140 + hash(k + 9) * 140;
    const since = ((sw - a) % TAU + TAU) % TAU, f = Math.exp(-since * 2.2);
    if (f < 0.02) continue;
    c.save(); c.translate(C + Math.cos(a) * r, C + Math.sin(a) * r); c.rotate(Math.PI / 4);
    c.strokeStyle = g2(f); c.lineWidth = 1.5; c.strokeRect(-4, -4, 8, 8);
    c.fillStyle = hot2(f); c.fillRect(-1.5, -1.5, 3, 3); c.restore();
  }

  // CLEAN: a dark plate for CAM's numbers to sit on
  if (CLEAN) {
    const plate = c.createRadialGradient(C, C, 0, C, C, 236);
    plate.addColorStop(0, 'rgba(0,0,0,0.94)'); plate.addColorStop(0.6, 'rgba(0,0,0,0.88)'); plate.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = plate; c.beginPath(); c.arc(C, C, 236, 0, TAU); c.fill();
  }

  // 10 — telemetry along the inner rim
  // (single: CAM's logo and label sit at ±122…171, so both arcs move out to r 200; triple: the name drops to
  // r 172 to clear the label under the big number)
  font(c, 12, MONO, 400, 2);
  arcText(c, 'NEURAL LINK ESTABLISHED', CLEAN && CAM === 'single' ? 200 : 144, -Math.PI / 2, g(0.6));
  const step = Math.floor(phase(t) * FRAMES / 3);
  const hex = n => Math.floor(hash(n) * 0xffff).toString(16).toUpperCase().padStart(4, '0');
  if (CLEAN) { font(c, 15, TITLE, 700, 5); arcText(c, 'J.A.R.V.I.S.', { dual: 148, triple: 172, single: 200 }[CAM], Math.PI / 2, hot(0.92), true); }
  else arcText(c, `0x${hex(step)} · ${hex(step + 77)} · ${hex(step + 151)}`, 144, Math.PI / 2, g(0.5), true);

  if (CLEAN && CAM === 'single') { centreSingle(c, t, v); return; }
  if (CLEAN) {
    // the centre, built around CAM's numbers (measured from the cooler: digits span about
    // ±250 × −86…+32, labels +74…+129, a ~56 px gap between CPU and GPU)
    const per = (TAU * 124) / 72;                       // faint dashed ring, five dashes per loop
    c.save(); c.translate(C, C); c.rotate(spin(t, 5 / 72)); c.setLineDash([per * 0.38, per * 0.62]);
    c.beginPath(); c.arc(0, 0, 124, 0, TAU); c.lineWidth = 1; c.strokeStyle = g(0.28); c.stroke(); c.restore();
    // JARVIS's voice, above the numbers
    const wy = C - 104;
    c.beginPath();
    for (let i = 0; i <= 56; i++) {
      const x = C - 62 + (i / 56) * 124, e = Math.sin((i / 56) * Math.PI);
      const y = wy + e * v * 7 * (Math.sin(i * 0.9 + TAU * 13 * phase(t)) * 0.6 + Math.sin(i * 0.37 - TAU * 7 * phase(t)) * 0.4);
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.lineWidth = 1.5; c.strokeStyle = g2(0.9); c.stroke();
    for (const x of [C - 70, C + 70]) { c.beginPath(); c.moveTo(x, wy - 6); c.lineTo(x, wy + 6); c.lineWidth = 1.2; c.strokeStyle = g(0.55); c.stroke(); }
    // the spine between CPU and GPU, with a pulse running down it twice per loop
    // (triple: it runs along CAM's own divider, between the big number and the small ones)
    const sx = C + (CAM === 'triple' ? 108 : 0);
    const y0 = C - 80, y1 = C + 76;
    c.beginPath(); c.moveTo(sx, y0); c.lineTo(sx, y1); c.lineWidth = 1.2; c.strokeStyle = g(0.4); c.stroke();
    for (let y = y0 + 12; y < y1; y += 24) { c.beginPath(); c.moveTo(sx - 4, y); c.lineTo(sx + 4, y); c.lineWidth = 1; c.strokeStyle = g(0.35); c.stroke(); }
    const u = (phase(t) * 2) % 1, py = y0 + (y1 - y0) * u;
    const pulse = c.createLinearGradient(0, py - 26, 0, py);
    pulse.addColorStop(0, g2(0)); pulse.addColorStop(1, g2(0.95 * Math.sin(Math.PI * u)));
    c.fillStyle = pulse; c.fillRect(sx - 1.5, py - 26, 3, 26);
    // a small core between the labels
    const cy = C + 98;
    c.beginPath(); c.arc(C, cy, 15, 0, TAU); c.lineWidth = 1.5; c.strokeStyle = g(0.85); c.stroke();
    for (let k = 0; k < 3; k++) { const a0 = spin(t, 1 / 3) + (k * TAU) / 3; c.beginPath(); c.arc(C, cy, 10, a0, a0 + deg(80)); c.lineWidth = 2; c.strokeStyle = g2(0.95); c.stroke(); }
    for (let k = 0; k < 4; k++) {
      const a = -spin(t, 1 / 4) + (k * TAU) / 4 + Math.PI / 4;
      c.beginPath(); c.moveTo(C + Math.cos(a) * 19, cy + Math.sin(a) * 19); c.lineTo(C + Math.cos(a) * 24, cy + Math.sin(a) * 24); c.lineWidth = 1.5; c.strokeStyle = g(0.7); c.stroke();
    }
    c.fillStyle = hot2(0.95); c.beginPath(); c.arc(C, cy, 3 + 0.8 * wave(t, 4), 0, TAU); c.fill();
    return;
  }

  // 11 — the core
  ring(c, 128, 1.5, g(0.7));
  c.save(); c.setLineDash([2, 5]); ring(c, 121, 1, g(0.45)); c.restore();
  const glow = c.createRadialGradient(C, C, 0, C, C, 124);
  glow.addColorStop(0, g(0.2 * (0.7 + 0.3 * v))); glow.addColorStop(1, g(0));
  c.fillStyle = glow; c.beginPath(); c.arc(C, C, 124, 0, TAU); c.fill();
  c.textAlign = 'center';
  font(c, 11, MONO, 400, 4); c.fillStyle = g(0.65); c.fillText('A.I. INTERFACE', C + 2, C - 34);
  font(c, 30, TITLE, 700, 4); c.fillStyle = hot(0.97); c.fillText('J.A.R.V.I.S.', C + 2, C + 10);
  // spoken waveform under the name
  c.beginPath();
  for (let i = 0; i <= 56; i++) {
    const x = C - 70 + (i / 56) * 140, e = Math.sin((i / 56) * Math.PI);
    const y = C + 34 + e * v * 9 * (Math.sin(i * 0.9 + TAU * 13 * phase(t)) * 0.6 + Math.sin(i * 0.37 - TAU * 7 * phase(t)) * 0.4);
    if (i) c.lineTo(x, y); else c.moveTo(x, y);
  }
  c.lineWidth = 1.6; c.strokeStyle = g2(0.95); c.stroke();
  font(c, 11, MONO, 400, 4); c.fillStyle = g(0.75); c.fillText('SYSTEM ONLINE', C + 8, C + 64);
  if (Math.floor(phase(t) * 24) % 2 === 0) { c.fillStyle = g2(1); c.fillRect(C - 82, C + 56, 7, 7); }
  c.textAlign = 'left';
}

// CLEAN + single: CAM draws one big centred number (about ±120, −67…+87, its degree sign out to +165),
// the NZXT logo above it (−152…−122) and a label below (+129…+171). The centre frames that column.
function centreSingle(c, t, v) {
  // JARVIS's voice, between the logo and the number
  const wy = C - 95;
  c.beginPath();
  for (let i = 0; i <= 56; i++) {
    const x = C - 62 + (i / 56) * 124, e = Math.sin((i / 56) * Math.PI);
    const y = wy + e * v * 7 * (Math.sin(i * 0.9 + TAU * 13 * phase(t)) * 0.6 + Math.sin(i * 0.37 - TAU * 7 * phase(t)) * 0.4);
    if (i) c.lineTo(x, y); else c.moveTo(x, y);
  }
  c.lineWidth = 1.5; c.strokeStyle = g2(0.9); c.stroke();
  for (const x of [C - 70, C + 70]) { c.beginPath(); c.moveTo(x, wy - 6); c.lineTo(x, wy + 6); c.lineWidth = 1.2; c.strokeStyle = g(0.55); c.stroke(); }

  // brackets framing the number, just inside the voice ring; a pulse runs down the left and up the right
  const y0 = C - 72, y1 = C + 92;
  for (const s of [-1, 1]) {
    const x = C + s * 182;
    c.beginPath(); c.moveTo(x - s * 10, y0); c.lineTo(x, y0); c.lineTo(x, y1); c.lineTo(x - s * 10, y1);
    c.lineWidth = 1.2; c.strokeStyle = g(0.45); c.stroke();
    for (let y = y0 + 14; y < y1 - 6; y += 24) { c.beginPath(); c.moveTo(x - s * 5, y); c.lineTo(x, y); c.lineWidth = 1; c.strokeStyle = g(0.35); c.stroke(); }
    const u = (phase(t) * 2 + (s > 0 ? 0.5 : 0)) % 1;
    const head = s < 0 ? y0 + (y1 - y0) * u : y1 - (y1 - y0) * u, tail = head - s * -26 * (s < 0 ? -1 : 1);
    const top = Math.min(head, tail), len = Math.abs(head - tail);
    const pulse = c.createLinearGradient(0, tail, 0, head);
    pulse.addColorStop(0, g2(0)); pulse.addColorStop(1, g2(0.95 * Math.sin(Math.PI * u)));
    c.fillStyle = pulse; c.fillRect(x - 1.5, top, 3, len);
  }

  // two small cores beside the label
  for (const s of [-1, 1]) {
    const cx = C + s * 138, cy = C + 150;
    c.beginPath(); c.arc(cx, cy, 12, 0, TAU); c.lineWidth = 1.4; c.strokeStyle = g(0.8); c.stroke();
    for (let k = 0; k < 3; k++) { const a0 = s * spin(t, 1 / 3) + (k * TAU) / 3; c.beginPath(); c.arc(cx, cy, 8, a0, a0 + deg(80)); c.lineWidth = 1.8; c.strokeStyle = g2(0.95); c.stroke(); }
    c.fillStyle = hot2(0.95); c.beginPath(); c.arc(cx, cy, 2.4 + 0.6 * wave(t, 4, s > 0 ? Math.PI : 0), 0, TAU); c.fill();
  }
}

function render(ctx, t) {
  const s = SCENE.getContext('2d');
  scene(s, t);
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S, S);
  ctx.globalCompositeOperation = 'lighter';
  const flicker = 0.95 + 0.05 * wave(t, 6);
  Glow.draw(ctx, SCENE, flicker);   // bloom: glow.js
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.fillStyle = ctx.createPattern(SCAN, 'repeat'); ctx.fillRect(0, 0, S, S);
  const vig = ctx.createRadialGradient(C, C, 296, C, C, 324);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, S, S);
  ctx.restore();
}

async function init(theme = 'verde', opts = {}) {
  CLEAN = !!opts.clean;
  CAM = opts.cam || 'dual';
  if (!['dual', 'single', 'triple'].includes(CAM)) throw new Error(`unknown CAM layout ${CAM}`);
  ({ BASE, ACC, HOT, HOT2, gain, gain2 } = Palette.resolve(theme));
  await Promise.all(['700 30px Orbitron', '400 12px "Share Tech Mono"'].map(f => document.fonts.load(f)));
  SCENE = canvas();
  // faint hex grid, clipped to the dial
  HEX = canvas(); const h = HEX.getContext('2d'), R = 16;
  h.save(); h.beginPath(); h.arc(C, C, 298, 0, TAU); h.clip();
  h.strokeStyle = g(0.06); h.lineWidth = 1;
  for (let row = -1; row < S / (R * 1.5) + 1; row++) for (let col = -1; col < S / (R * Math.sqrt(3)) + 1; col++) {
    const x = col * R * Math.sqrt(3) + (row % 2 ? (R * Math.sqrt(3)) / 2 : 0), y = row * R * 1.5;
    h.beginPath();
    for (let k = 0; k < 6; k++) { const a = deg(60 * k + 30); h.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); }
    h.closePath(); h.stroke();
  }
  h.restore();
  SCAN = canvas(4, 3); const sc = SCAN.getContext('2d'); sc.fillStyle = 'rgba(0,0,0,0.14)'; sc.fillRect(0, 0, 4, 1);
}
window.Jarvis = { init, render, S, LOOP, FPS, FRAMES, THEMES: Palette.NAMES };
})();
