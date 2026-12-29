// Volcan : cône principal et petit volcan voisin, coulées de lave, éruptions, éclairs dans le panache de cendres,
// cendres et braises dans l'air, rivière de lave au premier plan, et de temps en temps un dragon qui traverse la lueur
import { x, w, h } from "../stage.js";
import { T } from "../../core/theme.js";
import { PTR } from "../../core/pointer.js";
import { hash } from "../../core/utils.js";

export default function volcan() {
  var C = 8, sm = 0, bombs = [], smoke = [], pops = [], ash = [], emb = [], stars = [], bolt = null, flash = 0, dragon = null;
  var nextE = 1.5, nextL = 4, nextD = 14;
  var STREAMS = [[-0.85, 0.3], [-0.4, 1.7], [0.1, 2.9], [0.55, 4.1], [0.9, 5.2]];
  function prof(px, cx, H, hw, by) {
    var d = Math.abs(px - cx), cr = hw * 0.07;
    if (d >= hw) return by;
    var y = by - H * Math.pow(1 - Math.max(d, cr) / hw, 0.85);
    if (d < cr) y += (cr - d) * 0.9;
    return y + (hash(Math.floor(px / C) * 1.7) - 0.5) * 8;
  }
  function crater(H, hw, by) { var cr = hw * 0.07; return by - H * Math.pow(1 - cr / hw, 0.85) + cr * 0.45; }
  function cone(cx, H, hw, by, col, gk, pulse) {
    for (var q = 0; q < w + C; q += C) {
      var y = Math.round(prof(q + C / 2, cx, H, hw, by));
      if (y >= by) continue;
      var d = Math.abs(q - cx) / hw, glow = 0.22 * gk * Math.pow(Math.max(0, 1 - d * 1.6), 2);
      x.globalAlpha = 0.96; x.fillStyle = col; x.fillRect(q, y, C, by - y);
      x.globalAlpha = glow * pulse; x.fillStyle = "#ff6a2a"; x.fillRect(q, y, C, Math.min(by - y, 70));
      x.globalAlpha = 0.18; x.fillStyle = T.ink; x.fillRect(q, y, C, 2);
    }
  }
  function glowAt(gx, gy, rad, k) {
    var gr = x.createRadialGradient(gx, gy, 0, gx, gy, rad);
    gr.addColorStop(0, "rgba(255,110,40," + k.toFixed(3) + ")"); gr.addColorStop(0.45, "rgba(200,50,30," + (k * 0.3).toFixed(3) + ")"); gr.addColorStop(1, "rgba(120,20,20,0)");
    x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(0, 0, w, h);
  }
  function dragonAt(dx, dy, flap, dir) {
    var u = 4;
    function R(px, py, wd, ht) { x.fillRect(Math.round(dx + dir * px * u - (dir < 0 ? wd * u : 0)), Math.round(dy + py * u), wd * u, ht * u); }
    x.fillStyle = "#0a0710"; x.globalAlpha = 0.92;
    R(0, 0, 8, 2); R(8, -1, 3, 2); R(11, -2, 3, 2); R(-6, 1, 6, 1); R(-10, 1, 4, 1);
    var fl = Math.round(Math.sin(flap) * 4);
    R(1, -2 - fl, 2, 1); R(0, -4 - fl, 3, 2); R(-1, -7 - fl, 4, 3);
    R(4, -2 - fl, 2, 1); R(4, -5 - fl, 3, 3); R(3, -9 - fl, 5, 4);
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; bombs = []; smoke = []; pops = []; bolt = null; flash = 0; dragon = null; nextE = 1.5; nextL = 4; nextD = 14;
      stars = []; ash = []; emb = [];
      var i, na = Math.round(Math.min(110, w / 16)), ne = Math.round(Math.min(60, w / 30));
      for (i = 0; i < 40; i++) stars.push({ x: hash(i * 2.1), y: hash(i * 3.7) * 0.5, ph: i * 1.3 });
      for (i = 0; i < na; i++) ash.push({ x: Math.random() * w, y: Math.random() * h, vy: 14 + Math.random() * 18, ph: Math.random() * 6 });
      for (i = 0; i < ne; i++) emb.push({ x: Math.random() * w, y: Math.random() * h, vy: 20 + Math.random() * 30, ph: Math.random() * 6 });
    },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var by = Math.round(h * 0.97), H = h * 0.56, hw = h * 0.62, cx = w * 0.7 - sm * 0.06, cy = crater(H, hw, by), pulse = 0.85 + 0.15 * Math.sin(t * 1.7);
      var H2 = h * 0.3, hw2 = h * 0.34, cx2 = w * 0.16 - sm * 0.03, cy2 = crater(H2, hw2, by), q, i, s2;
      x.clearRect(0, 0, w, h);
      glowAt(cx, cy, h * 0.85, 0.26 * pulse); glowAt(cx2, cy2, h * 0.45, 0.14 * pulse);
      x.fillStyle = "#ffb090";
      stars.forEach(function (st) { x.globalAlpha = 0.1 + 0.2 * (0.5 + 0.5 * Math.sin(t * 1.2 + st.ph)); x.fillRect(Math.round(st.x * w), Math.round(st.y * h), 2, 2); });
      cone(cx2, H2, hw2, by, "#1c1424", 0.6, pulse);                         // petit volcan voisin, plus loin
      cone(cx, H, hw, by, "#231a2b", 1, pulse);
      STREAMS.forEach(function (st) {                                        // coulées de lave : la luminosité descend la pente
        for (s2 = 0.02; s2 < 0.97; s2 += 0.02) {
          var px = cx + st[0] * (cr0(hw) + s2 * (hw - cr0(hw))) * 0.92 + Math.sin(s2 * 9 + st[1]) * 7, py = prof(px, cx, H, hw, by);
          if (py >= by) continue;
          var br = 0.55 + 0.45 * Math.sin(s2 * 14 - t * 2.2 + st[1]);
          x.globalAlpha = Math.min(1, (0.9 - s2 * 0.35) * br); x.fillStyle = s2 < 0.25 ? "#ffd060" : s2 < 0.6 ? "#ff8a3c" : "#e0452e";
          x.fillRect(Math.round(px), Math.round(py), 6, 8 + Math.round(s2 * 8));
        }
      });
      nextE -= dt;
      if (nextE <= 0) {                                                      // éruption : une gerbe de braises
        nextE = 3 + Math.random() * 3;
        for (i = 0; i < 28; i++) bombs.push({ x: cx + (Math.random() - 0.5) * 20, y: cy, vx: (Math.random() - 0.5) * 260, vy: -(260 + Math.random() * 340), c: Math.random() < 0.5 ? "#ffd060" : "#ff7a30" });
      }
      bombs = bombs.filter(function (b) {
        b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (PTR.x >= 0) { var dx = b.x - PTR.x, dy = b.y - PTR.y, d2 = dx * dx + dy * dy; if (d2 < 10000 && d2 > 1) { var dd = Math.sqrt(d2); b.vx += dx / dd * 400 * dt; b.vy += dy / dd * 400 * dt; } }
        if (b.y > by) return false;
        x.fillStyle = b.c; x.globalAlpha = 0.9; x.fillRect(Math.round(b.x), Math.round(b.y), 5, 5);
        x.globalAlpha = 0.35; x.fillRect(Math.round(b.x - b.vx * 0.04), Math.round(b.y - b.vy * 0.04), 3, 3);
        return true;
      });
      if (Math.random() < dt * 6) smoke.push({ x: cx + (Math.random() - 0.5) * 24, y: cy - 4, vy: -(30 + Math.random() * 30), life: 0, k: 1 });
      if (Math.random() < dt * 2) smoke.push({ x: cx2 + (Math.random() - 0.5) * 12, y: cy2 - 4, vy: -(24 + Math.random() * 20), life: 0, k: 0.5 });
      smoke = smoke.filter(function (sp) {
        sp.life += dt * 0.16; sp.y += sp.vy * dt; sp.x += (14 + 12 * Math.sin(sp.life * 8)) * dt;
        if (sp.life >= 1) return false;
        var sz = Math.max(C, Math.round((8 + sp.life * 46) * sp.k / C) * C);
        x.globalAlpha = 0.3 * (1 - sp.life); x.fillStyle = "#3a2b40"; x.fillRect(Math.round(sp.x / C) * C, Math.round(sp.y / C) * C, sz, sz);
        return true;
      });
      nextL -= dt;
      if (nextL <= 0) {                                                      // éclair dans le panache de cendres
        nextL = 4 + Math.random() * 5; flash = 1;
        var bx = cx + (Math.random() - 0.5) * 80, byy = cy - 110 - Math.random() * 120, pts = [[bx, byy]];
        for (i = 0; i < 8; i++) { bx += (Math.random() - 0.5) * 30; byy += 16 + Math.random() * 14; pts.push([bx, byy]); }
        bolt = { pts: pts, t: 0.18 };
      }
      if (bolt) {
        bolt.t -= dt;
        [[6, 0.25, "#ffb070"], [2, 0.95, "#fff6e0"]].forEach(function (st) {
          x.strokeStyle = st[2]; x.lineWidth = st[0]; x.globalAlpha = st[1]; x.beginPath(); x.moveTo(bolt.pts[0][0], bolt.pts[0][1]);
          for (var k = 1; k < bolt.pts.length; k++) x.lineTo(bolt.pts[k][0], bolt.pts[k][1]);
          x.stroke();
        });
        if (bolt.t <= 0) bolt = null;
      }
      nextD -= dt;
      if (nextD <= 0 && !dragon) { nextD = 22 + Math.random() * 14; var dr = Math.random() < 0.5 ? 1 : -1; dragon = { x: dr > 0 ? -80 : w + 80, y: h * (0.12 + Math.random() * 0.22), dir: dr, ph: 0 }; }
      if (dragon) {                                                          // un dragon qui traverse la lueur
        dragon.x += dragon.dir * 110 * dt; dragon.ph += dt * 6; dragon.y += Math.sin(dragon.ph * 0.3) * 10 * dt;
        dragonAt(dragon.x, dragon.y, dragon.ph, dragon.dir);
        if (dragon.x < -120 || dragon.x > w + 120) dragon = null;
      }
      x.fillStyle = "#9a90a8";
      ash.forEach(function (o) {                                             // cendres qui tombent
        o.ph += dt * 1.5; o.y += o.vy * dt; o.x += (8 + Math.sin(o.ph) * 10) * dt;
        if (o.y > h + 6) { o.y = -6; o.x = Math.random() * w; } if (o.x > w + 6) o.x = -6;
        x.globalAlpha = 0.35; x.fillRect(Math.round(o.x), Math.round(o.y), 2, 2);
      });
      x.fillStyle = "#ff8a3c";
      emb.forEach(function (o) {                                             // braises qui montent
        o.ph += dt * 2; o.y -= o.vy * dt; o.x += Math.sin(o.ph) * 10 * dt;
        if (o.y < -6) { o.y = h + 6; o.x = Math.random() * w; }
        x.globalAlpha = 0.5 + 0.4 * Math.sin(o.ph * 3); x.fillRect(Math.round(o.x), Math.round(o.y), 3, 3);
      });
      x.fillStyle = "#0f0a14"; x.globalAlpha = 0.95;                          // roches au premier plan
      for (q = 0; q < w + C; q += C) { var gy = Math.round(h * (0.965 - 0.03 * Math.abs(Math.sin((q + sm * 0.2) * 0.004 + 1))) / C) * C; x.fillRect(q, gy, C, h - gy); }
      var ry = Math.round(h * 0.985);                                         // rivière de lave tout en bas
      for (q = 0; q < w + C; q += C) {
        var yy = ry + Math.round(Math.sin(q * 0.02 + t * 0.5) * 3);
        x.fillStyle = "#ff6a2a"; x.globalAlpha = 0.07; x.fillRect(q, yy - 22, C, 22);
        x.fillStyle = "#ff8a3c"; x.globalAlpha = 0.6 + 0.25 * Math.sin(q * 0.03 + t * 1.6); x.fillRect(q, yy, C, Math.max(6, h - yy));
        x.fillStyle = "#ffd060"; x.globalAlpha = 0.25 * (0.5 + 0.5 * Math.sin(q * 0.05 - t * 2)); x.fillRect(q, yy, C, 3);
      }
      if (Math.random() < dt * 8) pops.push({ x: Math.random() * w, life: 0 });
      x.fillStyle = "#ffe08a";
      pops = pops.filter(function (o) { o.life += dt * 1.6; if (o.life >= 1) return false; x.globalAlpha = 1 - o.life; x.fillRect(Math.round(o.x), Math.round(ry - Math.sin(o.life * Math.PI) * 14), 4, 4); return true; });
      if (flash > 0) { x.globalAlpha = flash * 0.12; x.fillStyle = "#ffbe8c"; x.fillRect(0, 0, w, h); flash = Math.max(0, flash - dt * 6); }
      x.globalAlpha = 1;
    }
  };
  function cr0(hw) { return hw * 0.07; }
}
