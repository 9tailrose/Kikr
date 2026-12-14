// Small helper functions used by many files.
window.Kikr = window.Kikr || {};

Kikr.utils = {
  clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; },
  lerp(a, b, t) { return a + (b - a) * t; },

  // Mix two "#rrggbb" colors. t = 0 gives a, t = 1 gives b.
  lerpColor(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(Kikr.utils.lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
    const g = Math.round(Kikr.utils.lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
    const bl = Math.round(Kikr.utils.lerp(pa & 255, pb & 255, t));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  },

  // Repeatable "random" number from 0 to 1 for a given integer seed.
  // We use it so buildings, stars and planets stay in the same place.
  hash(n) {
    let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  },

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },
};
