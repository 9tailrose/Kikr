// PLACES ("ZONES") THE BALL FLIES THROUGH
// To add a place: add one object here, sorted by startM.
// "decor" is the name of a drawing function in Kikr.decor (see background.js).
// The game mixes colors smoothly from one zone to the next.
window.Kikr = window.Kikr || {};

Kikr.ZONES = [
  {
    name: "Sunny Park",
    startM: 0,
    skyTop: "#2f8fff", skyBottom: "#aee6ff",
    ground: "#5cc84a", groundDark: "#4bb03b", edge: "#86e36b", edgeGlow: 0,
    decor: "park",
  },
  {
    name: "Sunset",
    startM: 100,
    skyTop: "#5b3a9e", skyBottom: "#ff9a56",
    ground: "#4f9a3c", groundDark: "#3f842f", edge: "#79c25a", edgeGlow: 0,
    decor: "sunset",
  },
  {
    name: "Night",
    startM: 200,
    skyTop: "#070d33", skyBottom: "#26357a",
    ground: "#1f4d3a", groundDark: "#18402f", edge: "#3b8d68", edgeGlow: 0.2,
    decor: "night",
  },
  {
    name: "Neon City",
    startM: 300,
    skyTop: "#0d0222", skyBottom: "#3a0d5a",
    ground: "#2a2236", groundDark: "#221b2c", edge: "#ff3df5", edgeGlow: 1,
    decor: "city",
  },
  {
    name: "Space",
    startM: 420,
    skyTop: "#010008", skyBottom: "#160b38",
    ground: "#4a3f6b", groundDark: "#3d3459", edge: "#8a7dff", edgeGlow: 1,
    decor: "space",
  },
];

// Length (meters) of the smooth change before each new zone starts.
Kikr.ZONE_BLEND = 50;
