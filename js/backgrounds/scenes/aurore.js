// Aurore boréale : rideaux de lumière en petites cases, au-dessus de trois chaînes de montagnes enneigées,
// de deux rangées de sapins et de cabanes. Tout le décor défile avec le scroll, à des vitesses différentes.
import { x, w, h, aim } from "../stage.js";
import { T } from "../../core/theme.js";
import { hash } from "../../core/utils.js";

export default function aurore() {
  var C = 10, PAL = ["#5fe0a0", "#62d6b8", "#6fc3d8", "#8f9be8", "#a78be0"], stars = [], sm = 0;
  function tri(u) { u = u - Math.floor(u); return Math.abs(2 * u - 1); }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; stars = [];
      for (var i = 0; i < 50; i++) stars.push({ x: hash(i * 2.3), y: hash(i * 4.1) * 0.7, ph: i * 1.1 });
    },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var sy = sm, a = aim(t), cols = Math.ceil(w / C), i, r, k;
      x.clearRect(0, 0, w, h);
      x.fillStyle = T.ink;
      stars.forEach(function (st) { x.globalAlpha = 0.1 + 0.2 * (0.5 + 0.5 * Math.sin(t * 1.1 + st.ph)); x.fillRect(Math.round(st.x * w), Math.round(st.y * h), 2, 2); });
      for (i = 0; i < cols; i++) {
        var px = i * C, ph = i * 0.05 + sy * 0.0015;
        var top = h * 0.14 + 46 * Math.sin(ph * 1.3 + t * 0.35) + 24 * Math.sin(ph * 2.7 - t * 0.5);
        var len = h * (0.22 + 0.12 * Math.sin(ph * 0.9 + t * 0.22) + 0.06 * Math.sin(ph * 2.1 - t * 0.4));
        var dd = Math.abs(px - a.x), near = dd < 160 ? 1 + (1 - dd / 160) * 0.6 : 1;
        var gain = (0.55 + 0.45 * Math.sin(ph * 1.7 + t * 0.6)) * near, n = Math.floor(len / C);
        for (r = 0; r < n; r++) {
          var f = r / n;
          x.globalAlpha = Math.min(0.55, 0.3 * gain * (1 - f) * (r === 0 ? 0.6 : 1));
          x.fillStyle = PAL[Math.min(4, Math.floor(f * 5))];
          x.fillRect(px, Math.round((top + r * C) / C) * C, C - 1, C - 1);
        }
      }
      // Trois chaînes de montagnes : sommets en dents de scie, neige sur les plus hauts
      [[0.76, 0.28, 0.0009, 1.2, 0.26, 0.03], [0.84, 0.22, 0.0014, 4.0, 0.4, 0.08], [0.91, 0.14, 0.0022, 2.1, 0.58, 0.16]].forEach(function (R) {
        for (var q = 0; q < w; q += C) {
          var X = (q + sy * R[5]) * R[2] + R[3];
          var v = tri(X) * 0.55 + tri(X * 2.7 + 0.3) * 0.3 + tri(X * 6.1 + 0.7) * 0.15;
          var yy = Math.round(h * (R[0] - R[1] * v) / C) * C;
          x.globalAlpha = R[4]; x.fillStyle = T.rule; x.fillRect(q, yy, C, h - yy);
          if (v > 0.6) { x.globalAlpha = Math.min(0.5, 0.6 * (v - 0.5)); x.fillStyle = T.ink; x.fillRect(q, yy, C, C * (v > 0.78 ? 3 : 2)); }
        }
      });
      // Deux rangées de sapins (la rangée du fond bouge moins vite)
      [[20, 0.18, 3, 0.55], [26, 0.3, 4, 0.85]].forEach(function (Pn) {
        var step = Pn[0], offp = sy * Pn[1], ioff = Math.floor(offp / step), sh = offp - ioff * step, base = h - 4;
        x.fillStyle = "#08070f"; x.globalAlpha = Pn[3];
        for (var j = 0; j < Math.ceil(w / step) + 2; j++) {
          var hv = hash(j + ioff + Pn[0]), u = Math.round(Pn[2] + hv * 4.5), cx = Math.round(j * step - sh + hv * 8);
          x.fillRect(cx - Math.round(u / 2), base - u, u, u);
          x.fillRect(cx - 3 * u, base - 3 * u, 6 * u, 2 * u);
          x.fillRect(cx - 2 * u, base - 5 * u, 4 * u, 2 * u);
          x.fillRect(cx - u, base - 7 * u, 2 * u, 2 * u);
        }
      });
      // Cabanes : une tous les 1900 px, à la même vitesse que les sapins de devant
      var offc = sy * 0.3, mg = Math.max(0.03 * w, (w - Math.min(1520, 0.94 * w)) / 2), base0 = w - Math.max(74, mg * 0.5 + 30);
      for (var kc = -1; kc <= Math.ceil((offc + w) / 1900) + 1; kc++) {
        var hx = Math.round(base0 + kc * 1900 - offc), hb = h - 4;
        if (hx < -80 || hx > w + 80) continue;
        x.fillStyle = "#08070f"; x.globalAlpha = 0.92;
        x.fillRect(hx, hb - 26, 44, 26); x.fillRect(hx - 4, hb - 32, 52, 6); x.fillRect(hx + 4, hb - 38, 36, 6); x.fillRect(hx + 12, hb - 44, 20, 6); x.fillRect(hx + 34, hb - 52, 6, 14);
        x.fillStyle = T.amber; x.globalAlpha = 0.7 + 0.15 * Math.sin(t * 3.1 + kc);
        x.fillRect(hx + 8, hb - 18, 8, 8); x.fillRect(hx + 28, hb - 18, 8, 8);
        x.fillStyle = T.ink;
        for (k = 0; k < 5; k++) {
          var fm = (t * 0.45 + k * 0.2) % 1, sz = 4 + Math.round(fm * 6);
          x.globalAlpha = 0.22 * (1 - fm);
          x.fillRect(Math.round(hx + 36 + Math.sin(fm * 6 + k) * 8 + fm * 26), Math.round(hb - 56 - fm * 80), sz, sz);
        }
      }
      x.globalAlpha = 1;
    }
  };
}
