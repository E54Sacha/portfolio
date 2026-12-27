import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bars, Columns, ValueBar } from "@/components/charts/Bars";
import { LineChart, type Series } from "@/components/charts/LineChart";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { dashboardText, marketChanges, type DashboardText } from "@/content/dashboard";
import { dictionaries, isLocale, type Locale } from "@/content/i18n";
import { site } from "@/content/site";
import { formatNumber, longDay, shortDay } from "@/lib/format";
import { loadMetrics, type MarketDay, type Metrics } from "@/lib/metrics";

// The page is stored and served as is, and rebuilt at most once an hour.
export const revalidate = 3600;

const LATE = 36 * 60 * 60 * 1000; // the job runs every 24 h; past 36 h, one run is missing
const WEEKS = 26; // half a year of columns
const BLUE = "var(--chart-1)";
const ORANGE = "var(--chart-2)";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = dashboardText[lang];
  return {
    title: `${t.metaTitle} | ${site.name}`,
    description: t.metaDescription,
    alternates: {
      canonical: `/${lang}/dashboard`,
      languages: { en: "/en/dashboard", fr: "/fr/dashboard", "x-default": "/en/dashboard" },
    },
  };
}

/** "27 December 2026, 10:08", in Paris whatever the server's time zone. */
function parisTime(iso: string, lang: Locale): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${longDay(`${get("year")}-${get("month")}-${get("day")}`, lang)}, ${get("hour")}:${get("minute")}`;
}

const isLate = (iso: string) => Date.now() - Date.parse(iso) > LATE;

export default async function Dashboard({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dashboardText[lang];
  const nav = dictionaries[lang].nav;
  const metrics = await loadMetrics();

  return (
    <>
      <Nav lang={lang} t={nav} page="dashboard" />
      <main>
        <section className="bg-ultra text-paper dark:bg-ultra-deep">
          <div className="mx-auto max-w-page px-5 pb-14 pt-10 sm:px-8 md:pb-16 md:pt-14">
            <h1 className="max-w-[18ch] font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-tight">
              {t.title}
            </h1>
            <p className="mt-6 max-w-[40rem] text-lg leading-relaxed text-paper/85 sm:text-xl">{t.intro}</p>
            {metrics && (
              <p className="mt-6 inline-block rounded-2xl bg-sunflower px-4 py-2 font-bold text-ink">
                {t.updated} <time dateTime={metrics.updatedAt}>{parisTime(metrics.updatedAt, lang)}</time> {t.time}
              </p>
            )}
            {metrics && isLate(metrics.updatedAt) && <p className="mt-3 font-bold">{t.late}</p>}
          </div>
        </section>
        {metrics ? (
          <>
            {metrics.market.length > 0 && <Market market={metrics.market} t={t} lang={lang} />}
            <Projects metrics={metrics} t={t} lang={lang} />
          </>
        ) : (
          <p className="mx-auto max-w-page px-5 py-24 text-xl sm:px-8">{t.unavailable}</p>
        )}
      </main>
      <Footer lang={lang} t={nav} />
    </>
  );
}

function Market({ market, t, lang }: { market: MarketDay[]; t: DashboardText; lang: Locale }) {
  const m = t.market;
  const series: Series[] = [
    { name: m.internships, color: BLUE },
    { name: m.apprenticeships, color: ORANGE },
  ];
  const last = market[market.length - 1];
  const charts = [
    { title: m.offers, points: market.map((d) => ({ day: d.day, values: [d.internships, d.apprenticeships] })) },
    {
      title: m.companies,
      points: market.map((d) => ({ day: d.day, values: [d.internshipCompanies, d.apprenticeshipCompanies] })),
    },
  ];
  const changes = marketChanges.filter((c) => c.from > market[0].day && c.from <= last.day);

  return (
    <section aria-labelledby="market-title" className="mx-auto max-w-page px-5 py-14 sm:px-8 md:py-20">
      <SectionTitle id="market-title" title={m.title} intro={m.intro} />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {charts.map((chart) => (
          <Card key={chart.title} title={chart.title}>
            {/* The legend is also the headline: today's numbers. */}
            <p className="text-sm text-ink/75 dark:text-paper/75">{longDay(last.day, lang)}</p>
            <ul className="mb-4 mt-1 flex flex-wrap gap-x-8 gap-y-2">
              {series.map((s, n) => (
                <li key={s.name}>
                  <span className="block font-body text-3xl font-bold">
                    {formatNumber(chart.points[chart.points.length - 1].values[n], lang)}
                  </span>
                  <LegendKey color={s.color} name={s.name} line />
                </li>
              ))}
            </ul>
            <LineChart
              points={chart.points}
              series={series}
              changes={changes.map(({ from, to }) => ({ from, to }))}
              lang={lang}
              label={`${chart.title}. ${m.chartHelp}`}
            />
            <Numbers
              title={t.table}
              caption={chart.title}
              head={[t.day, m.internships, m.apprenticeships]}
              rows={[...chart.points].reverse().map((p) => [longDay(p.day, lang), ...p.values.map((v) => formatNumber(v, lang))])}
            />
          </Card>
        ))}
      </div>

      {changes.length > 0 && (
        <div className="mt-8 rounded-[1.4rem] bg-lilac p-6 text-ink dark:bg-ultra-deep dark:text-paper sm:p-8">
          <h3 className="font-display text-2xl font-extrabold tracking-tight">{m.changesTitle}</h3>
          <p className="mt-2 max-w-[42rem] leading-relaxed">{m.changesIntro}</p>
          <ol className="mt-5 grid gap-x-10 gap-y-4 md:grid-cols-2">
            {changes.map((c, i) => (
              <li key={c.from} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-paper dark:bg-paper dark:text-ink"
                >
                  {i + 1}
                </span>
                <p className="leading-relaxed">
                  <strong>
                    {shortDay(c.from, lang)}
                    {c.to && ` ${m.to} ${shortDay(c.to, lang)}`}
                  </strong>
                  <br />
                  {c.text[lang]}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}
      <p className="mt-5 text-sm leading-relaxed">
        {t.source}{" "}
        <a href="https://thefirstdoor.tech/barometre" className="underline underline-offset-4">
          {m.credit}
        </a>
        , {longDay(last.day, lang)},{" "}
        <a
          href="https://www.data.gouv.fr/datasets/barometre-des-offres-dalternance-et-de-stage-publiees-sur-les-sites-carrieres-des-entreprises"
          className="underline underline-offset-4"
        >
          data.gouv.fr
        </a>
        , {m.license}.
      </p>
    </section>
  );
}

function Projects({ metrics, t, lang }: { metrics: Metrics; t: DashboardText; lang: Locale }) {
  const p = t.projects;
  // The first week saved is cut short by GitHub's 14-day limit: a low bar there would mean nothing.
  const weeks = metrics.weeks.filter((w, i) => i > 0 || w.days === 7).slice(-WEEKS);
  const change = weeks.findLast((w) => w.change !== null)?.change;
  const levels = metrics.levels.filter((l) => l.players > 0);
  const mostPlayers = Math.max(...levels.map((l) => l.players), 1);
  const downloads = metrics.downloads.slice(-WEEKS);

  return (
    <section aria-labelledby="projects-title" className="mx-auto max-w-page px-5 pb-16 sm:px-8 md:pb-24">
      <SectionTitle id="projects-title" title={p.title} intro={p.intro} />
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <div className="grid gap-6">
          <Card title={p.visits} source={`${t.source} ${p.visitsSource}`}>
            <Columns
              lang={lang}
              label={p.visits}
              color={BLUE}
              columns={weeks.map((w, i) => ({
                key: w.week,
                label: shortDay(w.week, lang),
                value: w.visits,
                partial: i === weeks.length - 1 && w.days < 7 ? p.inProgress : undefined,
                details: w.repos.length ? w.repos.map((r) => `${r.name}: ${formatNumber(r.visits, lang)}`) : [p.noVisits],
              }))}
            />
            {typeof change === "number" && (
              <p className="mt-3 text-sm">{p.change(`${change >= 0 ? "+" : "−"}${formatNumber(Math.abs(change), lang)}`)}</p>
            )}
            <Numbers
              title={t.table}
              caption={p.visits}
              head={[p.week, p.project, p.visits]}
              rows={[...weeks]
                .reverse()
                .flatMap((w) =>
                  w.repos.length
                    ? w.repos.map((r) => [shortDay(w.week, lang), r.name, formatNumber(r.visits, lang)])
                    : [[shortDay(w.week, lang), p.noVisits, "0"]],
                )}
            />
          </Card>

          <Card title={p.polarity} source={`${t.source} ${p.polaritySource}`}>
            {levels.length === 0 ? (
              <>
                <p className="text-lg">{p.noPlayers}</p>
                <a
                  href={`/${lang}#project-6`}
                  className="mt-4 inline-block rounded-full bg-ink px-5 py-2.5 font-bold text-paper dark:bg-paper dark:text-ink"
                >
                  {p.play}
                </a>
              </>
            ) : (
              <>
                <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1">
                  <LegendKey color={BLUE} name={p.started} />
                  <LegendKey color={ORANGE} name={p.finished} />
                </div>
                <ul className="space-y-4">
                  {levels.map((l) => (
                    <li key={l.level}>
                      <span className="flex justify-between gap-4 text-sm">
                        <span>
                          {l.level}. {p.levels[l.level - 1]}
                        </span>
                        <strong>{l.pct}%</strong>
                      </span>
                      <ValueBar value={l.players} max={mostPlayers} color={BLUE} lang={lang} name={p.started} />
                      <ValueBar value={l.finishers} max={mostPlayers} color={ORANGE} lang={lang} name={p.finished} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </div>

        <div className="grid gap-6">
          {downloads.length > 0 && (
            <Card title={p.downloads} source={`${t.source} ${p.downloadsSource}`}>
              <p className="mb-4">
                {p.total} <strong>{formatNumber(downloads[downloads.length - 1].total, lang)}</strong>
              </p>
              <Columns
                lang={lang}
                label={p.downloads}
                color={BLUE}
                columns={downloads.map((d) => ({ key: d.week, label: shortDay(d.week, lang), value: d.downloads }))}
              />
              <Numbers
                title={t.table}
                caption={p.downloads}
                head={[p.week, p.downloads]}
                rows={[...downloads].reverse().map((d) => [shortDay(d.week, lang), formatNumber(d.downloads, lang)])}
              />
            </Card>
          )}
          {metrics.clones.length > 0 && (
            <Card title={p.clones} source={`${t.source} ${p.clonesSource}`}>
              {metrics.clonesSince && <p className="mb-5 leading-relaxed">{p.clonesNote(longDay(metrics.clonesSince, lang))}</p>}
              <Bars
                lang={lang}
                label={p.clones}
                color={BLUE}
                bars={metrics.clones.map((c) => ({ name: c.project, value: c.clones }))}
              />
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}

function SectionTitle({ id, title, intro }: { id: string; title: string; intro: string }) {
  return (
    <>
      <h2 id={id} className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 max-w-[42rem] text-lg leading-relaxed">{intro}</p>
    </>
  );
}

function Card({ title, source, children }: { title: string; source?: string; children: React.ReactNode }) {
  return (
    <article className="min-w-0 rounded-[1.4rem] border-2 border-ink/10 bg-white p-5 dark:border-paper/10 dark:bg-ink sm:p-7">
      <h3 className="mb-4 font-display text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">{title}</h3>
      {children}
      {source && <p className="mt-6 text-sm leading-relaxed text-ink/75 dark:text-paper/75">{source}</p>}
    </article>
  );
}

function LegendKey({ color, name, line = false }: { color: string; name: string; line?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span aria-hidden="true" className={line ? "h-[3px] w-5 rounded" : "h-3 w-3 rounded-sm"} style={{ background: color }} />
      {name}
    </span>
  );
}

/** The same numbers as text, for screen readers and for people who want the exact values. */
function Numbers({ title, caption, head, rows }: { title: string; caption: string; head: string[]; rows: string[][] }) {
  return (
    <details className="mt-5 text-sm">
      <summary className="w-fit cursor-pointer font-bold underline underline-offset-4">{title}</summary>
      <div className="mt-3 max-h-72 overflow-auto" tabIndex={0} role="group" aria-label={caption}>
        <table className="w-full text-left tabular-nums">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col" className="border-b-2 border-ink/20 py-2 pr-4 dark:border-paper/25">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.join()}>
                {row.map((cell, i) => (
                  <td key={i} className="border-b border-ink/10 py-1.5 pr-4 dark:border-paper/10">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
