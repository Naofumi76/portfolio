// Champ de blé au vent : ciel de crépuscule en bandes, soleil bas, moulin à vent, quatre rangées d'épis qui ondulent en
// vagues, corbeaux, pollen. Ton curseur écarte les épis, et un clic lance une rafale qui traverse le champ.
import { x, w, h } from "../stage.js";
import { discSprite } from "../sprites.js";
import { PTR } from "../../core/pointer.js";
import { hash } from "../../core/utils.js";

export default function ble() {
  var sm = 0, birds = [], pollen = [], gust = null, sun = null;
  var LAY = [
    { base: 0.74, H: 40, col: "#b88a3a", al: 0.6, par: 0.05, sp: 9, ph: 0 },
    { base: 0.80, H: 60, col: "#d0a040", al: 0.75, par: 0.1, sp: 10, ph: 1.3 },
    { base: 0.88, H: 90, col: "#e0b050", al: 0.9, par: 0.2, sp: 12, ph: 2.6 },
    { base: 0.97, H: 130, col: "#f0c060", al: 0.95, par: 0.35, sp: 16, ph: 3.9 }
  ];
  var SKY = ["#2a1a4a", "#4a2a6a", "#8a3a6a", "#c8504a", "#f08a4a", "#ffc070"];
  function ridge(base, amp, f, ph, par, col, al) {
    x.fillStyle = col; x.globalAlpha = al;
    for (var q = 0; q < w + 8; q += 8) {
      var X = q + sm * par, v = Math.abs(Math.sin(X * f + ph)) * 0.5 + Math.abs(Math.sin(X * f * 2.7 + ph)) * 0.2, y = Math.round(h * (base - amp * v) / 8) * 8;
      x.fillRect(q, y, 8, h - y);
    }
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; birds = []; pollen = []; gust = null;
      sun = discSprite(Math.max(8, Math.round(h * 0.1 / 8)), 8, "#ffd890");
      var i;
      for (i = 0; i < 4; i++) birds.push({ x: Math.random() * w, y: h * (0.15 + Math.random() * 0.3), v: 40 + Math.random() * 30, ph: Math.random() * 6 });
      for (i = 0; i < 40; i++) pollen.push({ x: Math.random() * w, y: h * (0.5 + Math.random() * 0.45), ph: Math.random() * 6, v: 14 + Math.random() * 20 });
    },
    click: function (cx) { gust = { x: cx, r: 0 }; },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var k, i;
      x.clearRect(0, 0, w, h);
      for (k = 0; k < 6; k++) { x.fillStyle = SKY[k]; x.globalAlpha = 0.5; x.fillRect(0, Math.round(h * 0.55 * k / 6), w, Math.ceil(h * 0.55 / 6) + 1); }
      x.imageSmoothingEnabled = false;
      var sx = w * 0.3, sy = h * 0.56;
      x.fillStyle = "#ffb060";
      for (k = 1; k <= 4; k++) { x.globalAlpha = 0.05 + 0.01 * Math.sin(t * 0.8); x.fillRect(sx - k * 90, sy - k * 90, k * 180, k * 180); }
      x.globalAlpha = 0.92; x.drawImage(sun, Math.round(sx - sun.width / 2), Math.round(sy - sun.height / 2));
      ridge(0.66, 0.06, 0.0012, 1.4, 0.02, "#3a2050", 0.9); ridge(0.72, 0.05, 0.0019, 3.1, 0.04, "#2a1640", 0.95);
      var wx = Math.round(w * 0.74 - sm * 0.03), wy = Math.round(h * 0.7), hubY = wy - 62;       // moulin à vent sur la colline
      x.fillStyle = "#1a0e24"; x.globalAlpha = 0.97; x.fillRect(wx - 12, wy - 70, 24, 70); x.fillRect(wx - 16, wy - 78, 32, 10);
      for (k = 0; k < 4; k++) {
        var ba = t * 0.5 + k * Math.PI / 2;
        for (var s2 = 1; s2 <= 9; s2++) {
          x.fillRect(Math.round(wx + Math.cos(ba) * s2 * 8) - 2, Math.round(hubY + Math.sin(ba) * s2 * 8) - 2, 5, 5);
          if (s2 > 2) { x.globalAlpha = 0.8; x.fillRect(Math.round(wx + Math.cos(ba) * s2 * 8 - Math.sin(ba) * 6) - 2, Math.round(hubY + Math.sin(ba) * s2 * 8 + Math.cos(ba) * 6) - 2, 4, 4); x.globalAlpha = 0.97; }
        }
      }
      birds.forEach(function (b) {                                                                  // corbeaux
        b.x += b.v * dt; b.ph += dt * 7; if (b.x > w + 20) { b.x = -20; b.y = h * (0.15 + Math.random() * 0.3); }
        var fl = Math.round(Math.sin(b.ph) * 4);
        x.fillStyle = "#0a0710"; x.globalAlpha = 0.9; x.fillRect(Math.round(b.x), Math.round(b.y), 5, 3); x.fillRect(Math.round(b.x - 9), Math.round(b.y - fl), 8, 2); x.fillRect(Math.round(b.x + 6), Math.round(b.y - fl), 8, 2);
      });
      if (gust) { gust.r += 700 * dt; if (gust.r > w) gust = null; }
      LAY.forEach(function (L, li) {                                                                // épis : une vague de vent traverse le champ
        var by = Math.round(h * L.base), off = sm * L.par, i0 = Math.floor(off / L.sp);
        x.fillStyle = L.col; x.globalAlpha = L.al * 0.9; x.fillRect(0, by, w, h - by);
        x.globalAlpha = L.al;
        for (i = -1; i < Math.ceil(w / L.sp) + 2; i++) {
          var id = i + i0, X = i * L.sp - (off - i0 * L.sp) + hash(id * 1.3 + li) * L.sp * 0.8, hh = L.H * (0.8 + 0.4 * hash(id * 2.9 + li));
          var bend = Math.sin(X * 0.004 - t * 1.4 + L.ph) * L.H * 0.18 + Math.sin(X * 0.011 - t * 2.3) * L.H * 0.06 + L.H * 0.1;
          if (PTR.x >= 0 && PTR.y > by - hh - 100) { var dx = X - PTR.x; if (Math.abs(dx) < 260) bend += (dx / 120) * Math.exp(-(dx * dx) / 16200) * L.H * 0.45; }   // poussée douce : nulle sous le curseur, maximale vers 90 px, puis qui s'efface
          if (gust) { var gd = X - gust.x, gw2 = Math.abs(gd) - gust.r; bend += (gd > 0 ? 1 : -1) * Math.exp(-(gw2 * gw2) / 6400) * L.H * 0.6; }
          x.fillStyle = L.col;
          for (var j = 0; j < 5; j++) { var f = j / 5; x.fillRect(Math.round(X + bend * f * f), Math.round(by - f * hh), 3, Math.ceil(hh / 5) + 1); }
          x.fillStyle = "#fff0a0"; x.globalAlpha = L.al * 0.85; x.fillRect(Math.round(X + bend - 1), Math.round(by - hh - 8), 5, 9); x.globalAlpha = L.al;
        }
      });
      x.fillStyle = "#ffe08a";
      pollen.forEach(function (pl) {                                                                // pollen emporté par le vent
        pl.ph += dt * 2; pl.x += (pl.v + Math.sin(pl.ph) * 10) * dt; pl.y += Math.cos(pl.ph * 0.7) * 6 * dt;
        if (pl.x > w + 6) { pl.x = -6; pl.y = h * (0.5 + Math.random() * 0.45); }
        x.globalAlpha = 0.4 + 0.4 * Math.sin(pl.ph * 1.3); x.fillRect(Math.round(pl.x), Math.round(pl.y), 2, 2);
      });
      x.globalAlpha = 1;
    }
  };
}
