// SAVE DATA
// Keeps coins, owned skins, selected skin, best distance and sound setting
// in the browser (localStorage), so they stay after the page closes.
window.Kikr = window.Kikr || {};

Kikr.storage = (function () {
  const defaults = () => ({
    coins: 0,
    owned: ["kid"],
    selected: "kid",
    best: 0,
    muted: false,
  });

  function load() {
    const data = defaults();
    try {
      const raw = localStorage.getItem(Kikr.config.saveKey);
      if (raw) {
        const saved = JSON.parse(raw);
        if (typeof saved.coins === "number" && saved.coins >= 0) data.coins = Math.floor(saved.coins);
        if (Array.isArray(saved.owned)) data.owned = Array.from(new Set(["kid", ...saved.owned]));
        if (typeof saved.selected === "string") data.selected = saved.selected;
        if (typeof saved.best === "number" && saved.best >= 0) data.best = saved.best;
        data.muted = !!saved.muted;
      }
    } catch (e) {
      // Storage can be blocked (private mode). The game still works without it.
    }
    // The selected skin must be owned and must exist.
    if (!data.owned.includes(data.selected) || !Kikr.SKINS.some((s) => s.id === data.selected)) {
      data.selected = "kid";
    }
    return data;
  }

  function save(data) {
    try {
      localStorage.setItem(Kikr.config.saveKey, JSON.stringify(data));
    } catch (e) {
      /* ignore */
    }
  }

  return { load, save };
})();
