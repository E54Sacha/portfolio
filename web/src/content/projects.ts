// One entry per project, in build order. Add a project = add an object here (text in both languages).
import type { Locale } from "./i18n";

export type ProjectStatus = "live" | "building" | "planned";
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
      { en: "v0.5.1 released", fr: "v0.5.1 publiée" },
      { en: "30 automated tests", fr: "30 tests automatisés" },
    ],
    links: [
      { label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/claude-dev-toolkit" },
      { label: { en: "Lessons it wrote", fr: "Les cours qu’il a écrits" }, href: "https://e54sacha.github.io/lessons/" },
    ],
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
  },
  {
    number: 4,
    title: { en: "CHIP-8 emulator", fr: "Émulateur CHIP-8" },
    pitch: {
      en: "A CPU emulator that runs 1970s games in your browser, shows the processor at work as you play, and lets Claude debug it.",
      fr: "Un émulateur de processeur qui fait tourner des jeux des années 1970 dans le navigateur, montre le processeur au travail pendant la partie et se laisse déboguer par Claude.",
    },
    featured: 4,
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
    links: [
      { label: { en: "Code on GitHub", fr: "Code sur GitHub" }, href: "https://github.com/E54Sacha/puffcap-fabric" },
      {
        label: { en: "Download v1.0.0", fr: "Télécharger la v1.0.0" },
        href: "https://github.com/E54Sacha/puffcap-fabric/releases/tag/v1.0.0",
      },
    ],
  },
];
