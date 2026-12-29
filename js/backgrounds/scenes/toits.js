// Toits de ville : skyline de nuit (fenêtres allumées, télés bleues), grande lune, fumée de cheminée, lampadaire avec
// ses papillons de nuit, et un chat assis sur le faîte du toit qui suit ton curseur des yeux. Un clic le fait miauler.
import { x, w, h } from "../stage.js";
import { discSprite } from "../sprites.js";
import { PTR } from "../../core/pointer.js";
import { hash } from "../../core/utils.js";

export default function toits() {
  var sm = 0, stars = [], layers = [], moon = null, halos = [], smoke = [], moths = [], meow = 0, shoot = null, nextS = 6;
  function gen(seed, n, wmin, wmax, hmin, hmax) {
    var arr = [], pos = 0;
    for (var i = 0; i < n; i++) {
      var bw = Math.round(wmin + hash(seed + i) * (wmax - wmin)), bh = Math.round(hmin + hash(seed + 100 + i) * (hmax - hmin));
      arr.push({ x: pos, w: bw, h: bh, id: seed + i }); pos += bw + Math.round(hash(seed + 200 + i) * 10);
    }
    return { b: arr, total: pos };
  }
  // Texture de fenêtres (8 colonnes sur 40 lignes) qu'on répète sur tout l'immeuble. Trois textures par couche :
  // 0 = fenêtres fixes (allumées en ambre, éteintes en bleu sombre), 1 = fenêtres qui s'allument et s'éteignent, 2 = télés bleues qui scintillent.
  function tex(seed, lit, mode) {
    var cv = document.createElement("canvas"), g, i, j;
    cv.width = 80; cv.height = 560; g = cv.getContext("2d");
    for (j = 0; j < 40; j++) for (i = 0; i < 8; i++) {
      var ph = hash(seed + i * 7 + j * 13), on = ph > 1 - lit, tv = ph > 0.93, bl = hash(seed * 3 + i * 5 + j * 11) < 0.2;
      if (mode === 0) { g.fillStyle = on && !tv && !bl ? "#f0a45d" : "#2a3256"; g.globalAlpha = on && !tv && !bl ? 0.55 : 0.4; g.fillRect(i * 10, j * 14, 5, 7); }
      else if (mode === 1) { if (on && !tv && bl) { g.fillStyle = "#f0a45d"; g.globalAlpha = 0.6; g.fillRect(i * 10, j * 14, 5, 7); } }
      else if (on && tv) { g.fillStyle = "#7fb0ff"; g.globalAlpha = 0.8; g.fillRect(i * 10, j * 14, 5, 7); }
    }
    return cv;
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; smoke = []; moths = []; meow = 0; shoot = null; nextS = 6; stars = [];
      var i, n = Math.ceil(w / 55) + 24;
      layers = [
        Object.assign(gen(3, n, 50, 110, h * 0.12, h * 0.34), { k: 0.03, col: "#1b2040", a: 0.9, lit: 0.3 }),
        Object.assign(gen(300, n, 50, 100, h * 0.09, h * 0.27), { k: 0.07, col: "#161a2e", a: 0.93, lit: 0.45 }),
        Object.assign(gen(700, n, 55, 95, h * 0.06, h * 0.2), { k: 0.12, col: "#10131f", a: 0.96, lit: 0.6 })
      ];
      layers.forEach(function (L, li) { var sd = 17 + li * 31; L.pat = [x.createPattern(tex(sd, L.lit, 0), "repeat"), x.createPattern(tex(sd, L.lit, 1), "repeat"), x.createPattern(tex(sd, L.lit, 2), "repeat")]; });
      var R = Math.max(5, Math.round(Math.min(w, h) * 0.07 / 8));
      moon = discSprite(R, 8, "#e6ecff");
      var g = moon.getContext("2d"); g.fillStyle = "#aab4d8";
      [[-2, -1], [1, 2], [2, -2], [-1, 3], [-3, 1]].forEach(function (c) { if (Math.abs(c[0]) < R - 1 && Math.abs(c[1]) < R - 1) g.fillRect((c[0] + R) * 8, (c[1] + R) * 8, 7, 7); });
      halos = [discSprite(R + 3, 8, "#cfd8ff"), discSprite(R + 1, 8, "#cfd8ff")];
      for (i = 0; i < 70; i++) stars.push({ x: hash(i * 2.9), y: hash(i * 4.3) * 0.55, ph: i * 1.7 });
      for (i = 0; i < 4; i++) moths.push({ a: Math.random() * 6.283, r: 14 + Math.random() * 26, sp: 2 + Math.random() * 2, ph: Math.random() * 6 });
    },
    click: function () { meow = 1.3; },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var i, k, u = Math.max(5, Math.round(h * 0.01)), base = Math.round(h * 0.82);
      x.clearRect(0, 0, w, h);
      x.fillStyle = "#cfe0ff";
      stars.forEach(function (st) { x.globalAlpha = 0.1 + 0.25 * (0.5 + 0.5 * Math.sin(t * 1.3 + st.ph)); x.fillRect(Math.round(st.x * w), Math.round(st.y * h), 2, 2); });
      nextS -= dt;
      if (nextS <= 0 && !shoot) { nextS = 6 + Math.random() * 8; shoot = { x: Math.random() * w * 0.6, y: Math.random() * h * 0.25, life: 1 }; }
      if (shoot) { shoot.x += 520 * dt; shoot.y += 240 * dt; shoot.life -= dt * 1.1; for (i = 0; i < 10; i++) { x.globalAlpha = Math.max(0, shoot.life) * (1 - i / 10) * 0.8; x.fillRect(Math.round(shoot.x - i * 10), Math.round(shoot.y - i * 5), 3, 3); } if (shoot.life <= 0) shoot = null; }
      var mx = w * 0.78, my = h * 0.2;
      x.imageSmoothingEnabled = false;
      x.globalAlpha = 0.07; x.drawImage(halos[0], Math.round(mx - halos[0].width / 2), Math.round(my - halos[0].height / 2));
      x.globalAlpha = 0.12; x.drawImage(halos[1], Math.round(mx - halos[1].width / 2), Math.round(my - halos[1].height / 2));
      x.globalAlpha = 0.95; x.drawImage(moon, Math.round(mx - moon.width / 2), Math.round(my - moon.height / 2));
      x.fillStyle = "#0b0e1a";                                                                       // nuages qui passent devant la lune
      for (k = 0; k < 2; k++) { var cxp = ((t * (10 + k * 6) + k * w * 0.5) % (w + 400)) - 200; x.globalAlpha = 0.5; x.fillRect(Math.round(cxp), Math.round(my - 30 + k * 40), 220, 10); x.fillRect(Math.round(cxp + 40), Math.round(my - 40 + k * 40), 120, 10); }
      layers.forEach(function (L, li) {                                                              // deux couches de ville
        var off = sm * L.k;
        L.b.forEach(function (b) {
          var px = ((b.x - off) % L.total + L.total) % L.total;
          for (var rep2 = 0; rep2 < 2; rep2++) {
            var X = Math.round(px - rep2 * L.total);
            if (X > w || X + b.w < 0) continue;
            var top = base - b.h;
            x.fillStyle = L.col; x.globalAlpha = L.a; x.fillRect(X, top, b.w, h - top);
            var cs = Math.floor((b.w - 8) / 10), hoff = Math.floor(hash(b.id * 5.1) * 8), voff = Math.floor(hash(b.id * 7.3) * 40), wpx = cs * 10 - 5, hpx = h - top - 12;
            if (cs > 0 && hpx > 0) {                                                                    // fenêtres sur toute la hauteur, jusqu'au bas de l'écran
              x.save(); x.translate(X + 5 - hoff * 10, top + 7 - voff * 14);
              x.globalAlpha = 1; x.fillStyle = L.pat[0]; x.fillRect(hoff * 10, voff * 14, wpx, hpx);
              x.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.4 + b.id * 1.7); x.fillStyle = L.pat[1]; x.fillRect(hoff * 10, voff * 14, wpx, hpx);
              x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 9 + b.id * 3.1); x.fillStyle = L.pat[2]; x.fillRect(hoff * 10, voff * 14, wpx, hpx);
              x.restore();
            }
          }
        });
      });
      var peakX = Math.round(w * 0.3 - sm * 0.05), ridgeY = Math.round(h * 0.8);                     // le toit du premier plan
      function roofY(q) { return ridgeY + Math.abs(q - peakX) * 0.32; }
      for (var q = 0; q < w + 8; q += 8) {
        var ry2 = Math.round(roofY(q) / 8) * 8;
        x.fillStyle = "#0a0c14"; x.globalAlpha = 0.98; x.fillRect(q, ry2, 8, h - ry2);
        x.fillStyle = "#2a3050"; x.globalAlpha = 0.5; x.fillRect(q, ry2, 8, 3);
      }
      var chx = peakX + 260, chy = Math.round(roofY(chx));                                           // cheminée et sa fumée
      x.fillStyle = "#0a0c14"; x.globalAlpha = 0.98; x.fillRect(chx, chy - 60, 36, 70); x.fillRect(chx - 4, chy - 66, 44, 8);
      if (Math.random() < dt * 5) smoke.push({ x: chx + 18, y: chy - 70, life: 0 });
      smoke = smoke.filter(function (sp) {
        sp.life += dt * 0.22; sp.y -= 26 * dt; sp.x += (10 + 8 * Math.sin(sp.life * 6)) * dt; if (sp.life >= 1) return false;
        var sz = Math.round(8 + sp.life * 30); x.fillStyle = "#8a90a8"; x.globalAlpha = 0.25 * (1 - sp.life); x.fillRect(Math.round(sp.x), Math.round(sp.y), sz, sz); return true;
      });
      var lx = peakX - 300, ly = Math.round(roofY(lx));                                              // lampadaire et papillons de nuit
      x.fillStyle = "#0a0c14"; x.globalAlpha = 0.98; x.fillRect(lx, ly - 80, 5, 84); x.fillRect(lx - 14, ly - 88, 33, 8);
      x.fillStyle = "#ffd890";
      for (k = 1; k <= 3; k++) { x.globalAlpha = 0.06 * (0.9 + 0.1 * Math.sin(t * 7)); x.fillRect(lx + 2 - k * 30, ly - 84 - k * 30, k * 60, k * 60); }
      x.globalAlpha = 0.95; x.fillRect(lx - 8, ly - 82, 21, 5);
      moths.forEach(function (m) {
        m.a += m.sp * dt; var rr = m.r + Math.sin(t * 3 + m.ph) * 8, fl = Math.round(Math.sin(t * 25 + m.ph) * 2);
        x.fillStyle = "#ffe9b0"; x.globalAlpha = 0.85; x.fillRect(Math.round(lx + 2 + Math.cos(m.a) * rr), Math.round(ly - 80 + Math.sin(m.a * 1.3) * rr * 0.6), 4, 2 + fl);
      });
      var cx = peakX, cy = ridgeY + 3;                                                               // le chat
      var look = PTR.x >= 0 ? Math.max(-1, Math.min(1, (PTR.x - cx) / 300)) : Math.sin(t * 0.3) * 0.6, lookY = PTR.x >= 0 ? Math.max(-1, Math.min(1, (PTR.y - (cy - 9 * u)) / 300)) : 0;
      var closed = (t % 4.3) < 0.14, twitch = meow > 0 || (t % 6) < 0.25, hs = Math.round(look * 0.6 * u);
      x.fillStyle = "#05060b"; x.globalAlpha = 1;
      for (i = 0; i < 7; i++) x.fillRect(Math.round(cx + 4 * u + i * u * 0.8 + Math.sin(t * 1.5 + i * 0.5) * u * 0.8), Math.round(cy - i * u * 0.9), u, u);   // queue
      x.fillRect(cx - 4 * u, cy - 6 * u, 8 * u, 6 * u);
      x.fillRect(cx - 3 * u + hs, cy - 11 * u, 6 * u, 5 * u);
      x.fillRect(cx - 3 * u + hs, cy - 13 * u - (twitch ? 3 : 0), 2 * u, 2 * u); x.fillRect(cx + u + hs, cy - 13 * u, 2 * u, 2 * u);
      x.fillStyle = "#2a3050"; x.globalAlpha = 0.7; x.fillRect(cx + 4 * u - 2, cy - 6 * u, 2, 6 * u); x.fillRect(cx + 3 * u + hs - 2, cy - 11 * u, 2, 5 * u);
      var ex1 = cx - 2 * u + hs, ex2 = cx + Math.round(0.5 * u) + hs, ey = cy - 9 * u;
      if (closed) { x.fillStyle = "#ffd060"; x.globalAlpha = 0.9; x.fillRect(ex1, ey + Math.round(0.5 * u), Math.round(1.4 * u), 2); x.fillRect(ex2, ey + Math.round(0.5 * u), Math.round(1.4 * u), 2); }
      else {
        x.fillStyle = "#ffd060"; x.globalAlpha = 0.12; x.fillRect(ex1 - 4, ey - 4, Math.round(1.4 * u) + 8, Math.round(1.2 * u) + 8); x.fillRect(ex2 - 4, ey - 4, Math.round(1.4 * u) + 8, Math.round(1.2 * u) + 8);
        x.globalAlpha = 0.95; x.fillRect(ex1, ey, Math.round(1.4 * u), Math.round(1.2 * u)); x.fillRect(ex2, ey, Math.round(1.4 * u), Math.round(1.2 * u));
        x.fillStyle = "#05060b"; x.fillRect(Math.round(ex1 + 0.5 * u + look * 0.35 * u), Math.round(ey + lookY * 0.2 * u), Math.max(2, Math.round(0.4 * u)), Math.round(1.2 * u)); x.fillRect(Math.round(ex2 + 0.5 * u + look * 0.35 * u), Math.round(ey + lookY * 0.2 * u), Math.max(2, Math.round(0.4 * u)), Math.round(1.2 * u));
      }
      if (meow > 0) {
        meow -= dt; x.font = "18px 'Pixelify Sans', monospace";
        x.fillStyle = "#e9e3d3"; x.globalAlpha = 0.92; x.fillRect(cx + 3 * u, cy - 19 * u, 76, 30); x.fillRect(cx + 3 * u + 6, cy - 19 * u + 30, 8, 6);
        x.fillStyle = "#1a1424"; x.fillText("miaou", cx + 3 * u + 8, cy - 19 * u + 21);
      }
      x.globalAlpha = 1;
    }
  };
}
