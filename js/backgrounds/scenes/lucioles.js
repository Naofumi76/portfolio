// Forêt de lucioles : trois rangées de troncs qui défilent avec le scroll, brume, rayons de lune, champignons lumineux,
// lucioles qui dérivent et se rassemblent autour de ton curseur comme autour d'une lanterne.
import { x, w, h, aim } from "../stage.js";
import { PTR } from "../../core/pointer.js";
import { hash } from "../../core/utils.js";

export default function lucioles() {
  var sm = 0, flies = [], shrooms = [];
  function layer(par, step, wmin, wmax, col, al) {
    x.fillStyle = col; x.globalAlpha = al;
    var off = sm * par, i0 = Math.floor(off / step);
    for (var i = -1; i < Math.ceil(w / step) + 2; i++) {
      var id = i + i0, hv = hash(id * 1.7 + par * 10), tw = Math.round(wmin + hv * (wmax - wmin)), tx = Math.round(i * step - (off - i0 * step) + hash(id * 3.1) * step * 0.5);
      x.fillRect(tx, 0, tw, h);
      x.fillRect(tx - Math.round(tw * 0.35), Math.round(h * 0.9), Math.round(tw * 1.7), h);        // racines
      for (var b = 0; b < 3; b++) {                                                                 // quelques branches
        var by = Math.round(h * (0.12 + 0.25 * b + 0.1 * hash(id + b))), dir = (id + b) % 2 ? 1 : -1, bl = Math.round(tw * (2 + 2 * hash(id * 5 + b)));
        x.fillRect(dir > 0 ? tx + tw : tx - bl, by, bl, Math.max(4, Math.round(tw * 0.3)));
      }
    }
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; flies = []; shrooms = [];
      var i, n = Math.max(40, Math.min(110, Math.round(w / 18)));
      for (i = 0; i < n; i++) flies.push({ x: Math.random() * w, y: h * (0.15 + Math.random() * 0.75), th: Math.random() * 6.283, v: 20 + Math.random() * 20, ph: Math.random() * 6, sp: 1.2 + Math.random() * 1.6 });
      for (i = 0; i < 14; i++) shrooms.push({ x: Math.random() * (w + 100), s: Math.random() < 0.4 ? 2 : 1, c: ["#6fc3b2", "#f4a6c0", "#f0a45d"][i % 3], ph: Math.random() * 6 });
    },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var i, k, a = aim(t);
      x.clearRect(0, 0, w, h);
      x.fillStyle = "#cfe8ff";
      for (k = 0; k < 3; k++) {                                                                      // rayons de lune à travers les arbres
        var bx = w * (0.2 + 0.3 * k) + Math.sin(t * 0.1 + k) * 30;
        for (var yy = 0; yy < h * 0.8; yy += 14) { x.globalAlpha = 0.025; x.fillRect(Math.round(bx + yy * 0.3), yy, 70 + k * 20, 14); }
      }
      layer(0.05, 150, 10, 22, "#13222b", 0.55);
      layer(0.12, 230, 22, 40, "#0c161c", 0.8);
      x.fillStyle = "#7fd6c8";
      for (k = 0; k < 4; k++) { var my = Math.round(h * (0.55 + 0.1 * k)), mo = Math.sin(t * 0.12 + k) * 60; x.globalAlpha = 0.05; for (var q = -200; q < w + 200; q += 200) x.fillRect(Math.round(q + mo + k * 50), my, 260, 40); }   // brume
      if (PTR.x >= 0) {                                                                               // lanterne : une lueur chaude autour du curseur
        var gr = x.createRadialGradient(PTR.x, PTR.y, 0, PTR.x, PTR.y, 220);
        gr.addColorStop(0, "rgba(255,220,140,0.14)"); gr.addColorStop(1, "rgba(255,220,140,0)");
        x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(PTR.x - 220, PTR.y - 220, 440, 440);
      }
      flies.forEach(function (f) {
        f.th += (Math.random() - 0.5) * 5 * dt; f.ph += dt * f.sp;
        var vx = Math.cos(f.th) * f.v, vy = Math.sin(f.th) * f.v;
        if (PTR.x >= 0) {
          var dx = PTR.x - f.x, dy = PTR.y - f.y, d = Math.hypot(dx, dy);
          if (d < 320 && d > 20) { var kk = 1 - d / 320; vx += dx / d * 50 * kk - dy / d * 30 * kk; vy += dy / d * 50 * kk + dx / d * 30 * kk; }
        }
        if (f.y < h * 0.04) vy += (h * 0.04 - f.y) * 3; if (f.y > h * 0.9) vy -= (f.y - h * 0.9) * 3;   // elles reviennent en douceur près des bords
        f.x += vx * dt; f.y += vy * dt;
        if (f.x < -10) f.x = w + 10; if (f.x > w + 10) f.x = -10; if (f.y < -10 || f.y > h + 10) f.y = h * 0.5;
        var g = Math.pow(Math.max(0, Math.sin(f.ph)), 2), px = Math.round(f.x), py = Math.round(f.y);
        x.fillStyle = "#b8f06a"; x.globalAlpha = 0.05 + 0.08 * g; x.fillRect(px - 9, py - 9, 21, 21); x.globalAlpha = 0.12 + 0.2 * g; x.fillRect(px - 5, py - 5, 13, 13);
        x.fillStyle = "#e9ff8a"; x.globalAlpha = 0.3 + 0.7 * g; x.fillRect(px - 1, py - 1, 3, 3);
      });
      layer(0.25, 380, 40, 70, "#070d11", 0.95);
      x.fillStyle = "#05080b"; x.globalAlpha = 0.95; x.fillRect(0, Math.round(h * 0.96), w, h);
      shrooms.forEach(function (m) {                                                                  // champignons lumineux au premier plan
        var W2 = w + 100, cx = Math.round(((m.x - sm * 0.35) % W2 + W2) % W2 - 40), cy = Math.round(h * 0.965), pu = 0.7 + 0.3 * Math.sin(t * 1.4 + m.ph), s2 = m.s;
        x.fillStyle = m.c;
        for (k = 1; k <= 3; k++) { x.globalAlpha = 0.04 * pu; x.fillRect(cx - k * 14 * s2, cy - 14 * s2 - k * 10 * s2, k * 28 * s2, k * 20 * s2); }
        x.fillStyle = "#d8d2c0"; x.globalAlpha = 0.8; x.fillRect(cx - 3 * s2, cy - 12 * s2, 6 * s2, 12 * s2);
        x.fillStyle = m.c; x.globalAlpha = 0.9;
        x.fillRect(cx - 4 * s2, cy - 16 * s2, 8 * s2, 4 * s2); x.fillRect(cx - 6 * s2, cy - 14 * s2, 12 * s2, 3 * s2); x.fillRect(cx - 7 * s2, cy - 12 * s2, 14 * s2, 2 * s2);
      });
      x.globalAlpha = 1;
    }
  };
}
