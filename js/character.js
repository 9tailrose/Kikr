// CHARACTER DRAWING
// One shared body (a simple "rig") for every skin. Skins add hats, masks,
// helmets and colors through the hooks in skins.js.
//
// Kikr.drawCharacter(ctx, skin, x, y, heightPx, pose, time)
//   x, y      - screen position of the feet
//   heightPx  - character height in pixels
//   pose      - { name: "idle" | "run" | "kick" | "cheer", p: number }
//               run: p = run phase; kick: p = progress 0..1
window.Kikr = window.Kikr || {};

(function () {
  const U = Kikr.utils;

  // Draw an arm or leg with two parts (e.g. thigh + shin).
  // Angles: 0 = straight down, positive = toward the front (right).
  function limb(ctx, x, y, a1, l1, a2, l2, width, color) {
    const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1;
    const a = a1 + a2;
    const ex = kx + Math.sin(a) * l2, ey = ky + Math.cos(a) * l2;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(kx, ky);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    return { x: ex, y: ey, a };
  }

  function leg(ctx, a1, a2, c) {
    const end = limb(ctx, 0, -45, a1, 23, a2, 21, 8, c.pants);
    ctx.save();
    ctx.translate(end.x, end.y);
    ctx.rotate(-end.a);
    ctx.fillStyle = c.shoes;
    ctx.beginPath();
    ctx.ellipse(0, 1, 4.5, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(3, 1.5, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function arm(ctx, a1, a2, c) {
    const end = limb(ctx, 0, -73, a1, 14, a2, 13, 6, c.shirt);
    ctx.fillStyle = c.skin;
    ctx.beginPath();
    ctx.arc(end.x, end.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Joint angles for each pose.
  function poseAngles(pose, t) {
    const p = pose.p || 0;
    switch (pose.name) {
      case "run": {
        const s = Math.sin(p);
        return {
          lean: 0.12, bob: -Math.abs(Math.cos(p)) * 3,
          front: [s * 0.9, -0.3 - 0.9 * Math.max(0, -Math.cos(p))],
          back: [-s * 0.9, -0.3 - 0.9 * Math.max(0, Math.cos(p))],
          armF: [-s * 0.9, 1.3], armB: [s * 0.9, 1.3],
        };
      }
      case "kick": {
        const k = U.clamp(p, 0, 1);
        const e = 1 - Math.pow(1 - k, 3);
        return {
          lean: -0.15 * e, bob: 0,
          front: [U.lerp(-0.9, 1.6, e), U.lerp(-1.5, -0.05, e)],
          back: [-0.2, -0.1],
          armF: [U.lerp(0.4, -1.1, e), 0.4], armB: [U.lerp(-0.4, 1.7, e), 0.3],
        };
      }
      case "cheer": {
        const w = Math.sin(t * 12) * 0.25;
        return {
          lean: 0, bob: -Math.abs(Math.sin(t * 7)) * 7,
          front: [0.2, -0.1], back: [-0.2, -0.1],
          armF: [2.7 + w, 0.2], armB: [-2.7 - w, -0.2],
        };
      }
      default: {
        return {
          lean: 0, bob: Math.sin(t * 3) * 0.8,
          front: [0.1, 0], back: [-0.1, 0],
          armF: [0.18, 0.35], armB: [-0.15, 0.35],
        };
      }
    }
  }

  function defaultHead(ctx, c) {
    ctx.fillStyle = c.skin;
    ctx.beginPath();
    ctx.arc(0, -86, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(5, -88, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7a3b2e";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(4, -84, 3.5, 0.2, Math.PI * 0.8);
    ctx.stroke();
  }

  Kikr.drawCharacter = function (ctx, skin, x, y, heightPx, pose, t) {
    const a = poseAngles(pose || { name: "idle" }, t);
    const c = skin.colors;
    const u = heightPx / 100;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(u, u);

    // Shadow on the ground.
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(2, 1, 16, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, a.bob);
    ctx.rotate(a.lean);

    // Soft neon glow for rare skins.
    if (skin.rare) {
      ctx.shadowColor = skin.glow;
      ctx.shadowBlur = (8 + Math.sin(t * 3) * 3) * u;
    }

    arm(ctx, a.armB[0], a.armB[1], c);
    leg(ctx, a.back[0], a.back[1], c);
    if (skin.behind) skin.behind(ctx, t);

    ctx.fillStyle = c.shirt;
    U.roundRect(ctx, -11, -78, 22, 36, 7);
    ctx.fill();
    if (skin.torso) skin.torso(ctx, t);

    if (skin.defaultHead !== false) defaultHead(ctx, c);
    if (skin.head) skin.head(ctx, t);

    leg(ctx, a.front[0], a.front[1], c);
    arm(ctx, a.armF[0], a.armF[1], c);

    ctx.restore();
  };
})();
