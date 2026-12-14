// CHARACTER SKINS
// To add a skin: add one object to this list. The shop builds itself from it.
//
// Drawing space: the character is 100 units tall. Feet are at (0, 0).
// "Up" is negative y. The character faces right. The head center is (0, -86).
//
// Fields:
//   id, name, price        - shop data
//   rare: true             - adds a soft neon glow (glow = glow color)
//   colors                 - skin (hands/face), shirt, pants, shoes
//   defaultHead: false     - do not draw the normal round face
//   behind(ctx, t)         - draw things behind the body (cape, backpack)
//   torso(ctx, t)          - draw details on the body
//   head(ctx, t)           - draw the head, hat, mask, helmet
//
// t = time in seconds (use it for small animations).
window.Kikr = window.Kikr || {};

(function () {
  const HX = 0, HY = -86, HR = 11;

  function circle(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  Kikr.SKINS = [
    {
      id: "kid",
      name: "Starter Kid",
      price: 0,
      colors: { skin: "#f5c89a", shirt: "#ff5a5f", pants: "#2d6cdf", shoes: "#ffffff" },
      head(ctx) {
        // Blue cap with a brim to the front.
        ctx.fillStyle = "#1e88e5";
        ctx.beginPath();
        ctx.arc(HX, HY - 2, HR + 0.5, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(HX + 2, HY - 4, 13, 3);
        circle(ctx, HX, HY - 13, 2, "#ffeb3b");
      },
    },
    {
      id: "ninja",
      name: "Ninja",
      price: 100,
      colors: { skin: "#f5c89a", shirt: "#23232b", pants: "#23232b", shoes: "#111" },
      defaultHead: false,
      head(ctx, t) {
        circle(ctx, HX, HY, HR, "#23232b");
        // Eye slit.
        ctx.fillStyle = "#f5c89a";
        ctx.fillRect(HX - 1, HY - 4, 12, 5);
        circle(ctx, HX + 6, HY - 1.5, 1.6, "#111");
        // Red headband with tails that wave.
        ctx.fillStyle = "#e53935";
        ctx.fillRect(HX - HR, HY - 9, HR * 2, 3.5);
        ctx.strokeStyle = "#e53935";
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        for (let i = 0; i < 2; i++) {
          const w = Math.sin(t * 10 + i) * 3;
          ctx.beginPath();
          ctx.moveTo(HX - HR, HY - 7);
          ctx.quadraticCurveTo(HX - HR - 8, HY - 9 + w + i * 3, HX - HR - 16, HY - 4 + w + i * 5);
          ctx.stroke();
        }
      },
      torso(ctx) {
        ctx.fillStyle = "#e53935";
        ctx.fillRect(-11, -48, 22, 3);
      },
    },
    {
      id: "pirate",
      name: "Pirate",
      price: 250,
      colors: { skin: "#e0ac69", shirt: "#ffffff", pants: "#4e342e", shoes: "#212121" },
      torso(ctx) {
        ctx.fillStyle = "#d32f2f";
        for (let y = -72; y < -46; y += 7) ctx.fillRect(-11, y, 22, 3);
      },
      head(ctx) {
        // Beard.
        ctx.fillStyle = "#5d4037";
        ctx.beginPath();
        ctx.arc(HX + 2, HY + 4, 8, 0, Math.PI);
        ctx.fill();
        // Eye patch.
        ctx.strokeStyle = "#111";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(HX - HR + 1, HY - 6);
        ctx.lineTo(HX + HR - 1, HY + 0);
        ctx.stroke();
        circle(ctx, HX + 5, HY - 2, 3, "#111");
        // Hat.
        ctx.fillStyle = "#212121";
        ctx.beginPath();
        ctx.moveTo(HX - 17, HY - 7);
        ctx.quadraticCurveTo(HX, HY - 30, HX + 17, HY - 7);
        ctx.quadraticCurveTo(HX, HY - 12, HX - 17, HY - 7);
        ctx.fill();
        circle(ctx, HX, HY - 15, 2.8, "#fafafa");
      },
    },
    {
      id: "robot",
      name: "Robot",
      price: 500,
      colors: { skin: "#b0bec5", shirt: "#78909c", pants: "#546e7a", shoes: "#37474f" },
      defaultHead: false,
      head(ctx, t) {
        // Antenna with a blinking light.
        ctx.strokeStyle = "#90a4ae";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(HX, HY - 11);
        ctx.lineTo(HX, HY - 19);
        ctx.stroke();
        circle(ctx, HX, HY - 20, 2.5, Math.sin(t * 6) > 0 ? "#ff1744" : "#5d1020");
        // Square head.
        ctx.fillStyle = "#cfd8dc";
        Kikr.utils.roundRect(ctx, HX - 11, HY - 11, 22, 21, 4);
        ctx.fill();
        // Visor.
        ctx.fillStyle = "#00e5ff";
        Kikr.utils.roundRect(ctx, HX - 3, HY - 5, 13, 6, 2);
        ctx.fill();
        ctx.fillStyle = "#90a4ae";
        ctx.fillRect(HX - 2, HY + 5, 10, 1.5);
      },
      torso(ctx, t) {
        ctx.fillStyle = "#455a64";
        ctx.fillRect(-6, -68, 12, 10);
        circle(ctx, -2.5, -63, 1.6, Math.sin(t * 4) > 0 ? "#76ff03" : "#33691e");
        circle(ctx, 2.5, -63, 1.6, "#ffea00");
      },
    },
    {
      id: "zombie",
      name: "Zombie",
      price: 1000,
      colors: { skin: "#8bc34a", shirt: "#6d4c41", pants: "#37474f", shoes: "#3e2723" },
      torso(ctx) {
        // Holes in the shirt.
        ctx.fillStyle = "#8bc34a";
        ctx.beginPath();
        ctx.moveTo(-6, -60); ctx.lineTo(-1, -56); ctx.lineTo(-7, -53);
        ctx.moveTo(4, -70); ctx.lineTo(9, -66); ctx.lineTo(5, -63);
        ctx.fill();
      },
      head(ctx) {
        // Messy hair.
        ctx.fillStyle = "#33691e";
        ctx.beginPath();
        ctx.moveTo(HX - 11, HY - 3);
        for (let i = 0; i <= 6; i++) {
          ctx.lineTo(HX - 11 + i * 3.7, HY - (i % 2 ? 15 : 10));
        }
        ctx.lineTo(HX + 11, HY - 3);
        ctx.fill();
        // Big eye with red pupil.
        circle(ctx, HX + 5, HY - 2, 3.2, "#fff");
        circle(ctx, HX + 6, HY - 2, 1.5, "#d50000");
        // Stitches.
        ctx.strokeStyle = "#1b5e20";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(HX - 6, HY - 6); ctx.lineTo(HX - 2, HY + 2);
        for (let i = 0; i < 3; i++) {
          const y = HY - 5 + i * 3, x = HX - 5.5 + i * 1.4;
          ctx.moveTo(x - 1.5, y); ctx.lineTo(x + 1.5, y);
        }
        ctx.stroke();
      },
    },
    {
      id: "astronaut",
      name: "Astronaut",
      price: 2500,
      rare: true,
      glow: "#4df3ff",
      colors: { skin: "#eceff1", shirt: "#f5f5f5", pants: "#e0e0e0", shoes: "#90a4ae" },
      defaultHead: false,
      behind(ctx) {
        ctx.fillStyle = "#b0bec5";
        Kikr.utils.roundRect(ctx, -19, -76, 10, 26, 3);
        ctx.fill();
      },
      torso(ctx) {
        ctx.fillStyle = "#4df3ff";
        ctx.fillRect(-11, -58, 22, 2.5);
        ctx.fillStyle = "#ff4081";
        ctx.fillRect(2, -72, 6, 4);
      },
      head(ctx) {
        circle(ctx, HX, HY - 1, 14, "#fafafa");
        const g = ctx.createLinearGradient(HX, HY - 9, HX + 12, HY + 5);
        g.addColorStop(0, "#1a237e");
        g.addColorStop(1, "#4df3ff");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(HX + 4, HY - 1, 8, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        circle(ctx, HX + 1, HY - 4, 2, "rgba(255,255,255,0.8)");
      },
    },
    {
      id: "knight",
      name: "Knight",
      price: 5000,
      rare: true,
      glow: "#ff4dff",
      colors: { skin: "#cfd8dc", shirt: "#b0bec5", pants: "#90a4ae", shoes: "#607d8b" },
      defaultHead: false,
      behind(ctx, t) {
        // Cape that waves.
        const w = Math.sin(t * 5) * 4;
        ctx.fillStyle = "#8e24aa";
        ctx.beginPath();
        ctx.moveTo(-8, -76);
        ctx.quadraticCurveTo(-22 + w, -50, -26 + w, -30);
        ctx.lineTo(-10, -34);
        ctx.lineTo(-6, -50);
        ctx.closePath();
        ctx.fill();
      },
      torso(ctx) {
        // Gold shield emblem.
        ctx.fillStyle = "#ffd54f";
        ctx.beginPath();
        ctx.moveTo(-4, -70); ctx.lineTo(4, -70); ctx.lineTo(4, -64); ctx.lineTo(0, -60); ctx.lineTo(-4, -64);
        ctx.fill();
      },
      head(ctx, t) {
        // Plume.
        ctx.fillStyle = "#ff4dff";
        ctx.beginPath();
        ctx.ellipse(HX - 4 + Math.sin(t * 5), HY - 15, 9, 4, -0.4, 0, Math.PI * 2);
        ctx.fill();
        // Helmet.
        ctx.fillStyle = "#b0bec5";
        ctx.beginPath();
        ctx.arc(HX, HY, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#78909c";
        ctx.fillRect(HX - 12, HY - 3, 24, 2);
        ctx.fillStyle = "#263238";
        ctx.fillRect(HX, HY - 5, 11, 2.5);
      },
    },
  ];

  Kikr.getSkin = function (id) {
    return Kikr.SKINS.find((s) => s.id === id) || Kikr.SKINS[0];
  };
})();
