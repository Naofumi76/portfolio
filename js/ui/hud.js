// Masquer l'interface : le contenu devient invisible mais garde sa place, donc le scroll (et le parallaxe) marche comme avant
import { state } from "../core/state.js";

export function initHud() {
  var b = document.getElementById("hudbtn");
  function set(on) {
    state.hud = on;
    document.body.classList.toggle("nohud", !on);
    b.setAttribute("aria-pressed", String(!on));
    b.textContent = on ? "Masquer l’interface" : "Afficher l’interface";
  }
  b.addEventListener("click", function () { set(!state.hud); });
  document.addEventListener("keydown", function (e) {
    var tag = e.target && e.target.tagName ? e.target.tagName : "";
    if ((e.key === "h" || e.key === "H") && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea|select/i.test(tag) && !document.getElementById("ov").classList.contains("on")) set(!state.hud);
  });
}
