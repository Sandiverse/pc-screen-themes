/* Neon designs for the Kraken Elite 360 screen. Each loops seamlessly (see neon.js). */
(function () {
'use strict';
const D = window.NeonDesigns;
const poly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };

/* ═════ 1 · REACTOR — a plasma core in a ring of coils, with orbiting particles and arcs ═════ */
D.reactor = {
  loop: 6,
  scene(c, t, K) {
    const { C, TAU, g, g2, hot2, spin, wave, phase, deg, arc, ring, font, hash, LOOP } = K;
    // square: feed lines run in from the corners; mini: only the big parts, the coils and the core 1.28× bigger
    const L = K.lay({ dual: { z: 1, fine: true, fs: 13, feed: 0 }, square: { fs: 17, feed: 3, node: 366 }, mini: { z: 1.28, fine: false, feed: 1, node: 350 } });
    K.dial(c, t);
    if (L.feed) for (let q = 0; q < 4; q++) {
      const big = L.feed === 1 ? 2.4 : 1;
      c.save(); c.translate(C, C); c.rotate(deg(45 + 90 * q));
      for (let i = 0; i < L.feed; i++) {
        const y = (i - (L.feed - 1) / 2) * 11, x = 372 - ((phase(t) * 3 + i / 3 + q / 4) % 1) * 96;
        poly(c, [[274, y], [L.node - 16, y]]); c.lineWidth = 2 * big; c.strokeStyle = g(0.55); c.stroke();
        if (x < L.node - 16) { poly(c, [[Math.max(274, x), y], [Math.min(L.node - 16, x + 24), y]]); c.lineWidth = 3 * big; c.strokeStyle = hot2(0.95 * Math.sin((Math.PI * (x - 276)) / 96)); c.stroke(); }
      }
      c.fillStyle = g(0.14); c.beginPath(); c.arc(L.node, 0, 18, 0, TAU); c.fill(); c.lineWidth = 2 * big; c.strokeStyle = g(0.95); c.stroke();
      c.fillStyle = hot2(0.6 + 0.35 * wave(t, 3, q * 1.6)); c.beginPath(); c.arc(L.node, 0, 6, 0, TAU); c.fill();
      c.restore();
    }
    // containment band: three 100° segments, a third of a turn per loop
    ring(c, 262, 10, g(0.08));
    for (let k = 0; k < 3; k++) {
      const a0 = spin(t, 1 / 3) + (k * TAU) / 3, a1 = a0 + deg(100);
      arc(c, 262, a0, a1, 10, g(0.42)); arc(c, 267.5, a0, a1, 1.2, g(1)); arc(c, 256.5, a0, a1, 1.2, g(1));
    }
    // dashed ring, 60 dashes, counter-rotating 30° per loop
    if (L.fine) {
    c.save(); c.translate(C, C); c.rotate(-spin(t, 30 / 360));
    const per = (240 * TAU) / 60; c.setLineDash([per * 0.5, per * 0.5]);
    c.beginPath(); c.arc(0, 0, 240, 0, TAU); c.lineWidth = 2; c.strokeStyle = g(0.5); c.stroke(); c.setLineDash([]);
    c.restore();
    // readouts between the rings
    font(c, L.fs, K.MONO, 400, 3);
    K.arcText(c, 'CONTAINMENT FIELD STABLE', 214, -Math.PI / 2, K.gt(0.7));
    K.arcText(c, `CORE OUTPUT ${(98.2 + 0.9 * wave(t, 2)).toFixed(1)}%`, 214, Math.PI / 2, g2(0.8), true);
    ring(c, 194, 1.2, g(0.5));
    }
    c.save(); c.translate(C, C); c.scale(L.z, L.z); c.translate(-C, -C);
    // ten coils; the ring turns one coil per loop and a light chases round twice
    const chase = spin(t, 2);
    for (let i = 0; i < 10; i++) {
      const a = spin(t, 1 / 10) + (i * TAU) / 10;
      let d = Math.abs((((a - chase) % TAU) + TAU) % TAU); d = Math.min(d, TAU - d);
      const b = 0.25 + 0.75 * Math.exp(-d * d * 5);
      const pt = (r, da) => [C + Math.cos(a + da) * r, C + Math.sin(a + da) * r];
      poly(c, [pt(122, -deg(10)), pt(162, -deg(8)), pt(162, deg(8)), pt(122, deg(10))]); c.closePath();
      c.fillStyle = g2(0.1 + 0.5 * b); c.fill(); c.lineWidth = 1.5; c.strokeStyle = g(0.45 + 0.55 * b); c.stroke();
      poly(c, [pt(131, 0), pt(153, 0)]); c.lineWidth = 2.2; c.strokeStyle = hot2(0.2 + 0.8 * b); c.stroke();
    }
    ring(c, 112, 1.5, g(0.8));
    // the core
    const R = 62 + 4 * wave(t, 3) + 2 * wave(t, 11);
    const glow = c.createRadialGradient(C, C, 0, C, C, R * 1.7);
    glow.addColorStop(0, hot2(0.85)); glow.addColorStop(0.25, hot2(0.5)); glow.addColorStop(0.55, g2(0.4)); glow.addColorStop(1, g2(0));
    c.fillStyle = glow; c.beginPath(); c.arc(C, C, R * 1.7, 0, TAU); c.fill();
    for (let i = 0; i < 16; i++) {                       // plasma filaments, two slots per loop
      const a = spin(t, 1 / 8) + (i * TAU) / 16, w = 0.55 * Math.sin(TAU * 2 * phase(t) + a * 3);
      c.beginPath(); c.moveTo(C + Math.cos(a) * 8, C + Math.sin(a) * 8);
      c.quadraticCurveTo(C + Math.cos(a + w) * R * 0.6, C + Math.sin(a + w) * R * 0.6, C + Math.cos(a + w * 0.3) * R * 0.92, C + Math.sin(a + w * 0.3) * R * 0.92);
      c.lineWidth = 1.5; c.strokeStyle = hot2(0.75); c.stroke();
    }
    // three orbits: the set turns half a turn per loop while each particle runs 2.5 laps
    for (let k = 0; k < 3; k++) {
      const rot = spin(t, 1 / 2) + k * deg(60), RX = 100, RY = 34;
      const P = e => { const x = Math.cos(e) * RX, y = Math.sin(e) * RY; return [C + x * Math.cos(rot) - y * Math.sin(rot), C + x * Math.sin(rot) + y * Math.cos(rot)]; };
      c.save(); c.translate(C, C); c.rotate(rot); c.scale(1, RY / RX); c.beginPath(); c.arc(0, 0, RX, 0, TAU); c.restore();
      c.lineWidth = 1.2; c.strokeStyle = g2(0.45); c.stroke();
      const e = spin(t, 2.5) + (k * TAU) / 3;
      for (let s = 0; s < 12; s++) { poly(c, [P(e - s * 0.07), P(e - (s + 1) * 0.07)]); c.lineWidth = 2.4; c.strokeStyle = g2(0.85 * (1 - s / 12)); c.stroke(); }
      const [x, y] = P(e); c.fillStyle = hot2(1); c.beginPath(); c.arc(x, y, 3.6, 0, TAU); c.fill();
    }
    // arcs from the core to a coil, six strikes per loop
    const lt = phase(t) * LOOP;
    for (let k = 0; k < 6; k++) {
      const ts = ((k + 0.15 + 0.55 * hash(k * 3.1)) / 6) * LOOP, local = lt - ts;
      if (local < 0 || local > 0.18) continue;
      const a = spin(t, 1 / 10) + (Math.floor(hash(k * 7.7) * 10) * TAU) / 10, f = Math.floor(local * 25), al = 1 - local / 0.18;
      const pts = [];
      for (let s = 0; s <= 7; s++) {
        const r = (R * 0.9) + (122 - R * 0.9) * (s / 7), j = s === 0 || s === 7 ? 0 : (hash(k * 13 + s * 5 + f * 17) - 0.5) * 0.22;
        pts.push([C + Math.cos(a + j) * r, C + Math.sin(a + j) * r]);
      }
      poly(c, pts); c.lineWidth = 5; c.strokeStyle = g2(0.5 * al); c.stroke(); c.lineWidth = 1.8; c.strokeStyle = hot2(al); c.stroke();
    }
    c.restore();
  },
};

/* ═════ 2 · TURBINA — a holographic fan projected from a base ═════ */
D.turbina = {
  loop: 6,
  scene(c, t, K) {
    const { C, TAU, g, g2, hot, hot2, spin, wave, phase, deg, font, hash } = K;
    // square: the title and the readouts move out to the corners; mini: fewer blade lines, only the two numbers
    const L = K.lay({
      dual: { cy: 282, s: 1, by: 548, bw: 1, ticks: 72, ghosts: [[2, 0.18], [1, 0.35], [0, 1]], ribs: true, air: 46, aw: 1.6, corners: false },
      square: { cy: 302, s: 1.07, by: 566, corners: true, px: 44, lb: 17, num: 34, y: [520, 556, 582] },
      mini: { cy: 292, s: 1, by: 556, bw: 0.62, ticks: 24, ghosts: [[0, 1]], ribs: false, air: 26, aw: 5, px: 56, lb: 34, num: 44, y: [0, 584, 540] },
    });
    K.dial(c, t);
    const tilt = deg(32), F = 1000, CY0 = L.cy;
    const P = (x, y) => { x *= L.s; y *= L.s; const yy = y * Math.cos(tilt), zz = y * Math.sin(tilt), k = F / (F + zz); return [C + x * k, CY0 + yy * k]; };
    const polar = (r, a) => P(Math.cos(a) * r, Math.sin(a) * r);
    const circle = (r, n = 120) => poly(c, Array.from({ length: n + 1 }, (_, i) => polar(r, (i / n) * TAU)));
    // projector base and light cone
    const BY = L.by, bw = L.bw;
    const [lx, ly] = polar(234, Math.PI), [rx, ry] = polar(234, 0);
    const cone = c.createLinearGradient(0, BY, 0, CY0);
    cone.addColorStop(0, g2(0.16)); cone.addColorStop(1, g2(0));
    poly(c, [[C - 104 * bw, BY], [lx, ly], [rx, ry], [C + 104 * bw, BY]]); c.closePath(); c.fillStyle = cone; c.fill();
    for (let i = 0; i <= 8; i++) {
      const u = i / 8; poly(c, [[C + (208 * u - 104) * bw, BY], polar(234, Math.PI - Math.PI * u)]);
      c.lineWidth = 1; c.strokeStyle = g2(0.12 + 0.08 * Math.sin(TAU * 2 * phase(t) + i)); c.stroke();
    }
    for (const [rx2, ry2, a] of [[124, 20, 0.85], [96, 15, 0.5], [64, 10, 0.35]]) { c.beginPath(); c.ellipse(C, BY, rx2 * bw, ry2, 0, 0, TAU); c.lineWidth = 2; c.strokeStyle = g(a); c.stroke(); }
    c.beginPath(); c.ellipse(C, BY, 64 * bw, 10, 0, 0, TAU); c.fillStyle = g2(0.25 + 0.1 * wave(t, 4)); c.fill();
    // shroud, ticks and mounting tabs
    circle(234); c.lineWidth = 2.6; c.strokeStyle = g(0.9); c.stroke();
    circle(246); c.lineWidth = 1; c.strokeStyle = g(0.35); c.stroke();
    for (let i = 0; i < L.ticks; i++) { const a = (i / L.ticks) * TAU; poly(c, [polar(234, a), polar(i % 6 ? 240 : 246, a)]); c.lineWidth = 1; c.strokeStyle = g(0.5); c.stroke(); }
    for (let k = 0; k < 4; k++) {
      const a = deg(45 + k * 90), d = deg(4);
      poly(c, [polar(246, a - d), polar(262, a - d), polar(262, a + d), polar(246, a + d)]); c.closePath();
      c.fillStyle = g(0.25); c.fill(); c.lineWidth = 1.5; c.strokeStyle = g(0.8); c.stroke();
    }
    // nine blades, three turns per loop, with two motion ghosts
    const rot = spin(t, 3), r0 = 50, r1 = 220;
    const sweep = r => 0.62 * Math.pow((r - r0) / (r1 - r0), 1.2), width = r => deg(17) + deg(9) * ((r - r0) / (r1 - r0));
    for (const [ghost, al] of L.ghosts) {
      for (let b = 0; b < 9; b++) {
        const th = rot - ghost * deg(4.5) + (b * TAU) / 9, pts = [];
        for (let r = r0; r <= r1; r += 10) pts.push(polar(r, th + sweep(r)));
        for (let s = 0; s <= 4; s++) pts.push(polar(r1, th + sweep(r1) + (width(r1) * s) / 4));
        for (let r = r1; r >= r0; r -= 10) pts.push(polar(r, th + sweep(r) + width(r)));
        poly(c, pts); c.closePath();
        c.fillStyle = g(0.1 * al); c.fill(); c.lineWidth = ghost ? 1 : 1.6; c.strokeStyle = g(0.9 * al); c.stroke();
        if (!ghost && L.ribs) for (const r of [100, 145, 190]) { poly(c, [polar(r, th + sweep(r) + deg(1)), polar(r, th + sweep(r) + width(r) - deg(1))]); c.lineWidth = 1; c.strokeStyle = g(0.35); c.stroke(); }
      }
    }
    // hub and bolts
    circle(50, 60); c.lineWidth = 2; c.strokeStyle = g(0.9); c.stroke();
    circle(38, 60); c.lineWidth = 1; c.strokeStyle = g(0.6); c.stroke();
    circle(18, 40); c.fillStyle = g2(0.45); c.fill(); c.lineWidth = 1.6; c.strokeStyle = hot2(0.9); c.stroke();
    for (let k = 0; k < 6; k++) { const [x, y] = polar(28, rot + (k * TAU) / 6); c.fillStyle = hot2(0.9); c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
    // airflow spiralling out, two cycles per loop
    for (let i = 0; i < L.air; i++) {
      const u = (hash(i) + phase(t) * 2) % 1, a = hash(i + 7) * TAU;
      const at = uu => polar(70 + uu * 170, a - uu * 1.5);
      poly(c, [at(Math.max(0, u - 0.07)), at(u)]); c.lineWidth = L.aw; c.strokeStyle = g2(0.85 * Math.sin(Math.PI * u)); c.stroke();
    }
    // readouts
    if (L.corners) {
      const rpm = `${Math.round(2400 + 22 * wave(t, 3) + 7 * wave(t, 7))}`, cfm = 98 + 1.5 * wave(t, 2), [yl, yn, yu] = L.y;
      if (yl) {
        font(c, 19, K.TITLE, 700, 3); c.fillStyle = hot(0.92); c.fillText('TURBINE', 44, 66);
        c.textAlign = 'right'; c.fillStyle = g2(0.95); c.fillText('ONLINE', 598, 66);
        font(c, L.lb, K.MONO, 400, 2); c.fillStyle = K.gt(0.75); c.fillText('AIRFLOW', 598, yl); c.textAlign = 'left'; c.fillText('ROTOR', 44, yl);
      }
      font(c, L.num, K.TITLE, 700, 1); c.fillStyle = yl ? g2(0.95) : hot2(0.95); c.fillText(rpm, L.px, yn);
      c.textAlign = 'right'; c.fillText(yl ? cfm.toFixed(1) : `${Math.round(cfm)}`, 641 - L.px, yn);
      font(c, L.lb, K.MONO, 400, 2); c.fillStyle = K.gt(0.8); c.fillText('CFM', 642 - L.px, yu); c.textAlign = 'left'; c.fillText('RPM', L.px, yu);
      return;
    }
    font(c, 15, K.TITLE, 700, 5); c.textAlign = 'center'; c.fillStyle = hot(0.92); c.fillText('TURBINE ONLINE', C + 2, 62);
    font(c, 10, K.MONO, 400, 3); c.fillStyle = g(0.6);
    c.textAlign = 'right'; c.fillText('ROTOR', C - 140, 530); c.textAlign = 'left'; c.fillText('AIRFLOW', C + 140, 530);
    font(c, 20, K.TITLE, 700, 1); c.fillStyle = g2(0.95);
    c.textAlign = 'right'; c.fillText(`${Math.round(2400 + 22 * wave(t, 3) + 7 * wave(t, 7))}`, C - 140, 556);
    c.textAlign = 'left'; c.fillText(`${(98 + 1.5 * wave(t, 2)).toFixed(1)}`, C + 140, 556);
    font(c, 10, K.MONO, 400, 3); c.fillStyle = g(0.6);
    c.textAlign = 'right'; c.fillText('RPM', C - 140, 572); c.textAlign = 'left'; c.fillText('CFM', C + 140, 572);
    c.textAlign = 'left';
  },
};

/* ═════ 3 · RETINA — a biometric scan; the blink at the loop seam restarts it ═════ */
D.retina = {
  loop: 6,
  init(K) {
    this.fibers = Array.from({ length: 260 }, (_, i) => ({ a: (i / 260) * K.TAU + K.hash(i) * 0.02, r1: 108 + K.hash(i + 3) * 26, al: 0.22 + K.hash(i + 9) * 0.5, ph: K.hash(i + 21) * K.TAU }));
  },
  scene(c, t, K) {
    const { C, TAU, g, g2, hot, hot2, spin, wave, phase, deg, arc, ring, font, hash, prog, clamp, LOOP } = K;
    const lt = phase(t) * LOOP, ph = phase(t);
    // square: a bigger eye without the round mechanism; the readouts sit along the bottom. mini: a third of the fibres
    const L = K.lay({ dual: { z: 1, dy: 0, mech: true, every: 1, w: 1 }, square: { z: 1.17, dy: -6, mech: false }, mini: { z: 1.1, dy: -6, every: 3, w: 2.8 } });
    K.dial(c, t);
    if (L.mech) for (let k = 0; k < 4; k++) {                      // outer mechanism, a quarter turn per loop
      const a0 = spin(t, 1 / 4) + (k * TAU) / 4, a1 = a0 + deg(58);
      arc(c, 276, a0, a1, 6, g(0.4)); arc(c, 280, a0, a1, 1, g(1)); arc(c, 272, a0, a1, 1, g(1));
    }
    if (L.mech) ring(c, 262, 1, g(0.3));
    c.save(); c.translate(C, C + L.dy); c.scale(L.z, L.z); c.translate(-C, -C);
    // the blink (last half second) covers the scan restarting
    const bl = Math.sin(Math.PI * prog(lt, LOOP - 0.5, LOOP)) ** 2, open = 1 - 0.97 * bl;   // squared, so the lids ease to a stop
    const W2 = 232, up = 300 * open, dn = 270 * open;
    const eye = new Path2D(); eye.moveTo(C - W2, C); eye.quadraticCurveTo(C, C - up, C + W2, C); eye.quadraticCurveTo(C, C + dn, C - W2, C); eye.closePath();
    c.save(); c.clip(eye);
    for (const r of [165, 195, 225]) ring(c, r, 1, g(0.09));
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; poly(c, [[C + Math.cos(a) * 145, C + Math.sin(a) * 145], [C + Math.cos(a) * 240, C + Math.sin(a) * 240]]); c.lineWidth = 1; c.strokeStyle = g(0.06); c.stroke(); }
    const pupil = 44 + 9 * wave(t, 1, -Math.PI / 2) + 2 * wave(t, 5);
    for (const [i, f] of this.fibers.entries()) {
      if (i % L.every) continue;
      poly(c, [[C + Math.cos(f.a) * (pupil + 5), C + Math.sin(f.a) * (pupil + 5)], [C + Math.cos(f.a) * f.r1, C + Math.sin(f.a) * f.r1]]);
      c.lineWidth = 1; c.strokeStyle = g(f.al * (0.75 + 0.25 * Math.sin(TAU * 3 * ph + f.ph))); c.stroke();
    }
    const col = []; for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, r = 80 + 4 * Math.sin(a * 9) + 2 * Math.sin(a * 23); col.push([C + Math.cos(a) * r, C + Math.sin(a) * r]); }
    poly(c, col); c.lineWidth = 1.5; c.strokeStyle = g(0.6); c.stroke();
    ring(c, 136, 3 * L.w, g(0.9)); if (L.w === 1) ring(c, 144, 1, g(0.4));
    c.fillStyle = '#000'; c.beginPath(); c.arc(C, C, pupil, 0, TAU); c.fill();
    ring(c, pupil, 2 * L.w, hot2(0.9));
    arc(c, pupil + 16, deg(-150), deg(-118), 3 * L.w, hot(0.75));
    // scan line, two sweeps per loop
    const sy = C + 150 * Math.sin(TAU * 2 * ph), sa = 1 - clamp(bl * 1.5);
    const band = c.createLinearGradient(0, sy - 18, 0, sy + 18);
    band.addColorStop(0, g2(0)); band.addColorStop(0.5, g2(0.3 * sa)); band.addColorStop(1, g2(0));
    c.fillStyle = band; c.fillRect(C - 240, sy - 18, 480, 36);
    poly(c, [[C - 240, sy], [C + 240, sy]]); c.lineWidth = 1.6 * L.w; c.strokeStyle = hot2(0.9 * sa); c.stroke();
    c.restore();
    // lids
    c.lineWidth = 2.6 * L.w; c.strokeStyle = g(0.95); c.stroke(eye);
    const outer = new Path2D(); outer.moveTo(C - W2 - 14, C + 4); outer.quadraticCurveTo(C, C - up - 40, C + W2 + 14, C + 4);
    c.lineWidth = 1; c.strokeStyle = g(0.35); c.stroke(outer);
    for (let i = 1; i < 14; i++) {
      if (L.w > 1 && i % 2 === 0) continue;
      const s = 0.12 + (i / 14) * 0.76, x = (1 - s) * (1 - s) * (C - W2) + 2 * (1 - s) * s * C + s * s * (C + W2), y = 2 * (1 - s) * s * (C - up) + (1 - 2 * (1 - s) * s) * C;
      const tx = 2 * (1 - s) * (C - (C - W2)) + 2 * s * ((C + W2) - C), ty = 2 * (1 - s) * ((C - up) - C) + 2 * s * (C - (C - up)), tl = Math.hypot(tx, ty);
      poly(c, [[x, y], [x + (ty / tl) * 10, y - (tx / tl) * 10]]); c.lineWidth = 1.5; c.strokeStyle = g(0.6); c.stroke();
    }
    // reticle that locks on twice per loop
    const sp = x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-7 * x) * Math.cos(13 * x));
    let sc = 1.3;
    if (lt >= 0.6) sc = 1.3 - 0.3 * sp(prog(lt, 0.6, 1.3));
    if (lt >= 2.5) sc = 1.0 + 0.12 * prog(lt, 2.5, 2.85);
    if (lt >= 3.0) sc = 1.12 - 0.12 * sp(prog(lt, 3.0, 3.7));
    if (lt >= 5.2) sc = 1.0 + 0.3 * prog(lt, 5.2, 5.55);
    const hs = 168 * sc, arm = 28;
    c.lineWidth = 2.6 * L.w; c.strokeStyle = g2(0.95);
    for (const [sx, sy2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = C + sx * hs, y = C + sy2 * hs;
      poly(c, [[x - sx * arm, y], [x, y], [x, y - sy2 * arm]]); c.stroke();
    }
    if (L.w === 1) for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { poly(c, [[C + dx * (hs - 8), C + dy * (hs - 8)], [C + dx * (hs + 10), C + dy * (hs + 10)]]); c.lineWidth = 2; c.strokeStyle = g2(0.7); c.stroke(); }
    c.restore();
    // readouts
    const shut = LOOP - 0.25, fade = 1 - clamp(bl * 1.5), p = lt >= shut ? 0 : prog(lt, 0.3, 3.8);
    c.textAlign = 'center';
    if (K.SQ) {
      const scanning = lt < 3.9 || lt >= shut, pct = `${String(Math.floor(p * 100)).padStart(2, '0')}%`, blink = Math.floor(lt * 6) % 2 ? 0.45 : 1;
      if (K.SCREEN === 'mini') {
        font(c, 38, K.TITLE, 700, 3); c.fillStyle = hot(0.95); c.fillText('IRIS SCAN', C + 2, 86);
        font(c, 44, K.MONO, 400, 3);
        c.fillStyle = scanning ? g2(0.95 * fade) : hot2(blink * fade); c.fillText(scanning ? `SCAN ${pct}` : 'ACCESS OK', C + 2, 554);
        c.fillStyle = g(0.35 * fade); c.fillRect(C - 190, 574, 380, 14); c.fillStyle = g2(0.95 * fade); c.fillRect(C - 190, 574, 380 * (scanning ? p : 1), 14);
        c.textAlign = 'left'; return;
      }
      font(c, 21, K.TITLE, 700, 6); c.fillStyle = hot(0.92); c.fillText('BIOMETRIC SCAN', C + 3, 74);
      font(c, 19, K.MONO, 400, 2); c.fillStyle = scanning ? g2(0.95 * fade) : hot2(fade); c.fillText(scanning ? `SCANNING ${pct}` : 'CONFIRMED', C + 1, 566);
      if (scanning) { c.strokeStyle = g(0.7 * fade); c.lineWidth = 1.5; c.strokeRect(C - 90, 579, 180, 10); c.fillStyle = g2(0.95 * fade); c.fillRect(C - 87, 582, 174 * p, 4); }
      else { font(c, 17, K.MONO, 400, 2); c.fillStyle = g2(blink * fade); c.fillText('ACCESS GRANTED', C + 1, 590); }
      font(c, 16, K.MONO, 400, 1); c.fillStyle = K.gt(0.75); c.textAlign = 'left';
      const id = Math.floor(hash(Math.floor(ph * 50)) * 0xffff).toString(16).toUpperCase().padStart(4, '0');
      ['IRIS 260 PTS', `ID 0x${id}`, `MATCH ${(p * 99.7).toFixed(1)}%`].forEach((s, i) => c.fillText(s, 46, 546 + i * 22));
      c.textAlign = 'right'; ['L-EYE', `PUPIL ${(pupil / 11).toFixed(1)}MM`].forEach((s, i) => c.fillText(s, 596, 568 + i * 22));
      c.textAlign = 'left'; return;
    }
    font(c, 15, K.TITLE, 700, 5); c.fillStyle = hot(0.92); c.fillText('BIOMETRIC SCAN', C + 2, C - 226);
    if (lt < 3.9 || lt >= shut) {
      font(c, 14, K.MONO, 400, 3); c.fillStyle = g2(0.9 * fade); c.fillText(`SCANNING ${String(Math.floor(p * 100)).padStart(2, '0')}%`, C + 2, C + 222);
      c.strokeStyle = g(0.55 * fade); c.lineWidth = 1; c.strokeRect(C - 100, C + 234, 200, 7);
      c.fillStyle = g2(0.95 * fade); c.fillRect(C - 98, C + 236, 196 * p, 3);
    } else {
      font(c, 14, K.TITLE, 700, 3); c.fillStyle = hot2(0.95 * fade); c.fillText('IDENTITY CONFIRMED', C + 2, C + 222);
      font(c, 13, K.MONO, 400, 4); c.fillStyle = g2((Math.floor(lt * 6) % 2 ? 0.45 : 1) * fade); c.fillText('ACCESS GRANTED', C + 2, C + 244);
    }
    font(c, 11, K.MONO, 400, 2); c.fillStyle = g(0.6);
    c.textAlign = 'left';
    const hex = Math.floor(hash(Math.floor(ph * 50)) * 0xffff).toString(16).toUpperCase().padStart(4, '0');
    [['IRIS 260 PTS'], [`ID 0x${hex}`], [`MATCH ${(p * 99.7).toFixed(1)}%`]].forEach(([s], i) => c.fillText(s, C - 250, C - 112 + i * 18));
    c.textAlign = 'right';
    [[`PUPIL ${(pupil / 11).toFixed(1)}MM`], ['L-EYE']].forEach(([s], i) => c.fillText(s, C + 244, C + 86 + i * 18));
    c.textAlign = 'left';
  },
};

/* ═════ 4 · TÚNEL — an endless twisting hexagon tunnel ═════ */
D.tunel = {
  loop: 6,
  scene(c, t, K) {
    const { C, TAU, g, g2, hot2, spin, wave, phase, deg, font } = K;
    // square: the corridor runs off every edge, with its two readouts on plates in the corners; mini: no text, fewer rings
    const L = K.lay({ dual: { n: 18, steps: 3, streaks: 70, w: 1 }, mini: { n: 12, steps: 2, streaks: 40, w: 2.4 } });
    const N = L.n, STEPS = L.steps, rMin = 5, rMax = 560, ph = phase(t);
    const radius = u => rMin * Math.pow(rMax / rMin, u), twist = u => spin(t, 1 / 6) + (1 - u) * deg(120);
    const alpha = u => Math.pow(u, 1.35);
    const vert = (u, k, r = radius(u)) => [C + Math.cos(twist(u) + (k * TAU) / 6) * r, C + Math.sin(twist(u) + (k * TAU) / 6) * r];
    const glow = c.createRadialGradient(C, C, 0, C, C, 90);
    glow.addColorStop(0, hot2(0.45)); glow.addColorStop(1, g2(0));
    c.fillStyle = glow; c.beginPath(); c.arc(C, C, 90, 0, TAU); c.fill();
    // star streaks, four passes per loop
    for (let i = 0; i < L.streaks; i++) {
      const u = (K.hash(i) + ph * 4) % 1, a = K.hash(i + 11) * TAU, r1 = 8 * Math.pow(45, u), r0 = 8 * Math.pow(45, Math.max(0, u - 0.05));
      poly(c, [[C + Math.cos(a) * r0, C + Math.sin(a) * r0], [C + Math.cos(a) * r1, C + Math.sin(a) * r1]]);
      c.lineWidth = (1 + u * 1.5) * L.w; c.strokeStyle = g2(0.8 * u * u); c.stroke();
    }
    const us = Array.from({ length: N }, (_, i) => ((i + ph * STEPS) / N) % 1).sort((a, b) => a - b);
    // the six spiral rails, through every ring's corners
    for (let k = 0; k < 6; k++) for (let i = 1; i < us.length; i++) {
      const a = us[i - 1], b = us[i];
      poly(c, [vert(a, k), vert(b, k)]); c.lineWidth = (0.5 + b * 2.2) * L.w; c.strokeStyle = g2(0.55 * alpha(b)); c.stroke();
    }
    // the rings
    for (const u of us) {
      const r = radius(u);
      poly(c, Array.from({ length: 7 }, (_, k) => vert(u, k % 6, r))); c.lineWidth = (0.6 + u * 4) * L.w; c.strokeStyle = g(0.95 * alpha(u)); c.stroke();
      if (L.w > 1) continue;
      poly(c, Array.from({ length: 7 }, (_, k) => vert(u, k % 6, r * 0.93))); c.lineWidth = 0.6 + u; c.strokeStyle = g(0.3 * alpha(u)); c.stroke();
    }
    // two light pulses racing through, twice as fast as the rings
    for (let j = 0; j < 2; j++) {
      const u = (ph * 2 + j / 2) % 1;
      poly(c, Array.from({ length: 7 }, (_, k) => vert(u, k % 6))); c.lineWidth = (2 + u * 7) * Math.sqrt(L.w); c.strokeStyle = hot2(0.95 * alpha(u)); c.stroke();
    }
    if (K.SQ) {
      if (K.SCREEN === 'mini') return;
      const tag = (s, x, y, right, col) => {
        const w = c.measureText(s).width + 24, x0 = right ? x - w : x;
        c.fillStyle = 'rgba(0,0,0,0.82)'; c.fillRect(x0, y, w, 34); c.fillStyle = col; c.fillRect(right ? x - 3 : x, y, 3, 34); c.fillText(s, x0 + 13, y + 23);
      };
      font(c, 18, K.MONO, 400, 3); tag('HYPERSPACE', 26, 26, false, K.gt(0.95)); tag(`${(0.92 + 0.03 * wave(t, 2)).toFixed(2)} C`, 614, 580, true, g2(0.95));
      return;
    }
    K.dial(c, t);
    font(c, 13, K.MONO, 400, 4);
    K.arcText(c, 'HYPERSPACE CORRIDOR', 280, -Math.PI / 2, g(0.75));
    K.arcText(c, `VELOCITY ${(0.92 + 0.03 * wave(t, 2)).toFixed(2)} C`, 280, Math.PI / 2, g2(0.8), true);
  },
};

for (const k of ['reactor', 'turbina', 'retina', 'tunel']) D[k].screens = ['square', 'mini'];   // versions for the square LCDs
})();
