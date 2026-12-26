/* Shared engine for the Kraken Elite 360 neon designs (round, 640×640).
 * A design is { loop, scene(c, t, K) } registered in window.NeonDesigns.
 * Rules that keep every loop seamless: move things with K.spin (whole turns, or
 * multiples of the shape's symmetry) and K.wave (whole cycles per loop).
 * Colour: K.g = structure, K.g2 = live parts; K.hot / K.hot2 = their overexposed cores. */
(function () {
'use strict';

const S = 640, C = 320, TAU = Math.PI * 2, FPS = 25;
// colours and themes live in palette.js
let { BASE, ACC, HOT, HOT2, gain, gain2 } = Palette.resolve('verde');
let LOOP = 6, design = null, SCENE = null, SCAN = null, CAM = 'dual';

const K = {
  S, C, TAU, FPS,
  get LOOP() { return LOOP; },
  g: a => `rgba(${BASE[0]},${BASE[1]},${BASE[2]},${Math.min(1, a * gain)})`,
  g2: a => `rgba(${ACC[0]},${ACC[1]},${ACC[2]},${Math.min(1, a * gain2)})`,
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
  // the outer dial every design shares: ticks drifting two steps per loop
  dial(c, t, n = 120) {
    c.save(); c.translate(C, C); c.rotate(K.spin(t, 2 / n));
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
  // band() lays soft dark plates where CAM draws its numbers, so they always read
  band(c, strength = 0.9) { CamLayouts.darken(c, CAM, strength, C); },
  // per-layout parameters in one place: K.lay({ dual: {...}, single: {...}, triple: {...} }) returns
  // dual's values overridden by the current layout's (a new layout is one more key, defaulting to dual)
  lay(map) { return Object.assign({}, map.dual, map[CAM]); },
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
  s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, S, S);
  design.scene(s, t, K);
  s.restore();
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S, S);
  ctx.globalCompositeOperation = 'lighter';
  const flicker = 0.95 + 0.05 * K.wave(t, 6);
  Glow.draw(ctx, SCENE, flicker);   // bloom: glow.js
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.fillStyle = ctx.createPattern(SCAN, 'repeat'); ctx.fillRect(0, 0, S, S);
  const vig = ctx.createRadialGradient(C, C, 296, C, C, 324);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, S, S);
  ctx.restore();
}
async function init(name, theme = 'verde', cam = 'dual') {
  design = window.NeonDesigns[name];
  if (!design) throw new Error(`unknown design ${name}`);
  if (!CamLayouts.LAYOUTS[cam]) throw new Error(`unknown CAM layout ${cam}`);
  if (cam !== 'dual' && !(design.layouts || []).includes(cam)) throw new Error(`${name} has no ${cam} layout`);
  CAM = cam;
  LOOP = design.loop || 6;
  ({ BASE, ACC, HOT, HOT2, gain, gain2 } = Palette.resolve(theme));
  await Promise.all(['700 30px Orbitron', '400 12px "Share Tech Mono"'].map(f => document.fonts.load(f)));
  SCENE = canvas();
  SCAN = canvas(4, 3); const sc = SCAN.getContext('2d'); sc.fillStyle = 'rgba(0,0,0,0.14)'; sc.fillRect(0, 0, 4, 1);
  if (design.init) design.init(K);
}
window.NeonDesigns = window.NeonDesigns || {};
window.Neon = { init, render, K, S, FPS, mock: (ctx, color) => K.mock(ctx, color), get LOOP() { return LOOP; }, get FRAMES() { return Math.round(LOOP * FPS); }, THEMES: Palette.NAMES };
})();
