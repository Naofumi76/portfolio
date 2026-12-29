// Japon : Fuji enneigé devant un grand soleil rouge, torii dans la marge, lanternes qui se balancent, pétales
import { x, w, h } from "../stage.js";
import { discSprite } from "../sprites.js";
import { T } from "../../core/theme.js";
import { rgba, hash } from "../../core/utils.js";

export default function japon() {
  var C = 8, sm = 0, petals = [], clouds = [], sun = null, LAMPS = [0.12, 0.3, 0.5, 0.7, 0.88];
  function fuji(px, cx, H, hw, by) {
    var d = Math.abs(px - cx);
    if (d >= hw) return by;
    return by - H * Math.pow(Math.min(1 - d / hw, 0.94), 1.3) + (hash(Math.floor(px / C) * 2.3) - 0.5) * 6;
  }
  return {
    fast: true,
    init: function () {
      petals = []; clouds = []; sm = window.scrollY;
      sun = discSprite(Math.max(8, Math.round(h * 0.17 / C)), C, "#d9454b");
      var n = Math.round(Math.min(40, w / 40)), i;
      for (i = 0; i < n; i++) petals.push({ x: Math.random() * w, y: Math.random() * h, vy: 20 + Math.random() * 24, ph: Math.random() * 6, sw: 14 + Math.random() * 20, s: Math.random() < 0.3 ? 2 : 1 });
      for (i = 0; i < 12; i++) clouds.push({ x: Math.random() * w, y: h * (0.18 + Math.random() * 0.35), w: 120 + Math.random() * 260, sp: 4 + Math.random() * 8 });
    },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var by = Math.round(h * 0.95), H = h * 0.5, hw = h * 0.85, cx = w * 0.62 - sm * 0.04, q, i;
      var mg = Math.max(0.03 * w, (w - Math.min(1520, 0.94 * w)) / 2);
      x.clearRect(0, 0, w, h);
      x.globalAlpha = 0.45 + 0.05 * Math.sin(t * 0.8); x.drawImage(sun, cx - sun.width / 2, by - H * 0.95 - h * 0.04 - sun.height / 2);   // soleil levant
      x.fillStyle = T.ink;
      clouds.forEach(function (cl) {                                     // bandes de nuages
        var cxp = ((cl.x + t * cl.sp) % (w + cl.w) + (w + cl.w)) % (w + cl.w) - cl.w;
        x.globalAlpha = 0.1; x.fillRect(Math.round(cxp), Math.round(cl.y), Math.round(cl.w), C); x.fillRect(Math.round(cxp + cl.w * 0.2), Math.round(cl.y - C), Math.round(cl.w * 0.5), C);
      });
      for (q = 0; q < w + C; q += C) {                                   // Fuji, calotte de neige
        var y = Math.round(fuji(q + C / 2, cx, H, hw, by));
        if (y >= by) continue;
        x.globalAlpha = 0.96; x.fillStyle = "#2a2a4a"; x.fillRect(q, y, C, by - y);
        var snow = (by - y) - H * 0.66;
        if (snow > 0) { x.globalAlpha = 0.85; x.fillStyle = "#e8ecff"; x.fillRect(q, y, C, Math.min(by - y, Math.round(snow * 0.9 + hash(Math.floor(q / C) * 3.1) * 14))); }
      }
      x.fillStyle = T.ink; x.globalAlpha = 0.06; x.fillRect(0, by - 70, w, 70);   // brume au pied de la montagne
      x.fillStyle = "#0f1020"; x.globalAlpha = 0.95;
      for (q = 0; q < w + C; q += C) { var gy = Math.round(h * (0.96 - 0.02 * Math.abs(Math.sin((q + sm * 0.15) * 0.005))) / C) * C; x.fillRect(q, gy, C, h - gy); }
      // torii dans la marge de gauche
      var tx = Math.round(Math.max(90, mg * 0.5 + 40) - sm * 0.1), tg = Math.round(h * 0.96);
      x.fillStyle = "#c0392b"; x.globalAlpha = 0.9;
      x.fillRect(tx - 60, tg - 130, 14, 130); x.fillRect(tx + 46, tg - 130, 14, 130);
      x.fillRect(tx - 84, tg - 150, 168, 14); x.fillRect(tx - 92, tg - 158, 12, 10); x.fillRect(tx + 80, tg - 158, 12, 10); x.fillRect(tx - 56, tg - 112, 112, 9);
      x.fillStyle = "#1a1018"; x.globalAlpha = 0.9; x.fillRect(tx - 84, tg - 156, 168, 6); x.fillRect(tx - 64, tg - 8, 22, 8); x.fillRect(tx + 42, tg - 8, 22, 8);
      LAMPS.forEach(function (f, k) {                                    // lanternes suspendues, qui se balancent
        var len = 40 + 40 * hash(f * 11), ang = Math.sin(t * 0.9 + f * 7) * 0.12, lx = f * w, bx = lx + Math.sin(ang) * len, ly = Math.cos(ang) * len, fl = 0.9 + 0.1 * Math.sin(t * 7 + k);
        x.strokeStyle = rgba(T.ink, 0.25); x.lineWidth = 1; x.beginPath(); x.moveTo(lx, 0); x.lineTo(bx, ly); x.stroke();
        x.fillStyle = T.amber; x.globalAlpha = 0.05 * fl; x.fillRect(bx - 28, ly - 14, 56, 52); x.globalAlpha = 0.08 * fl; x.fillRect(bx - 18, ly - 6, 36, 36);
        x.fillStyle = "#d9454b"; x.globalAlpha = 0.92; x.fillRect(Math.round(bx - 9), Math.round(ly), 18, 24);
        x.fillStyle = "#8a1f2a"; x.fillRect(Math.round(bx - 9), Math.round(ly), 18, 3); x.fillRect(Math.round(bx - 9), Math.round(ly + 21), 18, 3);
      });
      x.fillStyle = "#f4a6c0";
      petals.forEach(function (pt) {                                     // pétales de cerisier
        pt.ph += dt * 2; pt.y += pt.vy * dt; pt.x += (10 + Math.sin(pt.ph) * pt.sw) * dt;
        if (pt.y > h + 10) { pt.y = -10; pt.x = Math.random() * w; }
        if (pt.x > w + 10) pt.x = -10;
        x.globalAlpha = 0.8; var u = pt.s * 2;
        if (Math.floor(pt.ph * 1.2) % 2) x.fillRect(Math.round(pt.x), Math.round(pt.y), u * 2, u); else x.fillRect(Math.round(pt.x), Math.round(pt.y), u, u * 2);
      });
      x.globalAlpha = 1;
    }
  };
}
