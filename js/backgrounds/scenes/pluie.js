// Pluie pixel : les gouttes éclaboussent le bord haut des fenêtres du site, et ton curseur sert de parapluie
import { x, w, h, winRects } from "../stage.js";
import { T } from "../../core/theme.js";
import { PTR } from "../../core/pointer.js";
import { rgba } from "../../core/utils.js";

export default function pluie() {
  var drops = [], splash = [];
  function reset(d, fresh) { d.x = Math.random() * w; d.y = fresh ? Math.random() * h : -10 - Math.random() * 80; d.v = 380 + Math.random() * 260; d.l = 6 + Math.random() * 8; }
  function hit(px, py) { for (var k = 0; k < 4; k++) splash.push({ x: px, y: py, vx: (Math.random() - 0.5) * 120, vy: -(60 + Math.random() * 120), life: 1 }); }
  return {
    fast: true,
    init: function () {
      drops = []; splash = [];
      var n = Math.round(Math.min(260, w / 7));
      for (var i = 0; i < n; i++) { var d = {}; reset(d, true); drops.push(d); }
    },
    draw: function (t, dt) {
      var rects = winRects();
      x.clearRect(0, 0, w, h);
      x.fillStyle = rgba(T.teal, 0.5);
      drops.forEach(function (d) {
        var py = d.y, got = false;
        d.y += d.v * dt; d.x += 30 * dt;
        for (var k = 0; k < rects.length; k++) {
          var r = rects[k];
          if (py < r.t && d.y >= r.t && d.x > r.l && d.x < r.r) { hit(d.x, r.t); got = true; break; }
        }
        if (!got && PTR.x >= 0) { var dx = d.x - PTR.x, dy = d.y - PTR.y; if (dx * dx + dy * dy < 900) { hit(d.x, d.y); got = true; } }
        if (got || d.y > h || d.x > w) reset(d, false);
        x.fillRect(d.x, d.y, 2, d.l);
      });
      x.fillStyle = T.ink;
      splash = splash.filter(function (s) { s.life -= dt * 2.5; return s.life > 0; });
      splash.forEach(function (s) { s.vy += 700 * dt; s.x += s.vx * dt; s.y += s.vy * dt; x.globalAlpha = s.life * 0.7; x.fillRect(s.x, s.y, 2, 2); });
      x.globalAlpha = 1;
    }
  };
}
