/* Shared engine for the Kraken Elite 360 neon designs (round, 640×640).
 * A design is { loop, scene(c, t, K) } registered in window.NeonDesigns.
 * Rules that keep every loop seamless: move things with K.spin (whole turns, or
 * multiples of the shape's symmetry) and K.wave (whole cycles per loop).
 * Colour: K.g = structure, K.g2 = live parts; K.hot / K.hot2 = their overexposed cores. */
(function () {
'use strict';

const S = 640, C = 320, TAU = Math.PI * 2, FPS = 25;
// colours and themes live in palette.js
let { BASE, ACC, HOT, HOT2, gain, gain2 } = Palette.resolve('verde'), LIT = BASE;
let LOOP = 6, design = null, SCENE = null, SCAN = null, CAM = 'dual';
// the LCD (cam-layouts.js SCREENS): 'round' (640) | 'square' (480) | 'mini' (240). Designs draw in 640 units; k scales
let SCREEN = 'round', PX = S, k = 1;

const K = {
  S, C, TAU, FPS,
  get LOOP() { return LOOP; },
  g: a => `rgba(${BASE[0]},${BASE[1]},${BASE[2]},${Math.min(1, a * gain)})`,
  g2: a => `rgba(${ACC[0]},${ACC[1]},${ACC[2]},${Math.min(1, a * gain2)})`,
  // small text in the structure colour: g on the round LCD; on the square ones, with fewer pixels, lifted toward white
  // until its luma reaches 130 (pure purple or blue letters are too dark to read there)
  gt: a => (K.SQ ? `rgba(${LIT[0]},${LIT[1]},${LIT[2]},${Math.min(1, a * gain)})` : K.g(a)),
  hot: a => `rgba(${HOT[0]},${HOT[1]},${HOT[2]},${a})`,
  hot2: a => `rgba(${HOT2[0]},${HOT2[1]},${HOT2[2]},${a})`,
  TITLE: 'Orbitron, sans-serif', MONO: '"Share Tech Mono", Consolas, monospace',
  clamp: (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  lerp: (a, b, t) => a + (b - a) * t,
  prog: (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
  phase: t => (((t % LOOP) + LOOP) % LOOP) / LOOP,
  spin: (t, turns) => TAU * turns * K.phase(t),
  wave: (t, k, o = 0) => Math.sin(TAU * k * K.phase(t) + o),
  deg: d => (d * Math.PI) / 180,
  hash: n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); },
  arc(c, r, a0, a1, lw, style, cx = C, cy = C) { c.beginPath(); c.arc(cx, cy, r, a0, a1); c.lineWidth = lw; c.strokeStyle = style; c.stroke(); },
  ring(c, r, lw, style, cx = C, cy = C) { K.arc(c, r, 0, TAU, lw, style, cx, cy); },
  font(c, size, family, weight = 400, spacing = 0) { c.font = `${weight} ${size}px ${family}`; c.letterSpacing = `${spacing}px`; },
  // the outer dial every design shares: ticks drifting five steps per loop, so the long ones (every fifth) land on
  // each other. Until 2026-12-30 it drifted two, and the long ones jumped back at the loop point
  dial(c, t, n = 120) {
    if (K.SQ) { K.frame(c, t); return; }
    c.save(); c.translate(C, C); c.rotate(K.spin(t, 5 / n));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, major = i % 5 === 0, r1 = major ? 315 : 307;
      c.beginPath(); c.moveTo(Math.cos(a) * 300, Math.sin(a) * 300); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      c.lineWidth = major ? 2 : 1; c.strokeStyle = K.g(major ? 0.8 : 0.38); c.stroke();
    }
    c.restore();
    K.ring(c, 296, 1, K.g(0.32));
  },
  // the NZXT CAM overlay this render is for: 'dual' | 'single' | 'triple' | 'full' (geometry in cam-layouts.js;
  // 'full' = no overlay, CAM's plain GIF mode)
  get CAM() { return CAM; },
  get SCREEN() { return SCREEN; },
  get SQ() { return CamLayouts.SCREENS[SCREEN].square; },
  get k() { return k; },   // output px per unit, for a design's own off-screen canvases
  // band() lays soft dark plates where CAM draws its numbers, so they always read
  band(c, strength = 0.9) { CamLayouts.darken(c, CAM, strength, C); },
  // per-layout parameters in one place: K.lay({ dual: {...}, single: {...}, triple: {...} }) returns
  // dual's values overridden by the current layout's (a new layout is one more key, defaulting to dual), then by
  // `square` on the square LCDs, then by `mini` on the 240 px one
  lay(map) { return Object.assign({}, map.dual, map[CAM], K.SQ ? map.square : null, SCREEN === 'mini' ? map.mini : null); },
  // the square LCDs' dial: the same ring of ticks along a rounded square. They drift five per loop, so the long ones
  // (every fifth) land on each other. `col(x)` picks the colour by position (default: the structure colour)
  frame(c, t, col = () => K.g) {
    const small = SCREEN === 'mini', n = small ? 60 : 120, I = small ? 34 : 26, r = small ? 40 : 34, ph = K.phase(t);
    for (let i = 0; i < n; i++) {
      const major = i % 5 === 0, [x, y, nx, ny] = K.along((i + ph * 5) / n, I, r), len = (major ? 17 : 11) * (small ? 1.2 : 1);
      c.beginPath(); c.moveTo(x + nx * 5, y + ny * 5); c.lineTo(x + nx * len, y + ny * len); c.lineWidth = (major ? 2 : 1) * (small ? 2.7 : 1); c.strokeStyle = col(x)(major ? 0.85 : 0.42); c.stroke();
    }
    for (const [s, x] of [[0, 0], [1, C]]) {
      c.save(); c.beginPath(); c.rect(x, 0, C, S); c.clip();
      c.beginPath(); c.roundRect(I, I, S - 2 * I, S - 2 * I, r); c.lineWidth = 1; c.strokeStyle = col(s ? S : 0)(0.4); c.stroke(); c.restore();
    }
  },
  // the outline between fractions u0 and u1, as the current path
  run(c, u0, u1, inset, r) {
    const n = Math.max(2, Math.ceil(Math.abs(u1 - u0) * 160));
    c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...K.along(u0 + ((u1 - u0) * i) / n, inset, r).slice(0, 2));
  },
  // the point at fraction u (clockwise from the top left) of a rounded square's outline, `inset` units in, and the
  // outline's outward normal there: [x, y, nx, ny]
  along(u, inset, r) {
    const a = C - inset, L = 2 * (a - r), side = L + (TAU * r) / 4;
    let d = (((u % 1) + 1) % 1) * 4 * side; const n = Math.floor(d / side); d -= n * side;
    const th = d < L ? -Math.PI / 2 : -Math.PI / 2 + (d - L) / r;
    let x = d < L ? -a + r + d : a - r + Math.cos(th) * r, y = d < L ? -a : -a + r + Math.sin(th) * r;
    let nx = Math.cos(th), ny = Math.sin(th);
    for (let i = 0; i < n; i++) [x, y, nx, ny] = [-y, x, -ny, nx];
    return [C + x, C + y, nx, ny];
  },
  // 0 inside CAM's zones (numbers, labels, logo), easing to 1 at `soft` px outside them: fade moving
  // things that pass behind the numbers
  clear(x, y, soft = 18) {
    let d = Infinity;
    for (const z of CamLayouts.LAYOUTS[CAM].zones) {
      const hx = z.w / 2, hy = z.h / 2, r = Math.min(z.r, hx, hy);
      const qx = Math.abs(x - (C + z.x + hx)) - hx + r, qy = Math.abs(y - (C + z.y + hy)) - hy + r;
      d = Math.min(d, Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r);
    }
    const u = Math.min(1, Math.max(0, d / soft));
    return u * u * (3 - 2 * u);
  },
  // clip drawing to everything outside CAM's zones (call inside c.save()/c.restore()); zones never overlap
  clipOut(c) {
    c.beginPath(); c.rect(0, 0, S, S);
    for (const z of CamLayouts.LAYOUTS[CAM].zones) c.roundRect(C + z.x, C + z.y, z.w, z.h, z.r);
    c.clip('evenodd');
  },
  // CAM-like temperatures drawn on top, only to judge legibility (never part of a GIF)
  mock(ctx, color) { CamLayouts.drawMock(ctx, CAM, color, C); },
  // text laid along a circle, centred on angle `at` (0 = right, clockwise); inward = reads along the bottom
  arcText(c, text, r, at, color, inward = false) {
    const ch = [...text], widths = ch.map(x => c.measureText(x).width), total = widths.reduce((a, b) => a + b, 0), dir = inward ? -1 : 1;
    let a = at - (dir * (total / r)) / 2;
    c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
    ch.forEach((x, i) => {
      const step = widths[i] / r, mid = a + (dir * step) / 2;
      c.save(); c.translate(C + Math.cos(mid) * r, C + Math.sin(mid) * r); c.rotate(mid + (inward ? -Math.PI / 2 : Math.PI / 2));
      c.fillText(x, 0, 0); c.restore();
      a += dir * step;
    });
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  },
};

function canvas(w = S, h = S) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function render(ctx, t) {
  const s = SCENE.getContext('2d');
  s.save(); s.setTransform(k, 0, 0, k, 0, 0); s.clearRect(0, 0, S, S);
  design.scene(s, t, K);
  s.restore();
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S, S);
  ctx.globalCompositeOperation = 'lighter';
  const flicker = 0.95 + 0.05 * K.wave(t, 6);
  Glow.draw(ctx, SCENE, flicker, k);   // bloom: glow.js
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.fillStyle = ctx.createPattern(SCAN, 'repeat'); ctx.fillRect(0, 0, S, S);
  if (!K.SQ) {   // the round LCD's edge
    const vig = ctx.createRadialGradient(C, C, 296, C, C, 324);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = vig; ctx.fillRect(0, 0, S, S);
  }
  ctx.restore();
}
async function init(name, theme = 'verde', cam = 'dual', screen = 'round') {
  design = window.NeonDesigns[name];
  if (!design) throw new Error(`unknown design ${name}`);
  if (!CamLayouts.LAYOUTS[cam]) throw new Error(`unknown CAM layout ${cam}`);
  if (cam !== 'dual' && !(design.layouts || []).includes(cam)) throw new Error(`${name} has no ${cam} layout`);
  if (!CamLayouts.SCREENS[screen]) throw new Error(`unknown screen ${screen}`);
  if (screen !== 'round' && !(design.screens || []).includes(screen)) throw new Error(`${name} has no ${screen} version`);
  CAM = cam; SCREEN = screen; PX = CamLayouts.SCREENS[screen].px; k = PX / S;
  LOOP = design.loop || 6;
  ({ BASE, ACC, HOT, HOT2, gain, gain2 } = Palette.resolve(theme));
  const luma = 0.2126 * BASE[0] + 0.7152 * BASE[1] + 0.0722 * BASE[2], up = Math.max(0, (130 - luma) / (255 - luma));
  LIT = BASE.map(x => Math.round(x + (255 - x) * up));
  await Promise.all(['700 30px Orbitron', '400 12px "Share Tech Mono"'].map(f => document.fonts.load(f)));
  SCENE = canvas(PX, PX); CamLayouts.floorLines(SCENE.getContext('2d'), CamLayouts.SCREENS[screen].minLine);
  SCAN = canvas(4, 3); const sc = SCAN.getContext('2d'); sc.fillStyle = 'rgba(0,0,0,0.14)'; sc.fillRect(0, 0, 4, 1);
  if (design.init) design.init(K);
}
window.NeonDesigns = window.NeonDesigns || {};
window.Neon = { init, render, K, S, FPS, get PX() { return PX; }, mock: (ctx, color) => K.mock(ctx, color), get LOOP() { return LOOP; }, get FRAMES() { return Math.round(LOOP * FPS); }, THEMES: Palette.NAMES };
})();
