// Jardin zen : du sable ratissé vu de dessus. Les sillons font des cercles autour des rochers et de la lanterne de pierre,
// des lignes ailleurs. Ton curseur est un râteau : il laisse derrière lui des sillons parallèles à son déplacement, qui
// s'estompent peu à peu (rien ne se passe s'il ne bouge pas). Quelques bambous se balancent, des feuilles d'érable tombent.
import { x, w, h } from "../stage.js";
import { PTR } from "../../core/pointer.js";
import { hash } from "../../core/utils.js";

export default function zen() {
  var C = 14, cols = 0, rows = 0, dist = null, rockImg = null, leaves = [], bamboo = [], rake = null, rdir = null, last = null, lamp = null;
  var ROCKS = [[0.16, 0.3, 6], [0.76, 0.58, 8], [0.46, 0.8, 5], [0.9, 0.18, 3], [0.3, 0.62, 2.5], [0.62, 0.36, 2.6]];   // le dernier est la lanterne
  return {
    init: function () {
      cols = Math.ceil(w / C); rows = Math.ceil(h / C);
      var scale = Math.max(0.7, Math.min(1.4, Math.min(w, h) / 900)), i, j;
      var rk = ROCKS.map(function (r) { return [r[0] * cols, r[1] * rows, r[2] * scale]; });
      dist = new Float32Array(cols * rows);
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
        var dm = 1e9;
        [0, 1, 2, 5].forEach(function (kk) { var dx = i - rk[kk][0], dy = (j - rk[kk][1]) * 1.1; dm = Math.min(dm, Math.sqrt(dx * dx + dy * dy) - rk[kk][2]); });
        dist[j * cols + i] = dm;
      }
      rockImg = document.createElement("canvas"); rockImg.width = cols * C; rockImg.height = rows * C;
      var g = rockImg.getContext("2d");
      rk.forEach(function (r, ri) {                                          // rochers : ombre portée, lumière en haut à gauche, mousse
        if (ri === 5) return;
        var R = r[2];
        for (j = Math.floor(r[1] - R - 3); j <= Math.ceil(r[1] + R + 3); j++) for (i = Math.floor(r[0] - R - 3); i <= Math.ceil(r[0] + R + 3); i++) {
          var dx2 = i - r[0], dy2 = (j - r[1]) * 1.1, d = Math.sqrt(dx2 * dx2 + dy2 * dy2), jit = 0.85 + 0.3 * hash(i * 1.7 + j * 2.9 + ri);
          var sdx = i - r[0] - 1.5, sdy = (j - r[1] - 1.5) * 1.1;
          if (Math.sqrt(sdx * sdx + sdy * sdy) <= R * jit && d > R * jit) { g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(i * C, j * C, C - 1, C - 1); }
          if (d <= R * jit) {
            var lt = (-dx2 - dy2) / (R * 2), col = lt > 0.25 ? "#76748a" : lt > -0.1 ? "#5a586d" : lt > -0.4 ? "#46445a" : "#34323f";
            if (dy2 < 0 && hash(i * 5.3 + j * 7.1 + ri) < 0.22) col = "#4f7a5a";
            g.fillStyle = col; g.fillRect(i * C, j * C, C - 1, C - 1);
          }
        }
      });
      var q = C, lx = Math.round(rk[5][0] * C), ly = Math.round(rk[5][1] * C + 4 * q);            // lanterne de pierre (tōrō)
      function blk(col, bx, by, bw, bh) { g.fillStyle = col; g.fillRect(Math.round(bx), Math.round(by), Math.round(bw), Math.round(bh)); }
      blk("rgba(0,0,0,0.28)", lx - 2 * q, ly - q + Math.round(q * 0.4), 6 * q, q);
      blk("#46445a", lx - 3 * q, ly - q, 6 * q, q); blk("#5a586d", lx - 3 * q, ly - q, 3 * q, q);                       // socle
      blk("#5a586d", lx - q, ly - 3 * q, 2 * q, 2 * q); blk("#76748a", lx - q, ly - 3 * q, q, 2 * q);                   // pied
      blk("#46445a", lx - 2 * q, ly - 4 * q, 4 * q, q); blk("#5a586d", lx - 2 * q, ly - 4 * q, 2 * q, q);               // plateau
      blk("#5a586d", lx - 1.5 * q, ly - 6 * q, 3 * q, 2 * q); blk("#76748a", lx - 1.5 * q, ly - 6 * q, 1.5 * q, 2 * q); // chambre de la flamme
      blk("#f0a45d", lx - 0.5 * q, ly - 5.6 * q, q, 1.2 * q);                                                           // fenêtre allumée
      blk("#34323f", lx - 3 * q, ly - 7 * q, 6 * q, q); blk("#46445a", lx - 3 * q, ly - 7 * q, 3 * q, q);               // toit en trois niveaux
      blk("#34323f", lx - 2 * q, ly - 8 * q, 4 * q, q); blk("#46445a", lx - 2 * q, ly - 8 * q, 2 * q, q);
      blk("#34323f", lx - q, ly - 9 * q, 2 * q, q); blk("#5a586d", lx - 0.5 * q, ly - 10 * q, q, q);
      lamp = { x: lx, y: Math.round(ly - 5 * q) };
      rake = new Float32Array(cols * rows); rdir = new Uint8Array(cols * rows); last = null;
      bamboo = [];
      [[0.035, 0], [0.06, 1], [0.085, 2], [0.955, 3], [0.975, 4]].forEach(function (b, bi) {           // bambous dans les coins du bas
        bamboo.push({ x: b[0] * w, hgt: h * (0.35 + 0.25 * hash(bi * 3.7)), wd: 14 + Math.round(hash(bi * 5.1) * 6), ph: bi * 1.7 });
      });
      leaves = [];
      for (i = 0; i < 14; i++) leaves.push({ x: Math.random() * w, y: Math.random() * h, vy: 12 + Math.random() * 16, ph: Math.random() * 6, c: ["#d9454b", "#e8742c", "#f0a45d"][i % 3] });
    },
    draw: function (t, dt) {
      var i, j, k;
      x.clearRect(0, 0, w, h);
      x.fillStyle = "#b9a98a"; x.globalAlpha = 0.07; x.fillRect(0, 0, w, h);
      var kd = Math.exp(-dt * 0.18);                                                                // les sillons du râteau s'estompent lentement
      for (k = 0; k < rake.length; k++) rake[k] *= kd;
      if (PTR.x >= 0) {                                                                             // le curseur ne trace que lorsqu'il bouge
        var px = PTR.x / C, py = PTR.y / C;
        if (last) {
          var mx = px - last.x, my = py - last.y, md = Math.hypot(mx, my);
          if (md > 0.05) {
            var st = Math.ceil(md / 0.5), dir = Math.abs(mx) >= Math.abs(my) ? 0 : 1;
            for (var s2 = 0; s2 <= st; s2++) {
              var cx2 = last.x + mx * s2 / st, cy2 = last.y + my * s2 / st;
              for (j = Math.floor(cy2 - 2); j <= Math.ceil(cy2 + 2); j++) for (i = Math.floor(cx2 - 2); i <= Math.ceil(cx2 + 2); i++) {
                if (i < 0 || j < 0 || i >= cols || j >= rows || (i - cx2) * (i - cx2) + (j - cy2) * (j - cy2) > 5) continue;
                rake[j * cols + i] = 1; rdir[j * cols + i] = dir;
              }
            }
          }
        }
        last = { x: px, y: py };
      } else last = null;
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
        k = j * cols + i;
        var d = dist[k];
        if (d < 0) continue;
        var rk2 = rake[k], baseLine = d < 14 ? ((Math.floor(d) % 3) + 3) % 3 === 0 : j % 3 === 0;
        if (baseLine) {
          x.globalAlpha = 0.2 * (1 - rk2); x.fillStyle = "#e6dcc0"; x.fillRect(i * C, j * C, C, 6);
          x.globalAlpha = 0.16 * (1 - rk2); x.fillStyle = "#000"; x.fillRect(i * C, j * C + 6, C, 6);
        }
        if (rk2 > 0.04) {                                                                           // sillons frais : parallèles au déplacement du râteau
          if (rdir[k] === 0 && j % 2 === 0) { x.globalAlpha = 0.3 * rk2; x.fillStyle = "#e6dcc0"; x.fillRect(i * C, j * C, C, 6); x.globalAlpha = 0.2 * rk2; x.fillStyle = "#000"; x.fillRect(i * C, j * C + 6, C, 6); }
          else if (rdir[k] === 1 && i % 2 === 0) { x.globalAlpha = 0.3 * rk2; x.fillStyle = "#e6dcc0"; x.fillRect(i * C, j * C, 6, C); x.globalAlpha = 0.2 * rk2; x.fillStyle = "#000"; x.fillRect(i * C + 6, j * C, 6, C); }
        }
      }
      x.imageSmoothingEnabled = false; x.globalAlpha = 1; x.drawImage(rockImg, 0, 0);
      x.fillStyle = "#ffb060";                                                                      // la flamme de la lanterne vacille
      var fk = 0.8 + 0.2 * Math.sin(t * 6) + 0.1 * Math.sin(t * 13);
      for (k = 1; k <= 3; k++) { x.globalAlpha = 0.05 * fk; x.fillRect(lamp.x - k * 18, lamp.y - k * 18, k * 36, k * 36); }
      bamboo.forEach(function (b) {                                                                 // bambous : tiges à nœuds, légère oscillation, feuilles
        var n = Math.ceil(b.hgt / 56), baseY = h + 10;
        for (var m = 0; m < n; m++) {
          var f = m / n, off = Math.round(Math.sin(t * 0.8 + b.ph) * 10 * f * f), sx = Math.round(b.x + off), sy2 = Math.round(baseY - (m + 1) * 56);
          x.fillStyle = "#3f7a4a"; x.globalAlpha = 0.92; x.fillRect(sx, sy2, b.wd, 56);
          x.fillStyle = "#6ab47a"; x.globalAlpha = 0.7; x.fillRect(sx, sy2, 4, 56);
          x.fillStyle = "#2f5f3a"; x.globalAlpha = 0.95; x.fillRect(sx - 2, sy2 + 52, b.wd + 4, 5);
        }
        var topx = Math.round(b.x + Math.sin(t * 0.8 + b.ph) * 10), topy = Math.round(baseY - n * 56);
        x.fillStyle = "#4f9a5a"; x.globalAlpha = 0.9;
        for (var lf = 0; lf < 5; lf++) {
          var dir2 = lf % 2 ? 1 : -1, ly2 = topy + 10 + lf * 16;
          for (var sg = 1; sg <= 6; sg++) x.fillRect(topx + b.wd / 2 + dir2 * sg * 7, Math.round(ly2 + sg * sg * 0.5 + Math.sin(t * 1.2 + b.ph + lf) * sg * 0.4), 7, 4);
        }
      });
      leaves.forEach(function (l) {
        l.ph += dt * 1.4; l.y += l.vy * dt; l.x += (6 + Math.sin(l.ph) * 14) * dt;
        if (l.y > h + 10) { l.y = -10; l.x = Math.random() * w; } if (l.x > w + 10) l.x = -10;
        var sz = Math.floor(l.ph) % 2 ? 6 : 4;
        x.fillStyle = l.c; x.globalAlpha = 0.85; x.fillRect(Math.round(l.x), Math.round(l.y), sz, 10 - sz); x.fillRect(Math.round(l.x) + 1, Math.round(l.y) - 2, sz - 2, 2);
      });
      x.globalAlpha = 1;
    }
  };
}
