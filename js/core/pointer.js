// Position du pointeur partagée par les fonds (-1 quand il est absent). Le doigt passe par les événements tactiles :
// les pointer events sont annulés dès que le navigateur commence à scroller.
export const PTR = { x: -1, y: -1 };

function set(a, b) { PTR.x = a; PTR.y = b; }
window.addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") set(e.clientX, e.clientY); });
document.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") set(-1, -1); });
var t = function (e) { if (e.touches.length) set(e.touches[0].clientX, e.touches[0].clientY); };
window.addEventListener("touchstart", t, { passive: true });
window.addEventListener("touchmove", t, { passive: true });
window.addEventListener("touchend", function () { set(-1, -1); });
window.addEventListener("touchcancel", function () { set(-1, -1); });
