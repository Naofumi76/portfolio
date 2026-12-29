// Mer pixel en parallaxe : soleil animé le jour, lune et étoiles la nuit (selon le scroll), phare sur son îlot
import { x, w, h } from "../stage.js";
import { T } from "../../core/theme.js";
import { rgba, hash } from "../../core/utils.js";

export default function mer() {
  var C = 12, sm = 0;
  var L = [
    { d: 3, k: 0.12, a: 0.16, base: 0.80, A: [0.09, 0.04], f: [0.0019, 0.0063], ph: 1.3 },
    { d: 7, k: 0.28, a: 0.26, base: 0.87, A: [0.07, 0.03], f: [0.0027, 0.0081], ph: 4.1 },
    { d: 12, k: 0.55, a: 0.42, base: 0.94, A: [0.05, 0.02], f: [0.0041, 0.0113], ph: 2.2 }
  ];
  var stars = [], sd = 11;
  for (var k = 0; k < 40; k++) {
    sd = (sd * 16807) % 2147483647; var sx = sd / 2147483647;
    sd = (sd * 16807) % 2147483647; stars.push({ x: sx, y: sd / 2147483647 * 0.6, ph: k * 1.7 });
  }
  function sq(cx, cy) { x.fillRect(Math.round(cx / C) * C, Math.round(cy / C) * C, C - 1, C - 1); }
  function ss(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  // Anneaux pixel qui s'étendent autour d'un astre
  function rings(cx, cy, R, col, a0, speed, count, spread, t) {
    for (var r = 0; r < count; r++) {
      var ph = (t * speed + r) % count, rad = R + 1.2 + ph * spread, n = Math.ceil(rad) + 1;
      x.fillStyle = rgba(col, a0 * (1 - ph / count));
      for (var j = -n; j <= n; j++) for (var i = -n; i <= n; i++)
        if (Math.abs(Math.sqrt(i * i + j * j) - rad) < 0.55) sq(cx + i * C, cy + j * C);
    }
  }
  // Lumière douce qui teinte tout le ciel autour de l'astre
  function glow(cx, cy, col, f, day, t) {
    var R = Math.max(w, h) * (day ? 0.62 : 0.5), a = (day ? 0.13 : 0.1) * f * (0.92 + 0.08 * Math.sin(t * 0.8));
    var g = x.createRadialGradient(cx, cy, 0, cx, cy, R);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(0.4, rgba(col, a * 0.35)); g.addColorStop(1, rgba(col, 0));
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }
  function sun(cx, cy, t) {
    var R = 4.2, i, j;
    rings(cx, cy, R, T.amber, 0.24, 0.9, 3, 1.3, t);
    x.fillStyle = rgba(T.amber, 0.5);                   // rayons qui tournent et respirent
    for (var k = 0; k < 12; k++) {
      var a = k * Math.PI / 6 + t * 0.12, len = (k % 2 ? 2.6 : 1.8) + 0.7 * Math.sin(t * 2.2 + k);
      for (var s = R + 1.1; s < R + 1.1 + len; s += 0.6) sq(cx + Math.cos(a) * s * C, cy + Math.sin(a) * s * C);
    }
    x.fillStyle = rgba(T.amber, 0.62);
    for (j = -5; j <= 5; j++) for (i = -5; i <= 5; i++) if (i * i + j * j <= R * R) sq(cx + i * C, cy + j * C);
    x.fillStyle = rgba(T.ink, 0.22);
    for (j = -3; j <= 3; j++) for (i = -3; i <= 3; i++) if (i * i + j * j <= 4.8) sq(cx + i * C, cy + j * C);
  }
  function moon(cx, cy, t) {                            // croissant clair avec un halo froid et doux
    var R = 4.2, i, j, n, breathe = 0.85 + 0.15 * Math.sin(t * 0.9);
    [[R + 4, 0.035], [R + 2.6, 0.05], [R + 1.4, 0.07]].forEach(function (d) {
      x.fillStyle = rgba(T.ink, d[1] * breathe);
      n = Math.ceil(d[0]);
      for (j = -n; j <= n; j++) for (i = -n; i <= n; i++) if (i * i + j * j <= d[0] * d[0]) sq(cx + i * C, cy + j * C);
    });
    rings(cx, cy, R + 1, T.ink, 0.15, 0.3, 2, 1.8, t);
    x.fillStyle = rgba(T.ink, 0.55 + 0.1 * Math.sin(t * 0.9));
    for (j = -5; j <= 5; j++) for (i = -5; i <= 5; i++)
      if (i * i + j * j <= R * R && (i - 2) * (i - 2) + (j + 1) * (j + 1) > 14) sq(cx + i * C, cy + j * C);
  }
  // Emplacement de l'îlot : dans la marge de droite, et le niveau de l'eau y est plat (une baie abritée, sans changer de style)
  function spot(sy) {
    var mg = Math.max(0.03 * w, (w - Math.min(1520, 0.94 * w)) / 2), lx = Math.round(w - Math.max(110, mg * 0.5 + 60) - sy * 0.06);
    return lx < -300 || lx > w + 300 ? null : { x: lx, y: Math.round(h * 0.93 / C) * C };
  }
  // Phare sur un petit îlot rocheux (herbe au sommet). Il est dessiné derrière la couche de vagues de devant, dont la surface
  // est aplatie autour de lui : l'eau vient lécher sa base, et la roche descend sous la surface. La lampe s'allume la nuit.
  function lighthouse(t, p, cove) {
    if (!cove) return;
    var u = 6, k, i, lx = cove.x, wl = cove.y + 4, night = ss((p - 0.4) / 0.2), yTop = wl - 10 * u, ty = yTop - 16 * u;
    var rows = [[20, "#2b2a3a"], [18, "#2b2a3a"], [15, "#34334a"], [12, "#34334a"], [8, "#3b3a52"]];   // largeur en cases, de l'eau vers le sommet
    x.fillStyle = "#2b2a3a"; x.globalAlpha = 0.97; x.fillRect(Math.round(lx - 10 * u), wl, 20 * u, h - wl + 2);   // la roche descend sous l'eau
    for (k = 0; k < rows.length; k++) {
      var rw = rows[k][0] * u, ry2 = wl - (k + 1) * 2 * u;
      x.fillStyle = rows[k][1]; x.globalAlpha = 0.97; x.fillRect(Math.round(lx - rw / 2), ry2, rw, 2 * u);
      x.fillStyle = "#4a4963"; x.globalAlpha = 0.5;
      for (i = 0; i < 4; i++) { var hv = hash(k * 7.3 + i * 3.1); x.fillRect(Math.round(lx - rw / 2 + hv * (rw - u)), ry2 + (i % 2) * u, u, u); }
    }
    x.fillStyle = "#4f9a7e"; x.globalAlpha = 0.9; x.fillRect(Math.round(lx - 4 * u), yTop - 3, 8 * u, 5);
    x.fillRect(Math.round(lx + 2 * u), yTop - 7, 2 * u, 5); x.fillRect(Math.round(lx - 4 * u), yTop - 6, u, 4);
    for (k = 0; k < 8; k++) {                                                                          // tour : bandes blanches et rouges
      var wd = (4 - k * 0.12) * u;
      x.fillStyle = k % 2 ? "#b8454a" : T.ink; x.globalAlpha = 0.9;
      x.fillRect(Math.round(lx - wd / 2), yTop - (k + 1) * 2 * u, Math.round(wd), 2 * u);
    }
    x.fillStyle = "#1b1726"; x.globalAlpha = 0.95; x.fillRect(Math.round(lx - 0.6 * u), yTop - 2 * u, Math.round(1.2 * u), 2 * u);
    x.fillRect(lx - 3 * u, ty - u, 6 * u, u);
    x.fillStyle = T.amber; x.globalAlpha = 0.45 + 0.5 * night + 0.1 * Math.sin(t * 5) * night;
    x.fillRect(lx - u, ty - 3 * u, 2 * u, 2 * u);
    x.fillStyle = "#b8454a"; x.globalAlpha = 0.95;
    x.fillRect(Math.round(lx - 1.6 * u), Math.round(ty - 3.8 * u), Math.round(3.2 * u), Math.round(0.8 * u));
    x.fillRect(lx - u, Math.round(ty - 4.6 * u), 2 * u, Math.round(0.8 * u));
    x.fillRect(Math.round(lx - 0.4 * u), ty - 5 * u - 2, Math.round(0.8 * u), u);
    if (night > 0.02) {
      var ly = ty - 2 * u, cs = Math.cos(t * 0.9), dir = cs >= 0 ? 1 : -1, len = Math.abs(cs);
      x.fillStyle = T.amber;
      for (k = 1; k <= 3; k++) { x.globalAlpha = 0.06 * night; x.fillRect(lx - k * 3 * u, ly - k * 3 * u, k * 6 * u, k * 6 * u); }
      x.fillStyle = "#fff1c0";
      for (k = 0; k < 36; k++) {                                                                        // faisceau : un cône qui s'allonge puis se retourne
        var dd = k / 36, bx = lx + dir * (u + dd * len * 620), hh = 3 + dd * 26;
        x.globalAlpha = 0.26 * (1 - dd) * night * (0.4 + 0.6 * len);
        x.fillRect(Math.round(dir > 0 ? bx : bx - 18), Math.round(ly - hh), 18, Math.round(hh * 2));
      }
    }
    x.globalAlpha = 1;
  }
  // Écume à la surface, dessinée après la couche de devant pour rester visible
  function foam(t, cove) {
    if (!cove) return;
    var u = 6, i;
    x.fillStyle = T.ink;
    for (i = -13; i <= 13; i++) {
      var fy = cove.y - 2 + Math.round(Math.sin(t * 2 + i * 0.7) * 2);
      x.globalAlpha = 0.55; x.fillRect(cove.x + i * u, fy, u - 1, 3);
      if (i % 2 === 0) { x.globalAlpha = 0.28; x.fillRect(cove.x + i * u + 3, fy + 5, u, 2); }
    }
    x.globalAlpha = 1;
  }
  return {
    fast: true,
    init: function () { sm = window.scrollY; },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 7) : window.scrollY;   // lissage du scroll
      var sy = sm, max = Math.max(1, document.documentElement.scrollHeight - h), p = Math.min(1, sy / max);
      var day = p < 0.5, q = (day ? p : p - 0.5) / 0.5;
      // u : avancée sur l'arc. L'astre naît et meurt sous la mer, en fondu, pour ne jamais apparaître d'un coup.
      var u = day ? 0.06 + 0.94 * q : 0.94 * q;
      var f = ss(u / 0.08) * ss((1 - u) / 0.08);
      var bx = w * (0.03 + 0.94 * u), by = h * 0.84 - Math.sin(Math.PI * u) * h * 0.52;
      x.clearRect(0, 0, w, h);
      if (!day) {
        var vis = ss(q / 0.3);
        stars.forEach(function (st) {
          var a = (0.25 + 0.35 * Math.sin(t * 1.5 + st.ph)) * vis;
          if (a > 0.02) { x.fillStyle = rgba(T.ink, a); x.fillRect(Math.round(st.x * w / C) * C, Math.round(st.y * h / C) * C, C / 2, C / 2); }
        });
      }
      if (f > 0.01) {
        glow(bx, by, day ? T.amber : T.teal, f, day, t);
        x.globalAlpha = f;
        if (day) sun(bx, by, t); else moon(bx, by, t);
        x.globalAlpha = 1;
      }
      var cove = spot(sy);
      L.forEach(function (l, li) {
        if (li === 2) lighthouse(t, p, cove);
        var off = sy * l.k + t * l.d;
        for (var px = 0; px < w + C; px += C) {
          var X = px + off;
          var y = h * (l.base - l.A[0] * Math.sin(X * l.f[0] + l.ph) - l.A[1] * Math.sin(X * l.f[1] + l.ph * 2));
          y = Math.round(y / C) * C;
          if (li === 2 && cove) { var mk = ss((Math.abs(px - cove.x) - 70) / 220); y = Math.round((cove.y * (1 - mk) + y * mk) / C) * C; }   // eau plate autour de l'îlot
          x.fillStyle = rgba(T.rule, l.a); x.fillRect(px, y, C, h - y);
          if (li === 2) { x.fillStyle = rgba(T.teal, 0.4); x.fillRect(px, y, C, 3); }
        }
      });
      foam(t, cove);
    }
  };
}
