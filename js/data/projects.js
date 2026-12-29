// Projets : modifie ce tableau (textes, captures, liens des dépôts)
// Captures : mets tes images dans le dossier img/ et garde les noms de fichiers (ou change "src").
// Tant qu'une image est absente, un visuel "capture à ajouter" s'affiche à la place.
// À ENRICHIR : ajoute des paragraphes dans desc. repos : lien du dépôt et vis = "public", "privé" ou "privé pour l’instant" (un dépôt privé s’affiche sans lien).
function shots(id, n) { var a = []; for (var i = 1; i <= n; i++) a.push({ src: "img/" + id + "-" + i + ".png", alt: "Capture " + i }); return a; }

export const PROJECTS = [
  { id: "homicipher", title: "Homicipher", kind: "Projet de traduction", tags: "jeux traduction", big: true,
    short: "Traduction et localisation en français du jeu Homicipher.",
    desc: ["Traduction et localisation en français du jeu vidéo Homicipher."],
    stack: ["Traduction", "Localisation"], langs: ["KerboScript", "JavaScript", "CSS"], period: "",
    repos: [{ name: "GitHub", url: "https://github.com/Naofumi76/Homicipher-French", vis: "privé" }], shots: shots("homicipher", 3) },
  { id: "fe4", title: "Fire Emblem: Genealogy of the Holy War (FE4)", kind: "Projet de traduction", tags: "jeux traduction", big: true,
    short: "Traduction et localisation en français de Fire Emblem 4.",
    desc: ["Traduction et localisation en français de Fire Emblem: Genealogy of the Holy War (FE4)."],
    stack: ["Traduction", "Localisation", "Rétro"], langs: ["Assembly"], period: "",
    repos: [{ name: "GitHub", url: "https://github.com/Naofumi76/FE4-French-Naga", vis: "privé" }], shots: shots("fe4", 3) },
  { id: "youtube", title: "Téléchargeur de vidéos YouTube", kind: "Projet personnel", tags: "python",
    short: "Application avec interface pour télécharger des vidéos et des playlists entières.",
    desc: ["Application avec une interface graphique et des options pour télécharger des vidéos et des playlists entières de YouTube."],
    stack: ["Python", "TypeScript"], langs: ["Python", "TypeScript"], period: "",
    repos: [{ name: "Code source", url: "https://github.com/Naofumi76/YT-Downloader", vis: "privé" }, { name: "Releases", url: "https://github.com/Naofumi76/YT-Downloader-Releases", vis: "privé pour l’instant" }], shots: shots("youtube", 3) },
  { id: "social", title: "Social-network", kind: "Projet de formation, Zone01", tags: "go react",
    short: "Réseau social complet, backend en Golang et frontend en Next.js.",
    desc: ["Réseau social complet réalisé à Zone01, avec un backend en Golang et un frontend en Next.js (React), TypeScript et Tailwind CSS."],
    stack: ["Golang", "HTML", "Next.js", "TypeScript", "Tailwind CSS"], langs: [], period: "2024 à 2026",
    repos: [{ name: "GitHub", url: "https://github.com/Yssnogood/social-network", vis: "public" }], shots: shots("social", 3) },
  { id: "erp", title: "ERP McDonald’s Rouen", kind: "Expérience professionnelle", tags: "python react",
    short: "ERP qui centralise planning, fonds et statut des restaurants, et remplace Excel.",
    desc: ["ERP qui centralise les données de l’entreprise : planning des employés, gestion des fonds, statut des restaurants.", "Il remplace l’usage d’Excel et l’envoi de fichiers, et évite les confusions entre équipes."],
    stack: ["Python", "Flask", "PostgreSQL", "React", "TypeScript", "Tailwind CSS"], langs: ["TypeScript", "Python", "CSS", "Dockerfile"], period: "janvier à mars 2026",
    repos: [{ name: "GitHub", url: "https://github.com/Naofumi76/erp-certification", vis: "privé" }], shots: shots("erp", 3) },
  { id: "marketplace", title: "Application marketplace", kind: "Projet de formation, Zone01", tags: "java",
    short: "Marketplace en Java et Angular, avec Jenkins et SonarQube.",
    desc: ["Application de type marketplace en Java et Angular, avec intégration continue sous Jenkins et analyse de la qualité du code avec SonarQube."],
    stack: ["Java", "Angular", "Jenkins", "SonarQube"], langs: ["Java", "TypeScript", "SCSS", "HTML", "JavaScript", "Shell"], period: "2024 à 2026",
    repos: [{ name: "GitHub", url: "https://github.com/ToniKorhonen/buy-01", vis: "public" }], shots: shots("marketplace", 3) },
  { id: "graphql", title: "GraphQL", kind: "Projet de développement", tags: "graphql",
    short: "Projet autour de GraphQL, en JavaScript, HTML et CSS.",
    desc: ["Projet autour de GraphQL, réalisé en JavaScript, HTML et CSS."],
    stack: ["GraphQL"], langs: ["JavaScript", "CSS", "HTML"], period: "",
    repos: [{ name: "GitHub", url: "https://github.com/Naofumi76/graphql", vis: "public" }], shots: shots("graphql", 3) },
  { id: "portfolio", title: "Ce portfolio", kind: "Projet personnel", tags: "web",
    short: "Le site que tu es en train de parcourir, en HTML, CSS et JavaScript.",
    desc: ["Le site que tu es en train de parcourir : du HTML, du CSS et du JavaScript écrits à la main, avec des fonds animés dessinés en canvas."],
    stack: ["HTML", "CSS", "JavaScript"], langs: ["HTML", "CSS", "JavaScript"], period: "",
    repos: [{ name: "GitHub", url: "https://github.com/Naofumi76/portfolio", vis: "public" }], shots: shots("portfolio", 3) }
];
