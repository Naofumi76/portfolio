// Disque en cases (prérendu) réutilisé par plusieurs fonds
export function discSprite(r, cell, col) {
  var n = r * 2 + 1, cv = document.createElement("canvas"), g;
  cv.width = n * cell; cv.height = n * cell; g = cv.getContext("2d"); g.fillStyle = col;
  for (var j = -r; j <= r; j++) for (var i = -r; i <= r; i++) if (i * i + j * j <= r * r) g.fillRect((i + r) * cell, (j + r) * cell, cell - 1, cell - 1);
  return cv;
}
