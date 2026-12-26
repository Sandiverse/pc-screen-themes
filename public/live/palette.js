/* Colours of the Kraken Elite 360 designs: the one place they live. Both engines read it (neon.js and
 * jarvis.js, through a <script> tag), and so does node tooling (module.exports: render.mjs, the gallery).
 *   COLORS  the neon colours, RGB.
 *   GAIN    lifts the opacity of faint parts for colours that read darker (the hue never changes). It is about
 *           (196 / BT.709 luma) ^ 0.32, floored at 1: morado (luma 50) gets 1.55, verde and cyan 1.
 *   THEMES  name → [structure, live parts]. Rings, bands and dials take the first colour; bars, needles, radar,
 *           voice and the other moving readouts take the second. Two-colour names are `<structure>-<live>`.
 * The first six themes are the originals; their values are frozen, since released GIFs depend on them.
 * A new theme is one entry in THEMES (plus a colour in COLORS and GAIN if it needs one). */
(function (root) {
  'use strict';

  const COLORS = {
    verde: [57, 255, 20], morado: [148, 0, 255], cyan: [0, 255, 255],
    rojo: [255, 28, 36], naranja: [255, 110, 0], ambar: [255, 176, 0],
    rosa: [255, 30, 160], azul: [0, 120, 255], blanco: [235, 245, 255],
  };
  const GAIN = {
    verde: 1, morado: 1.55, cyan: 1,
    rojo: 1.35, naranja: 1.13, ambar: 1, rosa: 1.3, azul: 1.22, blanco: 1,
  };
  const THEMES = {
    verde: ['verde', 'verde'], morado: ['morado', 'morado'], cyan: ['cyan', 'cyan'],
    'morado-cyan': ['morado', 'cyan'], 'morado-verde': ['morado', 'verde'], 'cyan-verde': ['cyan', 'verde'],
    rojo: ['rojo', 'rojo'], naranja: ['naranja', 'naranja'], ambar: ['ambar', 'ambar'],
    rosa: ['rosa', 'rosa'], azul: ['azul', 'azul'], blanco: ['blanco', 'blanco'],
    'rojo-naranja': ['rojo', 'naranja'], 'rosa-cyan': ['rosa', 'cyan'], 'morado-rosa': ['morado', 'rosa'],
    'azul-cyan': ['azul', 'cyan'], 'azul-naranja': ['azul', 'naranja'], 'blanco-rojo': ['blanco', 'rojo'],
    'blanco-cyan': ['blanco', 'cyan'],
  };
  const whiten = c => c.map(v => Math.round(v + (255 - v) * 0.78));   // the overexposed core of a colour

  // the colours a theme draws with; unknown names fall back to verde
  function resolve(theme) {
    const [a, b] = THEMES[theme] || THEMES.verde;
    return { BASE: COLORS[a], ACC: COLORS[b], HOT: whiten(COLORS[a]), HOT2: whiten(COLORS[b]), gain: GAIN[a], gain2: GAIN[b] };
  }

  const api = { COLORS, GAIN, THEMES, NAMES: Object.keys(THEMES), whiten, resolve };
  if (typeof module === 'object' && module.exports) module.exports = api;   // node
  else root.Palette = api;                                                  // browser
})(typeof window !== 'undefined' ? window : globalThis);
