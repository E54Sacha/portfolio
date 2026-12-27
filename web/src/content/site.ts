// Personal details that don't depend on the language. Interface text is in i18n.ts.
import type { Locale } from "./i18n";

export const site = {
  name: "Sacha Lévi",
  // The live site, used to turn links in <head> (languages, canonical) into full URLs.
  url: "https://portfolio-five-khaki-3lwpzpubw8.vercel.app",
  // The FastAPI back end on Render (public URL, not a secret).
  apiUrl: "https://portfolio-api-1lil.onrender.com",
  /** Recall, the CS revision game (Project 3): linked from the hero */
  quizUrl: "https://cs-quiz-app-delta.vercel.app",
  // The proof line under the hero headline. Update the numbers when a project ships or gains tests
  // (tests counted on 2026-12-08: toolkit 30, portfolio API 29, habit-tracker 36, Recall 44, CHIP-8 139, Puffcap 8;
  // on 2026-12-27: metrics-pipeline 27, realtime-whiteboard 43).
  stats: { shipped: 8, tests: 356 },
  links: {
    github: "https://github.com/E54Sacha",
    repo: "https://github.com/E54Sacha/portfolio",
    linkedin: "https://www.linkedin.com/in/sacha-levi-0a11332b5",
  },
  // One CV per language, in web/public/ (web versions: no phone number or date of birth).
  // Set a value to "" to hide the download button for that language.
  cv: {
    en: "/CV-Sacha-Levi-EN.pdf",
    fr: "/CV-Sacha-Levi-FR.pdf",
  } satisfies Record<Locale, string>,
};
