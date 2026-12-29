// Amour : des cœurs pixel qui montent en tournoyant, un grand cœur qui bat, des étincelles, une traînée de cœurs derrière le curseur
import { x, w, h } from "../stage.js";
import { PTR } from "../../core/pointer.js";

export default function coeur() {
  var hs = [], trail = [], sp = [], ROWS = [".##..##.", "#o######", "########", "########", ".######.", "..####..", "...##..."];
  var COL = ["#ff6b8b", "#ff8fab", "#ffb3c6", "#e84a6f", "#ffd0df"];
  function heart(cx, cy, cs, col, al) {
    for (var j = 0; j < 7; j++) for (var i = 0; i < 8; i++) {
      var ch = ROWS[j].charAt(i);
      if (ch === ".") continue;
      x.fillStyle = ch === "o" ? "#fff0f4" : col; x.globalAlpha = al;
      x.fillRect(Math.round(cx + (i - 4) * cs), Math.round(cy + (j - 3.5) * cs), cs, cs);
    }
  }
  function spawn(fresh) { return { x: Math.random() * w, y: fresh ? Math.random() * h : h + 30, vy: 22 + Math.random() * 40, ph: Math.random() * 6, cs: Math.random() < 0.15 ? 6 : 2 + Math.floor(Math.random() * 3), c: COL[Math.floor(Math.random() * 5)], a: 0.3 + Math.random() * 0.5 }; }
  return {
    fast: true,
    init: function () { hs = []; trail = []; sp = []; var n = Math.round(Math.min(70, w / 28)); for (var i = 0; i < n; i++) hs.push(spawn(true)); },
    draw: function (t, dt) {
      x.clearRect(0, 0, w, h);
      var beat = Math.pow(Math.max(0, Math.sin(t * 3.2)), 6), bs = Math.round(Math.min(w, h) * 0.04 * (1 + 0.12 * beat)), bx = w * 0.82, by = h * 0.32;
      var gr = x.createRadialGradient(bx, by, 0, bx, by, Math.max(w, h) * 0.5);
      gr.addColorStop(0, "rgba(255,107,139," + (0.12 + 0.06 * beat).toFixed(3) + ")"); gr.addColorStop(1, "rgba(255,107,139,0)");
      x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(0, 0, w, h);
      heart(bx, by, bs, "#ff6b8b", 0.09 + 0.05 * beat);
      hs.forEach(function (o, k) {
        o.ph += dt * 1.6; o.y -= o.vy * dt; o.x += Math.sin(o.ph) * 14 * dt;
        if (o.y < -60) hs[k] = spawn(false);
        var pu = 1 + 0.1 * Math.pow(Math.max(0, Math.sin(t * 3 + o.ph)), 4);
        heart(o.x, o.y, Math.max(2, Math.round(o.cs * pu)), o.c, o.a);
      });
      if (PTR.x >= 0 && Math.random() < dt * 14) trail.push({ x: PTR.x + (Math.random() - 0.5) * 14, y: PTR.y + (Math.random() - 0.5) * 14, vy: -(30 + Math.random() * 40), life: 0, cs: 2 + Math.floor(Math.random() * 2) });
      trail = trail.filter(function (o) { o.life += dt * 0.9; o.y += o.vy * dt; if (o.life >= 1) return false; heart(o.x, o.y, o.cs, "#ff8fab", 0.9 * (1 - o.life)); return true; });
      if (Math.random() < dt * 6) sp.push({ x: Math.random() * w, y: Math.random() * h, life: 0 });
      sp = sp.filter(function (o) {
        o.life += dt * 1.3; if (o.life >= 1) return false;
        x.globalAlpha = Math.sin(Math.PI * o.life) * 0.9; x.fillStyle = "#fff0f4";
        x.fillRect(Math.round(o.x) - 1, Math.round(o.y) - 5, 2, 10); x.fillRect(Math.round(o.x) - 5, Math.round(o.y) - 1, 10, 2);
        return true;
      });
      x.globalAlpha = 1;
    }
  };
}
