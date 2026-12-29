// Jeu de la vie : le curseur fait naître des cellules. La partie continue là où elle en était quand on revient sur ce fond.
import { x, w, h } from "../stage.js";
import { PTR } from "../../core/pointer.js";
import { state } from "../../core/state.js";
import { T } from "../../core/theme.js";

export default function vie() {
  var S = 14, cols, rows, g, age, last = 0, pg = null, pa = null;
  function seed(f) { for (var k = 0; k < g.length; k++) if (Math.random() < f) { g[k] = 1; age[k] = 0; } }
  function step() {
    var n = new Uint8Array(cols * rows), a = new Uint8Array(cols * rows), pop = 0;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var s = 0;
      for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++)
        if (di || dj) s += g[((j + dj + rows) % rows) * cols + (i + di + cols) % cols];
      var k = j * cols + i, al = g[k], v = al ? (s === 2 || s === 3) : s === 3;
      if (v) { n[k] = 1; a[k] = al ? Math.min(age[k] + 1, 255) : 0; pop++; }
    }
    g = n; age = a;
    if (pop < cols * rows * 0.012) seed(0.05);
  }
  return {
    fast: true,
    init: function () {
      var nc = Math.ceil(w / S), nr = Math.ceil(h / S);
      if (g && nc === cols && nr === rows) return;
      cols = nc; rows = nr; g = new Uint8Array(cols * rows); age = new Uint8Array(cols * rows); seed(0.05);
      for (var q = 0; q < 40; q++) step();   // quelques générations d'avance, pour ne pas montrer le semis brut
      pg = g.slice(); pa = age.slice();
    },
    draw: function (t) {
      var gap = state.lite ? 0.24 : 0.12, mx = PTR.x, my = PTR.y, i, j;
      if (t - last > gap) {
        last = t; pg = g.slice(); pa = age.slice();
        if (mx >= 0) {
          var ci = Math.floor(mx / S), cj = Math.floor(my / S);
          for (var dj = -2; dj <= 2; dj++) for (var di = -2; di <= 2; di++) {
            var ii = ci + di, jj = cj + dj;
            if (ii >= 0 && jj >= 0 && ii < cols && jj < rows && Math.random() < 0.5) { g[jj * cols + ii] = 1; age[jj * cols + ii] = 0; }
          }
        }
        step();
      }
      // f : avancée entre deux générations (0 à 1). Les cellules qui naissent apparaissent en fondu, celles qui meurent s'éteignent.
      var f = Math.max(0, Math.min(1, (t - last) / gap));
      x.clearRect(0, 0, w, h);
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
        var k = j * cols + i, now = g[k], was = pg[k];
        if (!now && !was) continue;
        var a = now ? age[k] : pa[k], m = now && was ? 1 : now ? f : 1 - f;
        var al = (a < 2 ? 0.55 : a < 8 ? 0.3 : 0.15) * m;
        if (mx >= 0) { var ddx = i * S - mx, ddy = j * S - my, dd = Math.sqrt(ddx * ddx + ddy * ddy); if (dd < 240) al = Math.min(1, al * (1 + (1 - dd / 240) * 2.4)); }
        x.globalAlpha = al; x.fillStyle = a < 2 ? T.amber : a < 8 ? T.teal : T.muted;
        x.fillRect(i * S + 1, j * S + 1, S - 2, S - 2);
      }
      x.globalAlpha = 1;
    }
  };
}
