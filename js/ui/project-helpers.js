// Outils communs aux tuiles et à la galerie
export function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
// Une seule liste de technos : la pile annoncée, complétée par les langages du dépôt qui n'y figurent pas déjà
export function techs(p) {
  var out = p.stack.slice(), low = out.map(function (v) { return v.toLowerCase(); });
  (p.langs || []).forEach(function (l) { if (low.indexOf(l.toLowerCase()) < 0) { out.push(l); low.push(l.toLowerCase()); } });
  return out;
}
// Visuel affiché tant que la capture manque
function ph(t, i) {
  var col = ["#f0a45d", "#6fc3b2", "#8f84e0"][i % 3], r = "";
  for (var k = 0; k < 44; k++) {
    r += '<rect x="' + (((k * 97 + i * 53) % 32) * 20) + '" y="' + (((k * 57 + i * 29) % 18) * 20) + '" width="20" height="20" fill="' + col + '" opacity="' + (0.05 + (k % 5) * 0.03) + '"/>';
  }
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#1a1828"/>' + r +
    '<text x="320" y="170" fill="' + col + '" font-family="monospace" font-size="' + (t.length > 30 ? 18 : 24) + '" text-anchor="middle">' + esc(t) + '</text>' +
    '<text x="320" y="204" fill="#a29db6" font-family="monospace" font-size="16" text-anchor="middle">capture ' + (i + 1) + ' à ajouter</text></svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
// Image d'une capture : essaie les extensions courantes, puis le visuel de remplacement
export function pic(p, i, cls) {
  var im = new Image(), base = p.shots[i].src.replace(/\.(png|jpe?g|webp)$/i, ""), exts = ["png", "jpg", "jpeg", "webp"], k = 0;
  im.alt = p.shots[i].alt + " de " + p.title;
  im.onerror = function () { k++; if (k < exts.length) im.src = base + "." + exts[k]; else { im.onerror = null; im.src = ph(p.title, i); } };
  im.src = base + "." + exts[0];
  if (cls) im.className = cls;
  return im;
}
