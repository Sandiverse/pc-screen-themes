/* The neon glow both engines draw on top of black, with ctx.globalCompositeOperation = 'lighter' set by the
 * caller: the scene blurred 14 px ×0.6, blurred 4 px ×0.75, then sharp, all scaled by the flicker. The blurs
 * are for a 640 px frame; `k` scales them for a smaller LCD.
 * Browsers without canvas filters (Safari, where ctx.filter does nothing) get an approximation: the blur comes
 * from scaling the scene down and back up. The renderer runs in Chrome and always takes the exact path, so the
 * GIFs never depend on the fallback; it only matters for the gallery's live previews. */
(function (root) {
  'use strict';
  const FILTER = 'filter' in CanvasRenderingContext2D.prototype;
  const steps = {};   // downscaled copies of the scene, reused every frame

  // the scene halved until it is 1/factor of its size, drawn back at full size: a soft blur
  function soft(ctx, scene, factor) {
    let src = scene, w = scene.width, h = scene.height;
    for (let k = 2; k <= factor; k *= 2) {
      const key = `${factor}-${k}`;
      const c = steps[key] || (steps[key] = document.createElement('canvas'));
      if (c.width !== Math.ceil(scene.width / k)) { c.width = Math.ceil(scene.width / k); c.height = Math.ceil(scene.height / k); }
      const x = c.getContext('2d');
      x.clearRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
      x.drawImage(src, 0, 0, w, h, 0, 0, c.width, c.height);
      src = c; w = c.width; h = c.height;
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 0, 0, w, h, 0, 0, scene.width, scene.height);
  }

  function draw(ctx, scene, flicker, k = 1) {
    if (FILTER) {
      ctx.filter = `blur(${14 * k}px)`; ctx.globalAlpha = 0.6 * flicker; ctx.drawImage(scene, 0, 0);
      ctx.filter = `blur(${4 * k}px)`; ctx.globalAlpha = 0.75 * flicker; ctx.drawImage(scene, 0, 0);
      ctx.filter = 'none';
    } else {
      ctx.globalAlpha = 0.6 * flicker; soft(ctx, scene, 16);
      ctx.globalAlpha = 0.75 * flicker; soft(ctx, scene, 4);
    }
    ctx.globalAlpha = flicker; ctx.drawImage(scene, 0, 0);
  }

  root.Glow = { draw, FILTER };
})(window);
