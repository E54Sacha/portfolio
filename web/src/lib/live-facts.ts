// The line of a project card that updates by itself, from the same database as the dashboard.
import type { Locale } from "@/content/i18n";
import type { LiveFact } from "@/content/projects";
import { formatNumber, shortDay } from "./format";
import type { Metrics } from "./metrics";

/** Only facts worth reading: a card says nothing rather than "0 players". */
export function liveFacts(metrics: Metrics | null, lang: Locale): Partial<Record<LiveFact, string>> {
  if (!metrics) return {};
  const fr = lang === "fr";
  const facts: Partial<Record<LiveFact, string>> = {};

  const collected = formatNumber(metrics.collected, lang);
  const updated = shortDay(metrics.updatedAt.slice(0, 10), lang);
  facts.collected = fr
    ? `${collected} mesures enregistrées, dernière mise à jour le ${updated}`
    : `${collected} measurements saved, last update ${updated}`;

  const players = Math.max(0, ...metrics.levels.map((l) => l.players)); // everyone starts with level 1
  if (players > 0) {
    const count = formatNumber(players, lang);
    facts.players = fr ? `${count} joueur${players > 1 ? "s" : ""} pour l’instant` : `${count} player${players > 1 ? "s" : ""} so far`;
  }

  const downloads = metrics.downloads.at(-1)?.total ?? 0;
  if (downloads > 0) {
    const count = formatNumber(downloads, lang);
    facts.downloads = fr
      ? `${count} téléchargement${downloads > 1 ? "s" : ""} sur Modrinth`
      : `${count} download${downloads > 1 ? "s" : ""} on Modrinth`;
  }
  return facts;
}
