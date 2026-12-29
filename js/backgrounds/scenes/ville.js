// Ville pixel de nuit : trois couches de gratte-ciels en parallaxe, fenêtres qui s'allument et s'éteignent
import { x, w, h } from "../stage.js";
import { T } from "../../core/theme.js";
import { rgba, hash } from "../../core/utils.js";

export default function ville() {
  var layers = [], stars = [], sm = 0;
  function gen(seed, n, wmin, wmax, hmin, hmax) {
    var arr = [], pos = 0;
    for (var i = 0; i < n; i++) {
      var bw = Math.round(wmin + hash(seed + i) * (wmax - wmin)), bh = Math.round(hmin + hash(seed + 100 + i) * (hmax - hmin));
      arr.push({ x: pos, w: bw, h: bh, id: seed + i }); pos += bw + Math.round(hash(seed + 200 + i) * 10);
    }
    return { b: arr, total: pos };
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY;
      var n = Math.ceil(w / 55) + 24;
      layers = [
        Object.assign(gen(1, n, 50, 110, h * 0.14, h * 0.34), { k: 0.08, a: 0.14, lit: 0 }),
        Object.assign(gen(500, n, 50, 100, h * 0.1, h * 0.28), { k: 0.2, a: 0.22, lit: 0.3 }),
        Object.assign(gen(900, n, 55, 95, h * 0.07, h * 0.2), { k: 0.45, a: 0.34, lit: 0.6 })
      ];
      stars = [];
      for (var i = 0; i < 40; i++) stars.push({ x: hash(i * 3.1), y: hash(i * 5.7) * 0.5, ph: i * 1.3 });
    },
    draw: function (t, dt) {
      x.clearRect(0, 0, w, h);
      stars.forEach(function (st) {
        x.fillStyle = rgba(T.ink, 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.2 + st.ph)));
        x.fillRect(Math.round(st.x * w), Math.round(st.y * h), 2, 2);
      });
      var sy = window.scrollY;
      sm = dt ? sm + (sy - sm) * Math.min(1, dt * 9) : sy;   // le décor rattrape le scroll en douceur
      sy = sm;
      layers.forEach(function (L) {
        var off = sy * L.k;
        L.b.forEach(function (b) {
          var px = ((b.x - off) % L.total + L.total) % L.total;
          for (var rep = 0; rep < 2; rep++) {
            var X = Math.round(px - rep * L.total);
            if (X > w || X + b.w < 0) continue;
            var top = Math.round(h - b.h);
            x.fillStyle = rgba(T.rule, L.a); x.fillRect(X, top, b.w, b.h);
            if (L.lit > 0) {
              var cs = Math.floor((b.w - 8) / 10), rs = Math.floor((b.h - 10) / 14);
              x.fillStyle = T.amber;
              for (var cj = 0; cj < rs; cj++) for (var ci = 0; ci < cs; ci++) {
                var ph = hash(b.id * 31 + ci * 7 + cj * 13);
                if (ph > 0.3 && Math.sin(t * 0.12 + ph * 60) > -0.35) {
                  x.globalAlpha = L.lit * (0.6 + 0.4 * ph);
                  x.fillRect(X + 5 + ci * 10, top + 7 + cj * 14, 5, 7);
                }
              }
              x.globalAlpha = 1;
            }
          }
        });
      });
    }
  };
}
