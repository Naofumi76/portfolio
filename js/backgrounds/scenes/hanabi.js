// Hanabi : feux d'artifice au-dessus d'une rivière. Une fusée part toutes les 1 à 2 secondes et explose en pivoine,
// anneau, saule, cœur ou double anneau. Un clic lance une fusée vers le point cliqué. Reflets dans l'eau, ville au loin.
import { x, w, h } from "../stage.js";
import { T } from "../../core/theme.js";
import { PTR } from "../../core/pointer.js";
import { rgba, hash } from "../../core/utils.js";

export default function hanabi() {
  var rockets = [], parts = [], flashes = [], nextL = 0.6, stars = [], boatX = 0;
  var PAL = [["#ffd060", "#ff8a3c"], ["#ff6b8b", "#ffb3c6"], ["#6fc3b2", "#9fe3d2"], ["#a78be0", "#d4c8ff"], ["#ffffff", "#cfe0ff"], ["#ff4a4a", "#ffa0a0"]];
  function launch(tx, ty) { rockets.push({ x: tx + (Math.random() - 0.5) * 60, y: h * 0.88, tx: tx, ty: ty, pal: PAL[Math.floor(Math.random() * PAL.length)], kind: Math.floor(Math.random() * 5) }); }
  function burst(cx, cy, pal, kind) {
    var n, i, a, sp2;
    flashes.push({ x: cx, y: cy, c: pal[0], life: 1 });
    if (kind === 3) {
      for (i = 0; i < 70; i++) {
        a = i / 70 * 6.283;
        parts.push({ x: cx, y: cy, vx: 16 * Math.pow(Math.sin(a), 3) * 9, vy: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 9, life: 1, max: 1.8, c0: pal[0], c1: pal[1], g: 40, d: 0.9, sz: 3 });
      }
    } else if (kind === 2) {
      for (i = 0; i < 70; i++) {
        a = Math.random() * 6.283; sp2 = 40 + Math.random() * 170;
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2, life: 1, max: 2.6, c0: "#ffd060", c1: "#ff8a3c", g: 110, d: 0.6, sz: 3, trail: true });
      }
    } else if (kind === 1 || kind === 4) {
      n = kind === 4 ? 84 : 48;
      for (i = 0; i < n; i++) {
        a = (i % 48) / 48 * 6.283; sp2 = kind === 4 ? (i < 36 ? 120 : 220) : 200;
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2, life: 1, max: 1.7, c0: kind === 4 && i < 36 ? pal[1] : pal[0], c1: pal[1], g: 60, d: 1.4, sz: 3 });
      }
    } else {
      for (i = 0; i < 90; i++) {
        a = Math.random() * 6.283; sp2 = 90 + Math.random() * 160;
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2, life: 1, max: 1.5 + Math.random() * 0.5, c0: pal[0], c1: pal[1], g: 80, d: 1.6, sz: 3 });
      }
    }
  }
  return {
    fast: true,
    init: function () {
      rockets = []; parts = []; flashes = []; nextL = 0.6; stars = []; boatX = w * 0.3;
      for (var i = 0; i < 40; i++) stars.push({ x: hash(i * 2.9), y: hash(i * 4.3) * 0.6, ph: i * 1.7 });
    },
    click: function (cx, cy) { launch(cx, Math.min(cy, h * 0.65)); },
    draw: function (t, dt) {
      var ry = Math.round(h * 0.9), q, i;
      x.clearRect(0, 0, w, h);
      x.fillStyle = T.ink;
      stars.forEach(function (st) { x.globalAlpha = 0.08 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.2 + st.ph)); x.fillRect(Math.round(st.x * w), Math.round(st.y * h), 2, 2); });
      flashes = flashes.filter(function (f) {                                // lueur d'une explosion sur le ciel
        f.life -= dt * 2.2; if (f.life <= 0) return false;
        var gr = x.createRadialGradient(f.x, f.y, 0, f.x, f.y, 320);
        gr.addColorStop(0, rgba(f.c, 0.2 * f.life)); gr.addColorStop(1, rgba(f.c, 0));
        x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(f.x - 320, f.y - 320, 640, 640);
        return true;
      });
      for (q = 0; q < w + 18; q += 18) {                                     // ville au loin, fenêtres allumées
        var bh = 24 + Math.round(hash(Math.floor(q / 18) * 1.9) * 70);
        x.fillStyle = "#0c0a16"; x.globalAlpha = 0.95; x.fillRect(q, ry - bh, 18, bh);
        x.fillStyle = T.amber;
        for (i = 0; i < 4; i++) if (hash(q * 0.37 + i * 3.3) > 0.55) { x.globalAlpha = 0.5; x.fillRect(q + 4 + (i % 2) * 7, ry - bh + 6 + Math.floor(i / 2) * 12, 4, 5); }
      }
      x.fillStyle = "#070612"; x.globalAlpha = 0.6; x.fillRect(0, ry, w, h - ry);   // rivière
      x.fillStyle = T.ink;
      for (i = 0; i < 6; i++) for (q = 0; q < w; q += 90) { x.globalAlpha = 0.05; x.fillRect(Math.round(q + (i * 37 + t * (8 + i * 2)) % 90), ry + 10 + i * 16, 40, 2); }
      boatX += 12 * dt; if (boatX > w + 60) boatX = -60;                      // petit bateau avec sa lanterne
      x.fillStyle = "#0a0710"; x.globalAlpha = 0.95; x.fillRect(Math.round(boatX), ry + 14, 36, 6); x.fillRect(Math.round(boatX) + 8, ry + 8, 16, 6);
      x.fillStyle = T.amber; x.globalAlpha = 0.8; x.fillRect(Math.round(boatX) + 14, ry + 4, 4, 4);
      nextL -= dt;
      if (nextL <= 0) {
        nextL = 0.9 + Math.random() * 1.6;
        var tx = PTR.x >= 0 && Math.random() < 0.4 ? PTR.x : w * (0.1 + 0.8 * Math.random());
        launch(tx, h * (0.12 + 0.38 * Math.random()));
      }
      rockets = rockets.filter(function (r) {
        r.y -= 520 * dt; r.x += (r.tx - r.x) * Math.min(1, dt * 1.2);
        if (parts.length < 1500) parts.push({ x: r.x, y: r.y + 6, vx: (Math.random() - 0.5) * 20, vy: 30, life: 1, max: 0.5, c0: "#ffd9a0", c1: "#ff8a3c", g: 0, d: 2, sz: 2 });
        x.fillStyle = "#ffe9b0"; x.globalAlpha = 0.95; x.fillRect(Math.round(r.x), Math.round(r.y), 3, 6);
        if (r.y <= r.ty) { burst(r.x, r.y, r.pal, r.kind); return false; }
        return true;
      });
      parts = parts.filter(function (pt) {
        pt.life -= dt / pt.max; if (pt.life <= 0) return false;
        var dk = Math.exp(-pt.d * dt);
        pt.vx *= dk; pt.vy = pt.vy * dk + pt.g * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt;
        if (pt.trail && Math.random() < dt * 14 && parts.length < 1500) parts.push({ x: pt.x, y: pt.y, vx: 0, vy: 0, life: 1, max: 0.7, c0: "#ffd060", c1: "#ff8a3c", g: 30, d: 2, sz: 2 });
        var al = Math.pow(pt.life, 0.7);
        x.fillStyle = pt.life > 0.45 ? pt.c0 : pt.c1; x.globalAlpha = al; x.fillRect(Math.round(pt.x), Math.round(pt.y), pt.sz, pt.sz);
        var yr = ry + (ry - pt.y) * 0.7;                                      // reflet dans la rivière
        if (pt.y < ry && yr < h) { x.globalAlpha = al * 0.3; x.fillRect(Math.round(pt.x), Math.round(yr), 2, 2); }
        return true;
      });
      x.globalAlpha = 1;
    }
  };
}
