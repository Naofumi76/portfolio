// Grotte de cristaux : des amas de cristaux (violet, turquoise, rose, vert) qui poussent du plafond et du sol et s'allument
// à l'approche du curseur, stalactites, gouttes qui tombent dans un bassin, poussières lumineuses. Un clic envoie une
// onde de résonance qui allume les cristaux au passage.
import { x, w, h, aim } from "../stage.js";
import { PTR } from "../../core/pointer.js";
import { hash } from "../../core/utils.js";

export default function grotte() {
  var sm = 0, up = [], down = [], dust = [], burst = null;
  var HUE = [
    { dim: ["#3a2a5e", "#54408a"], lit: ["#8f5fd0", "#c9a4ff"], glow: "#b48cff" },
    { dim: ["#1d4a58", "#2f7488"], lit: ["#4fb5c8", "#a8eaf5"], glow: "#7fe0f0" },
    { dim: ["#5e2a48", "#8a3f68"], lit: ["#e0609a", "#ffb3d4"], glow: "#ff8cbc" },
    { dim: ["#1f5a46", "#2f8a68"], lit: ["#5fd0a0", "#b6f5d8"], glow: "#8cf0c8" }
  ];
  function prism(g, cx, baseY, ht, wd, lean, dir, cols) {
    for (var y = 0; y < ht; y += 6) {
      var f = y / ht, ww = f < 0.72 ? wd : Math.max(2, Math.round(wd * (1 - (f - 0.72) / 0.28))), px = Math.round(cx + lean * y), top = dir > 0 ? baseY - y - 6 : baseY + y;
      g.fillStyle = cols[0]; g.fillRect(px - Math.floor(ww / 2), top, Math.ceil(ww / 2), 6);
      g.fillStyle = cols[1]; g.fillRect(px, top, Math.floor(ww / 2), 6);
      g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(px + 2, top, 2, 6);
    }
  }
  function cluster(seed, hi, dir) {
    var wd = 170, ht = 200;
    function mk(cols) {
      var cv = document.createElement("canvas"), g, n = 3 + Math.floor(hash(seed) * 3), k;
      cv.width = wd; cv.height = ht; g = cv.getContext("2d");
      for (k = 0; k < n; k++) {
        var cx = 30 + k * ((wd - 60) / Math.max(1, n - 1)) + (hash(seed + k) - 0.5) * 14, hh = 70 + hash(seed * 1.7 + k) * 110;
        prism(g, cx, dir > 0 ? ht - 2 : 2, hh, 14 + Math.round(hash(seed * 2.3 + k) * 12), (hash(seed * 3.1 + k) - 0.5) * 0.7, dir, cols);
      }
      return cv;
    }
    return { dim: mk(HUE[hi].dim), lit: mk(HUE[hi].lit), hi: hi, w: wd, h: ht, g: 0, ph: hash(seed) * 6 };
  }
  function rock(par, slot, col, al, hMax, fromTop) {
    x.fillStyle = col; x.globalAlpha = al;
    var off = sm * par;
    for (var q = 0; q < w + 8; q += 8) {
      var X = q + off, s2 = Math.floor(X / slot), u = (X - s2 * slot) / slot, L = h * (0.04 + hMax * Math.pow(hash(s2 * 1.3 + par * 9), 1.6)), len = Math.round(L * (1 - Math.abs(2 * u - 1)));
      if (fromTop) x.fillRect(q, 0, 8, len + 8); else x.fillRect(q, h - len - 8, 8, len + 8);
    }
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; up = []; down = []; dust = []; burst = null;
      var i, W = w * 1.6;
      for (i = 0; i < 8; i++) up.push({ c: cluster(i * 11.3 + 1, i % 4, 1), x: (i + 0.5) * W / 8 + (hash(i * 4.1) - 0.5) * 120 });
      for (i = 0; i < 6; i++) down.push({ c: cluster(i * 7.7 + 50, (i + 1) % 4, -1), x: (i + 0.5) * W / 6 + (hash(i * 5.3) - 0.5) * 120 });
      for (i = 0; i < 40; i++) dust.push({ x: Math.random() * w, y: Math.random() * h, ph: Math.random() * 6, c: HUE[i % 4].glow, v: 6 + Math.random() * 10 });
    },
    click: function (cx, cy) { burst = { x: cx, y: cy, r: 0 }; },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var a = aim(t), W = w * 1.6, floorY = Math.round(h * 0.935), i, k;
      x.clearRect(0, 0, w, h);
      x.fillStyle = "#140a28"; x.globalAlpha = 0.5; x.fillRect(0, 0, w, h);
      var gr = x.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.6);
      gr.addColorStop(0, "rgba(120,80,200,0.12)"); gr.addColorStop(1, "rgba(120,80,200,0)");
      x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = "#cfe8ff";
      for (k = 0; k < 2; k++) { var bx = w * (0.25 + 0.45 * k) + Math.sin(t * 0.1 + k) * 20; for (var yy = 0; yy < h * 0.85; yy += 14) { x.globalAlpha = 0.03; x.fillRect(Math.round(bx + yy * 0.25), yy, 60, 14); } }   // rayons de lumière
      rock(0.05, 90, "#17102a", 0.8, 0.28, true); rock(0.08, 80, "#17102a", 0.8, 0.12, false);
      if (burst) { burst.r += 700 * dt; if (burst.r > Math.max(w, h) * 1.4) burst = null; }
      function drawCl(list, par, baseY, dirUp) {
        list.forEach(function (o) {
          var X = ((o.x - sm * par) % W + W) % W - 0.3 * w;
          if (X < -200 || X > w + 200) return;
          var cx = X + o.c.w / 2, cy = dirUp ? baseY - o.c.h * 0.5 : baseY + o.c.h * 0.5, d = Math.hypot(a.x - cx, a.y - cy), tg = Math.max(0, 1 - d / 280);
          if (burst && Math.abs(Math.hypot(cx - burst.x, cy - burst.y) - burst.r) < 70) o.c.g = 1;
          o.c.g += (tg - o.c.g) * (dt ? 1 - Math.exp(-dt * 6) : 1);
          var lit = Math.min(1, o.c.g + 0.12 + 0.1 * Math.sin(t * 1.3 + o.c.ph)), by = dirUp ? baseY - o.c.h : baseY;
          x.globalAlpha = 0.95; x.drawImage(o.c.dim, Math.round(X), Math.round(by));
          x.globalAlpha = lit; x.drawImage(o.c.lit, Math.round(X), Math.round(by));
          x.fillStyle = HUE[o.c.hi].glow;
          for (var kk = 1; kk <= 3; kk++) { x.globalAlpha = 0.04 * lit; x.fillRect(Math.round(cx - kk * 40), Math.round(cy - kk * 40), kk * 80, kk * 80); }
        });
      }
      x.imageSmoothingEnabled = false;
      drawCl(down, 0.15, 0, false);
      drawCl(up, 0.25, Math.round(h * 0.95), true);
      rock(0.14, 56, "#0d081b", 0.95, 0.22, true); rock(0.2, 70, "#0b0716", 0.95, 0.1, false);
      x.fillStyle = "#2a4a80"; x.globalAlpha = 0.4; x.fillRect(0, floorY, w, h - floorY);            // bassin
      x.fillStyle = "#9fc8ff";
      for (k = 0; k < 5; k++) for (var q = 0; q < w; q += 110) { x.globalAlpha = 0.07; x.fillRect(Math.round(q + (k * 31 + t * (6 + k * 3)) % 110), floorY + 6 + k * 9, 36, 2); }
      var off = sm * 0.14, slot = 56;
      for (var s2 = Math.floor(off / slot); s2 <= Math.floor((off + w) / slot); s2++) {              // gouttes qui tombent des stalactites dans le bassin
        if (hash(s2 * 7.7) >= 0.4) continue;
        var dx = Math.round(s2 * slot + slot / 2 - off), tip = h * (0.04 + 0.22 * Math.pow(hash(s2 * 1.3 + 0.14 * 9), 1.6)) + 8;
        var ph = (t + hash(s2 * 3) * 10) % 3.2, D = floorY - tip, land = Math.sqrt(2 * D / 900);
        if (ph < land) { x.fillStyle = "#9fe0ff"; x.globalAlpha = 0.85; x.fillRect(dx, Math.round(tip + 450 * ph * ph), 2, 6); }
        else { var rt = ph - land; if (rt < 1) { x.fillStyle = "#cfe8ff"; x.globalAlpha = 0.5 * (1 - rt); for (var an = 0; an < 6.283; an += 0.5) x.fillRect(Math.round(dx + Math.cos(an) * rt * 36), Math.round(floorY + 4 + Math.sin(an) * rt * 8), 2, 2); } }
      }
      dust.forEach(function (m) {                                                                   // poussières lumineuses
        m.ph += dt; m.y -= m.v * dt; m.x += Math.sin(m.ph) * 8 * dt;
        if (PTR.x >= 0) { var mx = m.x - PTR.x, my = m.y - PTR.y, d2 = mx * mx + my * my; if (d2 < 10000 && d2 > 1) { var dd = Math.sqrt(d2); m.x += mx / dd * 40 * dt; m.y += my / dd * 40 * dt; } }
        if (m.y < -4) { m.y = h + 4; m.x = Math.random() * w; }
        x.fillStyle = m.c; x.globalAlpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(m.ph * 2)); x.fillRect(Math.round(m.x), Math.round(m.y), 3, 3);
      });
      if (burst) { x.fillStyle = "#c9a4ff"; x.globalAlpha = 0.25; for (var ab = 0; ab < 6.283; ab += 0.05) x.fillRect(Math.round(burst.x + Math.cos(ab) * burst.r), Math.round(burst.y + Math.sin(ab) * burst.r), 3, 3); }
      x.globalAlpha = 1;
    }
  };
}
