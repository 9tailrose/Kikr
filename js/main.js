// START THE GAME: create it, connect input, run the main loop.
window.Kikr = window.Kikr || {};

(function () {
  const canvas = document.getElementById("game");
  const game = new Kikr.Game(canvas);
  Kikr.game = game; // handy for testing in the browser console

  // Mouse and touch: one "pointerdown" event covers both.
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    game.action();
  });

  // Keyboard: Space.
  window.addEventListener("keydown", (e) => {
    if (e.code !== "Space" && e.key !== " ") return;
    e.preventDefault();
    if (e.repeat) return;
    if (game.ui.shopOpen()) return;
    game.action();
  });

  window.addEventListener("resize", () => game.resize());

  // Main loop.
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.update(dt);
    game.draw();
    if (game.ui.shopOpen()) game.ui.drawPreviews(game.time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
