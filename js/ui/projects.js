// Grille des projets et son filtre
import { PROJECTS } from "../data/projects.js";
import { initGallery, openProject } from "./gallery.js";
import { esc, pic, techs } from "./project-helpers.js";

function buildTiles() {
  var tilesEl = document.getElementById("tiles");
  PROJECTS.forEach(function (p) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "tile" + (p.big ? " big" : ""); b.setAttribute("data-tags", p.tags);
    b.appendChild(pic(p, 0, "thumb"));
    var t = document.createElement("div"); t.className = "tb";
    t.innerHTML = "<h3>" + esc(p.title) + "</h3><p>" + esc(p.short) + "</p><p class=\"langs\">" + esc(techs(p).slice(0, 4).join(", ")) + "</p><div class=\"foot\"><span class=\"more\">Voir le projet</span><span class=\"tag\">dépôt " + esc(p.repos[0].vis) + "</span></div>";
    b.appendChild(t);
    b.addEventListener("click", function () { openProject(p, b); });
    tilesEl.appendChild(b);
  });
}

function initFilters() {
  var btns = document.querySelectorAll("[data-f]");
  var tiles = document.querySelectorAll("[data-tags]");
  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-f");
      btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      tiles.forEach(function (t) {
        var show = f === "all" || t.getAttribute("data-tags").split(" ").indexOf(f) > -1;
        t.classList.toggle("off", !show);
      });
    });
  });
}

export function initProjects() { buildTiles(); initFilters(); initGallery(); }
