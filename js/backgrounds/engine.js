// Fait tourner le fond actif. Un fond est un fichier de scenes/ dont l'export par défaut renvoie un objet :
//   init()         (re)départ, appelé à chaque sélection et quand la taille de l'écran change
//   draw(t, dt)    une image ; t et dt en secondes, dt = 0 pour une image fixe (animations réduites)
//   fast           true : à chaque image de l'écran ; sinon environ 18 images par seconde
//   click(px, py)  facultatif, clic en dehors de l'interface
//   theme()        facultatif, les couleurs du thème ont changé
//   leave()        facultatif, un autre fond prend la place
import { state } from "../core/state.js";
import { reducedMotion } from "../core/utils.js";
import { loadScene } from "./registry.js";
import { h, measure, resetCanvas, w } from "./stage.js";

let cur = null, last = 0;

function start() { cur.init(); if (reducedMotion) cur.draw(0, 0); }

function pick() {
  var id = state.bg;
  if (cur && cur.leave) cur.leave();
  cur = null; resetCanvas();
  loadScene(id).then(function (scene) {
    if (!scene || state.bg !== id || cur) return;   // le visiteur a déjà changé de fond pendant le chargement
    cur = scene; start();
  }).catch(function (e) { console.error("Fond « " + id + " » indisponible", e); });
}

function frame(ts) {
  requestAnimationFrame(frame);
  if (!cur) return;
  if (ts - last < (state.lite ? 110 : (cur.fast ? 0 : 55))) return;
  var dt = Math.min(0.1, (ts - last) / 1000); last = ts; cur.draw(ts / 1000, dt);
}

const UI = "button, a, input, select, textarea, label, summary, #hudbtn, .win, .ov, .menu, .lead, .hero > div, footer";
function click(e) {
  if (!cur || !cur.click || (e.button !== undefined && e.button !== 0)) return;
  var under = document.elementFromPoint(e.clientX, e.clientY);     // on regarde ce qu'il y a vraiment sous le doigt
  if ((e.target && e.target.closest && e.target.closest(UI)) || (under && under.closest(UI))) return;
  cur.click(e.clientX, e.clientY);
}

export function startBackgrounds() {
  measure(); pick();
  var rt;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (window.innerWidth === w && Math.abs(window.innerHeight - h) < 140) return;   // barre d'adresse mobile qui se replie
      measure(); if (cur) start();
    }, 200);
  });
  window.addEventListener("bgchange", pick);
  window.addEventListener("pointerdown", click);
  // Poids des animations : on ne change que la définition du canvas, sans toucher à l'état du fond
  window.addEventListener("litechange", function () { resetCanvas(); if (cur) cur.draw(performance.now() / 1000, 0.016); });
  window.addEventListener("themechange", function () { if (cur && cur.theme) cur.theme(); if (cur && reducedMotion) cur.draw(0, 0); });
  if (!reducedMotion) requestAnimationFrame(frame);
}
