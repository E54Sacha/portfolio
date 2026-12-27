import type { Dictionary, Locale } from "@/content/i18n";
import { site } from "@/content/site";
import { CvIcon, GitHubIcon, LinkedInIcon } from "./Icons";
import { ThemeToggle } from "./ThemeToggle";

const paths = { home: "", built: "/how-its-built", dashboard: "/dashboard" };
type Page = keyof typeof paths;

export function Nav({ lang, t, page = "home" }: { lang: Locale; t: Dictionary["nav"]; page?: Page }) {
  const other: Locale = lang === "en" ? "fr" : "en";
  const cv = site.cv[lang];
  // CV, GitHub and LinkedIn on every page, as icons (labels for screen readers and on hover).
  const quick = [
    cv && { href: cv, label: t.cv, icon: <CvIcon />, download: true },
    { href: site.links.github, label: t.github, icon: <GitHubIcon /> },
    site.links.linkedin && { href: site.links.linkedin, label: t.linkedin, icon: <LinkedInIcon /> },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode; download?: boolean }[];
  const home = `/${lang}`;
  const links = [
    { href: `${home}#projects`, label: t.projects },
    { href: home + paths.dashboard, label: t.dashboard, current: page === "dashboard" },
    { href: home + paths.built, label: t.built, current: page === "built" },
    { href: `${home}#contact`, label: t.contact },
  ];

  return (
    <header className="bg-ultra text-paper dark:bg-ultra-deep">
      <nav aria-label={t.label} className="mx-auto flex max-w-page flex-wrap items-center gap-x-8 gap-y-4 px-6 py-5 sm:px-8">
        <a href={home} className="mr-auto font-display text-xl font-extrabold tracking-tight">
          {site.name}
        </a>
        {/* On phones the links take their own row, below the name and the buttons. */}
        <ul className="order-last flex w-full gap-4 overflow-x-auto whitespace-nowrap text-sm sm:gap-5 sm:text-base md:order-none md:w-auto md:gap-7">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={l.current ? "page" : undefined}
                className="underline-offset-4 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-2"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2 sm:gap-3">
          {quick.map((q) => (
            <a
              key={q.href}
              href={q.href}
              download={q.download || undefined}
              aria-label={q.label}
              title={q.label}
              className="hidden h-9 w-9 place-items-center rounded-full hover:bg-paper/15 sm:grid"
            >
              {q.icon}
            </a>
          ))}
          <ThemeToggle label={t.theme} />
          <a
            href={`/${other}${paths[page]}`}
            hrefLang={other}
            lang={other}
            aria-label={t.switchLabel}
            className="rounded-full border-2 border-paper/60 px-3 py-1 font-bold hover:border-paper"
          >
            {t.switchTo}
          </a>
        </div>
      </nav>
    </header>
  );
}
