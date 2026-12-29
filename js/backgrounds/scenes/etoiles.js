// Constellations : des étoiles qui dérivent, se relient entre elles et au pointeur, avec une étoile filante de temps en temps
import { x, w, h, aim } from "../stage.js";
import { T } from "../../core/theme.js";
import { rgba } from "../../core/utils.js";

export default function etoiles() {
  var P = [], meteor = null, nextM = 3;
  return {
    fast: true,
    init: function () {
      P = [];
      var n = Math.round(Math.min(130, w * h / 16000));
      for (var i = 0; i < n; i++) P.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14, s: Math.random() < 0.15 ? 3 : 2, ph: Math.random() * 6 });
    },
    draw: function (t, dt) {
      var a = aim(t), i, j, p, q;
      x.clearRect(0, 0, w, h);
      for (i = 0; i < P.length; i++) {
        p = P[i]; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 0) p.x += w; if (p.x > w) p.x -= w; if (p.y < 0) p.y += h; if (p.y > h) p.y -= h;
      }
      x.lineWidth = 1;
      for (i = 0; i < P.length; i++) {
        p = P[i];
        for (j = i + 1; j < P.length; j++) {
          q = P[j]; var dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
          if (d2 < 16900) { x.strokeStyle = rgba(T.ink, (1 - Math.sqrt(d2) / 130) * 0.22); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); }
        }
        var ax = p.x - a.x, ay = p.y - a.y, ad = Math.sqrt(ax * ax + ay * ay);
        if (ad < 180) { x.strokeStyle = rgba(T.amber, (1 - ad / 180) * 0.6); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(a.x, a.y); x.stroke(); }
      }
      for (i = 0; i < P.length; i++) { p = P[i]; x.fillStyle = rgba(T.ink, 0.35 + 0.35 * Math.sin(t * 1.4 + p.ph)); x.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
      x.fillStyle = rgba(T.amber, 0.9); x.fillRect(Math.round(a.x) - 2, Math.round(a.y) - 2, 5, 5);
      nextM -= dt;
      if (!meteor && nextM <= 0) { meteor = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.35, life: 1 }; nextM = 6 + Math.random() * 6; }
      if (meteor) {
        meteor.x += 520 * dt; meteor.y += 300 * dt; meteor.life -= dt * 1.2;
        for (var s = 0; s < 9; s++) { x.fillStyle = rgba(T.ink, Math.max(0, meteor.life) * (1 - s / 9) * 0.7); x.fillRect(Math.round(meteor.x - s * 9), Math.round(meteor.y - s * 5), 3, 3); }
        if (meteor.life <= 0) meteor = null;
      }
    }
  };
}
