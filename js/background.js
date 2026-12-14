// BACKGROUND AND GROUND DRAWING
// Kikr.decor holds one drawing function for each zone "decor" name.
// Each function gets (ctx, view, alpha). alpha is 0..1 during a zone change.
//
// view fields: W, H, horizon (screen y), groundY (screen y of the ground),
//              camX (meters), scale (pixels per meter), time, sx(x), sy(y)
window.Kikr = window.Kikr || {};

(function () {
  const U = Kikr.utils;
  const TAU = Math.PI * 2;

  // ---------- Helpers ----------

  // Find the current zone and how far we are into the change to the next one.
  function zoneMix(x) {
    const Z = Kikr.ZONES;
    let i = 0;
    while (i + 1 < Z.length && x >= Z[i + 1].startM) i++;
    const next = Z[i + 1];
    let t = 0;
    if (next) t = U.clamp((x - (next.startM - Kikr.ZONE_BLEND)) / Kikr.ZONE_BLEND, 0, 1);
    return { a: Z[i], b: next || Z[i], t };
  }
  Kikr.zoneMix = zoneMix;
  Kikr.zoneAt = (x) => {
    const m = zoneMix(x);
    return m.t > 0.5 ? m.b : m.a;
  };

  function stars(ctx, v, alpha, density) {
    const tile = 160, par = 0.8;
    const off = v.camX * par;
    const first = Math.floor(off / tile) - 1;
    const last = first + Math.ceil(v.W / tile) + 2;
    for (let i = first; i <= last; i++) {
      for (let k = 0; k < density; k++) {
        const s = i * 31 + k * 7;
        const x = i * tile - off + U.hash(s) * tile;
        const y = U.hash(s + 1) * v.horizon * 0.95;
        const r = 0.6 + U.hash(s + 2) * 1.6;
        const tw = 0.6 + 0.4 * Math.sin(v.time * 3 + s);
        ctx.globalAlpha = alpha * tw;
        ctx.fillStyle = U.hash(s + 3) > 0.85 ? "#9ff" : "#fff";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  // Rolling hills. Filled down to the bottom of the screen.
  function hills(ctx, v, alpha, color, par, amp, lift, seed) {
    const off = v.camX * par;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, v.H);
    for (let x = 0; x <= v.W + 20; x += 20) {
      const wx = (x + off) / 140 + seed;
      const h = Math.sin(wx) * 0.5 + Math.sin(wx * 0.47 + 1.3) * 0.35 + Math.sin(wx * 2.1) * 0.15;
      ctx.lineTo(x, v.horizon - lift - (h + 1) * amp);
    }
    ctx.lineTo(v.W, v.H);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function clouds(ctx, v, alpha, color, par) {
    const tile = 260, off = v.camX * par + v.time * 6;
    const first = Math.floor(off / tile) - 1;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (let i = first; i <= first + Math.ceil(v.W / tile) + 2; i++) {
      if (U.hash(i * 3.3) < 0.35) continue;
      const x = i * tile - off + U.hash(i) * 120;
      const y = v.horizon * (0.15 + U.hash(i + 9) * 0.4);
      const s = 0.7 + U.hash(i + 4) * 0.7;
      ctx.beginPath();
      ctx.arc(x, y, 22 * s, 0, TAU);
      ctx.arc(x + 25 * s, y - 10 * s, 28 * s, 0, TAU);
      ctx.arc(x + 55 * s, y, 22 * s, 0, TAU);
      ctx.rect(x, y - 2 * s, 55 * s, 22 * s);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function trees(ctx, v, alpha, trunk, leaf, par) {
    const tile = 90, off = v.camX * par;
    const first = Math.floor(off / tile) - 1;
    const base = v.horizon + (v.groundY - v.horizon) * 0.6;
    ctx.globalAlpha = alpha;
    for (let i = first; i <= first + Math.ceil(v.W / tile) + 2; i++) {
      if (U.hash(i * 1.7) < 0.45) continue;
      const x = i * tile - off + U.hash(i + 2) * 40;
      const s = 0.7 + U.hash(i + 5) * 0.6;
      ctx.fillStyle = trunk;
      ctx.fillRect(x - 3 * s, base - 30 * s, 6 * s, 30 * s);
      ctx.fillStyle = leaf;
      ctx.beginPath();
      ctx.arc(x, base - 38 * s, 16 * s, 0, TAU);
      ctx.arc(x - 10 * s, base - 30 * s, 11 * s, 0, TAU);
      ctx.arc(x + 10 * s, base - 30 * s, 11 * s, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function moon(ctx, v, alpha) {
    const x = v.W * 0.78, y = v.horizon * 0.22, r = Math.min(v.W, v.H) * 0.05 + 10;
    ctx.globalAlpha = alpha;
    ctx.shadowColor = "#fff8c0";
    ctx.shadowBlur = 30;
    ctx.fillStyle = "#fff6c8";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(200,190,140,0.5)";
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.2, 0, TAU);
    ctx.arc(x + r * 0.35, y + r * 0.3, r * 0.14, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const SIGN_TEXT = ["KIKR", "GOAL!", "NEON", "24H", "BALL", "WOW", "KICK", "FUN"];
  const NEON = ["#ff3df5", "#2ef9ff", "#fff23d", "#59ff5c", "#ff8a3d"];

  function city(ctx, v, alpha) {
    const tile = 74, par = 14;
    const off = v.camX * par;
    const first = Math.floor(off / tile) - 1;
    ctx.globalAlpha = alpha;
    // Two rows: a far row (darker) and a near row.
    for (let row = 0; row < 2; row++) {
      const p = row === 0 ? 0.5 : 1;
      const o = off * p + row * 37;
      const f = Math.floor(o / tile) - 1;
      for (let i = f; i <= f + Math.ceil(v.W / tile) + 2; i++) {
        const s = i * 13 + row * 1000;
        const w = tile - 8 - U.hash(s) * 14;
        const h = v.H * (row === 0 ? 0.22 + U.hash(s + 1) * 0.3 : 0.12 + U.hash(s + 1) * 0.25);
        const x = i * tile - o;
        const top = v.horizon - h + (row === 0 ? 0 : 10);
        ctx.fillStyle = row === 0 ? "#1a0b33" : "#24123f";
        ctx.fillRect(x, top, w, v.H - top);
        // Windows.
        for (let wy = top + 8; wy < v.horizon - 6; wy += 12) {
          for (let wx = x + 6; wx < x + w - 8; wx += 10) {
            const lit = U.hash(wx * 0.37 + wy * 1.91 + s) > 0.55;
            if (!lit) continue;
            ctx.fillStyle = row === 0 ? "rgba(255,220,120,0.35)" : "rgba(255,230,150,0.7)";
            ctx.fillRect(wx, wy, 5, 6);
          }
        }
        // Neon sign.
        if (row === 1 && U.hash(s + 7) > 0.55) {
          const color = NEON[Math.floor(U.hash(s + 8) * NEON.length)];
          const text = SIGN_TEXT[Math.floor(U.hash(s + 9) * SIGN_TEXT.length)];
          const flicker = U.hash(Math.floor(v.time * 8) + s) > 0.04 ? 1 : 0.3;
          ctx.save();
          ctx.globalAlpha = alpha * flicker;
          ctx.shadowColor = color;
          ctx.shadowBlur = 16;
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.5;
          U.roundRect(ctx, x + 4, top - 26, w - 8, 20, 6);
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.font = "bold 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(text, x + w / 2, top - 16);
          ctx.restore();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function planets(ctx, v, alpha) {
    const tile = 520, par = 1.6;
    const off = v.camX * par;
    const first = Math.floor(off / tile) - 1;
    for (let i = first; i <= first + Math.ceil(v.W / tile) + 2; i++) {
      if (U.hash(i * 5.1) < 0.3) continue;
      const x = i * tile - off + U.hash(i + 1) * 300;
      const y = v.horizon * (0.18 + U.hash(i + 2) * 0.45);
      const r = 22 + U.hash(i + 3) * 50;
      const color = NEON[Math.floor(U.hash(i + 4) * NEON.length)];
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = color;
      ctx.shadowBlur = 35;
      const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.25, color);
      g.addColorStop(1, "#1a0640");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      if (U.hash(i + 6) > 0.45) {
        ctx.shadowBlur = 12;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, y, r * 1.7, r * 0.45, -0.35, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---------- Zone decor registry ----------
  Kikr.decor = {
    park(ctx, v, a) {
      // Sun with turning rays.
      const sx = v.W * 0.82, sy = v.horizon * 0.2, r = Math.min(v.W, v.H) * 0.06 + 12;
      ctx.globalAlpha = a;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(v.time * 0.3);
      ctx.fillStyle = "rgba(255,236,120,0.6)";
      for (let i = 0; i < 12; i++) {
        ctx.rotate(TAU / 12);
        ctx.fillRect(r * 1.15, -3, r * 0.5, 6);
      }
      ctx.restore();
      ctx.fillStyle = "#ffe14d";
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      clouds(ctx, v, a * 0.95, "#ffffff", 2);
      hills(ctx, v, a, "#7fd36a", 4, v.H * 0.06, 0, 0);
      hills(ctx, v, a, "#62c050", 8, v.H * 0.035, -v.H * 0.02, 3);
      trees(ctx, v, a, "#8d5a2b", "#2e9e3e", 12);
    },
    sunset(ctx, v, a) {
      const r = Math.min(v.W, v.H) * 0.1 + 10;
      const sx = v.W * 0.7, sy = v.horizon - r * 0.4;
      ctx.globalAlpha = a;
      const g = ctx.createRadialGradient(sx, sy, r * 0.3, sx, sy, r * 2.6);
      g.addColorStop(0, "rgba(255,200,90,0.9)");
      g.addColorStop(1, "rgba(255,120,80,0)");
      ctx.fillStyle = g;
      ctx.fillRect(sx - r * 3, sy - r * 3, r * 6, r * 6);
      ctx.fillStyle = "#ffb347";
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      clouds(ctx, v, a * 0.8, "#ff9ec4", 2);
      hills(ctx, v, a, "#7a3f6e", 4, v.H * 0.06, 0, 0);
      hills(ctx, v, a, "#4d2c5a", 8, v.H * 0.035, -v.H * 0.02, 3);
      trees(ctx, v, a, "#2b1a2e", "#3a2346", 12);
    },
    night(ctx, v, a) {
      stars(ctx, v, a, 5);
      moon(ctx, v, a);
      hills(ctx, v, a, "#16234f", 4, v.H * 0.06, 0, 0);
      hills(ctx, v, a, "#0f1a3a", 8, v.H * 0.035, -v.H * 0.02, 3);
      trees(ctx, v, a, "#0a1028", "#0f1e3a", 12);
    },
    city(ctx, v, a) {
      stars(ctx, v, a * 0.6, 3);
      city(ctx, v, a);
    },
    space(ctx, v, a) {
      stars(ctx, v, a, 10);
      planets(ctx, v, a);
    },
  };

  // ---------- Main drawing ----------

  Kikr.drawBackground = function (ctx, v) {
    const m = zoneMix(v.camX);
    const c = (k) => U.lerpColor(m.a[k], m.b[k], m.t);

    // Sky.
    const g = ctx.createLinearGradient(0, 0, 0, v.horizon);
    g.addColorStop(0, c("skyTop"));
    g.addColorStop(1, c("skyBottom"));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, v.W, v.H);

    // Zone decorations (two zones at once during a change).
    const da = Kikr.decor[m.a.decor], db = Kikr.decor[m.b.decor];
    if (da && 1 - m.t > 0.001) da(ctx, v, 1 - m.t);
    if (db && m.b !== m.a && m.t > 0.001) db(ctx, v, m.t);

    // Ground.
    const gy = v.groundY;
    ctx.fillStyle = c("ground");
    ctx.fillRect(0, gy, v.W, v.H - gy);
    // Stripes every 5 m so the speed is easy to see.
    ctx.fillStyle = c("groundDark");
    const stripe = 5;
    const x0 = v.camX - v.ax / v.scale;
    for (let s = Math.floor(x0 / stripe); s * stripe < x0 + v.W / v.scale + stripe; s++) {
      if (s % 2) continue;
      const sx = v.sx(s * stripe);
      ctx.fillRect(sx, gy, stripe * v.scale, v.H - gy);
    }
    // Edge line (glows in the neon zones).
    const glow = U.lerp(m.a.edgeGlow, m.b.edgeGlow, m.t);
    ctx.save();
    ctx.shadowColor = c("edge");
    ctx.shadowBlur = 14 * glow;
    ctx.fillStyle = c("edge");
    ctx.fillRect(0, gy - 2, v.W, 5);
    ctx.restore();
  };

  // Distance markers, start line and "best" flag.
  Kikr.drawMarkers = function (ctx, v, best) {
    const every = Kikr.config.world.markerEvery;
    const left = v.camX - v.ax / v.scale - every;
    const right = v.camX + (v.W - v.ax) / v.scale + every;
    const gy = v.groundY;
    const size = U.clamp(v.scale * 0.6, 12, 22);

    // Start line.
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillRect(v.sx(0) - 2, gy, 4, Math.min(30, v.H - gy));

    ctx.font = "bold " + Math.round(size * 0.8) + "px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let m = Math.max(every, Math.ceil(left / every) * every); m <= right; m += every) {
      const x = v.sx(m);
      // Post.
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 2, gy - size * 2.2, 4, size * 2.2);
      // Sign.
      const w = size * 3;
      ctx.fillStyle = "#ffffff";
      U.roundRect(ctx, x - w / 2, gy - size * 3.3, w, size * 1.3, 5);
      ctx.fill();
      ctx.fillStyle = "#333";
      ctx.fillText(m + "m", x, gy - size * 2.65);
    }

    // Best distance flag.
    if (best > 0 && best >= left && best <= right) {
      const x = v.sx(best);
      ctx.fillStyle = "#222";
      ctx.fillRect(x - 1.5, gy - size * 3, 3, size * 3);
      ctx.fillStyle = "#ffd400";
      ctx.beginPath();
      ctx.moveTo(x + 1.5, gy - size * 3);
      ctx.lineTo(x + size * 2.2, gy - size * 2.5);
      ctx.lineTo(x + 1.5, gy - size * 2);
      ctx.fill();
      ctx.fillStyle = "#222";
      ctx.font = "bold " + Math.round(size * 0.55) + "px system-ui, sans-serif";
      ctx.fillText("BEST", x + size * 0.85, gy - size * 2.5);
    }
  };
})();
