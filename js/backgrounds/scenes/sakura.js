// Sakura : deux grands cerisiers dont une branche entre par chaque coin du haut, avec une grosse couronne
// ombrée (pêche en haut, rose au milieu, violet dessous). Les couronnes ondulent dans le vent, et les pétales
// tombent de leur dessous. Ils sont en arrière-plan : on voit surtout ce qui dépasse dans les marges.
import { x, w, h, winRects } from "../stage.js";
import { PTR } from "../../core/pointer.js";
import { hash } from "../../core/utils.js";

export default function sakura() {
  var P = [], PINK = ["#f4a6c0", "#ffd0df", "#e88aab", "#f7bcd0"], canopy = [], branch = null, crown = null, rowOn = [], U = 6, cw = 0, vis = 0;
  var CP = ["#ffd9c9", "#ffc3d0", "#fb9fb8", "#ea7ca4", "#c75c8b", "#97466f", "#613a5c"];
  function mk(wd, ht) { var cv = document.createElement("canvas"); cv.width = wd; cv.height = ht; return cv; }
  function buildTree() {
    canopy = []; branch = null; crown = null; rowOn = [];
    if (w < 700) return;
    var m = Math.max(0.03 * w, (w - Math.min(1520, 0.94 * w)) / 2);
    vis = Math.round(Math.max(220, Math.min(640, m + 60)));                  // largeur visible depuis le bord de l'écran
    cw = Math.round(vis * 1.2);                                              // le reste dépasse hors de l'écran
    var chh = Math.round(Math.min(h * 0.62, cw * 1.05));
    U = Math.max(3, Math.min(7, Math.round(cw / 100)));
    var gw = Math.ceil(cw / U), gh = Math.ceil(chh / U), u0 = Math.min(gw, gh * 1.05);
    branch = mk(gw * U, gh * U); crown = mk(gw * U, gh * U);
    var gb = branch.getContext("2d"), gc = crown.getContext("2d");
    function cell(g, cx, cy, col) { if (cx < 0 || cy < 0 || cx >= gw || cy >= gh) return; g.fillStyle = col; g.fillRect(cx * U, cy * U, U, U); }
    // Branches : courbes qui sortent du bord de l'écran, bois en trois tons (clair dessus, sombre dessous)
    var BL = "#8a6272", BM = "#6b4a58", BD = "#4a2f3c";
    function bez(p0, p1, p2, t) { var a = 1 - t; return [a * a * p0[0] + 2 * a * t * p1[0] + t * t * p2[0], a * a * p0[1] + 2 * a * t * p1[1] + t * t * p2[1]]; }
    function limb(p0, p1, p2, r0, r1) {
      for (var i = 0; i <= 90; i++) {
        var t = i / 90, c = bez(p0, p1, p2, t), r = r0 + (r1 - r0) * t, ri = Math.ceil(r);
        for (var dy = -ri; dy <= ri; dy++) for (var dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          var rel = dy / r;
          cell(gb, Math.round(c[0]) + dx, Math.round(c[1]) + dy, rel < -0.45 ? BL : rel > 0.45 ? BD : BM);
        }
      }
    }
    var P0 = [-2, gh * 0.8], P1 = [gw * 0.22, gh * 0.64], P2 = [gw * 0.5, gh * 0.48];
    limb(P0, P1, P2, 4.5, 2.6);
    limb(bez(P0, P1, P2, 0.5), [gw * 0.42, gh * 0.74], [gw * 0.62, gh * 0.78], 2.6, 1.3);
    limb(bez(P0, P1, P2, 0.78), [gw * 0.6, gh * 0.56], [gw * 0.74, gh * 0.58], 2, 1.1);
    // Couronne : union de grosses touffes ovales, bord irrégulier
    var Cx = gw * 0.52, Cy = gh * 0.38, cells = [], minY = 1e9, maxY = -1e9, ci, cj, q;
    var ps = [[0, 0, 0.3], [-0.22, 0.05, 0.22], [0.22, 0.04, 0.24], [0.04, -0.15, 0.22], [0.26, -0.1, 0.17], [-0.14, -0.12, 0.18], [0.1, 0.14, 0.2], [-0.3, 0, 0.14]];
    for (cj = 0; cj < gh; cj++) for (ci = 0; ci < gw; ci++) {
      var best = -1, bv = 0;
      for (q = 0; q < ps.length; q++) {
        var px = Cx + ps[q][0] * u0, py = Cy + ps[q][1] * u0, pr = ps[q][2] * u0 * (0.86 + 0.28 * hash(Math.floor(ci / 2) * 0.37 + Math.floor(cj / 2) * 0.53 + q));
        var ddx = (ci - px) / pr, ddy = (cj - py) / (pr * 0.8), d = ddx * ddx + ddy * ddy;
        if (d <= 1 && (best < 0 || d < bv)) { best = q; bv = d; }
      }
      if (best >= 0) { cells.push([ci, cj, best]); if (cj < minY) minY = cj; if (cj > maxY) maxY = cj; }
    }
    var span = Math.max(1, maxY - minY);
    cells.forEach(function (c) {                                             // ombrage : haut clair, dessous de chaque touffe plus sombre
      var py2 = Cy + ps[c[2]][1] * u0, pr2 = ps[c[2]][2] * u0;
      var tl = Math.max(-1, Math.min(1, (c[1] - py2) / (pr2 * 0.8))), tg = (c[1] - minY) / span;
      var nz = hash(Math.floor(c[0] / 3) * 1.3 + Math.floor(c[1] / 2) * 2.1) - 0.5;
      var idx = Math.max(0, Math.min(6, Math.floor((tg * 0.55 + (tl * 0.5 + 0.5) * 0.35 + nz * 0.35) * 7)));
      if (hash(c[0] * 7.3 + c[1] * 3.9) < 0.05) idx = Math.max(0, idx - 2);   // quelques feuilles plus claires
      cell(gc, c[0], c[1], CP[idx]);
      rowOn[c[1]] = true;
      if (idx >= 4 && canopy.length < 600 && hash(c[0] + c[1] * 9.1) < 0.12) canopy.push({ x: c[0] * U, y: c[1] * U });
    });
  }
  function reset(p, fresh) {
    if (branch && canopy.length && (!fresh || Math.random() < 0.4)) {         // les pétales naissent sous les couronnes
      var c0 = canopy[Math.floor(Math.random() * canopy.length)], wx = -(cw - vis) + c0.x;
      p.x = Math.random() < 0.5 ? wx : w - wx; p.y = c0.y;
    } else { p.x = Math.random() * w; p.y = fresh ? Math.random() * h : -12 - Math.random() * 60; }
    p.vy = 26 + Math.random() * 30; p.vx = 0; p.ph = Math.random() * 6.28; p.sw = 18 + Math.random() * 26;
    p.col = PINK[Math.floor(Math.random() * 3)]; p.land = -1; p.s = Math.random() < 0.3 ? 2 : 1;
  }
  return {
    fast: true,
    init: function () {
      buildTree();
      P = [];
      var n = Math.round(Math.min(90, w / 20));
      for (var i = 0; i < n; i++) { var p = {}; reset(p, true); P.push(p); }
    },
    draw: function (t, dt) {
      var rects = winRects();
      var gust = 0.65 + 0.35 * Math.sin(t * 0.33), wind = 8 + 26 * gust;
      x.clearRect(0, 0, w, h);
      if (branch) {
        x.imageSmoothingEnabled = false;
        var X0 = -(cw - vis);
        [false, true].forEach(function (mir) {
          x.save();
          if (mir) { x.translate(w, 0); x.scale(-1, 1); }
          x.drawImage(branch, X0, 0);
          for (var r = 0; r < rowOn.length; r++) {                           // la couronne est découpée en bandes qui ondulent
            if (!rowOn[r]) continue;
            var amp = U * (0.4 + 1.2 * (1 - r / rowOn.length)) * gust;
            var off = Math.round((Math.sin(t * 0.95 + r * 0.13 + (mir ? 1.9 : 0)) * 0.7 + 0.4) * amp) * (mir ? -1 : 1);
            x.drawImage(crown, 0, r * U, crown.width, U, X0 + off, r * U, crown.width, U);
          }
          x.restore();
        });
      }
      P.forEach(function (p) {
        if (p.land >= 0) {
          var r2 = rects[p.land];
          p.wait -= dt;
          if (!r2 || p.wait <= 0) { reset(p, false); return; }
          p.x = r2.l + p.lx; p.y = r2.t - 3 * p.s;
        } else {
          var prev = p.y;
          p.vx += (wind - p.vx) * Math.min(1, dt * 0.8);
          if (PTR.x >= 0) {
            var dx = p.x - PTR.x, dy = p.y - PTR.y, d2 = dx * dx + dy * dy;
            if (d2 < 14400 && d2 > 1) { var d = Math.sqrt(d2), k = 1 - d / 120; p.vx += dx / d * 300 * dt * k; p.y += dy / d * 80 * dt * k; }
          }
          p.ph += dt * 2.2;
          p.x += (p.vx + Math.sin(p.ph) * p.sw) * dt; p.y += p.vy * dt;
          for (var j = 0; j < rects.length; j++) {
            var q2 = rects[j];
            if (prev < q2.t && p.y >= q2.t && p.x > q2.l && p.x < q2.r && Math.random() < 0.4) { p.land = j; p.lx = p.x - q2.l; p.wait = 2.5 + Math.random() * 3; break; }
          }
          if (p.y > h + 10 || p.x > w + 20 || p.x < -20) { reset(p, false); return; }
        }
        var u = p.s * 2, sh = Math.floor(p.ph * 1.2) % 3, px2 = Math.round(p.x), py3 = Math.round(p.y);
        x.fillStyle = p.col; x.globalAlpha = 0.8;
        if (sh === 0) x.fillRect(px2, py3, u * 2, u);
        else if (sh === 1) { x.fillRect(px2, py3, u, u); x.fillRect(px2 + u, py3 + u, u, u); }
        else x.fillRect(px2, py3, u, u * 2);
      });
      x.globalAlpha = 1;
    }
  };
}
