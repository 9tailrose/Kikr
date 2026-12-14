// GAME: state machine, camera, update and draw.
//
// States (in order):
//   POWER  - the power meter moves; click to choose power
//   ANGLE  - the angle meter moves; click to choose angle
//   RUNUP  - the character runs to the ball
//   KICK   - the kick animation; the ball leaves the foot
//   FLIGHT - the ball flies, bounces and rolls; the camera follows
//   RESULT - the ball stopped; show the result and "Kick again"
window.Kikr = window.Kikr || {};

Kikr.Game = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.save = Kikr.storage.load();
    this.ball = new Kikr.Ball();
    this.meters = new Kikr.Meters();
    this.fx = new Kikr.Effects();
    this.time = 0;
    this.trail = [];

    this.ui = new Kikr.UI({
      getSave: () => this.save,
      onAgain: () => this.reset(),
      onBuy: (skin) => this.buySkin(skin),
      onSelect: (skin) => this.selectSkin(skin),
      onMute: () => this.toggleMute(),
    });
    this.ui.setCoins(this.save.coins);
    this.ui.setBest(this.save.best);
    this.ui.setMuted(this.save.muted);
    Kikr.audio.setMuted(this.save.muted);

    this.ball.onBounce = (impact) => {
      if (impact > 1.5) Kikr.audio.bounce(impact);
    };

    this.resize();
    this.reset();
  }

  // ---------- Setup ----------

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.canvas.width = Math.round(this.W * dpr);
    this.canvas.height = Math.round(this.H * dpr);
    this.canvas.style.width = this.W + "px";
    this.canvas.style.height = this.H + "px";
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const portrait = this.H > this.W;
    this.groundBase = this.H * (portrait ? 0.74 : 0.8);
    this.baseScale = Math.min(this.H / 12, this.W / 9);
    if (this.cam) this.cam.scale = Math.min(this.cam.scale, this.baseScale);
  }

  reset() {
    this.state = "POWER";
    this.ball.reset();
    this.meters.reset();
    this.fx.clear();
    this.trail.length = 0;
    this.stateTime = 0;
    this.charX = -Kikr.config.world.startOffset;
    this.kickT = 0;
    this.launched = false;
    this.wasRecord = false;
    this.acc = 0;
    this.stopTime = 0;
    this.lastStep = -1;
    this.zoneName = Kikr.ZONES[0].name;
    this.cam = { x: 0, y: 0, scale: this.baseScale, anchor: this.readyAnchor() };
    this.ui.hideResult();
    this.ui.setDistance(0);
    this.ui.hint("Click, tap, or press Space to set the POWER");
  }

  readyAnchor() {
    return this.W * (this.H > this.W ? 0.62 : 0.5);
  }

  // ---------- Input ----------

  // One action for click, tap, and Space.
  action() {
    Kikr.audio.unlock();
    if (this.ui.shopOpen()) return;
    if (this.state === "POWER") {
      Kikr.audio.click();
      this.state = "ANGLE";
      this.meters.startAngle();
      this.ui.hint("Click, tap, or press Space to set the ANGLE");
    } else if (this.state === "ANGLE") {
      Kikr.audio.click();
      this.state = "RUNUP";
      this.stateTime = 0;
      this.ui.hint("");
    } else if (this.state === "RESULT") {
      this.reset();
    }
  }

  // Used by tests: kick with fixed power (0..1) and angle (degrees).
  debugKick(power, angle) {
    this.reset();
    this.meters.power = power;
    this.meters.angle = angle;
    this.state = "RUNUP";
    this.stateTime = 0;
    this.ui.hint("");
  }

  // ---------- Shop / save ----------

  buySkin(skin) {
    if (this.save.owned.includes(skin.id)) return true;
    if (this.save.coins < skin.price) {
      Kikr.audio.error();
      return false;
    }
    this.save.coins -= skin.price;
    this.save.owned.push(skin.id);
    this.save.selected = skin.id;
    Kikr.storage.save(this.save);
    this.ui.setCoins(this.save.coins, true);
    Kikr.audio.buy();
    return true;
  }

  selectSkin(skin) {
    if (!this.save.owned.includes(skin.id)) return;
    this.save.selected = skin.id;
    Kikr.storage.save(this.save);
    Kikr.audio.click();
  }

  toggleMute() {
    Kikr.audio.unlock();
    this.save.muted = !this.save.muted;
    Kikr.audio.setMuted(this.save.muted);
    this.ui.setMuted(this.save.muted);
    Kikr.storage.save(this.save);
  }

  finish() {
    const d = Math.max(0, this.ball.x);
    const isRecord = d > this.save.best + 0.05;
    const coins = Kikr.config.coinsFor(d, isRecord);
    this.save.coins += coins;
    if (isRecord) this.save.best = d;
    Kikr.storage.save(this.save);

    this.state = "RESULT";
    this.wasRecord = isRecord;
    this.ui.setCoins(this.save.coins, true);
    this.ui.setBest(this.save.best);
    this.ui.showResult(d, coins, isRecord);
    Kikr.audio.coin();
    if (isRecord) {
      Kikr.audio.record();
      this.fx.text("NEW RECORD!", "record", 2.5);
      this.fx.confetti(this.W / 2, this.H * 0.3, 140);
    }
  }

  // ---------- Update ----------

  update(dt) {
    this.time += dt;
    this.stateTime += dt;
    const W = Kikr.config.world;

    switch (this.state) {
      case "POWER":
        this.meters.updatePower(dt);
        break;
      case "ANGLE":
        this.meters.updateAngle(dt);
        break;
      case "RUNUP": {
        const runTime = 0.55;
        const k = Math.min(1, this.stateTime / runTime);
        const from = -W.startOffset, to = -0.62;
        this.charX = from + (to - from) * k;
        // Footstep sound.
        const step = Math.floor(this.stateTime / 0.14);
        if (step !== this.lastStep) { this.lastStep = step; Kikr.audio.step(); }
        if (k >= 1) { this.state = "KICK"; this.stateTime = 0; }
        break;
      }
      case "KICK":
        this.kickT = Math.min(1, this.stateTime / 0.22);
        if (!this.launched && this.kickT >= 0.45) {
          this.launched = true;
          this.ball.launch(this.meters.power, this.meters.angle);
          Kikr.audio.kick(this.meters.power);
          this.state = "FLIGHT";
          this.stateTime = 0;
        }
        break;
      case "FLIGHT":
        this.updateFlight(dt);
        break;
    }
    // The kick animation keeps playing after the ball leaves the foot.
    if (this.launched && this.kickT < 1) this.kickT = Math.min(1, this.kickT + dt / 0.22);

    this.updateCamera(dt);
    this.fx.update(dt);
  }

  updateFlight(dt) {
    const P = Kikr.config.physics;
    // Fixed small steps make the physics stable on every screen.
    this.acc = (this.acc || 0) + dt * P.timeScale;
    while (this.acc >= P.step) {
      this.ball.step(P.step);
      this.acc -= P.step;
    }
    this.trail.push({ x: this.ball.x, y: this.ball.y });
    if (this.trail.length > 14) this.trail.shift();

    this.ui.setDistance(Math.max(0, this.ball.x));

    // Banner when the ball enters a new place.
    const z = Kikr.zoneAt(this.ball.x);
    if (z.name !== this.zoneName) {
      this.zoneName = z.name;
      this.fx.text(z.name.toUpperCase() + "!", "banner", 1.6);
    }

    if (this.ball.stopped) {
      this.stopTime = (this.stopTime || 0) + dt;
      if (this.stopTime > 0.5) { this.stopTime = 0; this.finish(); }
    }
  }

  updateCamera(dt) {
    const c = this.cam;
    const flying = this.state === "FLIGHT" || this.state === "RESULT";
    const topMargin = 110;
    const room = this.groundBase - topMargin;

    // Horizontal: follow the ball while it flies.
    const anchorTarget = flying ? this.W * 0.32 : this.readyAnchor();
    c.anchor += (anchorTarget - c.anchor) * Math.min(1, dt * 2);
    c.x = flying ? this.ball.x : 0;

    // Zoom out when the ball is high, so it stays on the screen.
    const target = Kikr.utils.clamp(room / (this.ball.y + 2.5), this.baseScale * 0.06, this.baseScale);
    const speed = target < c.scale ? 5 : 1.5;
    c.scale += (target - c.scale) * Math.min(1, dt * speed);

    // Move up if the ball is still above the top of the view.
    c.y = Math.max(0, this.ball.y + 1 - room / c.scale);
  }

  // ---------- Draw ----------

  view() {
    const c = this.cam;
    const groundY = this.groundBase + c.y * c.scale;
    return {
      W: this.W, H: this.H, time: this.time,
      camX: c.x, scale: c.scale, ax: c.anchor,
      groundY,
      horizon: this.groundBase + c.y * c.scale * 0.25,
      sx: (x) => c.anchor + (x - c.x) * c.scale,
      sy: (y) => groundY - y * c.scale,
    };
  }

  draw() {
    const ctx = this.ctx;
    const v = this.view();
    Kikr.drawBackground(ctx, v);
    Kikr.drawMarkers(ctx, v, this.save.best);

    this.drawCharacter(ctx, v);
    this.drawBall(ctx, v);

    // Meters.
    const charH = Kikr.config.world.characterHeight * v.scale;
    if (this.state === "POWER" || this.state === "ANGLE") {
      const w = Math.max(18, charH * 0.16);
      const x = Math.max(12, v.sx(this.charX) - charH * 0.55 - w);
      this.meters.drawPower(ctx, x, v.groundY - charH * 0.15, w, charH * 1.1, this.state === "POWER");
    }
    if (this.state === "ANGLE") {
      const r = Math.min(charH * 1.3, this.W * 0.35);
      this.meters.drawAngle(ctx, v.sx(0), v.sy(Kikr.config.world.ballRadius), r);
    }

    this.fx.draw(ctx, this.W, this.H);
  }

  drawCharacter(ctx, v) {
    const skin = Kikr.getSkin(this.save.selected);
    const h = Kikr.config.world.characterHeight * v.scale;
    const x = v.sx(this.charX);
    if (x < -h || x > this.W + h) return;
    let pose = { name: "idle" };
    if (this.state === "RUNUP") pose = { name: "run", p: this.stateTime * 18 };
    else if (this.launched || this.state === "KICK") pose = { name: "kick", p: this.kickT };
    if (this.state === "RESULT" && this.wasRecord) pose = { name: "cheer" };
    Kikr.drawCharacter(ctx, skin, x, v.groundY, h, pose, this.time);
  }

  drawBall(ctx, v) {
    const R = Kikr.config.world.ballRadius;
    const r = Math.max(6, R * v.scale);
    const b = this.ball;
    const x = v.sx(b.x), y = v.sy(b.y) - r;

    // Shadow on the ground (smaller when the ball is high).
    const sh = Math.max(0.2, 1 - b.y / 30);
    ctx.fillStyle = "rgba(0,0,0," + 0.25 * sh + ")";
    ctx.beginPath();
    ctx.ellipse(x, v.groundY, r * sh, r * 0.3 * sh, 0, 0, Math.PI * 2);
    ctx.fill();

    // Motion trail.
    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      const a = (i / this.trail.length) * 0.35;
      ctx.fillStyle = "rgba(255,255,255," + a + ")";
      ctx.beginPath();
      ctx.arc(v.sx(p.x), v.sy(p.y) - r, r * (0.4 + 0.6 * i / this.trail.length), 0, Math.PI * 2);
      ctx.fill();
    }

    // The ball: white with black patches, turning as it moves.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(b.spin);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#222";
    ctx.lineWidth = Math.max(1.5, r * 0.1);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#222";
    pentagon(ctx, 0, 0, r * 0.38, 0);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.clip();
      pentagon(ctx, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.3, a + Math.PI / 2);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    function pentagon(ctx, cx, cy, s, rot) {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = rot + (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
};
