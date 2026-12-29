// Le nom est dessiné en pixels. Ils arrivent en désordre, se remettent en place, et fuient la souris.
// Le canvas couvre toute la largeur de l'écran : les pixels repoussés ne disparaissent plus.
import { pixelRatio, state } from "../core/state.js";
import { T } from "../core/theme.js";
import { reducedMotion as reduce } from "../core/utils.js";

export function initHeroName() {
  var G = {
    N: ["10001","11001","10101","10101","10101","10011","10001"],
    A: ["01110","10001","10001","11111","10001","10001","10001"],
    T: ["11111","00100","00100","00100","00100","00100","00100"],
    H: ["10001","10001","10001","11111","10001","10001","10001"],
    S: ["01111","10000","10000","01110","00001","00001","11110"],
    I: ["01110","00100","00100","00100","00100","00100","01110"],
    E: ["11111","10000","10000","11110","10000","10000","11111"],
    R: ["11110","10001","10001","11110","10100","10010","10001"]
  };
  var lines = ["NATHAN", "SANNIER"], COLS = 41, ROWS = 16, JUNK = ["teal", "amber", "muted"];
  var cv = document.getElementById("hero"), slot = document.getElementById("slot"), hero = cv.parentElement;
  var ctx = cv.getContext("2d");
  var pts = [], cell = 8, W = 0, H = 0, frame = 0, mouse = { x: -9999, y: -9999 };

  function place() {
    var hr = hero.getBoundingClientRect(), sr = slot.getBoundingClientRect();
    W = document.documentElement.clientWidth; H = hero.offsetHeight + 160;
    var dpr = pixelRatio();
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + "px"; cv.style.height = H + "px"; cv.style.left = (-hr.left) + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var ox = sr.left, oy = sr.top - hr.top;
    pts.forEach(function (p) { p.tx = ox + p.lx; p.ty = oy + p.ly; });
  }
  function build() {
    cell = Math.max(4, Math.min(24, Math.floor(slot.parentElement.clientWidth / COLS)));
    slot.style.width = cell * COLS + "px"; slot.style.height = cell * ROWS + "px";
    pts = []; frame = 0;
    lines.forEach(function (line, li) {
      line.split("").forEach(function (ch, ci) {
        G[ch].forEach(function (row, y) {
          row.split("").forEach(function (bit, x) {
            if (bit !== "1") return;
            pts.push({
              lx: (ci * 6 + x) * cell, ly: (li * 9 + y) * cell, tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0,
              wait: 0, col: Math.random() < 0.13 ? "amber" : "ink", junk: JUNK[Math.floor(Math.random() * 3)]
            });
          });
        });
      });
    });
    place();
    pts.forEach(function (p) {
      p.x = reduce ? p.tx : Math.random() * W; p.y = reduce ? p.ty : Math.random() * H;
      p.wait = reduce ? 0 : Math.round(p.lx / (cell * COLS) * 50 + Math.random() * 20);
    });
  }
  function tick() {
    frame++;
    var show = !(state.lite && (frame & 1));
    if (show) ctx.clearRect(0, 0, W, H);
    var R = cell * 6, R2 = R * R, s = Math.max(cell - 1, 1);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (frame > p.wait) {
        p.vx = (p.vx + (p.tx - p.x) * 0.07) * 0.8;
        p.vy = (p.vy + (p.ty - p.y) * 0.07) * 0.8;
      }
      var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < R2 && d2 > 0.01) {
        var d = Math.sqrt(d2), f = (1 - d / R) * 3.2;
        p.vx += dx / d * f; p.vy += dy / d * f;
      }
      p.x += p.vx; p.y += p.vy;
      var off = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y);
      if (show) {
        if (state.bg === "sakura") { ctx.fillStyle = "rgba(14,10,26,0.55)"; ctx.fillRect(Math.round(p.x) + 2, Math.round(p.y) + 2, s, s); }
        ctx.fillStyle = T[off > cell * 2 ? p.junk : p.col];
        ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s);
      }
    }
    requestAnimationFrame(tick);
  }
  if (!reduce) {
    var aim = function (cx, cy) { var r = cv.getBoundingClientRect(); mouse.x = cx - r.left; mouse.y = cy - r.top; };
    var away = function () { mouse.x = mouse.y = -9999; };
    window.addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") aim(e.clientX, e.clientY); });
    document.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") away(); });
    // Doigt : les événements tactiles continuent à arriver même quand le navigateur prend la main
    // pour scroller (les pointer events, eux, sont annulés). Le doigt agit donc comme la souris.
    var touch = function (e) { if (e.touches.length) aim(e.touches[0].clientX, e.touches[0].clientY); };
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    window.addEventListener("touchend", away);
    window.addEventListener("touchcancel", away);
  }
  var timer;
  window.addEventListener("resize", function () { clearTimeout(timer); timer = setTimeout(build, 150); });
  if (window.ResizeObserver) new ResizeObserver(place).observe(hero);
  window.addEventListener("load", place);
  window.addEventListener("litechange", place);
  build();
  tick();
}
