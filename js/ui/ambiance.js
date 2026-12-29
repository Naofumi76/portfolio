// Fenêtre Ambiance : choix du fond, des couleurs et du poids des animations. Les choix sont mémorisés.
// Mode "auto" : on passe d'un fond à l'autre toutes les AUTO_MS millisecondes, avec un fondu au noir.
import { AUTO, CHOICES, loadScene } from "../backgrounds/registry.js";
import { emit, state } from "../core/state.js";
import { currentTheme, setTheme } from "../core/theme.js";
import { reducedMotion, save } from "../core/utils.js";

const AUTO_MS = 25000, FADE_MS = 750;
const fade = document.getElementById("fade");
let timer = null, idx = 0;

function apply(id) { state.bg = id; emit("bgchange"); }

function next() {
  idx = (idx + 1) % AUTO.length;
  if (reducedMotion) { apply(AUTO[idx]); return; }
  loadScene(AUTO[idx]).catch(function () {});   // téléchargé pendant le fondu (une erreur sera signalée par le moteur)
  fade.style.opacity = "1";
  setTimeout(function () {
    if (state.choice === "auto") apply(AUTO[idx]);
    fade.style.opacity = "0";
  }, FADE_MS);
}
function stopAuto() { clearInterval(timer); timer = null; fade.style.opacity = "0"; }
function startAuto() { stopAuto(); timer = setInterval(next, AUTO_MS); }

function select(id) {
  state.choice = id;
  save("bg", id);
  if (id === "auto") {
    idx = AUTO.indexOf(state.bg);
    if (idx < 0) { idx = 0; apply(AUTO[0]); }
    startAuto();
  } else { stopAuto(); apply(id); }
}

// Un groupe de boutons dont un seul est enfoncé
function group(btns, attr, current, onPick) {
  function mark() { btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute(attr) === current())); }); }
  btns.forEach(function (b) { b.addEventListener("click", function () { onPick(b.getAttribute(attr)); mark(); }); });
  mark();
}

export function initAmbiance() {
  var box = document.getElementById("bg-choices");
  CHOICES.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = c.label; b.setAttribute("data-bg-btn", c.id);
    if (c.title) b.title = c.title;
    box.appendChild(b);
  });
  group(box.querySelectorAll("button"), "data-bg-btn", function () { return state.choice; }, select);
  group(document.querySelectorAll("[data-theme-btn]"), "data-theme-btn", currentTheme, setTheme);
  group(document.querySelectorAll("[data-lite-btn]"), "data-lite-btn", function () { return state.lite ? "1" : "0"; }, function (v) {
    state.lite = v === "1"; save("lite", v); emit("litechange");
  });
  if (state.choice === "auto") startAuto();
}
