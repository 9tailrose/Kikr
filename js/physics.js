// BALL PHYSICS
// Units: meters and seconds. x = distance from the kick spot, y = height.
// The ball goes up, slows down (gravity + air), falls, bounces, and rolls.
window.Kikr = window.Kikr || {};

Kikr.Ball = class {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.spin = 0;          // rotation angle, only for drawing
    this.rolling = false;
    this.stopped = true;
    this.maxHeight = 0;
    this.onBounce = null;   // callback(strength)
  }

  launch(power, angleDeg) {
    const P = Kikr.config.physics;
    const speed = P.minSpeed + (P.maxSpeed - P.minSpeed) * power;
    const a = (angleDeg * Math.PI) / 180;
    this.vx = speed * Math.cos(a);
    this.vy = speed * Math.sin(a);
    this.rolling = false;
    this.stopped = false;
  }

  // Move the ball forward by one small time step dt.
  step(dt) {
    if (this.stopped) return;
    const P = Kikr.config.physics;
    const r = Kikr.config.world.ballRadius;

    if (!this.rolling) {
      // Flying: gravity pulls down, air drag works against the motion.
      const speed = Math.hypot(this.vx, this.vy);
      this.vx -= P.drag * speed * this.vx * dt;
      this.vy -= (P.gravity + P.drag * speed * this.vy) * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.y > this.maxHeight) this.maxHeight = this.y;

      if (this.y <= 0) {
        this.y = 0;
        if (this.vy < 0) {
          const impact = -this.vy;
          this.vy = impact * P.restitution;
          this.vx *= P.bounceFriction;
          if (this.onBounce) this.onBounce(impact);
          if (this.vy < P.minBounceSpeed) {
            this.vy = 0;
            this.rolling = true;
          }
        }
      }
    } else {
      // Rolling on the ground.
      this.vx = Math.max(0, this.vx - P.rollDecel * dt);
      this.x += this.vx * dt;
      if (this.vx < P.stopSpeed) {
        this.vx = 0;
        this.stopped = true;
      }
    }
    this.spin += (this.vx * dt) / r;
  }
};
