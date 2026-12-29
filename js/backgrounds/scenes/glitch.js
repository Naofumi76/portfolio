// VRAM corrompue : une carte de tuiles discrète, des zones qui se corrompent puis se réparent, des tearings
import { x, w, h, aim } from "../stage.js";
import { T } from "../../core/theme.js";
import { PTR } from "../../core/pointer.js";
import { rgba, hash } from "../../core/utils.js";

export default function glitch() {
  var TS = 16, cols = 0, rows = 0, base = null, bank = [], noise = [], bugs = [], tears = [], nextBug = 0;
  function mk(fn) { var cv = document.createElement("canvas"); cv.width = TS; cv.height = TS; fn(cv.getContext("2d")); return cv; }
  function build() {
    bank = []; noise = [];
    [0, 1, 2, 3].forEach(function (s) {
      bank.push(mk(function (g) {
        g.fillStyle = rgba(T.rule, 0.6);
        for (var j = 0; j < 8; j++) for (var i = 0; i < 8; i++)
          if (s === 0 ? (i + j) % 2 === 0 : s === 1 ? j % 3 === 0 : s === 2 ? (i % 4 === 0 && j % 4 === 0) : (i === j || i + j === 7)) g.fillRect(i * 2, j * 2, 2, 2);
      }));
    });
    for (var n = 0; n < 6; n++) noise.push(mk(function (g) {
      for (var j = 0; j < 8; j++) for (var i = 0; i < 8; i++) {
        var r = Math.random(); if (r > 0.5) continue;
        g.fillStyle = r < 0.15 ? rgba(T.amber, 0.75) : r < 0.3 ? rgba(T.teal, 0.65) : rgba(T.ink, 0.5);
        g.fillRect(i * 2, j * 2, 2, 2);
      }
    }));
    base = document.createElement("canvas"); base.width = w; base.height = h;
    var g2 = base.getContext("2d");
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var hv = hash(i * 37 + j * 101);
      if (hv < 0.3) g2.drawImage(bank[Math.floor(hv / 0.3 * 4) % 4], i * TS, j * TS);
    }
  }
  return {
    init: function () { cols = Math.ceil(w / TS); rows = Math.ceil(h / TS); bugs = []; tears = []; nextBug = 0.5; build(); },
    theme: function () { build(); },
    draw: function (t, dt) {
      x.imageSmoothingEnabled = false;
      x.clearRect(0, 0, w, h);
      x.drawImage(base, 0, 0);
      nextBug -= dt;
      if (nextBug <= 0) {
        nextBug = 0.6 + Math.random() * 1.2;
        var a = aim(t), near = PTR.x >= 0 && Math.random() < 0.6;
        bugs.push({ tx: Math.floor((near ? a.x : Math.random() * w) / TS) - 1, ty: Math.floor((near ? a.y : Math.random() * h) / TS) - 1, tw: 2 + Math.floor(Math.random() * 6), th: 1 + Math.floor(Math.random() * 4), life: 1 });
        if (Math.random() < 0.5) tears.push({ y: Math.floor(Math.random() * rows) * TS, hh: TS * (1 + Math.floor(Math.random() * 3)), dx: (Math.random() - 0.5) * 120, life: 0.2 });
      }
      tears = tears.filter(function (tr) { tr.life -= dt; return tr.life > 0; });
      tears.forEach(function (tr) { x.clearRect(0, tr.y, w, tr.hh); x.drawImage(base, 0, tr.y, w, tr.hh, tr.dx, tr.y, w, tr.hh); });
      bugs = bugs.filter(function (b) { b.life -= dt / 1.8; return b.life > 0; });
      bugs.forEach(function (b) {
        for (var j = 0; j < b.th; j++) for (var i = 0; i < b.tw; i++) {
          if (Math.random() > b.life * 0.8) continue;
          var px = (b.tx + i) * TS, py = (b.ty + j) * TS;
          x.clearRect(px, py, TS, TS);
          x.drawImage(noise[Math.floor(Math.random() * noise.length)], px + (Math.random() < 0.2 ? TS / 2 : 0), py);
        }
      });
    }
  };
}
