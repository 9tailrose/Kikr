// All numbers you may want to tune are here.
window.Kikr = window.Kikr || {};

Kikr.config = {
  physics: {
    gravity: 9.8,          // m/s² (Earth)
    drag: 0.0016,          // air resistance strength
    minSpeed: 10,          // launch speed at 0% power (m/s)
    maxSpeed: 78,          // launch speed at 100% power (m/s)
    restitution: 0.5,      // bounce: 0 = no bounce, 1 = perfect bounce
    bounceFriction: 0.8,   // horizontal speed kept after each bounce
    minBounceSpeed: 2,     // below this the ball starts to roll
    rollDecel: 5,          // rolling slow-down (m/s²)
    stopSpeed: 0.05,       // the ball has stopped below this speed
    step: 1 / 120,         // physics time step (seconds)
    timeScale: 1.6,        // play the flight faster than real time
  },

  meters: {
    powerSpeed: 1.3,       // power meter cycles per second
    angleSpeed: 0.55,      // angle meter cycles per second
    minAngle: 5,           // degrees
    maxAngle: 75,
  },

  world: {
    markerEvery: 50,       // a ground marker every 50 m
    characterHeight: 1.7,  // meters
    ballRadius: 0.25,      // meters (cartoon size)
    startOffset: 3.2,      // the character starts this far behind the ball
  },

  // Coins for one kick. Change this to change the economy.
  coinsFor(distance, isRecord) {
    return Math.floor(distance / 2.5) + (isRecord ? 25 : 0);
  },

  saveKey: "kikr.save.v1",
};
