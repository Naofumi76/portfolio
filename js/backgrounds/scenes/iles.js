// Îles flottantes : une vaste mer de nuages en bas (trois couches qui roulent), des îles qui flottent doucement
// au-dessus et dedans, des cascades qui tombent dans les nuages, quelques fines traînées de nuage discrètes
import { x, w, h, aim } from "../stage.js";
import { hash } from "../../core/utils.js";

export default function iles() {
  var C = 6, SC = 8, sm = 0, wisps = [], isl = [], CS = [];
  var SEA = [
    { base: 0.84, amp: 0.07, f: 0.004, col: "#6f7ab8", hi: "#aab4e0", a: 0.32, par: 0.06, v: 5, ph: 0.5 },
    { base: 0.90, amp: 0.065, f: 0.0055, col: "#98a4d8", hi: "#d4dcff", a: 0.4, par: 0.14, v: 9, ph: 2.1 },
    { base: 0.96, amp: 0.05, f: 0.0075, col: "#cfd8ff", hi: "#ffffff", a: 0.5, par: 0.26, v: 15, ph: 4.2 }
  ];
  function mk(wd, ht) { var cv = document.createElement("canvas"); cv.width = wd; cv.height = ht; return cv; }
  function cloudSprite(wc, hc, seed) {
    var cv = mk(wc, hc), g = cv.getContext("2d"), cols = Math.ceil(wc / C), rows = Math.ceil(hc / C), puffs = [], k, i, j;
    for (k = 0; k < 5; k++) puffs.push([cols * (0.18 + 0.64 * hash(seed + k)), rows * 0.62, rows * (0.28 + 0.22 * hash(seed + k + 9))]);
    for (j = 0; j < rows * 0.8; j++) for (i = 0; i < cols; i++) for (k = 0; k < 5; k++) {
      var dx = i - puffs[k][0], dy = (j - puffs[k][1]) / 0.8;
      if (dx * dx + dy * dy <= puffs[k][2] * puffs[k][2]) { g.fillStyle = j > rows * 0.62 ? "#b8c3ee" : "#e6ecff"; g.fillRect(i * C, j * C, C - 1, C - 1); break; }
    }
    return cv;
  }
  function islandSprite(hwc, kind, seed) {
    var depth = Math.round(hwc * 0.9), top = 10, rows = top + 4 + depth + 2, cols = hwc * 2 + 5, cv = mk(cols * C, rows * C), g = cv.getContext("2d");
    function cell(i, j, col) { g.fillStyle = col; g.fillRect(i * C, j * C, C - 1, C - 1); }
    function tyAt(i) { return top + Math.round(Math.pow(Math.abs(i) / hwc, 2) * 1.5); }
    var i, j, di, dj;
    for (i = -hwc; i <= hwc; i++) {
      var ci = i + hwc + 2, edge = Math.abs(i) / hwc, ty = tyAt(i);
      cell(ci, ty, "#8fd9b6"); cell(ci, ty + 1, "#5fb59a"); cell(ci, ty + 2, "#8a6272"); cell(ci, ty + 3, "#7a5a63");
      var dd = Math.round(depth * (1 - Math.pow(edge, 1.3)) * (0.75 + 0.5 * hash(seed + i * 1.7)));
      for (j = 0; j < dd; j++) cell(ci, ty + 4 + j, j % 3 === 2 ? "#352a42" : "#4a3a52");
    }
    function tree(i0) {
      var ci0 = i0 + hwc + 2, tj = tyAt(i0);
      for (j = 1; j <= 3; j++) cell(ci0, tj - j, "#6b4a58");
      for (dj = -3; dj <= 0; dj++) for (di = -3; di <= 3; di++) if (di * di + dj * dj * 1.4 <= 10) cell(ci0 + di, tj - 4 + dj, (di + dj) % 2 ? "#f4a6c0" : "#e88aab");
    }
    if (kind === 0 || kind === 2) tree(-Math.round(hwc * 0.35));
    if (kind === 2) tree(Math.round(hwc * 0.3));
    if (kind === 1) {
      var hc = hwc + 2, tj = tyAt(0);
      for (j = 1; j <= 3; j++) for (di = -2; di <= 2; di++) cell(hc + di, tj - j, "#e9e3d3");
      cell(hc, tj - 2, "#f0a45d");
      for (j = 0; j < 3; j++) for (di = -(3 - j); di <= 3 - j; di++) cell(hc + di, tj - 4 - j, "#c4524f");
    }
    if (kind === 3) for (di = -2; di <= 2; di++) for (j = 1; j <= 5 - Math.abs(di) * 2 + 1; j++) cell(hwc + 2 + di * 2, tyAt(0) - j, (di + j) % 2 ? "#6fc3b2" : "#9fe3d2");
    cv.wfx = (hwc * 2 + 1) * C; cv.wfy = (top + 2) * C;
    return cv;
  }
  return {
    fast: true,
    init: function () {
      sm = window.scrollY; wisps = []; isl = [];
      CS = [cloudSprite(260, 96, 3), cloudSprite(190, 72, 8), cloudSprite(340, 110, 13)];
      for (var i = 0; i < 5; i++) wisps.push({ sp: CS[i % 3], x: Math.random() * (w + 400), y: (0.06 + 0.5 * Math.random()) * h, v: 3 * (0.7 + 0.6 * Math.random()), par: 0.04 });
      isl = [
        { fx: 0.12, fy: 0.34, hw: 10, kind: 0, par: 0.14, wf: false, seed: 3, ph: 0.4 },
        { fx: 0.52, fy: 0.16, hw: 14, kind: 1, par: 0.08, wf: true, seed: 7, ph: 2.1 },
        { fx: 0.84, fy: 0.46, hw: 9, kind: 2, par: 0.2, wf: true, seed: 11, ph: 3.3 },
        { fx: 0.3, fy: 0.62, hw: 7, kind: 0, par: 0.24, wf: false, seed: 5, ph: 4.4 },
        { fx: 0.92, fy: 0.14, hw: 6, kind: 3, par: 0.05, wf: false, seed: 13, ph: 5.2 }
      ].sort(function (a, b) { return a.par - b.par; });
      isl.forEach(function (o) { o.spr = islandSprite(o.hw, o.kind, o.seed); });
    },
    draw: function (t, dt) {
      sm = dt ? sm + (window.scrollY - sm) * Math.min(1, dt * 8) : window.scrollY;
      var a = aim(t), i;
      x.clearRect(0, 0, w, h);
      var gr = x.createLinearGradient(0, 0, 0, h * 0.7);
      gr.addColorStop(0, "rgba(130,150,255,0.10)"); gr.addColorStop(1, "rgba(130,150,255,0)");
      x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.imageSmoothingEnabled = false;
      wisps.forEach(function (c) {                                           // quelques traînées de nuage très discrètes
        var span = w + c.sp.width, X = ((c.x + t * c.v - sm * c.par * 0.5) % span + span) % span - c.sp.width;
        x.globalAlpha = 0.12; x.drawImage(c.sp, Math.round(X), Math.round(c.y - sm * c.par * 0.15));
      });
      function sea(li) {                                                     // mer de nuages : sommets arrondis, creux marqués
        var L = SEA[li], off = sm * L.par + t * L.v;
        for (var q = 0; q < w + SC; q += SC) {
          var X = (q + off) * L.f, v = Math.abs(Math.sin(X * 0.5 + L.ph)) * 0.55 + Math.abs(Math.sin(X * 1.9 + L.ph * 2)) * 0.3 + Math.abs(Math.sin(X * 4.3 + L.ph * 3)) * 0.15;
          var dxm = Math.abs(q - a.x);
          if (li > 0 && dxm < 200) v += 0.3 * (1 - dxm / 200) * li / 2;      // les nuages se soulèvent vers le curseur
          var y = Math.round(h * (L.base - L.amp * v) / SC) * SC;
          x.globalAlpha = L.a; x.fillStyle = L.col; x.fillRect(q, y, SC, h - y);
          x.globalAlpha = L.a * 0.8; x.fillStyle = L.hi; x.fillRect(q, y, SC, SC * 2);
        }
      }
      sea(0);
      isl.forEach(function (o) {
        var X = o.fx * w - o.spr.width / 2 - sm * o.par * 0.2 - (a.x - w / 2) * 0.03 * o.par * 8, Y = o.fy * h - o.spr.height * 0.45 - sm * o.par * 0.35 + Math.sin(t * 0.6 + o.ph) * 6 + (a.y - h / 2) * -0.01 * o.par * 8;
        x.globalAlpha = 0.95; x.drawImage(o.spr, Math.round(X), Math.round(Y));
        if (o.wf) {                                                          // cascade qui tombe du bord de l'île jusque dans les nuages
          var wx = Math.round(X + o.spr.wfx), wy = Math.round(Y + o.spr.wfy), L = Math.max(80, Math.min(420, Math.round(h * 0.9 - wy))), n = Math.round(L / 8);
          for (i = 0; i < n; i++) {
            x.globalAlpha = 0.6 * (1 - i / n); x.fillStyle = ((i * 8 - t * 90) % 24 + 24) % 24 < 12 ? "#cfe8ff" : "#8fc0f0";
            x.fillRect(wx, wy + i * 8, 5, 8);
          }
          x.fillStyle = "#e6ecff";
          for (i = 0; i < 3; i++) { x.globalAlpha = 0.18 * (1 - ((t * 0.5 + i / 3) % 1)); x.fillRect(wx - 10 - i * 4, wy + L - ((t * 0.5 + i / 3) % 1) * 20, 24 + i * 8, 6); }
        }
      });
      sea(1); sea(2);
      x.globalAlpha = 1;
    }
  };
}
