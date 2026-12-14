// VISUAL EFFECTS (screen space): confetti, big flash text, zone banners.
window.Kikr = window.Kikr || {};

Kikr.Effects = class {
  constructor() {
    this.parts = [];
    this.texts = [];
  }

  confetti(x, y, count) {
    const colors = ["#ff3df5", "#2ef9ff", "#fff23d", "#59ff5c", "#ff8a3d", "#ffffff"];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 200 + Math.random() * 500;
      this.parts.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 300,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12,
        w: 6 + Math.random() * 6, h: 3 + Math.random() * 4,
        color: colors[i % colors.length],
        life: 2 + Math.random() * 1.2,
      });
    }
  }

  // Big text in the middle of the screen. style: "record" or "banner".
  text(msg, style, duration) {
    this.texts.push({ msg, style, t: 0, dur: duration || 2 });
  }

  clear() {
    this.parts.length = 0;
    this.texts.length = 0;
  }

  update(dt) {
    for (const p of this.parts) {
      p.vy += 900 * dt;
      p.vx *= 1 - 1.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.life -= dt;
    }
    this.parts = this.parts.filter((p) => p.life > 0);
    for (const t of this.texts) t.t += dt;
    this.texts = this.texts.filter((t) => t.t < t.dur);
  }

  draw(ctx, W, H) {
    for (const p of this.parts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    for (const t of this.texts) {
      const k = t.t / t.dur;
      const fadeIn = Math.min(1, t.t * 6);
      const fadeOut = Math.min(1, (t.dur - t.t) * 3);
      ctx.save();
      ctx.globalAlpha = Math.min(fadeIn, fadeOut);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (t.style === "record") {
        const size = Math.min(W * 0.1, 64) * (1 + 0.15 * Math.sin(t.t * 12) * (1 - k));
        ctx.font = "900 " + Math.round(size) + "px system-ui, sans-serif";
        ctx.shadowColor = "#ff3df5";
        ctx.shadowBlur = 25;
        ctx.lineWidth = 6;
        ctx.strokeStyle = "#3a0d5a";
        const y = H > W ? H * 0.18 : H * 0.3;
        ctx.strokeText(t.msg, W / 2, y);
        ctx.fillStyle = "#fff23d";
        ctx.fillText(t.msg, W / 2, y);
      } else {
        const size = Math.min(W * 0.07, 40);
        ctx.font = "800 " + Math.round(size) + "px system-ui, sans-serif";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(0,0,0,0.45)";
        const y = H * 0.24 - (1 - fadeIn) * 20;
        ctx.strokeText(t.msg, W / 2, y);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(t.msg, W / 2, y);
      }
      ctx.restore();
    }
  }
};
