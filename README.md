# Kikr

A kick-for-distance game for the web browser.
It uses only HTML, CSS and JavaScript (canvas). No libraries, no image files, no sound files.

## How to play
1. Open `index.html` in a browser (double-click it, or serve the folder).
2. The **power** meter moves up and down. Click, tap, or press **Space** to choose the power.
3. The **angle** meter moves. Click, tap, or press **Space** again to choose the angle.
4. The character kicks the ball. Watch it fly through the park, sunset, night, neon city and space.
5. You get coins for each kick. Use them in the **Shop** to buy new skins.

Coins, skins, the selected skin and your best distance are saved in the browser.

## Files
| File | What it does |
|------|--------------|
| `js/config.js` | Numbers to tune: physics, meter speed, coins per kick |
| `js/skins.js` | The list of character skins |
| `js/zones.js` | The list of places (park, sunset, night, city, space) |
| `js/background.js` | Draws the sky, ground, markers and each place |
| `js/character.js` | Draws the character body and poses |
| `js/physics.js` | Ball flight, bounce and roll |
| `js/meters.js` | Power and angle meters |
| `js/audio.js` | Sound effects made with the Web Audio API |
| `js/effects.js` | Confetti and big text |
| `js/storage.js` | Save and load |
| `js/ui.js` | Top bar, result panel, shop |
| `js/game.js` | Game states, camera, update and draw |
| `js/main.js` | Starts the game and connects the input |

## How to add a skin
Add one object to `Kikr.SKINS` in `js/skins.js`:
```js
{
  id: "chef", name: "Chef", price: 700,
  colors: { skin: "#f5c89a", shirt: "#ffffff", pants: "#333333", shoes: "#111111" },
  head(ctx, t) { /* draw a chef hat here */ },
}
```
Add `rare: true, glow: "#00ffcc"` for a neon glow.

## How to add a place
1. Add one object to `Kikr.ZONES` in `js/zones.js` (keep the list sorted by `startM`).
2. Add a drawing function with the same `decor` name to `Kikr.decor` in `js/background.js`.
