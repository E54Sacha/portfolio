"use client";

import { useState } from "react";
import type { Locale } from "@/content/i18n";
import { axisTicks, dayNumber, formatNumber, longDay, shortDay } from "@/lib/format";

export type Series = { name: string; color: string };
export type Point = { day: string; values: number[] }; // one value per series
export type Change = { from: string; to?: string };

const X_LABELS = 4;

/** Lines over days, with a readout on hover, touch and arrow keys.
 *  The SVG only draws the lines and stretches to the width; text and dots are HTML, so they keep their size on phones. */
export function LineChart({ points, series, changes, lang, label }: {
  points: Point[];
  series: Series[];
  changes: Change[];
  lang: Locale;
  label: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const first = dayNumber(points[0].day);
  const span = Math.max(dayNumber(points[points.length - 1].day) - first, 1);
  const ticks = axisTicks(Math.max(...points.flatMap((p) => p.values)));
  const top = ticks[ticks.length - 1];
  const x = (day: string) => ((dayNumber(day) - first) / span) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  // A change happens overnight: its mark sits half a day before the first new number.
  const half = 50 / span;
  const clamp = (n: number) => Math.min(Math.max(n, 0), 100);

  // A new piece of line starts after a missing day, and on each day when what is counted changed.
  const cutAt = (day: string) => changes.some((c) => day >= c.from && day <= (c.to ?? c.from));
  const pieces: Point[][] = [];
  points.forEach((p, i) => {
    const follows = i > 0 && dayNumber(p.day) - dayNumber(points[i - 1].day) === 1;
    if (follows && !cutAt(p.day)) pieces[pieces.length - 1].push(p);
    else pieces.push([p]);
  });

  // First day, last day, and some evenly spread between them (a Set: with very few days, some would repeat).
  const spread = Array.from({ length: X_LABELS }, (_, i) => Math.round((i * (points.length - 1)) / (X_LABELS - 1)));
  const xLabels = [...new Set(spread)].map((i) => points[i]);

  function follow(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * 100;
    let nearest = 0;
    points.forEach((p, i) => {
      if (Math.abs(x(p.day) - at) < Math.abs(x(points[nearest].day) - at)) nearest = i;
    });
    setActive(nearest);
  }

  function step(event: React.KeyboardEvent) {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (event.key === "Escape") setActive(null);
    if (!move) return;
    event.preventDefault();
    setActive((now) => Math.min(Math.max((now ?? points.length - 1) + move, 0), points.length - 1));
  }

  const shown = active === null ? null : points[active];

  return (
    <div className="flex gap-2 text-sm text-ink/75 dark:text-paper/75">
      <div aria-hidden="true" className="relative mt-12 h-56 w-12 shrink-0 tabular-nums">
        {ticks.map((t) => (
          <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(t)}%` }}>
            {formatNumber(t, lang)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1 pr-2">
        <div
          role="group"
          aria-label={label}
          tabIndex={0}
          onPointerMove={follow}
          onPointerDown={follow}
          onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && setActive(points.length - 1)}
          onBlur={() => setActive(null)}
          onKeyDown={step}
          className="relative h-[17rem] touch-pan-y pt-12"
        >
          <div className="relative h-56">
            {ticks.map((t) => (
              <span
                key={t}
                className={`absolute inset-x-0 h-px ${t === 0 ? "bg-ink/40 dark:bg-paper/40" : "bg-ink/10 dark:bg-paper/15"}`}
                style={{ top: `${y(t)}%` }}
              />
            ))}

            {changes.map((c, i) => {
              const left = clamp(x(c.from) - half);
              const right = c.to ? clamp(x(c.to) + half) : left;
              // Two rows of numbers, so that close dates don't overlap.
              const up = i % 2 === 0 ? "-top-12" : "-top-6";
              return (
                <span key={c.from} aria-hidden="true">
                  {c.to && (
                    <span
                      className="absolute inset-y-0 bg-ink/[0.06] dark:bg-paper/10"
                      style={{ left: `${left}%`, width: `${right - left}%` }}
                    />
                  )}
                  <span
                    className={`absolute bottom-0 border-l border-ink/35 dark:border-paper/45 ${up}`}
                    style={{ left: `${left}%` }}
                  />
                  <span
                    className={`absolute grid h-5 w-5 -translate-x-1/2 place-items-center rounded-full bg-ink text-xs font-bold text-paper dark:bg-paper dark:text-ink ${up}`}
                    style={{ left: `${left}%` }}
                  >
                    {i + 1}
                  </span>
                </span>
              );
            })}

            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              {series.map((s, n) =>
                pieces
                  .filter((piece) => piece.length > 1)
                  .map((piece) => (
                    <polyline
                      key={`${n}-${piece[0].day}`}
                      points={piece.map((p) => `${x(p.day)},${y(p.values[n])}`).join(" ")}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={2}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  )),
              )}
            </svg>
            {/* A day alone between two cuts has no line: it's a dot. */}
            {series.map((s, n) =>
              pieces
                .filter((piece) => piece.length === 1)
                .map(([p]) => <Dot key={`${n}-${p.day}`} x={x(p.day)} y={y(p.values[n])} color={s.color} />),
            )}

            {shown && (
              <>
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 w-px bg-ink/60 dark:bg-paper/70"
                  style={{ left: `${x(shown.day)}%` }}
                />
                {series.map((s, n) => (
                  <Dot key={s.name} x={x(shown.day)} y={y(shown.values[n])} color={s.color} big />
                ))}
              </>
            )}
            <div
              aria-live="polite"
              className={`pointer-events-none absolute top-2 z-10 whitespace-nowrap rounded-xl bg-ink px-3 py-2 text-paper shadow-lg dark:bg-paper dark:text-ink ${shown ? "" : "hidden"}`}
              style={
                shown
                  ? x(shown.day) > 50
                    ? { right: `calc(${100 - x(shown.day)}% + 10px)` }
                    : { left: `calc(${x(shown.day)}% + 10px)` }
                  : undefined
              }
            >
              {shown && (
                <>
                  <p>{longDay(shown.day, lang)}</p>
                  {series.map((s, n) => (
                    <p key={s.name} className="mt-1 flex items-center gap-2">
                      <span aria-hidden="true" className="h-[3px] w-4 rounded" style={{ background: s.color }} />
                      <strong className="text-base">{formatNumber(shown.values[n], lang)}</strong> {s.name}
                    </p>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="relative mt-2 h-5">
          {xLabels.map((p, i) => (
            <span
              key={p.day}
              className={`absolute whitespace-nowrap ${i === 0 ? "" : i === xLabels.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`}
              style={{ left: `${x(p.day)}%` }}
            >
              {shortDay(p.day, lang)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Dot({ x, y, color, big = false }: { x: number; y: number; color: string; big?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white dark:ring-ink ${big ? "h-3 w-3" : "h-2 w-2"}`}
      style={{ left: `${x}%`, top: `${y}%`, background: color }}
    />
  );
}
