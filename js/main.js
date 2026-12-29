// Point d'entrée : chaque module s'occupe d'une partie de la page.
import { startBackgrounds } from "./backgrounds/engine.js";
import { initAmbiance } from "./ui/ambiance.js";
import { initContact } from "./ui/contact.js";
import { initHeroName } from "./ui/hero-name.js";
import { initHud } from "./ui/hud.js";
import { initProgress } from "./ui/progress.js";
import { initProjects } from "./ui/projects.js";
import { pixelSvg } from "./core/utils.js";

initAmbiance();
initHeroName();
initProjects();
initContact();
initProgress();
initHud();
startBackgrounds();

// Petit cœur en pixels dans la fiche
const HEART = [".##..##.", "#o######", "########", "########", ".######.", "..####..", "...##..."];
document.querySelectorAll("[data-sprite]").forEach(function (svg) { pixelSvg(svg, HEART, { "#": "#f0a45d", "o": "#ffd9b0" }); });
