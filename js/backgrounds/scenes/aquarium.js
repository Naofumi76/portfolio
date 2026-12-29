// Aquarium pixel : des poissons qui fuient le curseur, des bulles, des algues qui ondulent
import { x, w, h } from "../stage.js";
import { T } from "../../core/theme.js";
import { PTR } from "../../core/pointer.js";

export default function aquarium() {
  var fish = [], bubbles = [], weeds = [], corals = [];
  var A = ["#...####...", "##.#######.", "##########o", "##.#######.", "#...####..."], B = ["#.###..", "#####o.", "#.###.."];
  function bubble(bx, by) { bubbles.push({ x: bx, y: by, vy: 20 + Math.random() * 30, ph: Math.random() * 6, s: Math.random() < 0.3 ? 3 : 2 }); }
  return {
    fast: true,
    init: function () {
      fish = []; bubbles = []; weeds = [];
      var n = Math.round(Math.min(20, w / 90)), i;
      for (i = 0; i < n; i++) {
        var near = Math.random() < 0.5, dir = Math.random() < 0.5 ? 1 : -1, sp = 25 + Math.random() * 45;
        fish.push({ x: Math.random() * w, y: 60 + Math.random() * (h - 140), vx: dir * sp, vy: 0, cruise: dir * sp, ph: Math.random() * 6, big: Math.random() < 0.6,
          s: near ? 4 : 3, al: near ? 0.75 : 0.45, ci: Math.floor(Math.random() * 4) });
      }
      for (i = 0; i < 12; i++) weeds.push({ x: (i + 0.5) * w / 12 + (Math.random() - 0.5) * 30, n: 8 + Math.floor(Math.random() * 12), ph: Math.random() * 6 });
      corals = [];
      for (i = 0; i < Math.round(Math.min(14, w / 110)); i++) corals.push({ x: Math.random() * w, kind: i % 4, s: 0.8 + Math.random() * 0.8, ci: i % 5, ph: Math.random() * 6 });
    },
    draw: function (t, dt) {
      var cols = [T.amber, T.teal, T.ink, "#f4a6c0"], i, k;
      x.clearRect(0, 0, w, h);
      x.fillStyle = T.teal; x.globalAlpha = 0.35;
      weeds.forEach(function (wd) {
        for (k = 0; k < wd.n; k++) x.fillRect(Math.round(wd.x + Math.sin(t * 0.8 + wd.ph + k * 0.35) * k * 0.9), h - (k + 1) * 8, 6, 8);
      });
      var CC = ["#f4a6c0", T.amber, "#a78be0", "#ff8a7a", T.teal];
      corals.forEach(function (cr) {                    // coraux : branchu, dôme, gorgone en éventail, tubes
        var cs = 6, X = Math.round(cr.x), Y = h - 2, col = CC[cr.ci], n = Math.round(7 * cr.s), j, d;
        function sw(kk) { return Math.round(Math.sin(t * 0.8 + cr.ph + kk * 0.4) * kk * 0.35); }
        x.fillStyle = col;
        if (cr.kind === 0) {
          x.globalAlpha = 0.75;
          for (j = 0; j < n; j++) x.fillRect(X + sw(j), Y - (j + 1) * cs, 2 * cs, cs);
          [-1, 1].forEach(function (dd) { for (var m2 = 0; m2 < n - 2; m2++) x.fillRect(X + dd * (m2 + 1) * cs + sw(m2 + 3), Y - (Math.round(n * 0.5) + m2 + 1) * cs, cs, cs); });
        } else if (cr.kind === 1) {
          var r = Math.round(5 * cr.s);
          for (j = 0; j <= r; j++) for (d = -r; d <= r; d++) if (d * d + j * j <= r * r) { x.globalAlpha = (d + j) % 3 === 0 ? 0.55 : 0.8; x.fillRect(X + d * cs, Y - (j + 1) * cs, cs, cs); }
        } else if (cr.kind === 2) {
          x.globalAlpha = 0.7;
          for (j = 0; j < n + 2; j++) { var half = Math.round((j + 1) * 0.7); for (d = -half; d <= half; d++) if ((d + j) % 2 === 0) x.fillRect(X + d * cs + sw(j), Y - (j + 1) * cs, cs, cs); }
        } else {
          for (d = -2; d <= 2; d++) {
            var th = Math.round((3 + ((d + 3) * 7) % 4) * cr.s);
            x.fillStyle = col; x.globalAlpha = 0.8;
            for (j = 0; j < th; j++) x.fillRect(Math.round(X + d * cs * 1.5 + sw(j)), Y - (j + 1) * cs, cs, cs);
            x.fillStyle = "#000"; x.globalAlpha = 0.5; x.fillRect(Math.round(X + d * cs * 1.5), Y - th * cs, cs, 2);
          }
        }
      });
      x.globalAlpha = 1;
      if (Math.random() < dt * 4) bubble(Math.random() * w, h + 5);
      if (PTR.x >= 0 && Math.random() < dt * 6) bubble(PTR.x + (Math.random() - 0.5) * 16, PTR.y);
      bubbles = bubbles.filter(function (b) { b.y -= b.vy * dt; b.ph += dt * 2; b.x += Math.sin(b.ph) * 10 * dt; return b.y > -10; });
      x.fillStyle = T.ink; x.globalAlpha = 0.35;
      bubbles.forEach(function (b) { x.fillRect(Math.round(b.x), Math.round(b.y), b.s, b.s); });
      fish.forEach(function (f) {
        f.ph += dt * 3;
        f.x += f.vx * dt; f.y += (Math.sin(f.ph) * 8 + f.vy) * dt;
        if (PTR.x >= 0) {
          var dx = f.x - PTR.x, dy = f.y - PTR.y, d2 = dx * dx + dy * dy;
          if (d2 < 22500 && d2 > 1) { var d = Math.sqrt(d2), q = 1 - d / 150; f.vx += dx / d * 520 * q * dt; f.vy += dy / d * 360 * q * dt; }
        }
        f.vx += (f.cruise - f.vx) * Math.min(1, dt * 0.9); f.vy *= 1 - Math.min(1, dt * 1.5);
        f.y = Math.max(30, Math.min(h - 60, f.y));
        if (f.x > w + 80) f.x = -80; if (f.x < -80) f.x = w + 80;
        var spr = f.big ? A : B, sw = spr[0].length, dir = f.vx >= 0 ? 1 : -1;
        for (var r = 0; r < spr.length; r++) for (var c = 0; c < sw; c++) {
          var ch = spr[r].charAt(dir > 0 ? c : sw - 1 - c);
          if (ch === ".") continue;
          x.globalAlpha = ch === "o" ? 0.9 : f.al; x.fillStyle = ch === "o" ? T.bg : cols[f.ci];
          x.fillRect(Math.round(f.x) + c * f.s, Math.round(f.y) + r * f.s, f.s, f.s);
        }
      });
      x.globalAlpha = 1;
    }
  };
}
