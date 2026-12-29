// Pop-up galerie d'un projet : diaporama, vignettes, clavier
import { reducedMotion } from "../core/utils.js";
import { esc, pic, techs } from "./project-helpers.js";

var ov = document.getElementById("ov"), st = document.getElementById("st"), th = document.getElementById("th");
var cur = 0, cp = null, timer = null, opener = null, hover = false, slides = [], thumbs = [], bar = null;

function cycle() {
  clearTimeout(timer);
  if (!bar) return;
  bar.className = "bar";
  if (!cp || hover || reducedMotion || slides.length < 2) return;
  void bar.offsetWidth; bar.className = "bar run";
  timer = setTimeout(function () { show(cur + 1); }, 5000);
}
function show(i) {
  var n = slides.length; cur = (i + n) % n;
  slides.forEach(function (im, k) { im.className = k === cur ? "on" : ""; });
  thumbs.forEach(function (b, k) { b.className = k === cur ? "on" : ""; });
  var tb = thumbs[cur];
  th.scrollTo({ left: tb.offsetLeft - th.clientWidth / 2 + tb.clientWidth / 2, behavior: "smooth" });
  cycle();
}
export function openProject(p, from) {
  cp = p; opener = from; hover = false;
  document.getElementById("mc").textContent = p.title.charAt(0);
  document.getElementById("mt").textContent = p.title;
  document.getElementById("mk").textContent = p.kind;
  st.innerHTML = ""; th.innerHTML = ""; slides = []; thumbs = [];
  p.shots.forEach(function (s, i) {
    var im = pic(p, i); slides.push(im); st.appendChild(im);
    var tb = document.createElement("button");
    tb.type = "button"; tb.setAttribute("aria-label", "Capture " + (i + 1));
    tb.appendChild(pic(p, i)); tb.addEventListener("click", function () { show(i); });
    th.appendChild(tb); thumbs.push(tb);
  });
  bar = document.createElement("div"); bar.className = "bar"; st.appendChild(bar);
  if (p.shots.length > 1) {
    [["p", "\u2039", -1, "Capture précédente"], ["n", "\u203A", 1, "Capture suivante"]].forEach(function (a) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "arr " + a[0]; b.textContent = a[1]; b.setAttribute("aria-label", a[3]);
      b.addEventListener("click", function () { show(cur + a[2]); });
      st.appendChild(b);
    });
  }
  document.getElementById("md").innerHTML = p.desc.map(function (d) { return "<p>" + esc(d) + "</p>"; }).join("");
  var rows = [["Type", esc(p.kind)], ["Technos", esc(techs(p).join(", "))]];
  if (p.period) rows.push(["Période", esc(p.period)]);
  rows.push([p.repos.length > 1 ? "Dépôts" : "Dépôt", p.repos.map(function (r) {
    return (r.vis === "public" ? '<a href="' + esc(r.url) + '">' + esc(r.name) + "</a>" : esc(r.name)) + ' <span class="tag">dépôt ' + esc(r.vis) + "</span>";
  }).join("<br>")]);
  document.getElementById("dl").innerHTML = rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("");
  ov.classList.add("on"); document.body.style.overflow = "hidden"; ov.scrollTop = 0;
  show(0); document.getElementById("mx").focus();
}
function closeProject() {
  ov.classList.remove("on"); clearTimeout(timer); cp = null; document.body.style.overflow = "";
  if (opener) opener.focus();
}

export function initGallery() {
  st.addEventListener("pointerenter", function () { hover = true; clearTimeout(timer); if (bar) bar.className = "bar"; });
  st.addEventListener("pointerleave", function () { hover = false; cycle(); });
  document.getElementById("mx").addEventListener("click", closeProject);
  ov.addEventListener("click", function (e) { if (e.target === ov) closeProject(); });
  document.addEventListener("keydown", function (e) {
    if (!cp) return;
    if (e.key === "Escape") closeProject();
    else if (e.key === "ArrowLeft") show(cur - 1);
    else if (e.key === "ArrowRight") show(cur + 1);
    else if (e.key === "Tab") {
      var f = ov.querySelectorAll("button, a[href]");
      if (!f.length) return;
      var first = f[0], lastEl = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    }
  });
}
