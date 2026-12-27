import type { Locale } from "@/content/i18n";
import { formatNumber } from "@/lib/format";

export type Column = { key: string; label: string; value: number; partial?: string; details?: string[] };

/** One upright bar per week, its value on top. `details` shows on hover and on keyboard focus. */
export function Columns({ columns, color, lang, label }: { columns: Column[]; color: string; lang: Locale; label: string }) {
  const max = Math.max(...columns.map((c) => c.value), 1);
  const every = Math.ceil(columns.length / 6); // label only some weeks when there are many
  // Same for the values: past 8 bars they'd overlap, so only the tallest and the latest keep theirs
  // (the others show on hover, and are in the table).
  const last = columns.length - 1;
  const tallest = columns.findIndex((c) => c.value === max);
  const showsValue = (i: number) => columns.length <= 8 || i === tallest || (i === last && last - tallest > 2);
  return (
    <ul aria-label={label} className="flex text-sm text-ink/75 dark:text-paper/75">
      {columns.map((c, i) => (
        <li
          key={c.key}
          tabIndex={0}
          className="group relative flex min-w-0 max-w-28 flex-1 flex-col items-center"
        >
          <div className="flex h-44 w-full flex-col items-center justify-end border-b border-ink/40 dark:border-paper/40">
            <strong
              className={`text-base text-ink dark:text-paper ${showsValue(i) ? "" : "opacity-0 group-hover:opacity-100 group-focus:opacity-100"}`}
            >
              {formatNumber(c.value, lang)}
            </strong>
            <span
              className="mt-1 w-6 max-w-[80%] rounded-t group-hover:brightness-110"
              // 28px are kept for the number above the tallest bar.
              style={{ height: `calc((100% - 28px) * ${c.value / max})`, background: color, opacity: c.partial ? 0.55 : 1 }}
            />
          </div>
          <span className={`mt-2 whitespace-nowrap ${(columns.length - 1 - i) % every ? "invisible" : ""}`}>{c.label}</span>
          {c.partial && <span className="whitespace-nowrap">({c.partial})</span>}
          {c.details && (
            <div
              className={`pointer-events-none absolute top-0 z-10 hidden whitespace-nowrap rounded-xl bg-ink px-3 py-2 text-paper shadow-lg group-hover:block group-focus:block dark:bg-paper dark:text-ink ${
                i > columns.length / 2 ? "right-1/2 mr-5" : "left-1/2 ml-5"
              }`}
            >
              {c.details.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export type Bar = { name: string; value: number };

/** Sideways bars, longest first, each with its value at the end. */
export function Bars({ bars, color, lang, label }: { bars: Bar[]; color: string; lang: Locale; label: string }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <ul aria-label={label} className="space-y-3">
      {bars.map((b) => (
        <li key={b.name}>
          <span className="text-sm text-ink/80 dark:text-paper/80">{b.name}</span>
          <ValueBar value={b.value} max={max} color={color} lang={lang} />
        </li>
      ))}
    </ul>
  );
}

export function ValueBar({ value, max, color, lang, name }: {
  value: number;
  max: number;
  color: string;
  lang: Locale;
  name?: string;
}) {
  return (
    <span className="mt-0.5 flex items-center gap-2 pr-10">
      <span className="h-3 min-w-[2px] rounded-r" style={{ width: `${(value / max) * 100}%`, background: color }} />
      <strong className="-mr-10 text-sm">
        {name && <span className="sr-only">{name}: </span>}
        {formatNumber(value, lang)}
      </strong>
    </span>
  );
}
