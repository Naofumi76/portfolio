// Lune de sang : énorme lune rouge qui monte avec le scroll, entourée d'une fumée sombre (rouge foncé, cendre, noir) qui
// tourne autour d'elle, et d'une lueur forte. Crêtes sombres, arbres morts, brume basse, chauves-souris.
import { x, w, h } from "../stage.js";
import { discSprite } from "../sprites.js";
import { PTR } from "../../core/pointer.js";
import { hash } from "../../core/utils.js";

export default function sang() {
  var C = 10, sm = 0, bats = [], stars = [], moon = null, halos = [], R = 20, fumee = [];
  function ridge(base, amp, f, ph, par, col, al) {
    x.fillStyle = col; x.globalAlpha = al;
    for (var q = 0; q < w + C; q += C) {
      var X = q + sm * par, v = Math.abs(Math.sin(X * f + ph)) * 0.7 + Math.abs(Math.sin(X * f * 2.7 + ph)) * 0.3, y = Math.round(h * (base - amp * v) / C) * C;
      x.fillRect(q, y, C, h - y);
    }
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; R = Math.max(10, Math.round(Math.min(w, h) * 0.2 / C));
      moon = discSprite(R, C, "#a5242e");
      var g = moon.getContext("2d"), i, j, COLS = ["#4a0f18", "#3a3036", "#1a0a10", "#5a1a22"];
      for (j = -R; j <= R; j++) for (i = -R; i <= R; i++) {
        var d2 = i * i + j * j;
        if (d2 > R * R) continue;
        if (d2 > (R - 1) * (R - 1)) { g.fillStyle = "#e04a4a"; g.fillRect((i + R) * C, (j + R) * C, C - 1, C - 1); }
        else if (hash(Math.floor(i / 2) * 3.1 + Math.floor(j / 2) * 5.7) < 0.1) { g.fillStyle = "#7d1b25"; g.fillRect((i + R) * C, (j + R) * C, C - 1, C - 1); }
      }
      halos = [discSprite(R + 4, C, "#d0303a"), discSprite(R + 2, C, "#d0303a"), discSprite(R + 1, C, "#d0303a")];
      bats = []; stars = []; fumee = [];
      for (i = 0; i < 7; i++) bats.push({ x: Math.random() * w, y: h * (0.15 + Math.random() * 0.5), vx: (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 50), ph: Math.random() * 6, s: Math.random() < 0.4 ? 2 : 1 });
      for (i = 0; i < 50; i++) stars.push({ x: hash(i * 2.3), y: hash(i * 4.1) * 0.6, ph: i * 1.1 });
      for (i = 0; i < 70; i++) fumee.push({ a: Math.random() * 6.283, r: 1.05 + Math.random() * 0.9, sp: (0.12 + Math.random() * 0.22) * (i % 3 === 0 ? -1 : 1), sz: 14 + Math.random() * 30, col: COLS[i % 4], al: 0.14 + Math.random() * 0.18, ph: Math.random() * 6 });
    },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var max = Math.max(1, document.documentElement.scrollHeight - h), p = Math.min(1, sm / max);
      var mx = w * 0.62 - sm * 0.02, my = h * (0.5 - 0.14 * p), pulse = 0.85 + 0.15 * Math.sin(t * 0.9), i, q, RP = R * C;
      x.clearRect(0, 0, w, h);
      var gr = x.createRadialGradient(mx, my, 0, mx, my, h * 1.1);          // lueur large et forte
      gr.addColorStop(0, "rgba(200,30,40," + (0.62 * pulse).toFixed(3) + ")"); gr.addColorStop(0.3, "rgba(160,25,35," + (0.3 * pulse).toFixed(3) + ")"); gr.addColorStop(0.65, "rgba(100,15,28," + (0.1 * pulse).toFixed(3) + ")"); gr.addColorStop(1, "rgba(60,10,20,0)");
      x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(0, 0, w, h);
      var gr2 = x.createRadialGradient(mx, my, RP * 0.8, mx, my, RP * 2.4);  // éclat serré autour du disque
      gr2.addColorStop(0, "rgba(255,70,70," + (0.34 * pulse).toFixed(3) + ")"); gr2.addColorStop(1, "rgba(255,70,70,0)");
      x.fillStyle = gr2; x.fillRect(0, 0, w, h);
      x.fillStyle = "#ffd6d6";
      stars.forEach(function (st) { x.globalAlpha = 0.08 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.1 + st.ph)); x.fillRect(Math.round(st.x * w), Math.round(st.y * h), 2, 2); });
      x.imageSmoothingEnabled = false;
      [[0.09, halos[0]], [0.15, halos[1]], [0.22, halos[2]]].forEach(function (hl) { x.globalAlpha = hl[0] * pulse; x.drawImage(hl[1], Math.round(mx - hl[1].width / 2), Math.round(my - hl[1].height / 2)); });
      fumee.forEach(function (f) { f.a += f.sp * dt; });
      function puffs(front) {                                                // fumée en orbite : derrière la lune, puis devant elle
        fumee.forEach(function (f) {
          var sn = Math.sin(f.a);
          if ((sn > 0) !== front) return;
          var rr = (f.r + 0.08 * Math.sin(t * 0.6 + f.ph)) * RP, sz = Math.max(C, Math.round(f.sz / C) * C);
          x.globalAlpha = f.al * (0.7 + 0.3 * Math.sin(t * 0.8 + f.ph)); x.fillStyle = f.col;
          x.fillRect(Math.round((mx + Math.cos(f.a) * rr) / C) * C - sz / 2, Math.round((my + sn * rr * 0.55) / C) * C - sz / 2, sz, sz);
        });
      }
      puffs(false);
      x.globalAlpha = 0.92; x.drawImage(moon, Math.round(mx - moon.width / 2), Math.round(my - moon.height / 2));
      puffs(true);
      ridge(0.8, 0.12, 0.0014, 1.1, 0.05, "#1a1020", 0.75);
      ridge(0.9, 0.09, 0.0021, 3.4, 0.14, "#0d0912", 0.95);
      x.fillStyle = "#0a0710"; x.globalAlpha = 0.95;
      for (var k = -1; k <= Math.ceil((w + sm * 0.2) / 520) + 1; k++) {       // arbres morts sur la crête de devant
        var wx = k * 520 + hash(k * 2.7) * 300, sx = Math.round(wx - sm * 0.2), gy = Math.round(h * 0.92), th = 90 + Math.round(hash(k * 5.1) * 70);
        if (sx < -80 || sx > w + 80) continue;
        x.fillRect(sx, gy - th, 8, th);
        for (i = 0; i < 4; i++) {
          var side = i % 2 ? 1 : -1, by0 = gy - th + i * 14, len = 3 + Math.floor(hash(k + i) * 3);
          for (q = 1; q <= len; q++) x.fillRect(sx + (side > 0 ? 8 : 0) + side * q * 8 - (side < 0 ? 8 : 0), by0 - q * 6, 8, 6);
        }
      }
      x.fillStyle = "#d27a82";                                               // brume basse qui dérive
      for (k = 0; k < 4; k++) {
        var fy = Math.round(h * (0.72 + 0.06 * k)), fo = Math.sin(t * 0.15 + k) * 40;
        x.globalAlpha = 0.045;
        for (q = -200; q < w + 200; q += 160) x.fillRect(Math.round(q + fo + k * 37), fy, 220, 36);
      }
      bats.forEach(function (b) {                                            // chauves-souris : elles battent des ailes et fuient le curseur
        b.ph += dt * 9; b.x += b.vx * dt; b.y += Math.sin(b.ph * 0.35) * 22 * dt;
        if (PTR.x >= 0) { var dx = b.x - PTR.x, dy = b.y - PTR.y, d2 = dx * dx + dy * dy; if (d2 < 22500 && d2 > 1) { var d = Math.sqrt(d2); b.x += dx / d * 160 * dt; b.y += dy / d * 160 * dt; } }
        if (b.x > w + 40) b.x = -40; if (b.x < -40) b.x = w + 40;
        var fl = Math.round(Math.sin(b.ph) * 5 * b.s), sz = 3 * b.s;
        x.fillStyle = "#0a0710"; x.globalAlpha = 0.9;
        x.fillRect(Math.round(b.x), Math.round(b.y), sz, sz);
        x.fillRect(Math.round(b.x - 3 * sz), Math.round(b.y - fl), 3 * sz, Math.max(2, sz - 1));
        x.fillRect(Math.round(b.x + sz), Math.round(b.y - fl), 3 * sz, Math.max(2, sz - 1));
      });
      x.globalAlpha = 1;
    }
  };
}
