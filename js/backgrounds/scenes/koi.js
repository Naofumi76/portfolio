// Étang de carpes koï : eau profonde avec reflets de lumière, nénuphars (certains fleuris), carpes qui nagent avec un
// corps qui ondule. Elles viennent vers ton curseur ; un clic jette de la nourriture et elles s'y précipitent.
import { x, w, h } from "../stage.js";
import { PTR } from "../../core/pointer.js";
import { hash } from "../../core/utils.js";

export default function koi() {
  var fish = [], pads = [], ripples = [], food = [], petals = [], padImg = {}, lastP = { x: -999, y: -999 }, rippleT = 0;
  function padSprite(r) {
    var cell = 5, n = r * 2 + 1, cv = document.createElement("canvas"), g;
    cv.width = n * cell; cv.height = n * cell; g = cv.getContext("2d");
    for (var j = -r; j <= r; j++) for (var i = -r; i <= r; i++) {
      var d2 = i * i + j * j;
      if (d2 > r * r) continue;
      if (i > 0 && Math.abs(j) < i * 0.18) continue;                          // l'encoche du nénuphar
      g.fillStyle = d2 > (r - 1) * (r - 1) ? "#5fb878" : (i + j) % 5 === 0 ? "#2f7a52" : "#3f8f62";
      g.fillRect((i + r) * cell, (j + r) * cell, cell - 1, cell - 1);
    }
    return cv;
  }
  function colorOf(type, k) {
    var hv = hash(k * 3.1 + type * 7.7);
    if (type === 0) return k === 0 || hv > 0.55 ? "#e8532f" : "#f3eadb";
    if (type === 1) return k % 5 === 2 ? "#ffb070" : "#ff8a3c";
    if (type === 2) return hv < 0.3 ? "#1d1b26" : hv < 0.6 ? "#e8532f" : "#f3eadb";
    if (type === 3) return k % 4 === 1 ? "#ffe39a" : "#f0c060";
    return k % 3 === 0 ? "#f0c060" : "#2a2733";
  }
  function ring(o, col) {
    var r = 6 + o.life * 90 * o.s;
    x.fillStyle = col; x.globalAlpha = 0.4 * (1 - o.life);
    for (var a = 0; a < 6.283; a += 0.22) x.fillRect(Math.round(o.x + Math.cos(a) * r), Math.round(o.y + Math.sin(a) * r * 0.9), 2, 2);
  }
  return {
    fast: true,
    init: function () {
      fish = []; pads = []; ripples = []; food = []; petals = []; padImg = {};
      var i, nf = Math.max(4, Math.min(9, Math.round(w / 260))), np = Math.max(4, Math.min(9, Math.round(w / 220)));
      for (i = 0; i < nf; i++) fish.push({ x: Math.random() * w, y: Math.random() * h, ang: Math.random() * 6.283, sp: 45 + Math.random() * 35, ph: Math.random() * 6, tg: null, tt: 0, type: i % 5, len: 12, sz: 9 + Math.random() * 4 });
      for (i = 0; i < np; i++) pads.push({ x: Math.random() * w, y: Math.random() * h, r: 5 + Math.floor(Math.random() * 5), ph: Math.random() * 6, flower: Math.random() < 0.4 });
      pads.forEach(function (pd) { if (!padImg[pd.r]) padImg[pd.r] = padSprite(pd.r); });
      for (i = 0; i < 14; i++) petals.push({ x: Math.random() * w, y: Math.random() * h, ph: Math.random() * 6, c: i % 2 ? "#f4a6c0" : "#e8742c" });
    },
    click: function (cx, cy) {
      for (var i = 0; i < 5; i++) food.push({ x: cx + (Math.random() - 0.5) * 50, y: cy + (Math.random() - 0.5) * 50, life: 8 });
      ripples.push({ x: cx, y: cy, life: 0, s: 1 });
    },
    draw: function (t, dt) {
      var i, j, k;
      x.clearRect(0, 0, w, h);
      x.fillStyle = "#0c3a44"; x.globalAlpha = 0.42; x.fillRect(0, 0, w, h);                    // eau
      var cs = 16, cc = Math.ceil(w / cs), cr = Math.ceil(h / cs);
      x.fillStyle = "#9fe3d2";
      for (j = 0; j < cr; j++) for (i = 0; i < cc; i++) {                                       // reflets de lumière qui glissent
        var v = Math.sin(i * 0.45 + t * 0.7) * Math.sin(j * 0.41 - t * 0.5) + Math.sin((i + j) * 0.3 + t * 0.9) * 0.5;
        if (v > 1.05) { x.globalAlpha = 0.06 + (v - 1.05) * 0.12; x.fillRect(i * cs, j * cs, cs - 1, cs - 1); }
      }
      x.imageSmoothingEnabled = false;
      pads.forEach(function (pd) {                                                              // nénuphars qui dérivent et se balancent
        pd.x += 3 * dt; if (pd.x > w + 60) pd.x = -60;
        var img = padImg[pd.r], px = Math.round(pd.x - img.width / 2), py = Math.round(pd.y + Math.sin(t * 0.5 + pd.ph) * 2 - img.height / 2);
        x.globalAlpha = 0.92; x.drawImage(img, px, py);
        if (pd.flower) {
          var fx = px + img.width / 2, fy = py + img.height / 2;
          x.fillStyle = "#f4a6c0"; x.fillRect(fx - 5, fy - 9, 10, 18); x.fillRect(fx - 9, fy - 5, 18, 10);
          x.fillStyle = "#ffd0df"; x.fillRect(fx - 4, fy - 4, 8, 8); x.fillStyle = "#f0c060"; x.fillRect(fx - 2, fy - 2, 4, 4);
        }
      });
      food = food.filter(function (p) {                                                         // nourriture : elle flotte, les carpes la mangent
        var eaten = fish.some(function (f) { return Math.hypot(p.x - f.x, p.y - f.y) < 16; });
        if (eaten) ripples.push({ x: p.x, y: p.y, life: 0, s: 0.5 });
        p.life -= dt;
        x.fillStyle = "#d9b27c"; x.globalAlpha = 0.95; x.fillRect(Math.round(p.x), Math.round(p.y + Math.sin(t * 3 + p.x) * 1.5), 3, 3);
        return !eaten && p.life > 0;
      });
      rippleT -= dt;
      if (PTR.x >= 0 && rippleT <= 0 && Math.hypot(PTR.x - lastP.x, PTR.y - lastP.y) > 60) { ripples.push({ x: PTR.x, y: PTR.y, life: 0, s: 0.6 }); lastP = { x: PTR.x, y: PTR.y }; rippleT = 0.15; }
      fish.forEach(function (f, fi) {
        var tx = f.x, ty = f.y, hungry = false, best = 1e9;
        food.forEach(function (p) { var d = Math.hypot(p.x - f.x, p.y - f.y); if (d < best) { best = d; tx = p.x; ty = p.y; hungry = true; } });
        if (!hungry) {
          if (PTR.x >= 0 && fi % 2 === 0 && Math.hypot(PTR.x - f.x, PTR.y - f.y) < 450) { tx = PTR.x; ty = PTR.y; }
          else { f.tt -= dt; if (!f.tg || f.tt <= 0) { f.tg = { x: Math.random() * w, y: Math.random() * h }; f.tt = 3 + Math.random() * 4; } tx = f.tg.x; ty = f.tg.y; }
        }
        var want = Math.atan2(ty - f.y, tx - f.x), diff = Math.atan2(Math.sin(want - f.ang), Math.cos(want - f.ang));
        f.ang += Math.max(-2.2 * dt, Math.min(2.2 * dt, diff));
        var spd = f.sp * (hungry ? 1.7 : 1);
        f.x += Math.cos(f.ang) * spd * dt; f.y += Math.sin(f.ang) * spd * dt; f.ph += dt * (3 + spd * 0.05);
        if (f.x < -80) f.x = w + 80; if (f.x > w + 80) f.x = -80; if (f.y < -80) f.y = h + 80; if (f.y > h + 80) f.y = -80;
        var sp2 = f.sz * 0.55, ca = Math.cos(f.ang), sa = Math.sin(f.ang), bx = f.x, by = f.y;
        for (k = f.len - 1; k >= 0; k--) {                                                      // corps en segments, qui ondulent vers l'arrière
          var lat = Math.sin(f.ph - k * 0.55) * (1 + k * 0.45), s = Math.max(3, Math.round(f.sz * (k < 1 ? 0.8 : 1 - 0.065 * k)));
          bx = f.x - ca * k * sp2 - sa * lat; by = f.y - sa * k * sp2 + ca * lat;
          x.fillStyle = colorOf(f.type, k); x.globalAlpha = 0.92; x.fillRect(Math.round(bx - s / 2), Math.round(by - s / 2), s, s);
          if (k === 2) {                                                                        // nageoires pectorales
            x.globalAlpha = 0.6;
            x.fillRect(Math.round(bx - sa * (s * 0.6 + 3)), Math.round(by + ca * (s * 0.6 + 3)), 4, 4); x.fillRect(Math.round(bx + sa * (s * 0.6 + 3)), Math.round(by - ca * (s * 0.6 + 3)), 4, 4);
          }
        }
        x.fillStyle = colorOf(f.type, f.len - 1); x.globalAlpha = 0.6;                          // queue fourchue
        x.fillRect(Math.round(bx - ca * 4 - sa * 4), Math.round(by - sa * 4 + ca * 4), 4, 4); x.fillRect(Math.round(bx - ca * 4 + sa * 4), Math.round(by - sa * 4 - ca * 4), 4, 4);
      });
      ripples = ripples.filter(function (o) { o.life += dt * 0.7; if (o.life >= 1) return false; ring(o, "#cfe8ff"); return true; });
      petals.forEach(function (pt) {                                                            // pétales et feuilles à la surface
        pt.ph += dt; pt.x += (5 + Math.sin(pt.ph) * 4) * dt; pt.y += Math.cos(pt.ph * 0.7) * 3 * dt;
        if (pt.x > w + 10) pt.x = -10;
        x.fillStyle = pt.c; x.globalAlpha = 0.7; x.fillRect(Math.round(pt.x), Math.round(pt.y), 4, 3);
      });
      x.globalAlpha = 1;
    }
  };
}
