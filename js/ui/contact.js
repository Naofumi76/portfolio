// Contact : dialogue qui s'écrit, sélection au clavier, copie de l'e-mail
import { pixelSvg, reducedMotion } from "../core/utils.js";

const ENVELOPE = ["############", "##........##", "#.##....##.#", "#...####...#", "#..........#", "#..........#", "#..........#", "############"];

export function initContact() {
  pixelSvg(document.querySelector("[data-env]"), ENVELOPE, { "#": "currentColor" });
  var el = document.getElementById("dtext"), full = el.textContent;
  if (!reducedMotion && "IntersectionObserver" in window) {
    el.style.display = "inline-block"; el.style.minHeight = el.offsetHeight + "px"; el.textContent = "";
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      var i = 0;
      (function type() { el.textContent = full.slice(0, ++i); if (i < full.length) setTimeout(type, 28); })();
    }, { threshold: 0.6 });
    io.observe(el);
  }
  document.getElementById("choices").addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    var items = [].slice.call(this.querySelectorAll("a, button")), i = items.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
  });
  var cp = document.getElementById("copy"), lab = cp.querySelector("b");
  cp.addEventListener("click", function () {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    navigator.clipboard.writeText("sanniernathan@gmail.com").then(function () {
      lab.textContent = "E-mail copié";
      setTimeout(function () { lab.textContent = "Copier mon e-mail"; }, 1800);
    }, function () {});
  });
}
