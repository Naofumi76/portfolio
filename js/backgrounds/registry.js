// Liste des fonds, dans l'ordre des boutons et du mode auto.
//
// Ajouter un fond : créer scenes/<id>.js, puis une ligne ici. Le bouton et le mode auto suivent tout seuls.
//   off: true      le fond n'est plus proposé, son code reste disponible
//   scene: false   pas de fichier : le fond uni du site
const BACKGROUNDS = [
  { id: "mer", label: "Mer" },
  { id: "vie", label: "Vie" },
  { id: "carte", label: "Carte" },
  { id: "hex", label: "Hex" },
  { id: "glitch", label: "Glitch" },
  { id: "ville", label: "Ville", off: true },   // remplacé par "toits"
  { id: "pluie", label: "Pluie" },
  { id: "etoiles", label: "Étoiles" },
  { id: "sakura", label: "Sakura" },
  { id: "aurore", label: "Aurore" },
  { id: "aquarium", label: "Aquarium" },
  { id: "desert", label: "Désert" },
  { id: "volcan", label: "Volcan" },
  { id: "japon", label: "Japon" },
  { id: "iles", label: "Îles" },
  { id: "coeur", label: "Amour" },
  { id: "sang", label: "Lune rouge" },
  { id: "hanabi", label: "Hanabi" },
  { id: "zen", label: "Zen" },
  { id: "koi", label: "Koï" },
  { id: "espace", label: "Espace" },
  { id: "lucioles", label: "Lucioles" },
  { id: "orage", label: "Orage" },
  { id: "grotte", label: "Cristaux" },
  { id: "biblio", label: "Bibliothèque" },
  { id: "ble", label: "Blé" },
  { id: "toits", label: "Toits" },
  { id: "calme", label: "Calme", scene: false }
];

const shown = BACKGROUNDS.filter(function (b) { return !b.off; });

export const CHOICES = [{ id: "auto", label: "Auto", title: "Change de fond toutes les 25 secondes" }].concat(shown);
export const AUTO = shown.filter(function (b) { return b.scene !== false; }).map(function (b) { return b.id; });
export function isSelectable(id) { return CHOICES.some(function (b) { return b.id === id; }); }

// Une scène n'est téléchargée qu'à sa première utilisation, puis la même instance est réutilisée.
const loaded = {};
export function loadScene(id) {
  var def = BACKGROUNDS.find(function (b) { return b.id === id; });
  if (!def || def.scene === false) return Promise.resolve(null);
  if (!loaded[id]) {
    loaded[id] = import("./scenes/" + id + ".js").then(function (m) { return m.default(); });
    loaded[id].catch(function () { delete loaded[id]; });   // échec réseau : on pourra réessayer
  }
  return loaded[id];
}
