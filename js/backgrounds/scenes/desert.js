// Désert de nuit : dunes éclairées par la lune, lune étincelante en haut à droite, étoiles, sable soufflé, cactus.
import { x, w, h } from "../stage.js";
import { rgba, hash } from "../../core/utils.js";

export default function desert() {
  var C = 10, sm = 0, grains = [], glints = [], stars = [], MOON = "#e6ecff";
  var LAY = [
    { b: 0.70, col: "#7d7ba6", a: 0.40, amp: 0.07, f: [0.0016, 0.0049], par: 0.04, ph: 0.4 },
    { b: 0.78, col: "#9a8fa8", a: 0.52, amp: 0.07, f: [0.0022, 0.0061], par: 0.10, ph: 2.2 },
    { b: 0.86, col: "#c4a98f", a: 0.64, amp: 0.06, f: [0.0030, 0.0083], par: 0.20, ph: 4.0 },
    { b: 0.94, col: "#e0c08a", a: 0.80, amp: 0.045, f: [0.0041, 0.0107], par: 0.38, ph: 1.1 }
  ];
  function dy(l, X) { return l.b - l.amp * (0.6 * Math.sin(X * l.f[0] + l.ph) + 0.4 * Math.sin(X * l.f[1] + l.ph * 2.3)); }
  function sq(cx, cy) { x.fillRect(Math.round(cx / C) * C, Math.round(cy / C) * C, C - 1, C - 1); }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; glints = []; grains = []; stars = [];
      var n = Math.round(Math.min(110, w / 14)), i;
      for (i = 0; i < n; i++) grains.push({ x: Math.random() * w, y: h * (0.6 + Math.random() * 0.4), v: 40 + Math.random() * 90, ph: Math.random() * 6 });
      for (i = 0; i < 60; i++) stars.push({ x: hash(i * 2.9), y: hash(i * 4.7) * 0.55, ph: i * 1.3 });
    },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var i, j, q, li, l, R = 5, sx = w - 120, sy2 = 110;
      x.clearRect(0, 0, w, h);
      // Lumière de lune sur tout le ciel
      var gr = x.createRadialGradient(sx, sy2, 0, sx, sy2, Math.max(w, h) * 0.6);
      gr.addColorStop(0, rgba(MOON, 0.16)); gr.addColorStop(0.4, rgba(MOON, 0.06)); gr.addColorStop(1, rgba(MOON, 0));
      x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(0, 0, w, h);
      // Étoiles
      x.fillStyle = MOON;
      stars.forEach(function (st) { x.globalAlpha = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + st.ph)); x.fillRect(Math.round(st.x * w), Math.round(st.y * h), 2, 2); });
      // Lune : halo en disques pixel, anneaux lents, disque plein avec quelques cratères
      [[R + 4, 0.04], [R + 2.6, 0.06], [R + 1.4, 0.09]].forEach(function (d) {
        x.fillStyle = rgba(MOON, d[1] * (0.85 + 0.15 * Math.sin(t * 0.9)));
        var n2 = Math.ceil(d[0]);
        for (j = -n2; j <= n2; j++) for (i = -n2; i <= n2; i++) if (i * i + j * j <= d[0] * d[0]) sq(sx + i * C, sy2 + j * C);
      });
      for (var r = 0; r < 2; r++) {
        var ph = (t * 0.35 + r) % 2, rad = R + 1.6 + ph * 2, n = Math.ceil(rad) + 1;
        x.fillStyle = rgba(MOON, 0.18 * (1 - ph / 2));
        for (j = -n; j <= n; j++) for (i = -n; i <= n; i++) if (Math.abs(Math.sqrt(i * i + j * j) - rad) < 0.55) sq(sx + i * C, sy2 + j * C);
      }
      x.fillStyle = rgba(MOON, 0.92);
      for (j = -6; j <= 6; j++) for (i = -6; i <= 6; i++) if (i * i + j * j <= R * R) sq(sx + i * C, sy2 + j * C);
      x.fillStyle = rgba("#8d97c4", 0.55);
      [[-2, -1], [1, 2], [2, -2], [-1, 3], [-3, 1], [3, 0]].forEach(function (c) { sq(sx + c[0] * C, sy2 + c[1] * C); });
      // Étincelles autour de la lune : de petites croix qui apparaissent et s'éteignent
      if (Math.random() < dt * 9) glints.push({ a: Math.random() * 6.28, d: (R + 2 + Math.random() * 9) * C, life: 0, big: Math.random() < 0.3 });
      glints = glints.filter(function (g) { g.life += dt * 1.4; return g.life < 1; });
      glints.forEach(function (g) {
        var gx = Math.round(sx + Math.cos(g.a) * g.d), gy = Math.round(sy2 + Math.sin(g.a) * g.d), sz = g.big ? 9 : 5;
        x.globalAlpha = Math.sin(Math.PI * g.life) * 0.95; x.fillStyle = "#ffffff";
        x.fillRect(gx - 1, gy - sz, 2, 2 * sz); x.fillRect(gx - sz, gy - 1, 2 * sz, 2);
      });
      // Dunes : la face tournée vers la lune est éclairée, l'autre est dans l'ombre
      for (li = 0; li < LAY.length; li++) {
        l = LAY[li];
        var off = sm * l.par + t * (3 + li * 4);
        for (q = 0; q < w + C; q += C) {
          var X = q + off, ya = h * dy(l, X), yb = h * dy(l, X + C), y0 = Math.round(ya / C) * C;
          x.globalAlpha = l.a; x.fillStyle = l.col; x.fillRect(q, y0, C, h - y0);
          if (yb > ya) { x.globalAlpha = 0.2; x.fillStyle = MOON; x.fillRect(q, y0, C, 3); }
          else { x.globalAlpha = 0.14; x.fillStyle = "#000"; x.fillRect(q, y0, C, Math.min(h - y0, 36 + li * 14)); }
        }
      }
      // Cactus sur la dune de devant
      var l3 = LAY[3], off3 = sm * l3.par + t * 15, span = 900;
      for (var kk = Math.floor(off3 / span) - 1; kk <= Math.ceil((off3 + w) / span); kk++) {
        var wx = kk * span + 260 + hash(kk * 3.1) * 400, cxp = Math.round(wx - off3);
        if (cxp < -40 || cxp > w + 40) continue;
        var gy2 = Math.round(h * dy(l3, wx)), ch = 44 + Math.round(hash(kk * 7.7) * 34);
        x.globalAlpha = 0.9; x.fillStyle = "#2f5d52";
        x.fillRect(cxp, gy2 - ch, 7, ch);
        x.fillRect(cxp - 14, gy2 - Math.round(ch * 0.55), 14, 6); x.fillRect(cxp - 14, gy2 - Math.round(ch * 0.55) - 18, 6, 18);
        x.fillRect(cxp + 7, gy2 - Math.round(ch * 0.75), 14, 6); x.fillRect(cxp + 15, gy2 - Math.round(ch * 0.75) - 16, 6, 16);
      }
      // Sable soufflé par le vent
      x.fillStyle = "#e0c08a";
      grains.forEach(function (g) {
        g.x += (g.v + 30 * Math.sin(t * 0.4)) * dt; g.ph += dt * 3;
        if (g.x > w + 10) { g.x = -10; g.y = h * (0.6 + Math.random() * 0.4); }
        x.globalAlpha = 0.5; x.fillRect(Math.round(g.x), Math.round(g.y + Math.sin(g.ph) * 6), 2, 2);
      });
      x.globalAlpha = 1;
    }
  };
}
