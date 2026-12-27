// The dashboard's numbers, read from the Postgres database that my metrics-pipeline fills every morning.
// METRICS_DATABASE_URL belongs to a user that can only read.
import "server-only";
import { neon } from "@neondatabase/serverless";

export type MarketDay = {
  day: string; // "2026-12-27"
  internships: number;
  apprenticeships: number;
  internshipCompanies: number;
  apprenticeshipCompanies: number;
};
export type Week = { week: string; visits: number; days: number; change: number | null; repos: { name: string; visits: number }[] };
export type Level = { level: number; players: number; finishers: number; pct: number | null };
export type Metrics = {
  updatedAt: string; // ISO time of the last successful save
  collected: number; // rows in the database
  market: MarketDay[];
  weeks: Week[];
  clones: { project: string; clones: number }[];
  clonesSince: string | null;
  levels: Level[];
  downloads: { week: string; downloads: number; total: number }[];
};

async function readMetrics(url: string): Promise<Metrics> {
  const sql = neon(url);
  // Days are read as text: turned into JavaScript dates, they could shift by one with the server's time zone.
  const [updated, market, weeks, clones, since, levels, downloads] = await Promise.all([
    sql`SELECT max(finished_at) AS at, (SELECT count(*)::int FROM measurements) AS collected
        FROM source_runs WHERE status = 'ok'`,
    sql`SELECT day::text AS day,
               max(value) FILTER (WHERE metric = 'internships')              AS internships,
               max(value) FILTER (WHERE metric = 'apprenticeships')          AS apprenticeships,
               max(value) FILTER (WHERE metric = 'internship_companies')     AS "internshipCompanies",
               max(value) FILTER (WHERE metric = 'apprenticeship_companies') AS "apprenticeshipCompanies"
        FROM measurements WHERE source = 'barometer' GROUP BY measurements.day ORDER BY measurements.day`,
    sql`SELECT t.week::text AS week, t.visits, t.days, t.visits_change AS change,
               COALESCE(json_agg(json_build_object('name', w.project, 'visits', w.visits) ORDER BY w.visits DESC, w.project)
                        FILTER (WHERE w.visits > 0), '[]') AS repos
        FROM weekly_totals t JOIN weekly_traffic w USING (week)
        GROUP BY t.week, t.visits, t.days, t.visits_change ORDER BY t.week`,
    sql`SELECT project, sum(clones)::int AS clones FROM weekly_traffic GROUP BY project ORDER BY 2 DESC, 1`,
    sql`SELECT min(day)::text AS day FROM measurements WHERE source = 'github' AND metric = 'clones'`,
    sql`SELECT level, players, finishers, completion_pct AS pct FROM polarity_levels ORDER BY level`,
    sql`SELECT week::text AS week, downloads, total FROM weekly_downloads WHERE project = 'puffcap' ORDER BY weekly_downloads.week`,
  ]);
  if (!updated[0].at) throw new Error("The metrics database is empty");
  return {
    updatedAt: new Date(updated[0].at).toISOString(),
    collected: updated[0].collected,
    market: market as MarketDay[],
    weeks: weeks as Week[],
    clones: clones as Metrics["clones"],
    clonesSince: since[0].day,
    levels: levels as Level[],
    downloads: downloads as Metrics["downloads"],
  };
}

/** Null when there is nothing to show. When a refresh of the live page fails, the error is let through on purpose:
 *  Next.js then keeps serving the last good copy. During a build there is no last copy, and a database problem
 *  must not block the deployment of the whole site. */
export async function loadMetrics(): Promise<Metrics | null> {
  const url = process.env.METRICS_DATABASE_URL;
  if (!url) return null;
  try {
    return await readMetrics(url);
  } catch (error) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error("Dashboard built without its numbers:", error);
    return null;
  }
}
