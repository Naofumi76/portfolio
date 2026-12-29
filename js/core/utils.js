// Petits outils sans état, utilisables partout.

export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }

// Pseudo-hasard stable : la même entrée donne toujours la même valeur entre 0 et 1
export function hash(n) { var v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

// localStorage peut être bloqué (navigation privée, réglages) : on fait alors sans
export function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
export function save(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

// Dessine un sprite en rectangles SVG. colors associe chaque caractère de rows à une couleur, les autres restent vides.
export function pixelSvg(svg, rows, colors) {
  svg.setAttribute("shape-rendering", "crispEdges");
  rows.forEach(function (row, y) {
    row.split("").forEach(function (ch, x) {
      if (!colors[ch]) return;
      var r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", 1); r.setAttribute("height", 1);
      r.setAttribute("fill", colors[ch]); svg.appendChild(r);
    });
  });
}
