// Jauge de progression : une ligne fine en haut, qui avance par petits crans
export function initProgress() {
  var bar = document.getElementById("prog"), busy = false;
  function update() {
    busy = false;
    var m = document.documentElement.scrollHeight - window.innerHeight, p = m > 0 ? window.scrollY / m : 0;
    bar.style.width = (Math.round(p * 50) * 2) + "%";
  }
  window.addEventListener("scroll", function () { if (!busy) { busy = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}
