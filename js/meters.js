// POWER AND ANGLE METERS
// Power moves up and down. Angle sweeps between minAngle and maxAngle.
window.Kikr = window.Kikr || {};

Kikr.Meters = class {
  constructor() {
    this.reset();
  }

  reset() {
    this.t = 0;
    this.power = 0;
    this.angle = Kikr.config.meters.minAngle;
  }

  // Triangle wave from 0 to 1 and back, f cycles per second.
  static tri(t, f) {
    const x = (t * f * 2) % 2;
    return x < 1 ? x : 2 - x;
  }

  updatePower(dt) {
    this.t += dt;
    this.power = Kikr.Meters.tri(this.t, Kikr.config.meters.powerSpeed);
  }

  startAngle() {
    this.t = 0;
  }

  updateAngle(dt) {
    const M = Kikr.config.meters;
    this.t += dt;
    this.angle = M.minAngle + (M.maxAngle - M.minAngle) * Kikr.Meters.tri(this.t, M.angleSpeed);
  }

  // Vertical power bar. x, y = bottom left corner.
  drawPower(ctx, x, y, w, h, active) {
    const U = Kikr.utils;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    U.roundRect(ctx, x - 4, y - h - 4, w + 8, h + 8, 8);
    ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y - h);
    g.addColorStop(0, "#59ff5c");
    g.addColorStop(0.6, "#fff23d");
    g.addColorStop(1, "#ff3d3d");
    ctx.fillStyle = g;
    const fh = h * this.power;
    U.roundRect(ctx, x, y - fh, w, Math.max(fh, 1), 5);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    U.roundRect(ctx, x, y - h, w, h, 5);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "bold " + Math.round(Math.max(11, w * 0.45)) + "px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("POWER", x + w / 2, y - h - 12);
    ctx.fillText(Math.round(this.power * 100) + "%", x + w / 2, y + 22);
    if (active) {
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.moveTo(x + w + 6, y - fh);
      ctx.lineTo(x + w + 16, y - fh - 7);
      ctx.lineTo(x + w + 16, y - fh + 7);
      ctx.fill();
    }
    ctx.restore();
  }

  // Angle arc around the ball. cx, cy = ball center on screen.
  drawAngle(ctx, cx, cy, r) {
    const M = Kikr.config.meters;
    const toRad = (d) => (-d * Math.PI) / 180;
    ctx.save();
    ctx.lineCap = "round";
    // Background arc.
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, r, toRad(M.maxAngle), toRad(M.minAngle));
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 6;
    ctx.stroke();
    // Needle.
    const a = toRad(this.angle);
    ctx.strokeStyle = "#ff3df5";
    ctx.shadowColor = "#ff3df5";
    ctx.shadowBlur = 10;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r * 1.1, cy + Math.sin(a) * r * 1.1);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#fff";
    ctx.font = "bold " + Math.round(Math.max(13, r * 0.16)) + "px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ANGLE " + Math.round(this.angle) + "°", cx + r * 0.5, cy - r * 1.2);
    ctx.restore();
  }
};
