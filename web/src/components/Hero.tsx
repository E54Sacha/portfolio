import type { Dictionary, Locale } from "@/content/i18n";
import { featuredProjects, type Project } from "@/content/projects";
import { site } from "@/content/site";
import { CvIcon, GitHubIcon, LinkedInIcon } from "./Icons";
import { pad, tileBg } from "./tiles";

// Where each featured tile sits in the square, and its tilt (a sticker look; it straightens on hover).
// sx/sy: how far each tile moves when the stack spreads apart on hover (away from the centre).
const placement = [
  { r: "-7deg", x: "0%", y: "2%", sx: "-10%", sy: "-8%" },
  { r: "5deg", x: "44%", y: "16%", sx: "12%", sy: "-6%" },
  { r: "-4deg", x: "8%", y: "50%", sx: "-6%", sy: "12%" },
  { r: "7deg", x: "46%", y: "60%", sx: "12%", sy: "10%" },
];

/** Where a tile leads: the project's chosen link, else its live version (not the code), else its card below. */
function tileHref(p: Project, lang: Locale): string {
  if (p.heroLink) return p.heroLink;
  const live = p.links?.find((l) => l.href.startsWith("http") && !l.href.includes("github.com"));
  if (live) return live.href;
  const page = p.links?.find((l) => l.href.startsWith("/"));
  return page ? `/${lang}${page.href}` : "#projects";
}

export function Hero({ lang, t }: { lang: Locale; t: Dictionary["hero"] }) {
  const featured = featuredProjects().slice(0, placement.length);
  const cv = site.cv[lang];

  return (
    <section id="top" className="overflow-hidden bg-ultra text-paper dark:bg-ultra-deep">
      <div className="mx-auto grid max-w-page items-center gap-12 px-5 pb-20 pt-10 sm:px-8 md:grid-cols-[1.15fr_1fr] md:pb-28 md:pt-16">
        <div>
          <p className="font-bold text-paper/80">{t.who}</p>
          <h1 className="mt-3 font-display text-[clamp(2.75rem,7vw,5.25rem)] font-extrabold leading-[0.95] tracking-tight">
            {t.headline}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-paper/85 sm:text-xl">{t.intro}</p>

          {/* Hard numbers first: what a recruiter scans for. */}
          <ul className="mt-7 flex flex-wrap gap-3">
            <li className="rounded-2xl bg-paper/10 px-4 py-2.5">
              <span className="font-display text-2xl font-extrabold text-sunflower">{site.stats.shipped}</span>{" "}
              <span className="font-bold">{t.shipped}</span>
            </li>
            <li className="rounded-2xl bg-paper/10 px-4 py-2.5">
              <span className="font-display text-2xl font-extrabold text-sunflower">{site.stats.tests}</span>{" "}
              <span className="font-bold">{t.tests}</span>
            </li>
            <li className="flex items-center rounded-2xl bg-paper/10 px-4 py-2.5 font-bold">{t.openSource}</li>
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="rounded-full bg-sunflower px-6 py-3.5 font-display text-base font-bold text-ink transition-transform hover:-translate-y-0.5"
            >
              {t.seeProjects}
            </a>
            {cv && (
              <a
                href={cv}
                download
                className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3.5 font-display text-base font-bold text-ink transition-transform hover:-translate-y-0.5"
              >
                <CvIcon />
                {t.downloadCv}
              </a>
            )}
            <a
              href={site.links.github}
              aria-label={t.githubProfile}
              title={t.githubProfile}
              className="grid h-[3.25rem] w-[3.25rem] place-items-center rounded-full border-2 border-paper/60 hover:border-paper"
            >
              <GitHubIcon className="h-6 w-6" />
            </a>
            {site.links.linkedin && (
              <a
                href={site.links.linkedin}
                aria-label={t.linkedin}
                title={t.linkedin}
                className="grid h-[3.25rem] w-[3.25rem] place-items-center rounded-full border-2 border-paper/60 hover:border-paper"
              >
                <LinkedInIcon className="h-6 w-6" />
              </a>
            )}
          </div>
          <a href={site.quizUrl} className="mt-5 inline-block font-bold text-paper/85 underline decoration-2 underline-offset-4 hover:text-paper">
            {t.testKnowledge}
          </a>
        </div>

        {/* The featured projects, stacked like stickers. Hovering the stack spreads the tiles apart; the tile under
            the mouse lifts and straightens; clicking opens the project. A link below leads to all the others. */}
        <div className="mx-auto w-full max-w-[26rem]">
          <ul aria-label={t.featured} className="group relative aspect-square w-full">
            {featured.map((p, i) => (
              <li
                key={p.number}
                // The spread and the stacking live on the <li>; the drop-in animation is on the inner <div>, because a
                // finished animation keeps control of the properties it animates and would block the spread.
                className="absolute h-[44%] w-[54%] transition-transform duration-500 ease-out hover:z-10 focus-within:z-10 group-hover:[transform:translate(var(--sx),var(--sy))] motion-reduce:transition-none"
                style={{ left: placement[i].x, top: placement[i].y, "--sx": placement[i].sx, "--sy": placement[i].sy } as React.CSSProperties}
              >
                <div className="h-full animate-rise" style={{ animationDelay: `${120 + i * 120}ms` }}>
                  <a
                    href={tileHref(p, lang)}
                    className={`flex h-full flex-col rounded-[1.4rem] p-5 text-ink shadow-[0_18px_0_-6px_rgba(27,20,70,0.35)] transition duration-300 [transform:rotate(var(--r))] hover:[transform:rotate(0deg)_translateY(-8px)_scale(1.05)] hover:shadow-[0_26px_0_-6px_rgba(27,20,70,0.35)] focus-visible:[transform:rotate(0deg)_translateY(-8px)_scale(1.05)] motion-reduce:transition-none ${tileBg[p.color]}`}
                    style={{ "--r": placement[i].r } as React.CSSProperties}
                  >
                    <span className="font-display text-4xl font-extrabold leading-none">{pad(p.number)}</span>
                    <span className="mt-auto font-display text-lg font-bold leading-tight">{p.title[lang]}</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
          <a href="#projects" className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-paper/60 px-5 py-2.5 font-bold hover:border-paper">
            {t.moreProjects}
          </a>
        </div>
      </div>
    </section>
  );
}
