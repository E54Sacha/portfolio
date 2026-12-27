// Numbers and days as text. Written by hand instead of Intl because these also run in the browser:
// Node and the browser don't always agree on French spaces, and React complains when the two differ.
import type { Locale } from "@/content/i18n";

const MONTHS: Record<Locale, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
};
const SHORT: Record<Locale, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
};

export function formatNumber(value: number, lang: Locale): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, lang === "fr" ? " " : ",");
}

/** "2026-12-27" -> "27 Dec" or "27 déc." */
export function shortDay(day: string, lang: Locale): string {
  const [, month, date] = day.split("-").map(Number);
  return `${date} ${SHORT[lang][month - 1]}`;
}

/** "2026-12-27" -> "27 December 2026" or "27 décembre 2026" */
export function longDay(day: string, lang: Locale): string {
  const [year, month, date] = day.split("-").map(Number);
  return `${lang === "fr" && date === 1 ? "1er" : date} ${MONTHS[lang][month - 1]} ${year}`;
}

/** Days since 1970, to measure distances between days. */
export const dayNumber = (day: string): number => Date.parse(`${day}T00:00:00Z`) / 86_400_000;

/** A round maximum for an axis, and its ticks from 0: 8,867 -> 0, 2,500, 5,000, 7,500, 10,000. */
export function axisTicks(max: number): number[] {
  const rough = Math.max(max, 4) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough && Number.isInteger(n))!;
  const count = Math.ceil(Math.max(max, 1) / step);
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}
