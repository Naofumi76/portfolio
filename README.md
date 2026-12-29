# Portfolio de Nathan Sannier

Site statique en HTML, CSS et JavaScript, sans dépendance ni étape de build : https://naofumi76.github.io/portfolio/

## Lancer en local

Le site utilise des modules JavaScript, que les navigateurs refusent de charger en ouvrant `index.html` par double-clic. Il faut un petit serveur local, par exemple :

```sh
npx serve
# ou
python -m http.server
```

L'extension Live Server de VS Code convient aussi.

## Organisation

```
index.html
css/                 un fichier par partie de la page (base.css : couleurs et thèmes)
js/
  main.js            point d'entrée
  data/projects.js   textes, captures et liens des projets
  core/              état partagé, thème, pointeur, petits outils
  ui/                une partie de l'interface par fichier
  backgrounds/
    registry.js      liste des fonds
    engine.js        boucle d'animation et changement de fond
    stage.js         canvas commun et ce que les fonds partagent
    scenes/          un fichier par fond
```

## Ajouter un fond

1. Créer `js/backgrounds/scenes/monfond.js` :

   ```js
   import { x, w, h } from "../stage.js";
   import { T } from "../../core/theme.js";

   export default function monfond() {
     return {
       fast: true,
       init: function () {},
       draw: function (t, dt) {
         x.clearRect(0, 0, w, h);
         x.fillStyle = T.amber;
         x.fillRect(w / 2 + Math.sin(t) * 100, h / 2, 12, 12);
       }
     };
   }
   ```

2. Ajouter `{ id: "monfond", label: "Mon fond" }` dans `registry.js`. Le bouton et le mode auto suivent.

Les méthodes facultatives (`click`, `theme`, `leave`) sont décrites en tête de `engine.js`.

## Images

Les captures des projets vont dans `img/`, nommées `<id>-1.png`, `<id>-2.png`, etc. (jpg, jpeg et webp acceptés). Un visuel de remplacement s'affiche tant qu'une image manque.
