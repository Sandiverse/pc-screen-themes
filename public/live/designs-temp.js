/* Designs built around NZXT CAM's temperatures. The numbers sit across the middle (digits about
 * ±250 × −86…+32 px from the centre, labels below them to +129 px, a ~56 px gap between CPU and
 * GPU), so everything here lives above, below and around that band, and K.band() keeps it dark.
 * Colours: K.g = structure, K.g2 = live parts. Every loop closes seamlessly (see neon.js). */
(function () {
'use strict';
const D = window.NeonDesigns;
const BEFORE = new Set(Object.keys(D));   // every design registered below is built for CAM's numbers
const poly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
const capTop = (c, K, r = 290) => { c.beginPath(); c.arc(K.C, K.C, r, 0, K.TAU); c.clip(); c.beginPath(); c.rect(0, 0, K.S, K.C - 106); c.clip(); };

/* ═════ REACTOR-TEMP — coil banks above and below the numbers, a small core between the labels ═════ */
D['reactor-temp'] = {
  loop: 6,
  scene(c, t, K) {
    const { C, TAU, g, g2, hot2, spin, wave, phase, deg, arc, ring, font, hash, lerp, LOOP } = K;
    // triple: CAM's logo takes the top centre (top coils move aside, no top arc, the title moves out);
    // single: the big number takes the middle (the core splits in two, one each side of it)
    const L = K.lay({
      dual: { coils: [-135, -112.5, -90, -67.5, -45, 45, 67.5, 90, 112.5, 135], topArc: true, title: 180, coreText: 178, cores: [[0, 100, 1]] },
      triple: { coils: [-145, -122, -58, -35, 45, 67.5, 90, 112.5, 135], topArc: false, title: 254, cores: [[0, 114, 0.75]] },
      single: { coreText: 196, cores: [[-232, 0, 0.75], [232, 0, 0.75]] },
    });
    K.dial(c, t);
    K.band(c);
    ring(c, 268, 8, g(0.08));
    for (let k = 0; k < 3; k++) {
      const a0 = spin(t, 1 / 3) + (k * TAU) / 3, a1 = a0 + deg(100);
      arc(c, 268, a0, a1, 8, g(0.42)); arc(c, 272.5, a0, a1, 1.2, g(1)); arc(c, 263.5, a0, a1, 1.2, g(1));
    }
    // ten coils, clockwise: a bank above the numbers, a bank below; a light runs round twice per loop
    const coils = L.coils.map(deg), nc = coils.length, lower = coils.filter(a => a > 0);
    const u = ((phase(t) * 2) % 1) * nc;
    coils.forEach((a, i) => {
      let d = Math.abs(i - u); d = Math.min(d, nc - d);
      const b = 0.25 + 0.75 * Math.exp(-d * d * 0.9);
      const pt = (r, da) => [C + Math.cos(a + da) * r, C + Math.sin(a + da) * r];
      poly(c, [pt(206, -deg(8)), pt(246, -deg(6.5)), pt(246, deg(6.5)), pt(206, deg(8))]); c.closePath();
      c.fillStyle = g2(0.1 + 0.5 * b); c.fill(); c.lineWidth = 1.5; c.strokeStyle = g(0.45 + 0.55 * b); c.stroke();
      poly(c, [pt(214, 0), pt(238, 0)]); c.lineWidth = 2.2; c.strokeStyle = hot2(0.2 + 0.8 * b); c.stroke();
    });
    if (L.topArc) arc(c, 196, deg(-132), deg(-48), 1.2, g(0.5));
    arc(c, 196, deg(48), deg(132), 1.2, g(0.5));
    // the core, between CPU and GPU (single: two smaller ones beside the big number)
    for (const [dx, dy, sc] of L.cores) {
    const cx = C + dx, cy = C + dy, R = (22 + 2 * wave(t, 3)) * sc;
    const glow = c.createRadialGradient(cx, cy, 0, cx, cy, R * 1.7);
    glow.addColorStop(0, hot2(0.9)); glow.addColorStop(0.35, hot2(0.5)); glow.addColorStop(0.65, g2(0.35)); glow.addColorStop(1, g2(0));
    c.fillStyle = glow; c.beginPath(); c.arc(cx, cy, R * 1.7, 0, TAU); c.fill();
    for (let i = 0; i < 8; i++) {
      const a = spin(t, 1 / 4) + (i * TAU) / 8, w = 0.6 * Math.sin(TAU * 2 * phase(t) + a * 3);
      c.beginPath(); c.moveTo(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3);
      c.quadraticCurveTo(cx + Math.cos(a + w) * R * 0.6, cy + Math.sin(a + w) * R * 0.6, cx + Math.cos(a + w * 0.3) * R * 0.9, cy + Math.sin(a + w * 0.3) * R * 0.9);
      c.lineWidth = 1.2; c.strokeStyle = hot2(0.7); c.stroke();
    }
    for (let k = 0; k < 2; k++) {                       // two orbits: half a turn per loop, 2.5 laps each
      const rot = spin(t, 1 / 2) + k * deg(90), RX = 38 * sc, RY = 12 * sc;
      c.save(); c.translate(cx, cy); c.rotate(rot); c.scale(1, RY / RX); c.beginPath(); c.arc(0, 0, RX, 0, TAU); c.restore();
      c.lineWidth = 1; c.strokeStyle = g2(0.45); c.stroke();
      const e = spin(t, 2.5) + k * Math.PI, x = Math.cos(e) * RX, y = Math.sin(e) * RY;
      c.fillStyle = hot2(1); c.beginPath(); c.arc(cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot), 2.6 * sc, 0, TAU); c.fill();
    }
    if (L.cores.length > 1) continue;
    // arcs from the core down to the lower coils, four strikes per loop
    const lt = phase(t) * LOOP;
    for (let k = 0; k < 4; k++) {
      const ts = ((k + 0.2 + 0.5 * hash(k * 3.1)) / 4) * LOOP, local = lt - ts;
      if (local < 0 || local > 0.18) continue;
      const a = lower[1 + Math.floor(hash(k * 7.7) * 3)], f = Math.floor(local * 25), al = 1 - local / 0.18;
      const x1 = C + Math.cos(a) * 206, y1 = C + Math.sin(a) * 206, pts = [];
      for (let s = 0; s <= 7; s++) { const q = s / 7, j = s === 0 || s === 7 ? 0 : (hash(k * 13 + s * 5 + f * 17) - 0.5) * 22; pts.push([lerp(cx, x1, q) + j, lerp(cy + R * 0.8, y1, q)]); }
      poly(c, pts); c.lineWidth = 5; c.strokeStyle = g2(0.5 * al); c.stroke(); c.lineWidth = 1.8; c.strokeStyle = hot2(al); c.stroke();
    }
    }
    font(c, 12, K.MONO, 400, 3);
    K.arcText(c, 'CONTAINMENT FIELD STABLE', L.title, -Math.PI / 2, g(0.7));
    K.arcText(c, `CORE ${(98.2 + 0.9 * wave(t, 2)).toFixed(1)}%`, L.coreText, Math.PI / 2, g2(0.85), true);
  },
};

/* ═════ TUNEL-TEMP / TURBINA-TEMP — the originals, with the numbers' band kept dark ═════ */
D['tunel-temp'] = { loop: 6, scene(c, t, K) { D.tunel.scene(c, t, K); K.band(c, 0.88); } };
D['turbina-temp'] = { loop: 6, scene(c, t, K) { D.turbina.scene(c, t, K); K.band(c, 0.86); } };

/* ═════ MEDIDORES — a gauge hugging each number (decorative: a GIF can't read temperatures) ═════ */
D.medidores = {
  loop: 6,
  scene(c, t, K) {
    const { C, TAU, g, g2, hot, hot2, wave, phase, deg, arc, font } = K;
    // single: the logo and label take the column's ends, so the bar climbs above the logo and the profile drops;
    // triple: only the title moves, above the logo
    const L = K.lay({
      dual: { title: -194, bar: -148, n: 21, load: -118, prof: 184, live: 216 },
      single: { title: -252, bar: -206, n: 17, load: -184, prof: 206, live: 236 },
      triple: { title: -246 },
    });
    K.dial(c, t);
    K.band(c);
    const gauge = (from, to, col, hc, lvl) => {
      const dir = Math.sign(to - from), span = Math.abs(to - from), lo = deg(Math.min(from, to)), hi = deg(Math.max(from, to));
      arc(c, 274, lo, hi, 12, col(0.1)); arc(c, 262, lo, hi, 1, col(0.4));
      for (let d = 0; d <= span; d += 5) {
        const a = deg(from + dir * d), major = d % 15 === 0, r1 = major ? 296 : 291;
        poly(c, [[C + Math.cos(a) * 284, C + Math.sin(a) * 284], [C + Math.cos(a) * r1, C + Math.sin(a) * r1]]);
        c.lineWidth = major ? 2 : 1; c.strokeStyle = col(major ? 0.85 : 0.45); c.stroke();
      }
      const L = span * lvl;
      for (let d = 0; d < L; d += 3) {
        const a0 = deg(from + dir * d), a1 = deg(from + dir * Math.min(L, d + 2.2));
        arc(c, 274, Math.min(a0, a1), Math.max(a0, a1), 12, col(0.3 + 0.65 * (d / span)));
      }
      const tip = deg(from + dir * L);
      arc(c, 274, tip - deg(1.2), tip + deg(1.2), 18, hc(1));
    };
    gauge(125, 235, g, K.hot, 0.6 + 0.12 * wave(t, 1) + 0.04 * wave(t, 5));
    gauge(55, -55, g2, hot2, 0.5 + 0.12 * wave(t, 1, 1.4) + 0.04 * wave(t, 7));
    // above: a segmented bar with a light sweeping back and forth
    const n = L.n, bw = 10, gap = 4, x0 = C - (n * (bw + gap) - gap) / 2, y = C + L.bar, sw = (0.5 + 0.5 * Math.sin(TAU * 2 * phase(t))) * (n - 1);
    for (let i = 0; i < n; i++) { const d = Math.abs(i - sw); c.fillStyle = (i < n / 2 ? g : g2)(0.18 + 0.82 * Math.exp(-d * d * 0.15)); c.fillRect(x0 + i * (bw + gap), y - 16, bw, 16); }
    c.textAlign = 'center';
    font(c, 13, K.TITLE, 700, 5); c.fillStyle = hot(0.9); c.fillText('THERMAL MONITOR', C + 2, C + L.title);
    font(c, 10, K.MONO, 400, 3); c.fillStyle = g(0.6); c.fillText('SYSTEM LOAD', C + 2, C + L.load);
    // below: the performance profile
    font(c, 12, K.MONO, 400, 3);
    [['ECO', -112], ['BALANCED', 0], ['TURBO', 112]].forEach(([m, dx], i) => {
      c.fillStyle = i === 2 ? g2(1) : g(0.45); c.fillText(m, C + dx + 2, C + L.prof);
      if (i === 2) { c.fillStyle = g2(0.9); c.fillRect(C + dx - 26, C + L.prof + 8, 54, 2); }
    });
    if (Math.floor(phase(t) * 12) % 2 === 0) { c.fillStyle = g2(1); c.beginPath(); c.arc(C - 24, C + L.live, 4, 0, TAU); c.fill(); }
    font(c, 10, K.MONO, 400, 3); c.fillStyle = g(0.7); c.fillText('LIVE', C + 10, C + L.live + 4);
    c.textAlign = 'left';
  },
};

/* ═════ DIVIDIDA — CPU's half in one colour, GPU's in the other, a spine of particles between ═════ */
D.dividida = {
  loop: 6,
  scene(c, t, K) {
    const { C, S, TAU, g, g2, hot, hot2, spin, phase, deg, arc, font, hash } = K;
    const ph = phase(t);
    // triple: the halves split on CAM's divider (big number | small ones); single: the spine stays out of the
    // number's column and the emblem and title climb above the logo
    // full: no numbers, so the emblem grows into a core in the middle, sitting on the spine, the title under it
    const L = K.lay({
      dual: { split: 0, emblem: [0, -168], title: -214, clipSpine: false, es: 1, tf: 12, R: 20, sp: 22, dot: 1, parts: 14, pw: 1, bars: 8, bx: 46, bp: 13, bw: 8, bh: 28, by: 232 },
      single: { emblem: [0, -214], title: -254, clipSpine: true },
      triple: { split: 108, emblem: [108, -160], title: -254 },
      full: { emblem: [0, -12], title: 112, es: 2.8, tf: 15 },
      // square: the cells and dots fill each half, and the half rings run along the frame; mini: bigger cells, fewer bars
      square: { emblem: [0, -44], title: 126, es: 3.7, tf: 24, bx: 62, bp: 25, bw: 15, bh: 56, by: 262 },
      mini: { emblem: [0, -58], title: 142, es: 4.3, tf: 40, R: 42, sp: 48, dot: 2.6, parts: 8, pw: 2.6, bars: 5, bx: 60, bp: 42, bw: 26, bh: 62, by: 262 },
    });
    const SX = C + L.split;
    c.save(); c.beginPath(); if (K.SQ) c.rect(0, 0, S, S); else c.arc(C, C, 296, 0, TAU); c.clip();
    // left: hex cells drifting up, two periods per loop. Lit cells are picked by content row (kr), not screen row,
    // so they ride with the grid when it snaps back (the dots below too, with kd)
    c.save(); c.beginPath(); c.rect(0, 0, SX - 3, S); c.clip();
    const R = L.R, hw = R * Math.sqrt(3), rowH = R * 1.5, per = rowH * 2, up = ((ph * 2) % 1) * per;
    for (let row = -2; row < S / rowH + 3; row++) for (let col = -1; col < SX / hw + 2; col++) {
      const x = col * hw + (row % 2 ? hw / 2 : 0), y = row * rowH - up;
      poly(c, Array.from({ length: 7 }, (_, k) => [x + Math.cos(deg(60 * k + 30)) * R, y + Math.sin(deg(60 * k + 30)) * R]));
      const kr = row + 2 * Math.floor(ph * 2), rm = ((kr % 4) + 4) % 4, lit = hash(col * 13.1 + rm * 7.3) > 0.8;
      if (lit) { c.fillStyle = g(0.2 * (0.6 + 0.4 * Math.sin(TAU * 2 * ph + col))); c.fill(); }
      c.lineWidth = 1; c.strokeStyle = g(lit ? 0.45 : 0.16); c.stroke();
    }
    c.restore();
    // right: a dot grid drifting down, three rows per loop
    c.save(); c.beginPath(); c.rect(SX + 3, 0, S, S); c.clip();
    const sp = L.sp, dn = ((ph * 3) % 1) * sp;
    for (let row = -1; row < S / sp + 2; row++) for (let col = 0; col < C / sp + 1; col++) {
      const kd = row - Math.floor(ph * 3), rm = ((kd % 3) + 3) % 3, lit = hash(col * 5.1 + rm * 3.3) > 0.85;
      c.fillStyle = g2(lit ? 0.85 : 0.22); c.beginPath(); c.arc(SX + sp / 2 + col * sp, row * sp + dn, (lit ? 2.4 : 1.2) * L.dot, 0, TAU); c.fill();
    }
    c.restore();
    c.restore();
    K.band(c, 0.88);
    // half rings, counter-rotating
    if (K.SQ) {   // three runs a side along the frame, a third of the way round per loop
      const wide = K.SCREEN === 'mini' ? 2.4 : 1;
      for (const [side, col, dir] of [[-1, g, 1], [1, g2, -1]]) {
        c.save(); c.beginPath(); if (side < 0) c.rect(0, 0, SX - 3, S); else c.rect(SX + 3, 0, S, S); c.clip();
        for (let k = 0; k < 3; k++) { const u = (dir * ph + k) / 3; K.run(c, u, u + 0.19, 38, 24); c.lineWidth = 7 * wide; c.strokeStyle = col(0.5); c.stroke(); c.lineWidth = 1.5 * wide; c.strokeStyle = col(1); c.stroke(); }
        c.restore();
      }
      K.frame(c, t, x => (x < C ? g : g2));
    } else for (const [side, col, dir] of [[-1, g, 1], [1, g2, -1]]) {
      c.save(); c.beginPath(); if (side < 0) c.rect(0, 0, SX - 3, S); else c.rect(SX + 3, 0, S, S); c.clip();
      for (let k = 0; k < 3; k++) { const a0 = dir * spin(t, 1 / 3) + (k * TAU) / 3; arc(c, 274, a0, a0 + deg(70), 6, col(0.5)); arc(c, 278, a0, a0 + deg(70), 1, col(1)); arc(c, 270, a0, a0 + deg(70), 1, col(1)); }
      arc(c, 288, 0, TAU, 1, col(0.4));
      for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; poly(c, [[C + Math.cos(a) * 296, C + Math.sin(a) * 296], [C + Math.cos(a) * (i % 5 ? 302 : 310), C + Math.sin(a) * (i % 5 ? 302 : 310)]]); c.lineWidth = i % 5 ? 1 : 2; c.strokeStyle = col(i % 5 ? 0.4 : 0.8); c.stroke(); }
      c.restore();
    }
    // the spine: particles climb on the CPU side, fall on the GPU side (square: from beyond one edge to beyond the other)
    const reach = K.SQ ? 322 + 16 * L.pw : 290;
    if (L.clipSpine) { c.save(); K.clipOut(c); }
    poly(c, [[SX, C - 292], [SX, C + 292]]); c.lineWidth = 1.4; c.strokeStyle = hot(0.45); c.stroke();
    for (let i = 0; i < L.parts; i++) {
      for (const [x, col, s] of [[SX - 7 * L.pw, g, -1], [SX + 7 * L.pw, g2, 1]]) {
        const u = (hash(i + (s > 0 ? 50 : 0)) + ph * 2) % 1, y = C - s * reach * (1 - 2 * u);
        poly(c, [[x, y], [x, y - s * 16 * L.pw]]); c.lineWidth = 2 * L.pw; c.strokeStyle = col(0.75); c.stroke();
        c.fillStyle = s < 0 ? K.hot(0.95) : hot2(0.95); c.beginPath(); c.arc(x, y, 2 * L.pw, 0, TAU); c.fill();
      }
    }
    if (L.clipSpine) c.restore();
    // emblem above, bar graphs below
    const ex = C + L.emblem[0], ey = C + L.emblem[1], es = L.es, lw = es === 1 ? 1 : Math.sqrt(es);
    if (es > 1) {   // full: the core cuts the spine, with a halo in both colours and a tick ring
      c.fillStyle = '#000'; c.beginPath(); c.arc(ex, ey, 26 * es + 14, 0, TAU); c.fill();
      for (const [col, a0] of [[g, Math.PI / 2], [g2, -Math.PI / 2]]) {
        const halo = c.createRadialGradient(ex, ey, 26 * es, ex, ey, 26 * es + 40);
        halo.addColorStop(0, col(0.32)); halo.addColorStop(1, col(0));
        c.fillStyle = halo; c.beginPath(); c.moveTo(ex, ey); c.arc(ex, ey, 26 * es + 40, a0, a0 + Math.PI); c.closePath(); c.fill();
      }
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * TAU + spin(t, -1 / 12), r0 = 26 * es + 6, r1 = r0 + (i % 4 ? 4 : 9);
        poly(c, [[ex + Math.cos(a) * r0, ey + Math.sin(a) * r0], [ex + Math.cos(a) * r1, ey + Math.sin(a) * r1]]);
        c.lineWidth = i % 4 ? 1 : 1.8; c.strokeStyle = (Math.cos(a) < 0 ? g : g2)(i % 4 ? 0.45 : 0.85); c.stroke();
      }
    }
    arc(c, 26 * es, Math.PI / 2, Math.PI * 1.5, 2 * lw, g(0.9), ex, ey); arc(c, 26 * es, -Math.PI / 2, Math.PI / 2, 2 * lw, g2(0.9), ex, ey);
    // the two inner arcs differ in colour, so they turn a whole turn per loop (half a turn would swap them)
    for (let k = 0; k < 2; k++) { const a0 = spin(t, 1) + k * Math.PI; arc(c, 17 * es, a0, a0 + deg(100), 2.5 * lw, (k ? g2 : g)(0.95), ex, ey); }
    c.fillStyle = hot(0.95); c.beginPath(); c.moveTo(ex, ey - 5 * es); c.lineTo(ex + 5 * es, ey); c.lineTo(ex, ey + 5 * es); c.lineTo(ex - 5 * es, ey); c.fill();
    font(c, L.tf, K.TITLE, 700, 5); c.textAlign = 'center'; if (K.SQ) { c.fillStyle = 'rgba(0,0,0,0.8)'; const w = c.measureText('DUAL CORE').width + 26; c.fillRect(C - w / 2, C + L.title - L.tf - 5, w, L.tf + 18); }
    c.fillStyle = hot(0.9); c.fillText('DUAL CORE', C + 2, C + L.title); c.textAlign = 'left';
    for (let i = 0; i < L.bars; i++) for (const [x0, col, o] of [[C - L.bx - L.bars * L.bp, g, 0], [C + L.bx, g2, 2]]) {
      const h = 8 + L.bh * (0.5 + 0.5 * Math.sin(TAU * (3 + (i % 3)) * ph + i * 0.9 + o));
      c.fillStyle = col(0.8); c.fillRect(x0 + i * L.bp, C + L.by - h, L.bw, h);
    }
  },
};

/* ═════ ORBITA — a wireframe planet rising below the numbers, a moon arcing over them ═════ */
// single: the planet sinks below CAM's label; single/triple: the moon fades behind the logo and numbers;
// full: the planet rises into the middle and a bigger moon, drawn first, rises from behind its limb and sets
// behind it, in a denser sky
const orbitLay = K => K.lay({
  dual: { py: 556, moonFade: false, ry: 780, a0: 1.0085, a1: 1.0, under: false, ms: 1, stars: 160, big: 1, sat: [-128, -52], turn: 20, lat: 15, w: 1 },
  single: { py: 606, moonFade: true }, triple: { moonFade: true },
  full: { py: 470, ry: 650, a0: 0.2, a1: 0.2, under: true, ms: 1.8, stars: 280 },
  // square: sky and planet run to the corners (the satellite starts and ends beyond them); mini: half the meridians
  square: { py: 476, ry: 680, ms: 2.3, stars: 330, sat: [-146, -34] },
  mini: { ms: 3, stars: 80, big: 2.3, turn: 40, lat: 30, w: 2.7 },
});
D.orbita = {
  loop: 6,
  init(K) {
    const L = orbitLay(K);
    if (K.SQ) this.stars = Array.from({ length: L.stars }, (_, i) => ({ x: K.hash(i) * K.S, y: K.hash(i + 3) * K.S * 0.8, s: (0.6 + K.hash(i + 5) * 1.6) * L.big, k: 1 + Math.floor(K.hash(i + 7) * 3), p: K.hash(i + 9) * K.TAU }));
    else this.stars = Array.from({ length: L.stars }, (_, i) => { const a = K.hash(i) * K.TAU, r = Math.sqrt(K.hash(i + 3)) * 292; return { x: K.C + Math.cos(a) * r, y: K.C + Math.sin(a) * r, s: 0.6 + K.hash(i + 5) * 1.6, k: 1 + Math.floor(K.hash(i + 7) * 3), p: K.hash(i + 9) * K.TAU }; });
  },
  scene(c, t, K) {
    const { C, TAU, g, g2, hot, hot2, spin, phase, deg, font, lerp } = K;
    const ph = phase(t);
    const L = orbitLay(K);
    for (const s of this.stars) { c.fillStyle = hot(0.8 * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(TAU * s.k * ph + s.p)))); c.fillRect(s.x, s.y, s.s, s.s); }
    K.band(c, 0.82);
    const PX = C, PY = C + L.py, R = 410, tilt = deg(24), rot = spin(t, L.turn / 360), edge = () => { c.beginPath(); if (K.SQ) c.rect(0, 0, K.S, K.S); else c.arc(C, C, 294, 0, TAU); c.clip(); };
    // a moon arcing over the numbers, rising out of the band and setting back into it
    const moon = () => {
      const th = lerp(Math.PI + L.a0, 2 * Math.PI - L.a0, ph), RX = 390, RY = L.ry;
      const fade = Math.pow(Math.sin(Math.PI * ph), 0.5) * (L.moonFade ? K.clear(PX + RX * Math.cos(th), PY + RY * Math.sin(th), 30) : 1);
      c.save();
      if (L.under) edge(); else capTop(c, K, 294);
      c.setLineDash([3, 7]);
      c.beginPath(); c.ellipse(PX, PY, RX, RY, 0, Math.PI + L.a1, 2 * Math.PI - L.a1); c.lineWidth = 1; c.strokeStyle = g(0.35); c.stroke(); c.setLineDash([]);
      const ms = L.ms, tr = 0.012 * ms;   // full: a bigger moon with a longer trail
      for (let s = 1; s < 12; s++) { const b = th - s * tr; c.fillStyle = g2(0.5 * fade * (1 - s / 12)); c.beginPath(); c.arc(PX + RX * Math.cos(b), PY + RY * Math.sin(b), 2.5 * ms, 0, TAU); c.fill(); }
      const mx = PX + RX * Math.cos(th), my = PY + RY * Math.sin(th);
      c.fillStyle = '#000'; c.beginPath(); c.arc(mx, my, 16 * ms, 0, TAU); c.fill();
      c.fillStyle = hot(0.18 * fade); c.beginPath(); c.arc(mx, my, 16 * ms, Math.PI * 0.5, Math.PI * 1.5); c.fill();
      c.lineWidth = 1.6 * ms; c.strokeStyle = g2(0.95 * fade); c.beginPath(); c.arc(mx, my, 16 * ms, 0, TAU); c.stroke();
      for (const [dx, dy, r] of [[-5, -4, 3.5], [5, 5, 2.5], [-2, 8, 2]]) { c.lineWidth = L.w; c.strokeStyle = g(0.6 * fade); c.beginPath(); c.arc(mx + dx * ms, my + dy * ms, r * ms, 0, TAU); c.stroke(); }
      c.restore();
    };
    if (L.under) moon();
    const proj = (lat, lon) => {
      const X = R * Math.cos(lat) * Math.sin(lon + rot), Y = R * Math.sin(lat), Z = R * Math.cos(lat) * Math.cos(lon + rot);
      return [PX + X, PY - (Y * Math.cos(tilt) - Z * Math.sin(tilt)), Y * Math.sin(tilt) + Z * Math.cos(tilt)];
    };
    c.save(); edge();
    const atmo = c.createRadialGradient(PX, PY, R - 4, PX, PY, R + 46);
    atmo.addColorStop(0, g2(0.4)); atmo.addColorStop(1, g2(0));
    c.fillStyle = atmo; c.beginPath(); c.arc(PX, PY, R + 46, 0, TAU); c.fill();
    c.fillStyle = '#000'; c.beginPath(); c.arc(PX, PY, R, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(PX, PY, R, 0, TAU); c.clip();
    const line = (pts, w, style) => { let on = false; c.beginPath(); for (const [x, y, z] of pts) { if (z > 0) { if (on) c.lineTo(x, y); else c.moveTo(x, y); on = true; } else on = false; } c.lineWidth = w; c.strokeStyle = style; c.stroke(); };
    for (let la = -60; la <= 75; la += L.lat) line(Array.from({ length: 61 }, (_, i) => proj(deg(la), (i / 60) * TAU)), (la === 0 ? 1.8 : 1) * L.w, g(la === 0 ? 0.85 : 0.5));
    for (let lo = 0; lo < 360; lo += L.turn) line(Array.from({ length: 31 }, (_, i) => proj(deg(-90 + i * 6), deg(lo))), L.w, g(0.45));
    c.restore();
    c.beginPath(); c.arc(PX, PY, R, 0, TAU); c.lineWidth = 2.5 * L.w; c.strokeStyle = g2(0.9); c.stroke();
    // a satellite skimming the atmosphere, two passes per loop (off-screen at both ends)
    const sa = deg(lerp(...L.sat, (ph * 2) % 1)), sx = PX + Math.cos(sa) * (R + 14), sy = PY + Math.sin(sa) * (R + 14);
    for (let s = 0; s < 10; s++) { const b = sa - deg(s * 0.6); c.fillStyle = g2(0.7 * (1 - s / 10)); c.fillRect(PX + Math.cos(b) * (R + 14) - 1, PY + Math.sin(b) * (R + 14) - 1, 2.5 * L.w, 2.5 * L.w); }
    c.fillStyle = hot2(1); c.beginPath(); c.arc(sx, sy, 3 * L.w, 0, TAU); c.fill();
    c.restore();
    if (!L.under) moon();
    if (K.SQ) {   // the corners: nothing on the 240 px LCD, the sky is enough
      if (K.SCREEN === 'mini') return;
      font(c, 18, K.MONO, 400, 3); c.fillStyle = K.gt(0.85); c.fillText('ORBITAL VIEW', 34, 50);
      c.textAlign = 'right'; c.fillStyle = g2(0.9); c.fillText('LEO 408 KM', 608, 50); c.textAlign = 'left';
      return;
    }
    font(c, 12, K.MONO, 400, 3);
    K.arcText(c, 'ORBITAL VIEW · LEO 408 KM', 262, -Math.PI / 2, g(0.7));
    K.dial(c, t);
  },
};

/* ═════ MONITOR — an equaliser above the numbers, a scrolling load graph below ═════ */
D.monitor = {
  loop: 6,
  scene(c, t, K) {
    const { C, TAU, g, g2, hot, phase, font, clamp } = K;
    const ph = phase(t);
    // single: a shorter equaliser above the logo, the graph below the label; triple: bars stop at the logo;
    // full: no numbers, so a tall equaliser fills the middle with the graph under it
    const L = K.lay({
      dual: { n: 25, base: -116, maxH: 104, title: -244, gx: 170, gy0: 156, gy1: 226, cull: false, bw: 9, gap: 5, blk: 6, slit: 2, pk: 2, tfs: 12, lfs: 10, vert: 14, w: 1 },
      single: { n: 17, base: -180, maxH: 60, title: -262, gx: 130, gy0: 194, gy1: 244 },
      triple: { cull: true },
      full: { n: 29, base: 72, maxH: 276, title: -240, gx: 186, gy0: 116, gy1: 214 },
      // square: both panels as wide as the screen; mini: 13 bars of big blocks and no text
      square: { base: 96, maxH: 312, title: -248, gx: 270, gy0: 144, gy1: 266, bw: 12, gap: 7, blk: 8, pk: 3, tfs: 20, lfs: 17 },
      mini: { n: 13, base: 96, maxH: 350, gx: 264, gy0: 126, gy1: 262, bw: 28, gap: 13, blk: 20, slit: 6, pk: 7, tfs: 0, lfs: 0, vert: 7, w: 2.7 },
    });
    K.dial(c, t);
    K.band(c);
    const n = L.n, bw = L.bw, gap = L.gap, x0 = C - (n * (bw + gap) - gap) / 2, base = C + L.base, maxH = L.maxH, blk = L.blk;
    const amp = (i, tt) => { const p = phase(tt), j = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
      return clamp(0.55 - 0.3 * j + 0.22 * Math.sin(TAU * 3 * p + i * 0.7) + 0.16 * Math.sin(TAU * 11 * p - i * 0.45 + 1) + 0.12 * Math.sin(TAU * 17 * p + i * 1.3)); };
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (bw + gap), h = amp(i, t) * maxH, nb = Math.floor(h / blk);
      for (let b = 0; b < nb; b++) {
        if (L.cull && K.clear(x + bw / 2, base - (b + 0.5) * blk, 4) < 1) continue;
        c.fillStyle = b > (maxH / blk) * 0.6 ? g(0.9) : g2(0.75); c.fillRect(x, base - (b + 1) * blk + 1, bw, blk - L.slit);
      }
      let peak = 0; for (let s = 0; s < 12; s++) peak = Math.max(peak, amp(i, t - s * 0.04) * (1 - s * 0.03));
      if (!L.cull || K.clear(x + bw / 2, base - peak * maxH - 2, 4) === 1) { c.fillStyle = hot(0.9); c.fillRect(x, base - peak * maxH - 1 - L.pk, bw, L.pk); }
    }
    if (L.tfs) { font(c, L.tfs, K.TITLE, 700, 5); c.textAlign = 'center'; c.fillStyle = hot(0.9); c.fillText('SIGNAL MONITOR', C + 2, C + L.title); c.textAlign = 'left'; }
    // a load graph scrolling one panel-width per loop
    const px0 = C - L.gx, px1 = C + L.gx, py0 = C + L.gy0, py1 = C + L.gy1, Wd = px1 - px0;
    c.save(); c.beginPath(); c.rect(px0, py0, Wd, py1 - py0); c.clip();
    for (let k = 1; k < 4; k++) { c.fillStyle = g(0.15); c.fillRect(px0, py0 + (k * (py1 - py0)) / 4, Wd, L.w); }
    for (let k = 0; k < L.vert; k++) { const x = px0 + ((((k * Wd) / L.vert - ph * Wd) % Wd) + Wd) % Wd; c.fillStyle = g(0.15); c.fillRect(x, py0, L.w, py1 - py0); }
    const val = x => { const u = (x - px0) / Wd + ph; return 0.5 + 0.22 * Math.sin(TAU * 2 * u) + 0.12 * Math.sin(TAU * 5 * u + 1) + 0.07 * Math.sin(TAU * 11 * u + 2); };
    const pts = []; for (let x = px0; x <= px1; x += 4) pts.push([x, py1 - val(x) * (py1 - py0)]);
    const area = c.createLinearGradient(0, py0, 0, py1); area.addColorStop(0, g2(0.3)); area.addColorStop(1, g2(0));
    poly(c, [...pts, [px1, py1], [px0, py1]]); c.closePath(); c.fillStyle = area; c.fill();
    poly(c, pts); c.lineWidth = 2 * L.w; c.strokeStyle = g2(0.95); c.stroke();
    c.restore();
    c.lineWidth = 1; c.strokeStyle = g(0.45); c.strokeRect(px0, py0, Wd, py1 - py0);
    const v = val(px1); c.fillStyle = K.hot2(1); c.beginPath(); c.arc(px1, py1 - v * (py1 - py0), 3.5 * L.w, 0, TAU); c.fill();
    if (!L.lfs) return;
    font(c, L.lfs, K.MONO, 400, 2); c.fillStyle = K.gt(0.7); c.fillText('SYS LOAD', px0 + 6, py0 - 6);
    c.textAlign = 'right'; c.fillStyle = g2(0.9); c.fillText(`${Math.round(v * 100)}%`, px1 - 2, py0 - 6); c.textAlign = 'left';
  },
};

/* ═════ SYNTHWAVE — a striped sun on the horizon above the numbers, a grid floor running under them ═════ */
// single/triple: CAM's logo would sit on the sun, so the sun sets off to the right; full: no numbers, so the
// horizon drops below the middle and a bigger sun sits behind taller mountains, reflected on the floor
const synthLay = K => K.lay({
  dual: { sunX: 0, sr: 112, hy: -104, mh: 1, q: 1, stars: 90, sky: 186, reflect: false, half: 296, mx: 1, big: 1, rays: 12, gap: 6, fan: 150, rows: 14, fl: 1, edge: 1.8, line: 2 },
  single: { sunX: 165, sr: 80 }, triple: { sunX: 165, sr: 80 },
  full: { sr: 150, hy: 40, mh: 1.7, q: 1.34, stars: 150, sky: 318, reflect: true },   // q: stripe spacing
  // square LCDs: edge to edge, so the sky, the mountains and the floor reach the corners; mini: fewer, thicker lines
  square: { half: 320, sr: 178, hy: 62, mh: 2.1, mx: 1.13, q: 1.59, stars: 210, sky: 372, rays: 46 },
  mini: { stars: 70, big: 2.3, rays: 26, gap: 13, fan: 250, rows: 9, fl: 2.6, edge: 5, line: 6 },
});
D.synthwave = {
  loop: 6,
  init(K) {
    const L = synthLay(K);
    this.stars = Array.from({ length: L.stars }, (_, i) => ({ x: K.C - L.half + 6 + K.hash(i) * (L.half - 6) * 2, y: K.C - L.half + K.hash(i + 3) * L.sky, s: (0.6 + K.hash(i + 5) * 1.4) * L.big, k: 1 + Math.floor(K.hash(i + 7) * 3), p: K.hash(i + 9) * K.TAU }));
    if (L.reflect) this.stars = this.stars.filter(s => Math.hypot(s.x - K.C - L.sunX, s.y - K.C - L.hy - 6) > L.sr + 6);   // none behind the sun
    this.sun = document.createElement('canvas'); this.sun.width = this.sun.height = K.S * K.k;
  },
  scene(c, t, K) {
    const { C, S, TAU, g, g2, hot, hot2, phase, font } = K;
    const L = synthLay(K);
    const ph = phase(t), HY = C + L.hy, sr = L.sr, sy = HY + 6, SXc = C + L.sunX, q = L.q;
    c.save(); c.beginPath(); if (K.SQ) c.rect(0, 0, S, S); else c.arc(C, C, 296, 0, TAU); c.clip();
    for (const s of this.stars) { c.fillStyle = hot(0.75 * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(TAU * s.k * ph + s.p)))); c.fillRect(s.x, s.y, s.s, s.s); }
    const halo = c.createRadialGradient(SXc, sy, sr * 0.6, SXc, sy, sr * 1.9);
    halo.addColorStop(0, g2(0.3)); halo.addColorStop(1, g2(0));
    c.fillStyle = halo; c.fillRect(0, 0, S, HY);
    // the sun, on its own layer so its stripes cut only the sun; they drift down two steps per loop
    const sc = this.sun.getContext('2d');
    sc.setTransform(K.k, 0, 0, K.k, 0, 0);
    sc.clearRect(0, 0, S, S);
    const grad = sc.createLinearGradient(0, sy - sr, 0, sy);
    grad.addColorStop(0, hot2(0.95)); grad.addColorStop(0.45, g2(0.9)); grad.addColorStop(1, g(0.95));
    sc.fillStyle = grad; sc.beginPath(); sc.arc(SXc, sy, sr, 0, TAU); sc.fill();
    sc.globalCompositeOperation = 'destination-out';
    const s = (ph * 2) % 1;
    for (let k = 0; k < 8; k++) { const d = k + 1 - s, yk = sy - d * 15 * q, h = Math.max(0, (7.5 - d * 0.85) * q); if (h > 0) sc.fillRect(SXc - sr, yk - h / 2, sr * 2, h); }
    sc.globalCompositeOperation = 'source-over';
    c.save(); c.beginPath(); c.rect(0, 0, S, HY); c.clip(); c.drawImage(this.sun, 0, 0, S, S); c.restore();
    // the floor
    c.save(); c.beginPath(); c.rect(0, HY, S, S); c.clip();
    if (L.reflect) {   // the sun's glow on the floor, fading toward the viewer
      const rg = c.createLinearGradient(0, HY, 0, HY + 150); rg.addColorStop(0, g2(0.2)); rg.addColorStop(1, g2(0));
      c.fillStyle = rg; c.beginPath(); c.moveTo(SXc - sr * 0.55, HY); c.lineTo(SXc + sr * 0.55, HY); c.lineTo(SXc + sr * 0.18, HY + 150); c.lineTo(SXc - sr * 0.18, HY + 150); c.fill();
    }
    for (let k = 0; k < L.rows; k++) { const u = ((k + ph * 3) / L.rows) % 1, y = HY + 4 + 520 * Math.pow(u, 2.3); c.fillStyle = g(0.25 + 0.7 * u); c.fillRect(0, y, S, (1 + u * 1.6) * L.fl); }
    // square: the rays fan out to the corners, so they crowd at the horizon; they fade in from it
    let rays = g(0.55);
    if (K.SQ) { rays = c.createLinearGradient(0, HY, 0, HY + 90); rays.addColorStop(0, g(0.04)); rays.addColorStop(0.35, g(0.2)); rays.addColorStop(1, g(0.6)); }
    for (let j = -L.rays; j <= L.rays; j++) { poly(c, [[C + j * L.gap, HY], [C + j * L.fan, HY + 600]]); c.lineWidth = 1.2; c.strokeStyle = rays; c.stroke(); }
    const hg = c.createLinearGradient(0, HY, 0, HY + 50); hg.addColorStop(0, g2(0.4)); hg.addColorStop(1, g2(0));
    c.fillStyle = hg; c.fillRect(0, HY, S, 50);
    c.restore();
    K.band(c, 0.8);
    // mountains in front of the sun, and the horizon
    for (const side of [-1, 1]) {
      const M = [[296, 0], [262, -16], [226, -6], [188, -46], [150, -14], [118, -30], [84, -4], [64, 0]].map(([x, y]) => [x * L.mx, y]);
      poly(c, M.map(([x, y]) => [C + side * x, HY + y * L.mh])); c.closePath(); c.fillStyle = '#000'; c.fill();
      poly(c, M.map(([x, y]) => [C + side * x, HY + y * L.mh])); c.lineWidth = L.edge; c.strokeStyle = g(0.9); c.stroke();
      for (const [a, b] of [[3, 4], [5, 6]]) { poly(c, [[C + side * M[a][0], HY + M[a][1] * L.mh], [C + side * (M[a][0] - 12), HY - 2]]); c.lineWidth = 1; c.strokeStyle = g(0.35); c.stroke(); }
    }
    poly(c, [[C - L.half, HY], [C + L.half, HY]]); c.lineWidth = L.line; c.strokeStyle = g2(0.9); c.stroke();
    c.restore();
    if (!K.SQ) K.ring(c, 297, 1.5, g(0.6));
  },
};

/* ═════ TERMINAL — a shell session scrolling above the numbers ═════ */
const TERM = [
  ['$', 'ssh dev@kraken-elite'],
  ['', 'Welcome back. Last login: just now'],
  ['$', 'systemctl status coolant'],
  ['ok', '● coolant.service  active (running)'],
  ['$', 'git pull --rebase origin main'],
  ['', ' src/thermal/pump.ts | 42 ++++++------'],
  ['$', 'npm run build'],
  ['ok', '✓ compiled 128 modules in 2.4s'],
  ['$', './overclock --profile max'],
  ['warn', '! voltage nominal · fans synced'],
  ['$', 'sudo make me a sandwich'],
  ['ok', '✓ okay.'],
];
// the square LCDs belong to several coolers, so the session names none
const TERM_SQUARE = TERM.map(([k, s]) => [k, s.replace('kraken-elite', 'rig')]);
// the 240 px LCD: the same session in few enough letters to read (12 lines, like TERM: the loop's pace)
const TERM_MINI = [
  ['$', 'ssh dev@rig'], ['', 'Welcome back.'], ['$', 'coolant status'], ['ok', '● running'], ['$', 'git pull'], ['', '42 ++++++---'],
  ['$', 'npm run build'], ['ok', '✓ done in 2.4s'], ['$', './overclock'], ['warn', '! fans synced'], ['$', 'make sandwich'], ['ok', '✓ okay.'],
];
D.terminal = {
  loop: 6,
  scene(c, t, K) {
    const { C, S, TAU, g, g2, hot, hot2, phase, font, clamp } = K;
    const ph = phase(t);
    // single: the session runs above the logo and the prompt drops below the label; triple: the session
    // scrolls behind the logo (both clip CAM's zones); full: no numbers, so the whole session, in a bigger
    // font, sits in a terminal window across the middle
    const Y = K.lay({
      dual: { base: -120, lines: 8, clip: false, prompt: 180, spin: 204, chips: 218, fs: 13, lh: 19, x: -172, fadeTop: -262, fadeH: 80, win: null, ind: 16, cur: [19, 11, 8, 14], term: TERM, bar: 0 },
      single: { base: -182, lines: 5, clip: true, prompt: 206, spin: 226, chips: 238 },
      triple: { clip: true },
      full: { base: 110, lines: 12, fs: 14, lh: 22, x: -180, fadeTop: -138, fadeH: 60, win: { x: -200, y: -196, w: 400, h: 330, r: 10, lw: 1.5, tb: 28, lx: 18, gap: 16, lr: 4.5, fs: 11, tx: 12, ty: 18, name: 'dev@kraken-elite: ~' } },
      // square LCDs: the window is the screen, with a status bar; mini: big type, no status bar
      square: {
        base: 218, lines: 12, fs: 24, lh: 39, x: -282, fadeTop: -254, fadeH: 70, ind: 28, cur: [32, 19, 13, 24], term: TERM_SQUARE, bar: 46,
        win: { x: -304, y: -304, w: 608, h: 608, r: 24, lw: 2.5, tb: 48, lx: 30, gap: 26, lr: 7.5, fs: 19, tx: 10, ty: 31, name: 'dev@rig: ~' },
      },
      mini: {
        base: 276, lines: 9, fs: 50, lh: 66, x: -278, fadeTop: -226, fadeH: 60, ind: 46, cur: [54, 38, 24, 46], term: TERM_MINI, bar: 0,
        win: { x: -308, y: -308, w: 616, h: 616, r: 34, lw: 6, tb: 82, lx: 48, gap: 44, lr: 13, fs: 38, tx: 62, ty: 54, name: 'dev@rig' },
      },
    });
    const log = Y.term;
    if (!K.SQ) K.dial(c, t);
    K.band(c);
    const W = Y.win || {}, WX = C + W.x, WY = C + W.y, WW = W.w, WH = W.h;
    if (Y.win) {   // the window: title bar with three lights
      c.fillStyle = 'rgba(0,0,0,0.6)'; c.beginPath(); c.roundRect(WX, WY, WW, WH, W.r); c.fill();
      c.lineWidth = W.lw; c.strokeStyle = g(0.55); c.stroke();
      poly(c, [[WX, WY + W.tb], [WX + WW, WY + W.tb]]); c.lineWidth = 1; c.strokeStyle = g(0.35); c.stroke();
      [g2, hot2, hot].forEach((col, i) => { c.fillStyle = col(0.9); c.beginPath(); c.arc(WX + W.lx + i * W.gap, WY + W.tb / 2, W.lr, 0, TAU); c.fill(); });
      font(c, W.fs, K.MONO, 400, 1); c.textAlign = 'center'; c.fillStyle = g(0.75); c.fillText(W.name, C + W.tx, WY + W.ty); c.textAlign = 'left';
      if (K.SQ) for (const o of [0, 0.5]) for (let i = 0; i < 26; i++) {   // two lights running round the frame, a whole turn per loop
        const [ax, ay] = K.along(ph + o - i * 0.0035, C + W.x, W.r), [bx, by] = K.along(ph + o - (i + 1) * 0.0035, C + W.x, W.r);
        poly(c, [[ax, ay], [bx, by]]); c.lineWidth = W.lw * 1.5; c.strokeStyle = i ? g2(0.95 * (1 - i / 26)) : hot2(1); c.stroke();
      }
    }
    const s = ph * log.length, L = Math.floor(s), fr = s - L, lh = Y.lh, base = C + Y.base, slide = (1 - clamp(fr / 0.12)) * lh, x = C + Y.x;
    font(c, Y.fs, K.MONO, 400, 0.5);
    c.save();
    if (Y.win) { c.beginPath(); c.rect(WX, WY + W.tb + 1, WW, WH - W.tb - 1 - Y.bar); c.clip(); } else { capTop(c, K, 288); if (Y.clip) K.clipOut(c); }
    for (let r = 0; r <= Y.lines; r++) {   // one more than fits: the top line fades out as the new one pushes it up
      const [kind, text] = log[(((L - r) % log.length) + log.length) % log.length];
      const y = base - r * lh + slide, fade = clamp((y - (C + Y.fadeTop)) / Y.fadeH) * (r === Y.lines ? 1 - clamp(fr / 0.12) : 1);
      const shown = r === 0 ? text.slice(0, Math.floor(clamp(fr / (kind === '$' ? 0.55 : 0.08)) * text.length)) : text;
      if (kind === '$') { c.fillStyle = g2(fade); c.fillText('$', x, y); c.fillStyle = hot(0.92 * fade); c.fillText(shown, x + Y.ind, y); }
      else { c.fillStyle = (kind === 'ok' ? g2 : kind === 'warn' ? hot2 : g)((kind ? 0.85 : 0.65) * fade); c.fillText(shown, x + Y.ind, y); }
      if (r === 0 && Math.floor(ph * 24) % 2 === 0) { c.fillStyle = g2(0.9); c.fillRect(x + Y.cur[0] + c.measureText(shown).width, y - Y.cur[1], Y.cur[2], Y.cur[3]); }
    }
    c.restore();
    if (K.SQ) {   // the status bar along the window's foot
      if (!Y.bar) return;
      const by = WY + WH - Y.bar;
      c.save(); c.beginPath(); c.roundRect(WX, WY, WW, WH, W.r); c.clip(); c.fillStyle = g(0.2); c.fillRect(WX, by, WW, Y.bar); c.restore();
      font(c, 19, K.MONO, 400, 0.5);
      c.fillStyle = hot(0.9); c.fillText('~/thermal', WX + 24, by + 29);
      c.fillStyle = g2(0.95); c.fillText('(main)', WX + 34 + c.measureText('~/thermal').width, by + 29);
      c.textAlign = 'right'; c.fillStyle = g(0.9); c.fillText(`${'|/-\\'[Math.floor(ph * 24) % 4]} watching sensors`, WX + WW - 24, by + 29); c.textAlign = 'left';
      return;
    }
    // below: the prompt, a spinner and a few chips
    font(c, 12, K.MONO, 400, 1);
    const parts = [['dev@kraken', g2(0.95)], [':', g(0.8)], ['~/thermal', hot(0.9)], [' (main)', hot2(0.85)], [' $', g2(0.95)]];
    let px = C - parts.reduce((w, [s2]) => w + c.measureText(s2).width, 0) / 2;
    for (const [s2, col] of parts) { c.fillStyle = col; c.fillText(s2, px, C + Y.prompt); px += c.measureText(s2).width; }
    c.textAlign = 'center'; c.fillStyle = g(0.75);
    c.fillText(`${'|/-\\'[Math.floor(ph * 24) % 4]} watching sensors`, C + 2, C + Y.spin);
    font(c, 10, K.MONO, 400, 2);
    [['25 FPS', -86], ['640×640', 0], ['LOOP 6S', 86]].forEach(([s2, dx]) => {
      c.lineWidth = 1; c.strokeStyle = g(0.5); c.strokeRect(C + dx - 36, C + Y.chips, 72, 18);
      c.fillStyle = g2(0.85); c.fillText(s2, C + dx + 1, C + Y.chips + 13);
    });
    c.textAlign = 'left';
  },
};

/* ═════ CODIGO — an editor types the code; your temperatures are its output ═════ */
const CODE = [
  [['c', '// kraken.ts']],
  [['k', 'const '], ['v', 'cpu'], ['p', ' = '], ['k', 'await '], ['f', 'sensors.read'], ['p', '('], ['s', "'cpu'"], ['p', ');']],
  [['k', 'const '], ['v', 'gpu'], ['p', ' = '], ['k', 'await '], ['f', 'sensors.read'], ['p', '('], ['s', "'gpu'"], ['p', ');']],
  [['f', 'display.show'], ['p', '('], ['v', 'cpu'], ['p', '.temp, '], ['v', 'gpu'], ['p', '.temp);']],
];
D.codigo = {
  loop: 6,
  scene(c, t, K) {
    const { C, TAU, g, g2, hot, hot2, phase, font, prog, LOOP } = K;
    const lt = phase(t) * LOOP, out = 1 - prog(lt, 5.45, 5.95);   // the text clears just before the loop restarts; the editor stays
    // single: the editor climbs above the logo and the console drops below the label; triple: the code runs
    // behind the logo (clipped out of CAM's zones)
    const L = K.lay({
      dual: { tab: -262, y0: -212, con: [182, 204, 226], clip: false },
      single: { tab: -282, y0: -246, con: [200, 220, 240] },
      triple: { clip: true },
    });
    K.dial(c, t);
    K.band(c);
    const col = { k: g2(0.95 * out), v: hot(0.95 * out), f: g(out), s: hot2(0.85 * out), p: g(0.6 * out), c: g(0.45 * out) };
    // the tab
    font(c, 11, K.MONO, 400, 1);
    c.fillStyle = g(0.12); c.fillRect(C - 62, C + L.tab, 124, 22);
    c.fillStyle = g2(0.9); c.fillRect(C - 62, C + L.tab + 21, 124, 2);
    c.textAlign = 'center'; c.fillStyle = hot(0.85); c.fillText('kraken.ts  ×', C + 2, C + L.tab + 15); c.textAlign = 'left';
    const run = lt >= 3.5 && lt < 3.9;
    if (run) { font(c, 10, K.MONO, 400, 2); c.fillStyle = g2(0.95); c.fillText('▶ RUN', C + 74, C + L.tab + 15); }
    // the code, typed in
    font(c, 14, K.MONO, 400, 0);
    let budget = Math.floor(prog(lt, 0.25, 3.3) * CODE.reduce((s, l) => s + l.reduce((a, [, x]) => a + x.length, 0), 0));
    const x0 = C - 168, y0 = C + L.y0, lh = 21;
    let cur = null;
    if (L.clip) { c.save(); K.clipOut(c); }
    CODE.forEach((line, i) => {
      const y = y0 + i * lh;
      if (lt >= 3.5 && i === 3) { c.fillStyle = g2(0.14 * out); c.fillRect(x0 - 26, y - 15, 362, 20); }
      c.fillStyle = g(0.35); c.textAlign = 'right'; c.fillText(String(i + 1), x0 - 10, y); c.textAlign = 'left';
      let x = x0;
      for (const [kind, text] of line) {
        if (budget <= 0) break;
        const shown = text.slice(0, budget); budget -= shown.length;
        c.fillStyle = col[kind]; c.fillText(shown, x, y); x += c.measureText(shown).width;
      }
      if (budget <= 0 && !cur) cur = [x, y];
    });
    if (!cur) cur = [x0 + 280, y0 + 3 * lh];
    if (lt < 3.3 || Math.floor(lt * 4) % 2 === 0) { c.fillStyle = g2(0.9 * out); c.fillRect(cur[0] + 2, cur[1] - 13, 2, 17); }
    if (L.clip) c.restore();
    // the console below: the code runs and the numbers above are its output
    font(c, 12, K.MONO, 400, 1);
    const xc = C - 150;
    if (lt >= 3.6) {
      const cmd = 'node kraken.ts', typed = cmd.slice(0, Math.floor(prog(lt, 3.6, 4.0) * cmd.length));
      c.fillStyle = g2(0.95 * out); c.fillText('$', xc, C + L.con[0]); c.fillStyle = hot(0.9 * out); c.fillText(typed, xc + 16, C + L.con[0]);
    }
    if (lt >= 4.15) { c.fillStyle = g2(0.85 * out); c.fillText('✓ sensors online · cpu, gpu', xc, C + L.con[1]); }
    if (lt >= 4.45) { c.fillStyle = g(0.8 * out); c.fillText('→ rendering to kraken display', xc, C + L.con[2]); }
  },
};

/* ═════ LLUVIA — code rain falling above and below, passing behind the numbers ═════ */
const RAIN = '01{}[]<>/=;:$#&|~ABCDEF0123456789+*';
D.lluvia = {
  loop: 6,
  init(K) {
    this.cols = [];
    // square: rain to every edge, and each column falls until its tail is gone; mini: letters big enough to be letters
    const L = this.L = K.lay({ dual: { x: 290, step: 14, cell: 17, fs: 15 }, square: { x: 312, step: 18, cell: 20, fs: 19 }, mini: { x: 300, step: 40, cell: 42, fs: 44 } });
    if (K.SQ) {
      for (let x = K.C - L.x, i = 0; x <= K.C + L.x + 1; x += L.step, i++) {
        const len = K.SCREEN === 'mini' ? 6 + Math.floor(K.hash(i + 80) * 7) : 14 + Math.floor(K.hash(i + 80) * 17), H = 700 + len * L.cell;
        for (const o of [0, 0.5]) this.cols.push({ x, H, k: 1 + Math.floor(K.hash(i) * 2), off: (K.hash(i + 40) + o) * H, len: Math.min(len, Math.floor(H / 2 / L.cell) - 2), alt: K.hash(i + 120 + o) < 0.3 });
      }
      return;
    }
    for (let x = K.C - 290, i = 0; x <= K.C + 290; x += 14, i++) this.cols.push({ x, k: 1 + Math.floor(K.hash(i) * 3), off: K.hash(i + 40) * 720, len: 14 + Math.floor(K.hash(i + 80) * 17), alt: K.hash(i + 120) < 0.3 });
  },
  scene(c, t, K) {
    const { C, TAU, g, g2, hot, hot2, phase, font, hash, FPS, LOOP } = K;
    const ph = phase(t), cell = this.L.cell, step = Math.floor((ph * LOOP * FPS) / 4);
    c.save(); c.beginPath(); if (K.SQ) c.rect(0, 0, K.S, K.S); else c.arc(C, C, 294, 0, TAU); c.clip();
    font(c, this.L.fs, K.MONO, 400, 0); c.textAlign = 'center';
    // round: each column's previous drop, one lap ahead, is still leaving at the bottom, so its tail never vanishes at once
    for (const lap of K.SQ ? [0] : [0, 1]) this.cols.forEach((col, ci) => {
      const Hh = col.H || 720;
      const head = Math.floor((((col.off + ph * Hh * col.k) % Hh) + lap * Hh - 40) / cell) * cell;   // whole cells: the classic stepping fall
      for (let j = 0; j < col.len; j++) {
        const y = head - j * cell;
        if (y < -20 || y > 640 + cell) continue;
        const ch = RAIN[Math.floor(hash(ci * 131 + Math.round(y / cell) * 17 + step * 7) * RAIN.length)];
        c.fillStyle = j === 0 ? hot2(1) : (col.alt ? g : g2)((1 - j / col.len) * 0.8);
        c.fillText(ch, col.x, y);
      }
    });
    c.restore();
    if (K.SQ) { c.textAlign = 'left'; return; }
    K.band(c, 0.95);
    K.dial(c, t);
    K.arc(c, 270, Math.PI * 1.5 - 0.42, Math.PI * 1.5 + 0.42, 22, 'rgba(0,0,0,0.9)');
    font(c, 13, K.MONO, 400, 3);
    K.arcText(c, 'root@kraken:~#', 270, -Math.PI / 2, hot(0.95));
    c.textAlign = 'left';
  },
};

/* ═════ GIT — the log above the numbers, the branch graph flowing below ═════ */
const LOG = [
  ['a3f9c21', 'feat(thermal): smarter fan curve'],
  ['7b1e0d4', 'fix(pump): debounce rpm spikes'],
  ['e52c9aa', "merge branch 'feat/rgb-sync'"],
  ['19d4f3b', 'perf(core): shave 3ms off boot'],
  ['c08a7e2', 'chore(deps): bump everything'],
  ['5f6b1d9', 'feat(ui): neon overlay for cam'],
];
// the square LCDs belong to several coolers, so their log doesn't name NZXT's app
const LOG_SQUARE = LOG.map(([h, m]) => [h, m.replace('neon overlay for cam', 'neon overlay')]);
// the 240 px LCD: the same history in a few letters
const LOG_MINI = [['a3f9', 'fan curve'], ['7b1e', 'fix pump'], ['e52c', 'merge rgb'], ['19d4', 'fast boot'], ['c08a', 'bump deps'], ['5f6b', 'neon ui']];
D.git = {
  loop: 6,
  scene(c, t, K) {
    const { C, S, TAU, g, g2, hot, hot2, phase, font, clamp } = K;
    const ph = phase(t);
    // single: the log climbs above the logo and the graph drops below the label; triple: three log lines,
    // scrolling under the logo (both clip CAM's zones)
    // full: no numbers, so a bigger log fills the middle and the graph's lanes spread out below it
    const Y = K.lay({
      dual: { base: -124, lines: 6, fadeTop: -236, title: -252, clip: false, yM: 168, yD: 194, yF: 220, gClip: 150, fs: 13, lh: 20, ho: 68, x: -168, tfs: 11, cap: true, log: LOG, q: 1, r: 5.5, w: 1, lfs: 10, sfs: 10, sub: 22 },
      single: { base: -184, lines: 4, fadeTop: -262, title: -262, clip: true, yM: 200, yD: 222, yF: 244, gClip: 186 },
      triple: { lines: 3, clip: true },
      full: { base: 36, fadeTop: -126, title: -176, yM: 120, yD: 160, yF: 200, gClip: 86, fs: 15, lh: 30, ho: 80, x: -178, tfs: 12, cap: false },
      // square: the log and the graph take the whole width; mini: five short lines, thick lanes, no labels
      square: { base: 84, fadeTop: -190, title: -250, yM: 146, yD: 200, yF: 254, gClip: 108, fs: 22, lh: 44, ho: 112, x: -272, tfs: 21, log: LOG_SQUARE, q: 1.15, r: 8, w: 1.5, lfs: 17, sfs: 17, sub: 28 },
      mini: { base: 58, lines: 5, fadeTop: -270, yM: 126, yD: 190, yF: 252, gClip: 84, fs: 46, lh: 66, ho: 122, x: -268, tfs: 0, log: LOG_MINI, q: 1.7, r: 14, w: 3.4, lfs: 0 },
    });
    const log = Y.log;
    K.dial(c, t);
    K.band(c);
    // the log, one commit per second
    font(c, Y.fs, K.MONO, 400, 0.5);
    const s = ph * log.length, L = Math.floor(s), fr = s - L, lh = Y.lh, base = C + Y.base, slide = (1 - clamp(fr / 0.15)) * lh, x = C + Y.x;
    c.save();
    const inside = () => { c.beginPath(); if (K.SQ) c.roundRect(36, 36, S - 72, S - 72, 26); else c.arc(C, C, 288, 0, TAU); c.clip(); };
    if (Y.cap) capTop(c, K, 288); else inside();
    if (Y.clip) K.clipOut(c);
    for (let r = 0; r <= Y.lines; r++) {   // one more than fits: the oldest line fades out as the new one pushes it up
      const [h, msg] = log[(((L - r) % log.length) + log.length) % log.length];
      const y = base - r * lh + slide, fade = clamp((y - (C + Y.fadeTop)) / 60) * (r === 0 ? clamp(fr / 0.15) : r === Y.lines ? 1 - clamp(fr / 0.15) : 1);
      c.fillStyle = g2(0.95 * fade); c.fillText(h, x, y);
      c.fillStyle = (r === 0 ? hot : K.gt)((r === 0 ? 0.92 : 0.7) * fade); c.fillText(msg, x + Y.ho, y);
    }
    c.restore();
    if (Y.tfs) { font(c, Y.tfs, K.MONO, 400, 2); c.textAlign = 'center'; c.fillStyle = hot(0.85); c.fillText('git log --oneline --graph', C + 2, C + Y.title); c.textAlign = 'left'; }
    if (!Y.cap && Y.tfs) { font(c, Y.sfs, K.MONO, 400, 2); c.textAlign = 'center'; c.fillStyle = K.gt(0.6); c.fillText('on branch main · up to date', C + 2, C + Y.title + Y.sub); c.textAlign = 'left'; }
    // the graph, scrolling two periods per loop
    const P = 300 * Y.q, o = ((ph * 2) % 1) * P, yM = C + Y.yM, yD = C + Y.yD, yF = C + Y.yF;
    c.save(); inside(); c.beginPath(); c.rect(0, C + Y.gClip, S, S); c.clip();
    poly(c, [[0, yM], [S, yM]]); c.lineWidth = 2.5 * Y.w; c.strokeStyle = g2(0.9); c.stroke();
    const curve = (x0, y0, x1, y1, col) => { c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, x1, y1); c.lineWidth = 2 * Y.w; c.strokeStyle = col; c.stroke(); };
    const dot = (x, y, col, merge) => { c.fillStyle = '#000'; c.beginPath(); c.arc(x, y, Y.r, 0, TAU); c.fill(); c.lineWidth = 2.2 * Y.w; c.strokeStyle = col; c.stroke(); if (merge) { c.fillStyle = col; c.beginPath(); c.arc(x, y, Y.r / 2.75, 0, TAU); c.fill(); } };
    for (let k = -1; k < 4; k++) {
      const X = x => C - 300 + k * P + x * Y.q - o;
      curve(X(30), yM, X(55), yD, g(0.9)); poly(c, [[X(55), yD], [X(205), yD]]); c.lineWidth = 2 * Y.w; c.strokeStyle = g(0.9); c.stroke(); curve(X(205), yD, X(240), yM, g(0.9));
      curve(X(85), yD, X(110), yF, hot2(0.8)); poly(c, [[X(110), yF], [X(165), yF]]); c.lineWidth = 2 * Y.w; c.strokeStyle = hot2(0.8); c.stroke(); curve(X(165), yF, X(198), yD, hot2(0.8));
      for (const x of [0, 90, 150]) dot(X(x), yM, g2(1)); dot(X(240), yM, g2(1), true);
      for (const x of [70, 120]) dot(X(x), yD, g(1)); dot(X(200), yD, g(1), true);
      for (const x of [125, 150]) dot(X(x), yF, hot2(0.95));
    }
    c.restore();
    if (!Y.lfs) return;
    font(c, Y.lfs, K.MONO, 400, 1);
    const lh2 = Y.lfs * 0.8;   // half a label's height
    [['main', yM, g2], ['dev', yD, g], ['feat', yF, hot2]].forEach(([n, y, col]) => {
      const w = c.measureText(n).width + 10, xL = K.SQ ? 46 : C - Math.sqrt(288 * 288 - (y - C) ** 2) + 14;
      c.fillStyle = '#000'; c.fillRect(xL - 2, y - lh2, w + 4, 2 * lh2); c.strokeStyle = col(0.8); c.lineWidth = 1; c.strokeRect(xL - 2, y - lh2, w + 4, 2 * lh2);
      c.fillStyle = (col === g ? K.gt : col)(1); c.fillText(n, xL + 3, y + Y.lfs * 0.4);
    });
  },
};

/* ═════ CHIP — your temperatures sit inside a processor; data runs to it along PCB traces ═════ */
D.chip = {
  loop: 6,
  init(K) {
    const { C, hash } = K, traces = [];
    // the package is the dark plate under CAM's numbers: dual/triple a wide chip, single a tall one around the
    // number's column; triple drops the top traces that would run under the logo
    // full: no numbers, so a square package sits in the middle with pins and traces on all four sides, its die lit
    this.L = K.lay({
      dual: { x: 262, y0: -108, y1: 146, pins: 27, pin0: -208, pitch: 16, logo: 0, text: 140, square: false, far: 230, jog: 20, all: false, w: 1, pin: 6, d: 78, n: 4, ch: 24, name: 'KRAKEN-X1', nfs: 12, rfs: 9, ry: 26 },
      single: { x: 200, y0: -182, y1: 196, pins: 23, pin0: -176, text: 188 },
      triple: { logo: 112 },
      full: { x: 132, y0: -132, y1: 132, pins: 13, pin0: -108, pitch: 18, square: true },
      // square LCDs: the traces fan out into the corners; the chip isn't a Kraken there. mini: 7 fat pins a side, 3 × 3 cores
      square: { edge: 280, far: 108, jog: 88, all: true, name: 'NEON-X1', nfs: 18, rfs: 14, ry: 30 },
      mini: { edge: 266, x: 144, y0: -144, y1: 144, pins: 5, pin0: -96, pitch: 48, far: 96, jog: 62, w: 2.8, pin: 16, d: 104, n: 3, ch: 30, nfs: 0 },
    });
    const L = this.L;
    // each trace leaves a pin, jogs outward at 45° (farther pins jog more, so traces never cross) and runs to the edge
    const route = (x0, y0, dir) => {
      const far = Math.abs(x0 - C) / L.far, side = Math.sign(x0 - C);
      let x = x0, y = y0 + dir * (10 + far * 26);
      const pts = [[x0, y0], [x, y]], jog = 4 + far * L.jog;
      x += side * jog; y += dir * jog; pts.push([x, y]);
      const yEnd = C + dir * (K.SQ ? L.edge : Math.sqrt(Math.max(0, 284 * 284 - (x - C) ** 2)));
      if (Math.abs(yEnd - C) < Math.abs(y - C) + 10) return null;
      pts.push([x, yEnd]);
      return pts;
    };
    for (let i = 0; i < L.pins; i++) {
      const x0 = C + L.pin0 + i * L.pitch;
      if (L.all) { traces.push(...[route(x0, C + L.y0 - 10, -1), route(x0, C + L.y1 + 10, 1)].filter(Boolean)); continue; }
      if (i % 2 === 0) { if (Math.abs(x0 - C) < L.logo) continue; const p = route(x0, C + L.y0 - 10, -1); if (p) traces.push(p); }
      else { const p = route(x0, C + L.y1 + 10, 1); if (p) traces.push(p); }
    }
    // square: the same traces turned onto the left and right sides (x and y swapped about the centre)
    if (L.square) for (const p of [...traces]) traces.push(p.map(([x, y]) => [y, x]));
    this.traces = traces.map((p, i) => {
      const seg = []; let L = 0;
      for (let j = 1; j < p.length; j++) { const l = Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]); seg.push(l); L += l; }
      return { p, seg, L, k: 1 + Math.floor(hash(i * 3.7) * 2), o: hash(i * 1.9 + 4) };
    });
  },
  scene(c, t, K) {
    const { C, TAU, g, g2, hot, hot2, phase, font } = K;
    const ph = phase(t), W = this.L.w;
    K.dial(c, t);
    const at = (tr, d) => { d = Math.max(0, Math.min(tr.L, d)); for (let j = 0; j < tr.seg.length; j++) { if (d <= tr.seg[j]) { const [a, b] = [tr.p[j], tr.p[j + 1]], q = d / tr.seg[j]; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; } d -= tr.seg[j]; } return tr.p[tr.p.length - 1]; };
    for (const tr of this.traces) {
      poly(c, tr.p); c.lineWidth = 2 * W; c.lineJoin = 'round'; c.strokeStyle = g(0.42); c.stroke();
      const [ex, ey] = tr.p[tr.p.length - 1];
      c.beginPath(); c.arc(ex, ey, 4 * Math.sqrt(W), 0, TAU); c.lineWidth = 1.5 * W; c.strokeStyle = g(0.75); c.stroke();
      // pulses run in from the edge to the pin, and the 30-unit trail runs into it too before the next one starts
      const d = tr.L - ((tr.o + ph * tr.k) % 1) * (tr.L + 30), head = Math.max(0, Math.min(1, (tr.L - d) / 12, 1 + d / 30));
      const trail = []; for (let s = 0; s <= 6; s++) trail.push(at(tr, d + s * 5));
      poly(c, trail); c.lineWidth = 2.6 * W; c.strokeStyle = g2(0.8); c.stroke();
      const [hx, hy] = at(tr, d); c.fillStyle = hot2(head); c.beginPath(); c.arc(hx, hy, 2.6 * W, 0, TAU); c.fill();
    }
    // the package, which is also the dark plate under the numbers
    const L = this.L, x0 = C - L.x, x1 = C + L.x, y0 = C + L.y0, y1 = C + L.y1, ch = L.ch, pw = L.pin;
    const pkg = [[x0 + ch, y0], [x1 - ch, y0], [x1, y0 + ch], [x1, y1 - ch], [x1 - ch, y1], [x0 + ch, y1], [x0, y1 - ch], [x0, y0 + ch]];
    poly(c, pkg); c.closePath(); c.fillStyle = 'rgba(0,0,0,0.93)'; c.fill(); c.lineWidth = 2 * W; c.strokeStyle = hot(0.8); c.stroke();
    const inner = pkg.map(([x, y]) => [C + (x - C) * 0.965, C + (y - C) * 0.94 + 2]);
    poly(c, inner); c.closePath(); c.lineWidth = 1; c.strokeStyle = g(0.3); c.stroke();
    for (let i = 0; i < L.pins; i++) {
      const x = C + L.pin0 + i * L.pitch;
      c.fillStyle = g(0.7); c.fillRect(x - pw / 2, y0 - 10, pw, 10); c.fillRect(x - pw / 2, y1, pw, 10);
      if (L.square) { c.fillRect(x0 - 10, x - pw / 2, 10, pw); c.fillRect(x1, x - pw / 2, 10, pw); }
    }
    if (!L.square) {
      font(c, 9, K.MONO, 400, 3); c.textAlign = 'center'; c.fillStyle = g(0.55);
      c.fillText('KRAKEN-X1  ·  REV 2.0', C + 2, C + L.text); c.textAlign = 'left';
      return;
    }
    // the die: 4 × 4 cores, each lighting up a whole number of times per loop; marking above and below
    const d = L.d, n = L.n, gap = 6 * Math.sqrt(W), cs = (2 * d - 16 - gap * (n - 1)) / n;
    c.fillStyle = g(0.07); c.fillRect(C - d, C - d, 2 * d, 2 * d); c.lineWidth = 1.5 * W; c.strokeStyle = g(0.75); c.strokeRect(C - d, C - d, 2 * d, 2 * d);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const k = 1 + Math.floor(K.hash(i * 4 + j + 11) * 3), b = Math.pow(0.5 + 0.5 * Math.sin(TAU * (k * ph + K.hash(i * 4 + j + 31))), 3);
      const x = C - d + 8 + i * (cs + gap), y = C - d + 8 + j * (cs + gap);
      c.fillStyle = g2(0.08 + 0.55 * b); c.fillRect(x, y, cs, cs);
      c.lineWidth = 1; c.strokeStyle = (b > 0.5 ? hot2 : g2)(0.35 + 0.6 * b); c.strokeRect(x + 0.5, y + 0.5, cs - 1, cs - 1);
    }
    c.fillStyle = hot(0.8); c.beginPath(); c.arc(x0 + 20, y0 + 20, 4 * Math.sqrt(W), 0, TAU); c.fill();   // pin 1
    if (!L.nfs) return;
    c.textAlign = 'center';
    font(c, L.nfs, K.TITLE, 700, 4); c.fillStyle = hot(0.85); c.fillText(L.name, C + 2, C - d - 14);
    font(c, L.rfs, K.MONO, 400, L.rfs > 9 ? 1 : 3); c.fillStyle = K.gt(0.6); c.fillText('REV 2.0  ·  16 CORES', C + 2, C + d + L.ry);
    c.textAlign = 'left';
  },
};

// mark them, so render.mjs and the gallery know they come in CAM layouts (dual / single / triple), and which
// also come in 'full' (no CAM numbers: the middle filled). The rest have no full layout: medidores and codigo
// exist to frame CAM's numbers, and jarvis-temp, reactor-temp, tunel-temp and turbina-temp have full-screen
// twins already (jarvis, reactor, tunel, turbina).
const FULL = new Set(['dividida', 'orbita', 'monitor', 'synthwave', 'terminal', 'lluvia', 'git', 'chip']);
for (const k of Object.keys(D)) if (!BEFORE.has(k)) {
  D[k].cam = true;
  D[k].layouts = ['dual', 'single', 'triple', ...(FULL.has(k) ? ['full'] : [])];
}
// the designs with a full-screen layout also have it for the square LCDs (480 and 240 px, since 2026-12-29)
for (const k of FULL) D[k].screens = ['square', 'mini'];
})();
