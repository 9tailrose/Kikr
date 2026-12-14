// HTML USER INTERFACE: top bar (HUD), hint text, result panel, shop.
window.Kikr = window.Kikr || {};

Kikr.UI = class {
  // handlers: { onAgain, onBuy(skin), onSelect(skin), onShopOpen, onShopClose, onMute }
  constructor(handlers) {
    this.h = handlers;
    const $ = (id) => document.getElementById(id);
    this.el = {
      coins: $("coins"), best: $("best"), distance: $("distance"), hint: $("hint"),
      coinsPill: $("coins-pill"), mute: $("mute-btn"),
      result: $("result"), resultDist: $("result-distance"), resultCoins: $("result-coins-num"),
      badge: $("record-badge"),
      shop: $("shop"), grid: $("shop-grid"), shopCoins: $("shop-coins"),
    };
    $("again-btn").addEventListener("click", () => this.h.onAgain());
    $("shop-btn").addEventListener("click", () => this.openShop());
    $("result-shop-btn").addEventListener("click", () => this.openShop());
    $("shop-close").addEventListener("click", () => this.closeShop());
    this.el.mute.addEventListener("click", () => this.h.onMute());
    this.previews = [];
  }

  static fmt(m) {
    return m.toFixed(1) + " m";
  }

  setCoins(n, pop) {
    this.el.coins.textContent = n;
    this.el.shopCoins.textContent = n;
    if (pop) {
      this.el.coinsPill.classList.remove("pop");
      void this.el.coinsPill.offsetWidth; // restart the CSS animation
      this.el.coinsPill.classList.add("pop");
    }
  }
  setBest(m) { this.el.best.textContent = "Best: " + Kikr.UI.fmt(m); }
  setDistance(m) { this.el.distance.textContent = Kikr.UI.fmt(m); }
  setMuted(m) { this.el.mute.textContent = m ? "🔇" : "🔊"; }

  hint(text) {
    this.el.hint.textContent = text || "";
    this.el.hint.classList.toggle("hidden", !text);
  }

  showResult(distance, coins, isRecord) {
    this.el.resultDist.textContent = Kikr.UI.fmt(distance);
    this.el.resultCoins.textContent = coins;
    this.el.badge.classList.toggle("hidden", !isRecord);
    this.el.result.classList.remove("hidden");
  }
  hideResult() { this.el.result.classList.add("hidden"); }
  resultVisible() { return !this.el.result.classList.contains("hidden"); }

  // ---------- Shop ----------
  shopOpen() { return !this.el.shop.classList.contains("hidden"); }

  openShop() {
    this.el.shop.classList.remove("hidden");
    this.buildShop();
    if (this.h.onShopOpen) this.h.onShopOpen();
  }

  closeShop() {
    this.el.shop.classList.add("hidden");
    if (this.h.onShopClose) this.h.onShopClose();
  }

  // Build one card for each skin in Kikr.SKINS.
  buildShop() {
    const save = this.h.getSave();
    const grid = this.el.grid;
    grid.innerHTML = "";
    this.previews = [];
    for (const skin of Kikr.SKINS) {
      const owned = save.owned.includes(skin.id);
      const selected = save.selected === skin.id;
      const card = document.createElement("div");
      card.className = "skin-card" + (skin.rare ? " rare" : "") + (selected ? " selected" : "");
      if (skin.rare) card.style.setProperty("--glow", skin.glow);

      const cv = document.createElement("canvas");
      cv.className = "skin-preview";
      card.appendChild(cv);
      this.previews.push({ cv, skin });

      const name = document.createElement("div");
      name.className = "skin-name";
      name.textContent = skin.name + (skin.rare ? " ★" : "");
      card.appendChild(name);

      const btn = document.createElement("button");
      btn.className = "btn btn-small";
      if (selected) {
        btn.textContent = "Selected";
        btn.disabled = true;
      } else if (owned) {
        btn.textContent = "Select";
        btn.addEventListener("click", () => { this.h.onSelect(skin); this.buildShop(); });
      } else {
        btn.innerHTML = '<span class="coin-icon"></span> ' + skin.price;
        if (save.coins < skin.price) btn.classList.add("too-expensive");
        btn.addEventListener("click", () => {
          if (this.h.onBuy(skin)) this.buildShop();
          else {
            card.classList.remove("shake");
            void card.offsetWidth;
            card.classList.add("shake");
          }
        });
      }
      card.appendChild(btn);
      grid.appendChild(card);
    }
    this.drawPreviews(0);
  }

  // Called every frame while the shop is open (for the glow animation).
  drawPreviews(time) {
    const dpr = window.devicePixelRatio || 1;
    for (const { cv, skin } of this.previews) {
      const w = cv.clientWidth || 100, h = cv.clientHeight || 120;
      if (cv.width !== Math.round(w * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      const ctx = cv.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      Kikr.drawCharacter(ctx, skin, w / 2, h * 0.92, h * 0.78, { name: "idle" }, time);
    }
  }
};
