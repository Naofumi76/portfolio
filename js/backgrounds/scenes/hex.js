// Éditeur hexadécimal : 16 octets par ligne (8 sur petit écran), adresses qui avancent de 0x10 (0x08),
// plusieurs blocs côte à côte qui continuent la mémoire, colonne ASCII décodée, octets qui mutent.
import { x, w, h, aim } from "../stage.js";
import { T } from "../../core/theme.js";
import { hash } from "../../core/utils.js";

const HX = [];
for (let n = 0; n < 256; n++) HX.push(n.toString(16).toUpperCase().padStart(2, "0"));

export default function hex() {
  var RH = 18, BW = 640, BASE = 0x1A40, STR = "NATHAN SANNIER DEVELOPPEUR FULL-STACK GOLANG PYTHON REACT FIRE EMBLEM 4 HOMICIPHER ";
  var bpr = 16, blocks = 1, rows = 0, AW = 80, CW = 26, off = 0, shift = 0, mut = {};
  function val(a) {
    var m = mut[a]; if (m) return m.v;
    if (hash(Math.floor(a / 48) * 3.3 + 1.7) < 0.14) return STR.charCodeAt(a % STR.length);
    if (hash(Math.floor(a / 16) * 1.9 + 9.2) < 0.3) return hash(a * 0.731 + 5.1) < 0.7 ? 0 : 255;
    return Math.floor(hash(a * 0.731 + 5.1) * 256);
  }
  return {
    init: function () {
      bpr = w < 700 ? 8 : 16; AW = w < 700 ? 48 : 80;
      blocks = Math.max(1, Math.floor(w / BW));
      CW = Math.min(34, (w / blocks - AW - bpr * 8 - 24) / bpr);
      rows = Math.ceil(h / RH) + 2; off = 0; shift = 0; mut = {};
    },
    draw: function (t, dt) {
      off += dt * 12;
      while (off >= RH) { off -= RH; shift++; }
      var a = aim(t), b, j, i, k, key;
      for (k = 0; k < 3; k++) {
        b = Math.floor(Math.random() * blocks);
        mut[BASE + b * rows * bpr + (shift + Math.floor(Math.random() * rows)) * bpr + Math.floor(Math.random() * bpr)] = { v: Math.floor(Math.random() * 256), f: 1 };
      }
      for (key in mut) { mut[key].f -= dt * 0.8; if (mut[key].f <= 0) delete mut[key]; }
      x.clearRect(0, 0, w, h);
      x.font = "13px 'Courier New', monospace"; x.textBaseline = "top";
      for (b = 0; b < blocks; b++) {
        var x0 = b * (w / blocks) + 12;
        for (j = 0; j < rows; j++) {
          var y = j * RH - off, row = BASE + b * rows * bpr + (shift + j) * bpr, txt = "", dyr = y - a.y, rowHot = Math.abs(dyr) < 190;
          x.globalAlpha = 0.25; x.fillStyle = T.muted;
          x.fillText(("0000000" + row.toString(16).toUpperCase()).slice(AW > 60 ? -8 : -4), x0, y);
          for (i = 0; i < bpr; i++) {
            var A = row + i, v = val(A), m = mut[A], bx = x0 + AW + i * CW, dx = bx - a.x, d = Math.sqrt(dx * dx + dyr * dyr), al = 0.13, hot = false;
            if (d < 190) { al += (1 - d / 190) * 0.75; hot = true; }
            if (m) { al = Math.max(al, m.f * 0.9); hot = true; }
            x.globalAlpha = Math.min(1, al); x.fillStyle = hot ? T.amber : T.ink;
            x.fillText(HX[v], bx, y);
            txt += v >= 32 && v < 127 ? String.fromCharCode(v) : ".";
          }
          x.globalAlpha = rowHot ? 0.5 : 0.2; x.fillStyle = rowHot ? T.amber : T.muted;
          x.fillText(txt, x0 + AW + bpr * CW + 14, y);
        }
      }
      x.globalAlpha = 1;
    }
  };
}
