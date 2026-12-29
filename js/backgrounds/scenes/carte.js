// Carte de déplacement façon Fire Emblem : bleu = portée de déplacement, rouge = portée d'attaque.
// Les cases se teintent en fondu et le curseur glisse d'une case à l'autre.
import { x, w, h, aim } from "../stage.js";
import { T } from "../../core/theme.js";
import { rgba } from "../../core/utils.js";

export default function carte() {
  var S = 40, cols = 0, rows = 0, val = null, mxp = 0, myp = 0, first = true;
  return {
    fast: true,
    init: function () { cols = Math.ceil(w / S); rows = Math.ceil(h / S); val = new Float32Array(cols * rows * 2); first = true; },
    draw: function (t, dt) {
      var a = aim(t), ci = Math.floor(a.x / S), cj = Math.floor(a.y / S), pulse = 0.85 + 0.15 * Math.sin(t * 3), i, j;
      var kf = dt ? 1 - Math.exp(-dt * 16) : 1, km = dt ? 1 - Math.exp(-dt * 12) : 1;
      if (first) { mxp = ci; myp = cj; first = false; }
      mxp += (ci - mxp) * km; myp += (cj - myp) * km;
      x.clearRect(0, 0, w, h);
      x.strokeStyle = rgba(T.rule, 0.4); x.lineWidth = 1; x.beginPath();
      for (i = 0; i <= cols; i++) { x.moveTo(i * S + 0.5, 0); x.lineTo(i * S + 0.5, h); }
      for (j = 0; j <= rows; j++) { x.moveTo(0, j * S + 0.5); x.lineTo(w, j * S + 0.5); }
      x.stroke();
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
        var d = Math.abs(i - ci) + Math.abs(j - cj), k = (j * cols + i) * 2;
        val[k] += ((d <= 4 ? 1 : 0) - val[k]) * kf;
        val[k + 1] += ((d === 5 || d === 6 ? 1 : 0) - val[k + 1]) * kf;
        if (val[k] > 0.02) { x.fillStyle = "rgba(90,140,240," + (0.3 * val[k] * pulse).toFixed(3) + ")"; x.fillRect(i * S + 1, j * S + 1, S - 1, S - 1); }
        if (val[k + 1] > 0.02) { x.fillStyle = "rgba(235,95,95," + (0.2 * val[k + 1] * pulse).toFixed(3) + ")"; x.fillRect(i * S + 1, j * S + 1, S - 1, S - 1); }
      }
      var ux = Math.round(mxp * S), uy = Math.round(myp * S);
      x.strokeStyle = rgba(T.amber, 0.9); x.lineWidth = 2; x.strokeRect(ux + 5, uy + 5, S - 10, S - 10);
      x.fillStyle = rgba(T.amber, 0.7); x.fillRect(ux + 14, uy + 14, S - 28, S - 28);
    }
  };
}
