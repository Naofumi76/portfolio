// Bibliothèque magique : une haute bibliothèque à la lueur des bougies, des livres volants qui battent des pages et viennent
// vers ton curseur, un cercle magique qui pulse, des poussières dorées. Un clic lance un sort : les livres accourent.
import { x, w, h } from "../stage.js";
import { PTR } from "../../core/pointer.js";
import { hash } from "../../core/utils.js";

export default function biblio() {
  var sm = 0, shelf = null, books = [], dust = [], sparks = [], call = null, ring = null;
  var CANDLES = [[0.08, 0.22], [0.26, 0.5], [0.52, 0.28], [0.72, 0.6], [0.9, 0.3], [0.4, 0.74], [0.62, 0.12]];
  function shelves() {
    var cv = document.createElement("canvas"), g, RH = 96, rows = Math.ceil((h + 240) / RH), COLS = ["#7b3f4a", "#3f5f7b", "#6b5a2e", "#2f5a4a", "#5a3f6b", "#8a4a2a", "#3a4a6a"];
    cv.width = w; cv.height = h + 240; g = cv.getContext("2d");
    g.fillStyle = "#120a0d"; g.fillRect(0, 0, cv.width, cv.height);
    for (var r = 0; r < rows; r++) {
      var y0 = r * RH, x0 = 0, k = 0;
      while (x0 < w) {
        var bw = 8 + Math.floor(hash(r * 7.1 + k * 3.3) * 14), bh = RH - 22 - Math.floor(hash(r * 3.7 + k * 5.9) * 26);
        g.globalAlpha = 0.85; g.fillStyle = COLS[Math.floor(hash(r * 1.9 + k * 2.7) * COLS.length)]; g.fillRect(x0, y0 + RH - 10 - bh, bw - 1, bh);
        g.globalAlpha = 0.35; g.fillStyle = "#e8c070"; g.fillRect(x0 + 1, y0 + RH - 10 - bh + 6, bw - 3, 2);
        x0 += bw; k++;
        if (hash(r * 2.3 + k * 8.1) < 0.06) x0 += 12 + Math.floor(hash(k) * 20);
      }
      g.globalAlpha = 1; g.fillStyle = "#2a1a14"; g.fillRect(0, y0 + RH - 10, w, 10); g.fillStyle = "#4a2f22"; g.fillRect(0, y0 + RH - 10, w, 3);
    }
    return cv;
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; shelf = shelves(); books = []; dust = []; sparks = []; call = null; ring = null;
      var i, COV = ["#7b3f4a", "#3f5f7b", "#6b5a2e", "#2f5a4a", "#5a3f6b"];
      for (i = 0; i < 5; i++) {
        var bo = { a: Math.random() * 6.283, cx: w * (0.2 + 0.6 * Math.random()), cy: h * (0.2 + 0.5 * Math.random()), rx: 80 + Math.random() * 120, ry: 40 + Math.random() * 60, sp: 0.25 + Math.random() * 0.25, fl: Math.random() * 6, c: COV[i % 5], vx: 0, vy: 0 };
        bo.x = bo.cx + Math.cos(bo.a) * bo.rx; bo.y = bo.cy + Math.sin(bo.a * 1.3) * bo.ry; books.push(bo);
      }
      for (i = 0; i < 60; i++) dust.push({ x: Math.random() * w, y: Math.random() * h, ph: Math.random() * 6, v: 5 + Math.random() * 8 });
    },
    click: function (cx, cy) {
      call = { x: cx, y: cy, t: 1.6 }; ring = { x: cx, y: cy, r: 0 };
      for (var i = 0; i < 30; i++) sparks.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, life: 1, c: i % 2 ? "#ffd060" : "#7fe0d0" });
    },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var oy = -Math.min(sm * 0.1, 240), i, k;
      x.clearRect(0, 0, w, h);
      x.imageSmoothingEnabled = false;
      x.globalAlpha = 0.5; x.drawImage(shelf, 0, Math.round(oy));
      x.fillStyle = "#0e0608"; x.globalAlpha = 0.35; x.fillRect(0, 0, w, h);
      x.fillStyle = "#ffe9b0";
      for (var yy = 0; yy < h * 0.9; yy += 14) { x.globalAlpha = 0.035; x.fillRect(Math.round(w * 0.12 + yy * 0.35), yy, 130, 14); }   // rayon de lumière
      var mx = w * 0.5, my = h * 0.9, rx = Math.min(w * 0.28, 380), ry = rx * 0.2, pu = 0.7 + 0.3 * Math.sin(t * 1.6);
      x.fillStyle = "#7fe0d0";                                                                       // cercle magique, runes qui tournent
      for (var an = 0; an < 6.283; an += 0.05) {
        x.globalAlpha = 0.4 * pu; x.fillRect(Math.round(mx + Math.cos(an) * rx), Math.round(my + Math.sin(an) * ry), 3, 3);
        x.globalAlpha = 0.25 * pu; x.fillRect(Math.round(mx + Math.cos(an) * rx * 0.72), Math.round(my + Math.sin(an) * ry * 0.72), 3, 3);
      }
      for (k = 0; k < 12; k++) {
        var ra = t * 0.2 + k * Math.PI / 6, rpx = Math.round(mx + Math.cos(ra) * rx * 0.86), rpy = Math.round(my + Math.sin(ra) * ry * 0.86);
        x.globalAlpha = 0.7 * pu;
        for (var b = 0; b < 9; b++) if (hash(k * 3.1 + b * 1.7) > 0.45) x.fillRect(rpx - 5 + (b % 3) * 4, rpy - 5 + Math.floor(b / 3) * 4, 3, 3);
      }
      CANDLES.forEach(function (cd, ci) {                                                            // bougies : flamme qui vacille, lueur chaude
        var cx = Math.round(cd[0] * w), cy = Math.round(cd[1] * h + oy * 0.5), fl = 0.8 + 0.2 * Math.sin(t * 9 + ci * 2.1) + 0.1 * Math.sin(t * 17 + ci);
        x.fillStyle = "#ffb060";
        for (var kk = 1; kk <= 4; kk++) { x.globalAlpha = 0.035 * fl; x.fillRect(cx - kk * 34, cy - kk * 34, kk * 68, kk * 68); }
        x.fillStyle = "#3a2418"; x.globalAlpha = 0.95; x.fillRect(cx - 18, cy + 18, 36, 6);
        x.fillStyle = "#e8dcc0"; x.fillRect(cx - 4, cy, 8, 18);
        x.fillStyle = "#ff8a3c"; x.fillRect(cx - 3, Math.round(cy - 10 * fl), 6, Math.round(10 * fl));
        x.fillStyle = "#ffd060"; x.fillRect(cx - 2, Math.round(cy - 8 * fl), 4, Math.round(8 * fl));
        x.fillStyle = "#fff2c0"; x.fillRect(cx - 1, Math.round(cy - 5 * fl), 2, Math.round(5 * fl));
      });
      if (call) { call.t -= dt; if (call.t <= 0) call = null; }
      books.forEach(function (bk, bi) {                                                              // chaque livre est tiré par un ressort amorti vers sa cible
        bk.a += bk.sp * dt;
        var hx = bk.cx + Math.cos(bk.a) * bk.rx, hy = bk.cy + Math.sin(bk.a * 1.3) * bk.ry, tx = hx, ty = hy, ang;
        if (call) { ang = t * 1.4 + bi * 1.256; tx = call.x + Math.cos(ang) * 70; ty = call.y + Math.sin(ang) * 50; }              // sort : ils tournent autour du clic
        else if (PTR.x >= 0 && Math.hypot(PTR.x - bk.x, PTR.y - bk.y) < 520) { ang = t * 0.7 + bi * 1.256; tx = PTR.x + Math.cos(ang) * 120; ty = PTR.y + Math.sin(ang) * 80; }   // ils gravitent autour du curseur
        var ax = (tx - bk.x) * 12 - bk.vx * 6.2, ay = (ty - bk.y) * 12 - bk.vy * 6.2;
        books.forEach(function (o) {                                                                  // ils se repoussent pour ne pas se superposer
          if (o === bk) return;
          var dx = bk.x - o.x, dy = bk.y - o.y, d2 = dx * dx + dy * dy;
          if (d2 < 3600 && d2 > 1) { var dd = Math.sqrt(d2); ax += dx / dd * (60 - dd) * 6; ay += dy / dd * (60 - dd) * 6; }
        });
        bk.vx += ax * dt; bk.vy += ay * dt;
        var spd = Math.hypot(bk.vx, bk.vy); if (spd > 520) { bk.vx *= 520 / spd; bk.vy *= 520 / spd; }
        bk.x += bk.vx * dt; bk.y += bk.vy * dt; bk.fl += dt * (7 + spd * 0.01);
        var bx = bk.x, by = bk.y + Math.sin(t * 2 + bk.a) * 3, fl2 = Math.sin(bk.fl), tilt = Math.max(-1, Math.min(1, bk.vx / 300)) * 4;
        x.fillStyle = bk.c; x.globalAlpha = 0.95; x.fillRect(Math.round(bx - 4), Math.round(by - 6), 8, 12);
        x.fillStyle = "#f0e6cc"; x.fillRect(Math.round(bx - 20), Math.round(by - 6 - fl2 * 6 + tilt), 16, 12); x.fillRect(Math.round(bx + 4), Math.round(by - 6 - fl2 * 6 - tilt), 16, 12);
        x.fillStyle = "#3a2a20"; x.globalAlpha = 0.4;
        for (var kk = 0; kk < 3; kk++) { x.fillRect(Math.round(bx - 18), Math.round(by - 3 - fl2 * 6 + tilt + kk * 3), 12, 1); x.fillRect(Math.round(bx + 6), Math.round(by - 3 - fl2 * 6 - tilt + kk * 3), 12, 1); }
        if (Math.random() < dt * 8 && sparks.length < 160) sparks.push({ x: bx, y: by, vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 20, life: 0.8, c: "#ffd060" });
      });
      sparks = sparks.filter(function (sp) {
        sp.life -= dt * 1.2; if (sp.life <= 0) return false;
        sp.x += sp.vx * dt; sp.y += sp.vy * dt; x.fillStyle = sp.c; x.globalAlpha = Math.min(1, sp.life); x.fillRect(Math.round(sp.x), Math.round(sp.y), 3, 3);
        return true;
      });
      if (ring) { ring.r += 500 * dt; if (ring.r > 700) ring = null; else { x.fillStyle = "#ffd060"; x.globalAlpha = 0.35 * (1 - ring.r / 700); for (var ab = 0; ab < 6.283; ab += 0.06) x.fillRect(Math.round(ring.x + Math.cos(ab) * ring.r), Math.round(ring.y + Math.sin(ab) * ring.r), 3, 3); } }
      x.fillStyle = "#ffe9b0";
      dust.forEach(function (m) {                                                                    // poussières dorées
        m.ph += dt; m.y -= m.v * dt; m.x += Math.sin(m.ph) * 6 * dt;
        if (m.y < -4) { m.y = h + 4; m.x = Math.random() * w; }
        x.globalAlpha = 0.2 + 0.5 * (0.5 + 0.5 * Math.sin(m.ph * 2)); x.fillRect(Math.round(m.x), Math.round(m.y), 2, 2);
      });
      if (PTR.x >= 0) {                                                                              // baguette : lueur dorée autour du curseur
        var gr = x.createRadialGradient(PTR.x, PTR.y, 0, PTR.x, PTR.y, 180);
        gr.addColorStop(0, "rgba(255,220,140,0.14)"); gr.addColorStop(1, "rgba(255,220,140,0)");
        x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(PTR.x - 180, PTR.y - 180, 360, 360);
      }
      x.globalAlpha = 1;
    }
  };
}
