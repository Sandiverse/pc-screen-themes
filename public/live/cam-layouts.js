/* NZXT CAM's temperature overlays for GIFs on the Kraken Elite 360 (640×640): the "Dual / Single / Triple
 * Infographic + GIF" modes. The one place their geometry lives: the engines darken `zones` (K.band, the
 * JARVIS plate) and stills draw `mock` to judge legibility (render.mjs --mock); the gallery shows the same.
 * Coordinates are px from the screen centre; text y is the baseline.
 *   dual:   measured on the cooler (2026-11). Its values are frozen: the released Dual GIFs depend on them.
 *   single, triple: measured from CAM's own preview (2026-12-24, scaled from its 196 px circle). CAM
 *           composes the frame on the PC, so the preview should match; confirm with photos of the screen.
 *   full:   no overlay: CAM's plain GIF mode. Nothing to keep dark, so a design that supports it fills the
 *           middle (only the designs that list it in their `layouts`, see designs-temp.js).
 * A new layout is one more entry here plus the design changes it needs (see AGENTS.md). */
(function (root) {
  'use strict';
  const FONT = '"Segoe UI", Arial, sans-serif';

  const LAYOUTS = {
    dual: {
      name: 'Dual Infographic + GIF',
      zones: [{ x: -264, y: -106, w: 528, h: 250, r: 70 }],
      mock: [
        { text: '60°', x: -136, y: 32, size: 150 }, { text: '46°', x: 136, y: 32, size: 150 },
        { text: 'CPU', x: -136, y: 116, size: 46 }, { text: 'GPU', x: 136, y: 116, size: 46 },
      ],
    },
    single: {
      name: 'Single Infographic + GIF',
      zones: [
        { x: -190, y: -100, w: 380, h: 290, r: 90 },     // the big number and its label
        { x: -100, y: -172, w: 200, h: 72, r: 34 },      // NZXT logo (optional in CAM)
      ],
      mock: [
        { text: 'NZXT', x: 0, y: -122, size: 42, weight: 800, tracking: 3 },
        { text: '60', x: 0, y: 87, size: 218, sup: '°' },
        { text: 'Liquid', x: 0, y: 162, size: 42 },
      ],
    },
    triple: {
      name: 'Triple Infographic + GIF',
      zones: [
        { x: -264, y: -106, w: 528, h: 250, r: 70 },     // big number, divider, two small numbers
        { x: -100, y: -226, w: 200, h: 72, r: 34 },      // NZXT logo (optional in CAM)
      ],
      mock: [
        { text: 'NZXT', x: 0, y: -175, size: 46, weight: 800, tracking: 3 },
        { text: '60', x: -100, y: 70, size: 213, sup: '°' },
        { text: 'GPU', x: -101, y: 129, size: 32 },
        { line: [108, -83, 108, 93], width: 2 },
        { text: '46', x: 142, y: -31, size: 72, align: 'left', sup: '°' },
        { text: 'CPU', x: 142, y: -2, size: 18, align: 'left' },
        { text: '38', x: 142, y: 93, size: 68, align: 'left', sup: '°' },
        { text: 'Liquid', x: 142, y: 126, size: 18, align: 'left' },
      ],
    },
    full: { name: 'GIF (full screen)', zones: [], mock: [] },
  };

  /* The LCD a frame is for. Designs always draw in 640×640 units; `px` is the real output size and the engines
   * scale to it, so text and lines land on the LCD's own pixels.
   *   round:  Kraken Elite 360. Smaller round LCDs (Kraken Plus 360 RGB of 2026, 360×360) take the same GIFs.
   *   square: the 480×480 square LCDs (Lian Li HydroShift II LCD-S, Thermaltake MAGFloe Ultra).
   *   mini:   1.54" 240×240 (Kraken 240/280/360 of 2023, Kraken Plus before 2026). Few, big parts; strokes never go under
   *           `minLine` units, or they would fade to less than a pixel. */
  const SCREENS = {
    round: { px: 640, square: false, minLine: 0 },
    square: { px: 480, square: true, minLine: 0 },
    mini: { px: 240, square: true, minLine: 2.67 },
  };

  /** Keep a context's strokes at `min` units or more (shadows its lineWidth setter; 0 = leave it alone). */
  function floorLines(ctx, min) {
    if (!min) return ctx;
    const own = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'lineWidth');
    Object.defineProperty(ctx, 'lineWidth', { configurable: true, get() { return own.get.call(this); }, set(v) { own.set.call(this, Math.max(v, min)); } });
    return ctx;
  }

  /** CAM-like numbers on top of a frame, to judge legibility. Never part of a GIF. */
  function drawMock(ctx, layout, color, C = 320) {
    const L = LAYOUTS[layout] || LAYOUTS.dual;
    ctx.save();
    ctx.fillStyle = color; ctx.strokeStyle = color; ctx.textBaseline = 'alphabetic';
    for (const m of L.mock) {
      if (m.line) {
        const [x0, y0, x1, y1] = m.line;
        ctx.beginPath(); ctx.moveTo(C + x0, C + y0); ctx.lineTo(C + x1, C + y1); ctx.lineWidth = m.width || 2; ctx.stroke();
        continue;
      }
      ctx.font = `${m.weight || 700} ${m.size}px ${FONT}`;
      ctx.letterSpacing = `${m.tracking || 0}px`;
      ctx.textAlign = m.align || 'center';
      ctx.fillText(m.text, C + m.x, C + m.y);
      if (m.sup) {   // CAM's degree sign: small and raised, right after the digits
        const w = ctx.measureText(m.text).width;
        const right = m.align === 'left' ? C + m.x + w : C + m.x + w / 2;
        ctx.font = `${m.weight || 700} ${Math.round(m.size * 0.42)}px ${FONT}`;
        ctx.textAlign = 'left';
        ctx.fillText(m.sup, right + m.size * 0.04, C + m.y - m.size * 0.5);
      }
    }
    ctx.restore();
  }

  /** Soft dark plates over a layout's zones (what K.band() lays under CAM's numbers). */
  function darken(c, layout, strength = 0.9, C = 320) {
    const L = LAYOUTS[layout] || LAYOUTS.dual;
    if (!L.zones.length) return;
    c.save(); c.filter = 'blur(14px)'; c.fillStyle = `rgba(0,0,0,${strength})`;
    for (const z of L.zones) { c.beginPath(); c.roundRect(C + z.x, C + z.y, z.w, z.h, z.r); c.fill(); }
    c.restore();
  }

  const api = { LAYOUTS, NAMES: Object.keys(LAYOUTS), SCREENS, SCREEN_NAMES: Object.keys(SCREENS), floorLines, drawMock, darken };
  if (typeof module === 'object' && module.exports) module.exports = api;   // node (render.mjs, tooling)
  else root.CamLayouts = api;                                               // browser
})(typeof window !== 'undefined' ? window : globalThis);
