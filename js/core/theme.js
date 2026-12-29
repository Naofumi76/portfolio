// Thème de couleurs. Les couleurs vivent dans css/base.css ; T en garde une copie lisible par les canvas.
// Le thème mémorisé est posé sur <html> par le petit script du <head>, avant le premier affichage.
import { emit } from "./state.js";
import { save } from "./utils.js";

const root = document.documentElement;

export const T = {};
function readTheme() {
  var cs = getComputedStyle(root);
  ["bg", "ink", "muted", "amber", "teal", "rule"].forEach(function (k) { T[k] = cs.getPropertyValue("--" + k).trim(); });
}
readTheme();

export function currentTheme() { return root.getAttribute("data-theme") || "indigo"; }
export function setTheme(name) {
  root.setAttribute("data-theme", name);
  save("theme", name);
  readTheme(); emit("themechange");
}
