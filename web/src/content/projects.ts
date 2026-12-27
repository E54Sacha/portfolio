// One entry per project, in build order. Add a project = add an object here (text in both languages).
import type { Locale } from "./i18n";

export type ProjectStatus = "live" | "building" | "planned";
export type LiveFact = "collected" | "players" | "downloads"; // written in lib/live-facts.ts
type Text = Record<Locale, string>;

export type Project = {
  number: number;
  title: Text;
  pitch: Text;
  status: ProjectStatus;
  /** Tailwind colour name used for the tile, from tailwind.config.ts */
  color: "tangerine" | "mint" | "bubblegum" | "sunflower" | "lilac";
  tech: string[];
  /** 1-2 short facts that prove the project is real */
  proof?: Text[];
  /** One more fact, that updates by itself from the metrics database (hidden while there's nothing to say) */
  live?: LiveFact;
  links?: { label: Text; href: string }[];
  /**
   * Shown as a tile in the hero, in this order (1 first). Keep 3 or 4 of your most striking live projects;
   * when a new project beats one of them, move the number to it.
   */
  featured?: number;
  /** Where the hero tile leads, if not the live version (e.g. the code, for a tool you install) */
  heroLink?: string;
  /**
   * A playable version inside the card. Shows `poster` (a file in public/) until clicked, then loads `src`
   * in a frame, so the page stays fast for visitors who don't play.
   */
  player?: { src: string; poster: string; label: Text };
  /** A short looping demo clip under the pitch (an .mp4 and its first frame as poster, both in public/projects/). */
  demo?: { src: string; poster: string; width: number; height: number; alt: Text };
  /** The "How to use it" fold-out: how to get the project, then 2-4 steps. Wrap commands in `backticks`. */
  guide?: { get: Text; use: Text[] };
};

/** The hero's projects: the featured ones, in their order. */
export const featuredProjects = () =>
  projects.filter((p) => p.featured !== undefined).sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0));

export const projects: Project[] = [
  {
    number: 0,
    title: { en: "claude-dev-toolkit", fr: "claude-dev-toolkit" },
    pitch: {
      en: "A Claude Code plugin that scopes my projects, teaches me what I build and ships my releases.",
      fr: "Un plugin Claude Code qui cadre mes projets, m’explique ce que je construis et publie mes versions.",
    },
    featured: 3,
    heroLink: "https://github.com/E54Sacha/claude-dev-toolkit",
    status: "live",
    color: "tangerine",
    tech: ["Claude Code", "Node.js", "JavaScript"],
    proof: [
      { en: "v0.6.0 released", fr: "v0.6.0 publiée" },
      { en: "30 automated tests", fr: "30 tests automatisés" },
    ],
    links: [
      { label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/claude-dev-toolkit" },
      { label: { en: "Lessons it wrote", fr: "Les cours qu’il a écrits" }, href: "https://e54sacha.github.io/lessons/" },
    ],
    guide: {
      get: {
        en: "In Claude Code, run `/plugin marketplace add E54Sacha/claude-dev-toolkit`, then `/plugin install claude-dev-toolkit@claude-dev-toolkit`, and restart.",
        fr: "Dans Claude Code, lancez `/plugin marketplace add E54Sacha/claude-dev-toolkit`, puis `/plugin install claude-dev-toolkit@claude-dev-toolkit`, et redémarrez.",
      },
      use: [
        {
          en: "Describe an idea (“I want to build a habit tracker”): it asks you questions and writes a REQUIREMENTS.md.",
          fr: "Décrivez une idée (« je veux faire un suivi d’habitudes ») : il vous pose des questions et écrit un REQUIREMENTS.md.",
        },
        {
          en: "Ask “explain this file” or “teach me recursion”: the tutor writes a lesson and a quiz (run `/claude-dev-toolkit:setup-lessons` once first).",
          fr: "Demandez « explique ce fichier » ou « apprends-moi la récursivité » : le tuteur écrit un cours et un quiz (lancez `/claude-dev-toolkit:setup-lessons` une fois avant).",
        },
        {
          en: "Type `/release` when a project is ready to ship.",
          fr: "Tapez `/release` quand un projet est prêt à être publié.",
        },
      ],
    },
  },
  {
    number: 1,
    title: { en: "This portfolio", fr: "Ce portfolio" },
    pitch: {
      en: "The site you're on: a Next.js front end with a small FastAPI back end for the contact form.",
      fr: "Le site que vous visitez : un front-end Next.js et un petit back-end FastAPI pour le formulaire de contact.",
    },
    status: "live",
    color: "mint",
    tech: ["Next.js", "TypeScript", "FastAPI"],
    proof: [
      { en: "Lighthouse 100 / 100", fr: "Lighthouse 100 / 100" },
      { en: "29 API tests", fr: "29 tests d’API" },
    ],
    links: [
      { label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/portfolio" },
      { label: { en: "How it’s built", fr: "Coulisses du site" }, href: "/how-its-built" },
    ],
    demo: {
      src: "/projects/portfolio.mp4",
      poster: "/projects/portfolio.webp",
      width: 720,
      height: 450,
      alt: { en: "A tour of this portfolio", fr: "Une visite de ce portfolio" },
    },
    guide: {
      get: { en: "You’re on it.", fr: "Vous êtes dessus." },
      use: [
        {
          en: "Open a project’s links to try it or read its code.",
          fr: "Ouvrez les liens d’un projet pour l’essayer ou lire son code.",
        },
        {
          en: "Switch the language or dark mode from the menu.",
          fr: "Changez de langue ou passez en mode sombre depuis le menu.",
        },
        {
          en: "Send me a message from the contact form; it can take a minute if the server is waking up.",
          fr: "Envoyez-moi un message avec le formulaire de contact ; cela peut prendre une minute si le serveur se réveille.",
        },
      ],
    },
  },
  {
    number: 2,
    title: { en: "Habit tracker", fr: "Suivi d’habitudes" },
    pitch: {
      en: "A habit tracker with accounts, streaks and a one-click guest demo, deployed automatically once its tests pass.",
      fr: "Un suivi d’habitudes avec comptes, séries de jours et démo invité en un clic, déployé automatiquement quand les tests passent.",
    },
    featured: 2,
    status: "live",
    color: "bubblegum",
    tech: ["Next.js", "FastAPI", "PostgreSQL", "Docker", "GitHub Actions"],
    proof: [
      { en: "34 API tests, 100% coverage", fr: "34 tests d’API, 100 % de couverture" },
      { en: "End-to-end test in CI", fr: "Test de bout en bout en CI" },
    ],
    links: [
      { label: { en: "Try the live demo", fr: "Essayer la démo" }, href: "https://habit-tracker-zeta-sooty.vercel.app" },
      { label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/habit-tracker" },
    ],
    demo: {
      src: "/projects/habit-tracker.mp4",
      poster: "/projects/habit-tracker.webp",
      width: 720,
      height: 496,
      alt: {
        en: "Ticking habits in the habit tracker and watching the streaks grow",
        fr: "Des habitudes cochées dans le suivi d’habitudes, et les séries qui grandissent",
      },
    },
    guide: {
      get: { en: "Open the live demo: nothing to install.", fr: "Ouvrez la démo : rien à installer." },
      use: [
        {
          en: "Click “Try it as a guest”: you get your own account with six weeks of example history, deleted after 24 hours.",
          fr: "Cliquez sur « Try it as a guest » : vous avez votre propre compte avec six semaines d’historique d’exemple, supprimé après 24 heures.",
        },
        {
          en: "Tick a habit for today and watch its streak go up.",
          fr: "Cochez une habitude pour aujourd’hui et regardez sa série augmenter.",
        },
        {
          en: "Add, rename or delete habits, and check the 8-week calendar.",
          fr: "Ajoutez, renommez ou supprimez des habitudes, et consultez le calendrier des 8 dernières semaines.",
        },
      ],
    },
  },
  {
    number: 3,
    title: { en: "Recall, a revision game", fr: "Recall, jeu de révision" },
    pitch: {
      en: "A revision game for web and phone with spaced repetition, a daily challenge and a facts feed, fed by my tutor’s quizzes.",
      fr: "Un jeu de révision pour le web et le téléphone, avec répétition espacée, défi du jour et fil d’anecdotes, alimenté par les quiz de mon tuteur.",
    },
    featured: 1,
    status: "live",
    color: "sunflower",
    tech: ["Expo", "React Native", "TypeScript", "Playwright"],
    proof: [
      { en: "369 questions, each fact-checked by an AI reviewer", fr: "369 questions, toutes vérifiées par un relecteur IA" },
      { en: "Reviewer caught 4/4 planted errors", fr: "4 erreurs piégées sur 4 détectées" },
    ],
    links: [
      { label: { en: "Play it", fr: "Jouer" }, href: "https://cs-quiz-app-delta.vercel.app" },
      { label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/cs-quiz-app" },
    ],
    demo: {
      src: "/projects/recall.mp4",
      poster: "/projects/recall.webp",
      width: 358,
      height: 706,
      alt: {
        en: "Recall on a phone: the daily challenge, the facts feed and the progress tab",
        fr: "Recall sur un téléphone : le défi du jour, le fil d’anecdotes et l’onglet de progression",
      },
    },
    guide: {
      get: {
        en: "Click “Play it”. It works in a phone browser too.",
        fr: "Cliquez sur « Jouer ». Ça marche aussi dans le navigateur d’un téléphone.",
      },
      use: [
        {
          en: "Do the daily challenge: the same 10 questions all day, with bonus XP.",
          fr: "Faites le défi du jour : les mêmes 10 questions toute la journée, avec de l’XP en bonus.",
        },
        {
          en: "Pick a subject and answer; what you miss comes back in “Review today”.",
          fr: "Choisissez une matière et répondez ; ce que vous ratez revient dans « Review today ».",
        },
        {
          en: "Scroll the “Did you know?” feed and tap “Quiz me on this” on a card.",
          fr: "Faites défiler le fil « Did you know? » et touchez « Quiz me on this » sur une carte.",
        },
      ],
    },
  },
  {
    number: 4,
    title: { en: "CHIP-8 emulator", fr: "Émulateur CHIP-8" },
    pitch: {
      en: "A CPU emulator that runs 1970s games in your browser, shows the processor at work as you play, and lets Claude debug it.",
      fr: "Un émulateur de processeur qui fait tourner des jeux des années 1970 dans le navigateur, montre le processeur au travail pendant la partie et se laisse déboguer par Claude.",
    },
    status: "live",
    color: "lilac",
    tech: ["TypeScript", "Canvas", "MCP", "Vitest"],
    proof: [
      { en: "139 automated tests, every test ROM passes", fr: "139 tests automatisés, toutes les ROM de test passent" },
      { en: "Claude found a planted bug in 101 s", fr: "Claude a trouvé un bug caché en 101 s" },
    ],
    links: [
      { label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/chip8-emulator" },
      { label: { en: "Full version", fr: "Version complète" }, href: "https://chip8-emulator-one.vercel.app" },
      {
        label: { en: "How Claude debugged it", fr: "Comment Claude l’a débogué" },
        href: "https://github.com/E54Sacha/chip8-emulator/blob/main/docs/bug-hunt.md",
      },
    ],
    player: {
      src: "https://chip8-emulator-one.vercel.app/?embed",
      poster: "/projects/chip8-br8kout.webp",
      label: { en: "Play it here", fr: "Jouer ici" },
    },
    guide: {
      get: {
        en: "Click “Play it here” above, or open the full version.",
        fr: "Cliquez sur « Jouer ici » plus haut, ou ouvrez la version complète.",
      },
      use: [
        { en: "Pick a game from the list.", fr: "Choisissez un jeu dans la liste." },
        {
          en: "Play with the keys 1–4, Q–R, A–F and Z–V (they form the 16-key pad), or the on-screen pad on a phone.",
          fr: "Jouez avec les touches 1–4, Q–R, A–F et Z–V (elles forment le pavé de 16 touches), ou le pavé à l’écran sur un téléphone.",
        },
        {
          en: "Press P to pause, then N to step one instruction at a time and watch the registers change.",
          fr: "Appuyez sur P pour mettre en pause, puis sur N pour avancer d’une instruction à la fois et voir les registres changer.",
        },
      ],
    },
  },
  {
    number: 5,
    title: { en: "Puffcap, a Minecraft mod", fr: "Puffcap, un mod Minecraft" },
    pitch: {
      en: "A Minecraft mod that adds a walking mushroom in 16 colours, with my own 3D model, glowing blocks and a bomb that makes mobs glow.",
      fr: "Un mod Minecraft qui ajoute un champignon qui marche, en 16 couleurs, avec mon propre modèle 3D, des blocs lumineux et une bombe qui fait briller les monstres.",
    },
    status: "live",
    color: "mint",
    tech: ["Java", "Fabric", "Gradle", "Blockbench", "GitHub Actions"],
    proof: [
      { en: "v1.0.0 released", fr: "v1.0.0 publiée" },
      { en: "8 game tests in CI, every recipe in 16 colours", fr: "8 tests en jeu en CI, chaque recette en 16 couleurs" },
    ],
    live: "downloads",
    links: [
      { label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/puffcap-fabric" },
      {
        label: { en: "Download v1.0.0", fr: "Télécharger la v1.0.0" },
        href: "https://github.com/E54Sacha/puffcap-fabric/releases/tag/v1.0.0",
      },
    ],
    demo: {
      src: "/projects/puffcap.mp4",
      poster: "/projects/puffcap.webp",
      width: 640,
      height: 360,
      alt: {
        en: "Puffcaps hopping in a dark forest; one is hit and puffs spores",
        fr: "Des Puffcaps qui sautillent dans une forêt sombre ; l’un est frappé et lâche des spores",
      },
    },
    guide: {
      get: {
        en: "Install Fabric Loader for Minecraft 26.3, then put Fabric API and the Puffcap jar (Download v1.0.0) in your `mods` folder.",
        fr: "Installez Fabric Loader pour Minecraft 26.3, puis mettez Fabric API et le fichier jar de Puffcap (Télécharger la v1.0.0) dans votre dossier `mods`.",
      },
      use: [
        {
          en: "Start the game with the Fabric profile and go to a dark forest: Puffcaps hop around there in 16 colours.",
          fr: "Lancez le jeu avec le profil Fabric et allez dans une forêt sombre : les Puffcaps y sautillent, en 16 couleurs.",
        },
        {
          en: "Defeat one to get spore caps of its colour, then craft glowing blocks, lanterns, a stew or a Spore Bomb.",
          fr: "Battez-en un pour obtenir des chapeaux de sa couleur, puis fabriquez des blocs lumineux, des lanternes, un ragoût ou une bombe à spores.",
        },
        {
          en: "Throw a Spore Bomb near mobs to make them glow through walls.",
          fr: "Lancez une bombe à spores près des monstres pour les faire briller à travers les murs.",
        },
      ],
    },
  },
  {
    number: 6,
    title: { en: "Polarity, a Unity game", fr: "Polarity, un jeu Unity" },
    pitch: {
      en: "A browser game where you can’t jump: flip your magnetic colour to get pulled, pushed and launched across 5 levels. Anonymous play data will help me balance them.",
      fr: "Un jeu dans le navigateur où l’on ne peut pas sauter : changez de couleur magnétique pour être attiré, repoussé et propulsé à travers 5 niveaux. Des données de jeu anonymes m’aideront à les équilibrer.",
    },
    status: "building",
    color: "bubblegum",
    tech: ["Unity", "C#", "WebGL", "FastAPI"],
    proof: [
      {
        en: "20 play-mode tests replay a solution for every level",
        fr: "20 tests en jeu rejouent une solution pour chaque niveau",
      },
      { en: "Open playtest: play it to help", fr: "Test ouvert : jouez pour aider" },
    ],
    live: "players",
    links: [{ label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/polarity-game" }],
    player: {
      src: "/games/polarity/embed.html",
      poster: "/projects/polarity.webp",
      label: { en: "Play it here", fr: "Jouer ici" },
    },
    guide: {
      get: { en: "Click “Play it here” above: nothing to install.", fr: "Cliquez sur « Jouer ici » plus haut : rien à installer." },
      use: [
        {
          en: "Roll with the arrows or A/D, and press Space or click to flip between red and blue.",
          fr: "Roulez avec les flèches ou A/D, et appuyez sur Espace ou cliquez pour passer du rouge au bleu.",
        },
        {
          en: "Red and blue pull together, matching colours push apart: hang from bars, bounce off pads, reach the goal.",
          fr: "Le rouge et le bleu s’attirent, deux couleurs identiques se repoussent : accrochez-vous aux barres, rebondissez sur les plots, atteignez l’arrivée.",
        },
        { en: "Press R to restart a level instantly.", fr: "Appuyez sur R pour recommencer un niveau tout de suite." },
      ],
    },
  },
  {
    number: 7,
    title: { en: "Metrics pipeline", fr: "Pipeline de données" },
    pitch: {
      en: "A Python job that collects numbers about my projects and the French internship market every day, and the dashboard that shows them.",
      fr: "Un programme Python qui collecte chaque jour des chiffres sur mes projets et sur les stages en France, et le tableau de bord qui les montre.",
    },
    status: "live",
    color: "tangerine",
    tech: ["Python", "PostgreSQL", "SQL", "GitHub Actions"],
    proof: [{ en: "27 tests in CI, on a real Postgres", fr: "27 tests en CI, sur un vrai Postgres" }],
    live: "collected",
    links: [
      { label: { en: "See the dashboard", fr: "Voir le tableau de bord" }, href: "/dashboard" },
      { label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/metrics-pipeline" },
    ],
    demo: {
      src: "/projects/metrics-pipeline.mp4",
      poster: "/projects/metrics-pipeline.webp",
      width: 720,
      height: 372,
      alt: {
        en: "The dashboard’s two internship charts, read day by day",
        fr: "Les deux graphiques des stages du tableau de bord, lus jour par jour",
      },
    },
    guide: {
      get: { en: "Open the dashboard: nothing to install.", fr: "Ouvrez le tableau de bord : rien à installer." },
      use: [
        {
          en: "Point at a chart, or touch it, to read the numbers of a day.",
          fr: "Survolez un graphique, ou touchez-le, pour lire les chiffres d’un jour.",
        },
        {
          en: "Read “Why the lines are cut” before comparing two dates.",
          fr: "Lisez « Pourquoi les courbes sont coupées » avant de comparer deux dates.",
        },
        {
          en: "Open “Show the numbers” for the exact values in a table.",
          fr: "Ouvrez « Voir les chiffres » pour les valeurs exactes dans un tableau.",
        },
      ],
    },
  },
  {
    number: 8,
    title: { en: "Realtime whiteboard", fr: "Tableau blanc en temps réel" },
    pitch: {
      en: "A whiteboard in the browser where several people draw, write notes and chat at the same time. One link opens it, without an account.",
      fr: "Un tableau blanc dans le navigateur, où l’on dessine, écrit des notes et discute à plusieurs en même temps. Un lien suffit, sans compte.",
    },
    featured: 4,
    status: "live",
    color: "lilac",
    tech: ["TypeScript", "WebSockets", "React", "Cloudflare Workers", "SQLite"],
    proof: [
      {
        en: "17 ms from one person to another (median, 100 simulated users)",
        fr: "17 ms d’une personne à l’autre (médiane, 100 utilisateurs simulés)",
      },
      { en: "43 tests in CI, some with two real browsers", fr: "43 tests en CI, dont certains avec deux vrais navigateurs" },
    ],
    links: [
      { label: { en: "Open a board", fr: "Ouvrir un tableau" }, href: "https://realtime-whiteboard.e54sacha.workers.dev" },
      { label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/realtime-whiteboard" },
    ],
    demo: {
      src: "/projects/whiteboard.mp4",
      poster: "/projects/whiteboard.webp",
      width: 1080,
      height: 468,
      alt: {
        en: "Two browsers on the same board: both people draw at once, then one writes on a note while the other moves it",
        fr: "Deux navigateurs sur le même tableau : deux personnes dessinent en même temps, puis l’une écrit sur une note pendant que l’autre la déplace",
      },
    },
    guide: {
      get: {
        en: "Open the site: nothing to install, and no account.",
        fr: "Ouvrez le site : rien à installer, et pas de compte.",
      },
      use: [
        {
          en: "Alone? Choose “Open it twice, side by side”, draw on one half and watch the other.",
          fr: "Seul ou seule ? Choisissez « Open it twice, side by side », dessinez d’un côté et regardez l’autre.",
        },
        {
          en: "With someone: create a board, copy its link and send it. It works on a phone too.",
          fr: "À plusieurs : créez un tableau, copiez son lien et envoyez-le. Un téléphone convient aussi.",
        },
        {
          en: "Download the board as an image before you leave: it’s erased 24 hours after the last person goes.",
          fr: "Téléchargez le tableau en image avant de partir : il est effacé 24 heures après le départ de la dernière personne.",
        },
      ],
    },
  },
];
