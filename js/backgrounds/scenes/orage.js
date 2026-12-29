// Orage : nuages noirs qui roulent et s'éclairent de l'intérieur, éclairs ramifiés qui frappent les collines (un clic en
// déclenche un où tu cliques), grosse pluie oblique avec éclaboussures, arbre qui plie dans le vent.
import { x, w, h } from "../stage.js";

export default function orage() {
  var C = 10, sm = 0, drops = [], splash = [], bolts = [], flash = 0, boltT = 0, nextB = 3;
  function mix(c1, c2, k) {
    var a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    return "rgb(" + Math.round((a >> 16) * (1 - k) + (b >> 16) * k) + "," + Math.round(((a >> 8) & 255) * (1 - k) + ((b >> 8) & 255) * k) + "," + Math.round((a & 255) * (1 - k) + (b & 255) * k) + ")";
  }
  function makeBolt(x0, y0, x1, y1, depth, out) {
    var pts = [[x0, y0]], n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 28)), k;
    for (k = 1; k < n; k++) { var f = k / n; pts.push([x0 + (x1 - x0) * f + (Math.random() - 0.5) * 36, y0 + (y1 - y0) * f]); }
    pts.push([x1, y1]);
    out.push({ pts: pts, w: depth === 0 ? 3 : 1.5 });
    if (depth < 2) for (k = 2; k < pts.length - 1; k += 3) if (Math.random() < 0.5) makeBolt(pts[k][0], pts[k][1], pts[k][0] + (Math.random() - 0.5) * 220, pts[k][1] + 60 + Math.random() * 120, depth + 1, out);
  }
  function strike(cx) { bolts = []; makeBolt(cx, h * 0.25, cx + (Math.random() - 0.5) * 80, h * 0.9, 0, bolts); flash = 1; boltT = 0.35; }
  function cloudLayer(base, amp, f, ph, par, v, c1, c2, t, lit, al) {
    x.fillStyle = mix(c1, c2, lit); x.globalAlpha = al;
    for (var q = 0; q < w + C; q += C) {
      var X = (q + sm * par + t * v) * f, vv = Math.abs(Math.sin(X * 0.5 + ph)) * 0.55 + Math.abs(Math.sin(X * 1.9 + ph * 2)) * 0.3 + Math.abs(Math.sin(X * 4.3 + ph * 3)) * 0.15;
      x.fillRect(q, 0, C, Math.round(h * (base + amp * vv) / C) * C);
    }
  }
  function hill(base, amp, f, ph, par, col, lit) {
    x.fillStyle = mix(col, "#2a3350", lit); x.globalAlpha = 0.97;
    for (var q = 0; q < w + C; q += C) {
      var X = (q + sm * par) * f, y = Math.round(h * (base - amp * (0.6 * Math.sin(X + ph) + 0.4 * Math.sin(X * 2.3 + ph * 2))) / C) * C;
      x.fillRect(q, y, C, h - y);
    }
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; drops = []; splash = []; bolts = []; flash = 0; boltT = 0; nextB = 3;
      for (var i = 0; i < Math.max(120, Math.min(360, Math.round(w / 5))); i++) drops.push({ x: Math.random() * (w + 200), y: Math.random() * h, v: 700 + Math.random() * 300, l: 12 + Math.random() * 10 });
    },
    click: function (cx) { strike(cx); },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var i, gy = Math.round(h * 0.92);
      nextB -= dt;
      if (nextB <= 0) { nextB = 3 + Math.random() * 4; strike(w * (0.1 + 0.8 * Math.random())); }
      var fl = 0;
      if (boltT > 0) { boltT -= dt; fl = boltT > 0.22 ? 1 : boltT > 0.16 ? 0.25 : boltT > 0.1 ? 0.9 : Math.max(0, boltT / 0.1 * 0.5); }
      else flash = 0;
      x.clearRect(0, 0, w, h);
      cloudLayer(0.2, 0.12, 0.0035, 0.5, 0.03, 8, "#2a3148", "#7f8fc0", t, fl * 0.8, 0.85);          // nuages : l'éclair les éclaire de l'intérieur
      cloudLayer(0.16, 0.1, 0.0045, 2.1, 0.06, 14, "#1d2234", "#6a7ab0", t, fl * 0.7, 0.9);
      cloudLayer(0.1, 0.1, 0.0058, 4.2, 0.1, 22, "#141826", "#505e90", t, fl * 0.6, 0.95);
      if (boltT > 0 && fl > 0) {
        [[4, 0.25, "#9fc0ff"], [0, 0.95, "#ffffff"]].forEach(function (st) {
          x.strokeStyle = st[2]; x.globalAlpha = st[1] * fl;
          bolts.forEach(function (b) { x.lineWidth = b.w + st[0]; x.beginPath(); x.moveTo(b.pts[0][0], b.pts[0][1]); for (var k = 1; k < b.pts.length; k++) x.lineTo(b.pts[k][0], b.pts[k][1]); x.stroke(); });
        });
      }
      hill(0.82, 0.06, 0.003, 1.2, 0.06, "#10131c", fl * 0.5);
      hill(0.9, 0.05, 0.004, 3.4, 0.14, "#07090e", fl * 0.4);
      var tx = Math.round(w * 0.2 - sm * 0.14), ty = Math.round(h * 0.9), sw = Math.round(Math.sin(t * 3) * 3 + 4);   // arbre qui plie dans le vent
      x.fillStyle = "#04060a"; x.globalAlpha = 0.97; x.fillRect(tx, ty - 60, 8, 60);
      for (i = 0; i < 5; i++) x.fillRect(tx - 18 + sw * (i + 1) / 3 + i * 3, ty - 70 - i * 10, 44 - i * 8, 10);
      x.strokeStyle = "rgba(170,195,230,0.35)"; x.lineWidth = 1; x.globalAlpha = 1; x.beginPath();
      drops.forEach(function (d) {                                                                    // pluie : traits obliques, éclaboussures au sol
        d.y += d.v * dt; d.x -= 180 * dt;
        if (d.y > gy) { if (Math.random() < 0.4) splash.push({ x: d.x, y: gy, life: 0 }); d.y = -20; d.x = Math.random() * (w + 200); }
        if (d.x < -20) d.x += w + 200;
        x.moveTo(d.x, d.y); x.lineTo(d.x + 5, d.y - d.l);
      });
      x.stroke();
      x.fillStyle = "#cfe0ff";
      splash = splash.filter(function (s2) {
        s2.life += dt * 3; if (s2.life >= 1) return false;
        x.globalAlpha = 0.7 * (1 - s2.life); var o = s2.life * 8, hh = Math.sin(s2.life * Math.PI) * 6;
        x.fillRect(Math.round(s2.x - o), Math.round(s2.y - hh), 2, 2); x.fillRect(Math.round(s2.x + o), Math.round(s2.y - hh), 2, 2);
        return true;
      });
      if (fl > 0) { x.globalAlpha = fl * 0.16; x.fillStyle = "#bccdff"; x.fillRect(0, 0, w, h); }
      x.globalAlpha = 1;
    }
  };
}
