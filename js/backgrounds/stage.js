// La scène commune à tous les fonds : un seul canvas, sa taille, et ce que les fonds partagent.
// x, w et h sont des exports "vivants" : les fonds voient toujours la taille à jour.
import { PTR } from "../core/pointer.js";
import { pixelRatio, state } from "../core/state.js";

const canvas = document.getElementById("fx");

export const x = canvas.getContext("2d");
export let w = 0, h = 0;

// Redimensionner un canvas l'efface et remet son contexte à zéro (couleurs, opacité, police...) : un fond n'hérite
// donc jamais des réglages du précédent. Pas de lissage des images, pour garder des pixels nets.
export function resetCanvas() {
  var d = pixelRatio();
  canvas.width = w * d; canvas.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
  x.imageSmoothingEnabled = false;
}
export function measure() { w = window.innerWidth; h = window.innerHeight; resetCanvas(); }

// Le pointeur, ou une trajectoire automatique quand personne ne touche l'écran
export function aim(t) {
  if (PTR.x >= 0) return { x: PTR.x, y: PTR.y };
  return { x: w * (0.5 + 0.35 * Math.sin(t * 0.21)), y: h * (0.5 + 0.3 * Math.sin(t * 0.17 + 1)) };
}

// Position des fenêtres du site, pour les fonds qui se posent dessus (vide quand l'interface est masquée)
export function winRects() {
  if (!state.hud) return [];
  return [].map.call(document.querySelectorAll(".win"), function (e) { var r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top }; });
}
