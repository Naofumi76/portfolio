// Réglages partagés entre les modules. Qui modifie une valeur prévient les autres avec emit() :
//   "bgchange" (bg), "litechange" (lite), "themechange" (voir theme.js)
import { AUTO, isSelectable } from "../backgrounds/registry.js";
import { load } from "./utils.js";

const savedBg = load("bg"), savedLite = load("lite");
const choice = isSelectable(savedBg) ? savedBg : "mer";

export const state = {
  choice: choice,                            // ce que le visiteur a choisi, "auto" compris
  bg: choice === "auto" ? AUTO[0] : choice,  // le fond réellement affiché
  lite: savedLite === "1" ? true : savedLite === "0" ? false : window.matchMedia("(pointer: coarse)").matches,   // sur écran tactile, "légères" par défaut
  hud: true                                  // false quand l'interface est masquée
};

export function emit(name) { window.dispatchEvent(new Event(name)); }

// Densité de pixels des canvas : réduite quand les animations sont légères
export function pixelRatio() { return state.lite ? 1 : Math.min(window.devicePixelRatio || 1, 2); }
