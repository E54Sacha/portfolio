// Text of the dashboard page, in English and French.
import type { Locale } from "./i18n";

/** Days when the barometer changed WHAT it counts (dated by its publisher on thefirstdoor.tech/barometre).
 *  The lines are cut there: the numbers before and after don't describe the same companies.
 *  Check that page now and then, and add new changes here. */
export const marketChanges: { from: string; to?: string; text: Record<Locale, string> }[] = [
  {
    from: "2026-12-11",
    text: {
      en: "Offers from schools and training centres, and offers outside France, are no longer counted.",
      fr: "Les offres des écoles et organismes de formation, et celles situées hors de France, ne sont plus comptées.",
    },
  },
  {
    from: "2026-12-14",
    text: { en: "More career sites are followed.", fr: "Davantage de sites carrières sont suivis." },
  },
  {
    from: "2026-12-21",
    text: {
      en: "About 180 Crédit Agricole internships are no longer counted: some of its career sites are closed for the holidays, with reopening announced for 5 January.",
      fr: "Environ 180 stages du groupe Crédit Agricole ne sont plus comptés : certains de ses sites carrières sont fermés pour les fêtes, réouverture annoncée le 5 janvier.",
    },
  },
  {
    from: "2026-12-24",
    to: "2026-12-28",
    text: {
      en: "About 1,900 more employers are followed, added over five days. This jump is not a rise in hiring.",
      fr: "Environ 1 900 employeurs de plus sont suivis, ajoutés sur cinq jours. Ce bond n’est pas une hausse des recrutements.",
    },
  },
];

const en = {
  metaTitle: "Live data",
  metaDescription: "Internship offers in France, visits to my GitHub projects and players of my game: numbers collected every day by a program I wrote.",
  title: "Numbers that update themselves",
  intro:
    "Every morning, a Python program I wrote collects these numbers, checks them and saves them in a Postgres database. GitHub forgets visits after 14 days; this page doesn’t.",
  updated: "Last update:",
  time: "(Paris time)",
  late: "The daily job is late: these are the last numbers saved.",
  unavailable: "The numbers can’t be read right now. Come back in an hour.",
  table: "Show the numbers",
  source: "Source:",
  day: "Day",
  market: {
    title: "Internships in France",
    intro: "Offers open on companies’ own career sites. It covers the sites this barometer follows, not the whole market.",
    offers: "Open offers",
    companies: "Companies with open offers",
    internships: "Internships",
    apprenticeships: "Apprenticeships",
    chartHelp: "Line chart. Use the left and right arrow keys to read each day.",
    changesTitle: "Why the lines are cut",
    changesIntro: "On these dates, the barometer changed what it counts. The numbers before and after can’t be compared. A gap without a number is a day it didn’t publish.",
    to: "to",
    credit: "The First Door, barometer of offers published on career sites",
    license: "Licence Ouverte 2.0",
  },
  projects: {
    title: "My projects",
    intro: "Small numbers, shown as they are.",
    visits: "Visits to my GitHub projects, per week",
    visitsSource: "GitHub, public projects only. Weeks start on Monday.",
    week: "Week of",
    inProgress: "so far",
    noVisits: "No visits",
    change: (n: string) => `Last full week: ${n} compared with the one before`,
    polarity: "Polarity: who finishes each level",
    polaritySource: "anonymous play data sent by the game, only from players who leave it on.",
    level: "Level",
    levels: ["Opposites attract", "Same colours push", "Switch in the air", "Launch", "All together"],
    started: "Players who tried it",
    finished: "Players who finished it",
    noPlayers: "No recorded players yet. The first one could be you.",
    play: "Play Polarity",
    clones: "Copies of my code (git clones)",
    clonesNote: (since: string) => `Since ${since}. Many clones come from robots and from my own automatic tests, not from readers.`,
    clonesSource: "GitHub, public projects only.",
    project: "Project",
    downloads: "Puffcap downloads, per week",
    downloadsSource: "Modrinth.",
    total: "Total so far:",
  },
};

export type DashboardText = typeof en;

const fr: DashboardText = {
  metaTitle: "En chiffres",
  metaDescription: "Offres de stage en France, visites de mes projets GitHub et joueurs de mon jeu : des chiffres collectés chaque jour par un programme que j’ai écrit.",
  title: "Des chiffres qui se mettent à jour seuls",
  intro:
    "Chaque matin, un programme Python que j’ai écrit collecte ces chiffres, les vérifie et les enregistre dans une base Postgres. GitHub oublie les visites au bout de 14 jours ; cette page, non.",
  updated: "Dernière mise à jour :",
  time: "(heure de Paris)",
  late: "La collecte du jour est en retard : voici les derniers chiffres enregistrés.",
  unavailable: "Les chiffres sont illisibles pour le moment. Revenez dans une heure.",
  table: "Voir les chiffres",
  source: "Source :",
  day: "Jour",
  market: {
    title: "Les stages en France",
    intro: "Les offres ouvertes sur les sites carrières des entreprises. Seuls les sites suivis par ce baromètre sont comptés, pas tout le marché.",
    offers: "Offres ouvertes",
    companies: "Entreprises qui ont des offres ouvertes",
    internships: "Stages",
    apprenticeships: "Alternances",
    chartHelp: "Graphique en courbes. Utilisez les flèches gauche et droite pour lire chaque jour.",
    changesTitle: "Pourquoi les courbes sont coupées",
    changesIntro: "À ces dates, le baromètre a changé ce qu’il compte. Les chiffres d’avant et d’après ne sont pas comparables. Un trou sans numéro est un jour sans publication.",
    to: "au",
    credit: "The First Door, baromètre des offres publiées sur les sites carrières",
    license: "Licence Ouverte 2.0",
  },
  projects: {
    title: "Mes projets",
    intro: "De petits chiffres, montrés tels quels.",
    visits: "Visites de mes projets GitHub, par semaine",
    visitsSource: "GitHub, projets publics uniquement. Les semaines commencent le lundi.",
    week: "Semaine du",
    inProgress: "en cours",
    noVisits: "Aucune visite",
    change: (n: string) => `Dernière semaine complète : ${n} par rapport à la précédente`,
    polarity: "Polarity : qui termine chaque niveau",
    polaritySource: "données de jeu anonymes envoyées par le jeu, seulement si le joueur les laisse activées.",
    level: "Niveau",
    levels: ["Les opposés s’attirent", "Les mêmes couleurs se repoussent", "Changer en plein vol", "Le lancer", "Tout ensemble"],
    started: "Joueurs qui l’ont essayé",
    finished: "Joueurs qui l’ont terminé",
    noPlayers: "Aucun joueur enregistré pour l’instant. Le premier, ce sera peut-être vous.",
    play: "Jouer à Polarity",
    clones: "Copies de mon code (clones git)",
    clonesNote: (since: string) => `Depuis le ${since}. Beaucoup de clones viennent de robots et de mes propres tests automatiques, pas de lecteurs.`,
    clonesSource: "GitHub, projets publics uniquement.",
    project: "Projet",
    downloads: "Téléchargements de Puffcap, par semaine",
    downloadsSource: "Modrinth.",
    total: "Total à ce jour :",
  },
};

export const dashboardText: Record<Locale, DashboardText> = { en, fr };
