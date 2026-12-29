// Espace : nébuleuse, étoiles qui s'étirent quand tu scrolles (vitesse lumière), trou noir avec son disque d'accrétion
// et sa lentille gravitationnelle, planète à anneaux, comètes. Le curseur éclaire les étoiles proches.
import { x, w, h, aim } from "../stage.js";
import { discSprite } from "../sprites.js";
import { hash } from "../../core/utils.js";

export default function espace() {
  var sm = 0, prev = 0, vel = 0, stars = [], neb = null, disk = [], holeImg = null, comet = null, nextC = 5, planet = null;
  var SC = ["#ffffff", "#cfe0ff", "#ffe9b0", "#ffc8d8"];
  function noise(px, py) {
    var xi = Math.floor(px), yi = Math.floor(py), fx = px - xi, fy = py - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(xi * 1.3 + yi * 7.1), b = hash((xi + 1) * 1.3 + yi * 7.1), c = hash(xi * 1.3 + (yi + 1) * 7.1), d = hash((xi + 1) * 1.3 + (yi + 1) * 7.1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function planetSprite(r) {
    var cell = 6, n = r * 2 + 1, cv = document.createElement("canvas"), g, BANDS = ["#c9a37a", "#a87f5a", "#dfc39a"];
    cv.width = n * cell; cv.height = n * cell; g = cv.getContext("2d");
    for (var j = -r; j <= r; j++) for (var i = -r; i <= r; i++) {
      if (i * i + j * j > r * r) continue;
      var shade = (i * 0.5 + j * 0.8) / r;
      g.fillStyle = BANDS[Math.abs(Math.floor((j + r) / 2)) % 3]; g.fillRect((i + r) * cell, (j + r) * cell, cell - 1, cell - 1);
      if (shade > 0.15) { g.fillStyle = "rgba(0,0,0," + Math.min(0.6, shade * 0.6).toFixed(2) + ")"; g.fillRect((i + r) * cell, (j + r) * cell, cell - 1, cell - 1); }
    }
    return cv;
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; prev = sm; vel = 0; stars = []; disk = []; comet = null; nextC = 5;
      var i, j, n = Math.max(120, Math.min(450, Math.round(w * h / 5000)));
      for (i = 0; i < n; i++) stars.push({ x: Math.random() * w, y: Math.random() * h, z: 0.2 + Math.random() * 0.8, ph: Math.random() * 6, c: SC[Math.floor(Math.random() * 4)] });
      var cs = 8, nw = Math.ceil((w + 240) / cs), nh = Math.ceil((h + 240) / cs), g;
      neb = document.createElement("canvas"); neb.width = nw * cs; neb.height = nh * cs; g = neb.getContext("2d");
      for (j = 0; j < nh; j++) for (i = 0; i < nw; i++) {                    // nébuleuse : bruit lissé, violet, turquoise et rose
        var v = noise(i * 0.05, j * 0.05) * 0.6 + noise(i * 0.11 + 9, j * 0.11) * 0.3 + noise(i * 0.23, j * 0.23 + 4) * 0.1;
        if (v < 0.52) continue;
        var hue = noise(i * 0.03 + 20, j * 0.03);
        g.globalAlpha = Math.min(0.45, (v - 0.52) * 1.3); g.fillStyle = hue < 0.38 ? "#8f5fd0" : hue < 0.66 ? "#4fb5c8" : "#e0609a"; g.fillRect(i * cs, j * cs, cs - 1, cs - 1);
      }
      holeImg = discSprite(Math.max(3, Math.round(Math.min(w, h) * 0.05 / 6)), 6, "#000");
      for (i = 0; i < 280; i++) disk.push({ a: Math.random() * 6.283, r: 1.4 + Math.random() * 1.9 });
      planet = planetSprite(Math.max(8, Math.round(Math.min(w, h) * 0.07 / 6)));
    },
    draw: function (t, dt) {
      sm = window.scrollY;
      vel += ((dt ? (sm - prev) / Math.max(dt, 0.016) : 0) - vel) * Math.min(1, dt * 6); prev = sm;
      var a = aim(t), i;
      x.clearRect(0, 0, w, h);
      x.imageSmoothingEnabled = false;
      x.globalAlpha = 0.9; x.drawImage(neb, Math.round(-120 - sm * 0.04 + Math.sin(t * 0.03) * 20), Math.round(-120 - sm * 0.02));
      stars.forEach(function (st) {                                          // étoiles : elles s'étirent dans le sens du scroll
        st.x += st.z * 3 * dt; if (st.x > w + 4) st.x = -4;
        var y = (((st.y - sm * st.z * 0.25) % h) + h) % h, L = Math.min(120, Math.abs(vel) * 0.04 * st.z), dd = Math.hypot(st.x - a.x, y - a.y);
        var al = 0.25 + 0.5 * st.z * (0.6 + 0.4 * Math.sin(t * 1.5 + st.ph)), sz = st.z > 0.7 ? 3 : 2;
        if (dd < 160) al = Math.min(1, al + (1 - dd / 160) * 0.5);
        x.fillStyle = st.c; x.globalAlpha = al;
        if (L > 3) x.fillRect(Math.round(st.x), Math.round(vel > 0 ? y : y - L), sz, Math.round(L)); else x.fillRect(Math.round(st.x), Math.round(y), sz, sz);
      });
      var px = w * 0.14 - sm * 0.03, py = h * 0.72 - sm * 0.05, pr = planet.width / 2;
      function ringPts(front) {                                              // anneau de la planète : moitié derrière, moitié devant
        x.fillStyle = "#e6d8b8"; x.globalAlpha = 0.55;
        for (var an = 0; an < 6.283; an += 0.07) { var sn = Math.sin(an); if ((sn > 0) !== front) continue; x.fillRect(Math.round(px + Math.cos(an) * pr * 1.9), Math.round(py + sn * pr * 0.45), 3, 3); }
      }
      ringPts(false); x.globalAlpha = 1; x.drawImage(planet, Math.round(px - pr), Math.round(py - pr)); ringPts(true);
      var hx = w * 0.72 - sm * 0.02, hy = h * 0.38 - sm * 0.04, R = holeImg.width / 2;
      function diskPts(front) {
        disk.forEach(function (d) {
          var sn = Math.sin(d.a);
          if ((sn > 0) !== front) return;
          var k = (d.r - 1.4) / 1.9;
          x.fillStyle = k < 0.3 ? "#fff0c0" : k < 0.65 ? "#ffb060" : "#e0603a"; x.globalAlpha = 0.85 - k * 0.4;
          x.fillRect(Math.round(hx + Math.cos(d.a) * d.r * R), Math.round(hy + sn * d.r * R * 0.3), 3, 3);
        });
      }
      disk.forEach(function (d) { d.a += 1.3 / Math.pow(d.r, 1.5) * dt; });
      diskPts(false);
      x.globalAlpha = 1; x.drawImage(holeImg, Math.round(hx - R), Math.round(hy - R));
      x.fillStyle = "#ffcf80"; x.globalAlpha = 0.5 + 0.2 * Math.sin(t * 2);   // anneau de photons
      for (var an = 0; an < 6.283; an += 0.08) x.fillRect(Math.round(hx + Math.cos(an) * R * 1.12), Math.round(hy + Math.sin(an) * R * 1.12), 3, 3);
      x.globalAlpha = 0.35;                                                   // lentille gravitationnelle : le disque arrière apparaît au-dessus du trou
      for (var an2 = Math.PI * 1.05; an2 < Math.PI * 1.95; an2 += 0.07) x.fillRect(Math.round(hx + Math.cos(an2) * R * 1.6), Math.round(hy + Math.sin(an2) * R * 1.45 - R * 0.1), 3, 3);
      diskPts(true);
      nextC -= dt;
      if (nextC <= 0 && !comet) { nextC = 6 + Math.random() * 6; comet = { x: Math.random() * w * 0.6, y: Math.random() * h * 0.3, life: 1 }; }
      if (comet) {
        comet.x += 480 * dt; comet.y += 220 * dt; comet.life -= dt * 0.9;
        for (i = 0; i < 12; i++) { x.fillStyle = "#cfe0ff"; x.globalAlpha = Math.max(0, comet.life) * (1 - i / 12) * 0.8; x.fillRect(Math.round(comet.x - i * 11), Math.round(comet.y - i * 5), 4, 4); }
        if (comet.life <= 0) comet = null;
      }
      x.globalAlpha = 1;
    }
  };
}
