import type { Dictionary, Locale } from "@/content/i18n";
import type { Project } from "@/content/projects";
import { DemoVideo } from "./DemoVideo";
import { PlayerEmbed } from "./PlayerEmbed";
import { pad, tileBg, tileBorder } from "./tiles";

/** Guide text with `backticks` around commands, shown as code. */
function WithCode({ text }: { text: string }) {
  return text.split("`").map((part, i) =>
    i % 2 ? (
      <code key={i} className="break-all rounded bg-ink/10 px-1 font-mono text-[0.9em]">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export function ProjectTile({ project, lang, t, live }: {
  project: Project;
  lang: Locale;
  t: Dictionary["projects"];
  /** The fact that updates by itself, already written out */
  live?: string;
}) {
  const done = project.status !== "planned";
  return (
    <article
      id={`project-${project.number}`}
      className={`flex scroll-mt-6 flex-col rounded-[1.75rem] p-7 ${
        done
          ? // Finished tiles are the hero's stickers: they tilt a little when you point at them.
            `${tileBg[project.color]} text-ink transition-transform duration-300 hover:-translate-y-1 hover:-rotate-1`
          : `border-[3px] border-dashed bg-paper dark:bg-night ${tileBorder[project.color]}`
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="font-display text-6xl font-extrabold leading-none" aria-label={`${t.projectLabel} ${project.number}`}>
          {pad(project.number)}
        </span>
        <span
          className={`rounded-full px-3 py-1 text-sm font-bold ${
            done ? "bg-ink text-paper" : "bg-ink/5 text-ink dark:bg-paper/10 dark:text-paper"
          }`}
        >
          {t.status[project.status]}
        </span>
      </div>

      <h3 className="mt-6 font-display text-2xl font-extrabold tracking-tight">{project.title[lang]}</h3>
      <p className="mt-2 leading-relaxed">{project.pitch[lang]}</p>

      {project.demo && (
        <DemoVideo
          src={project.demo.src}
          poster={project.demo.poster}
          width={project.demo.width}
          height={project.demo.height}
          alt={project.demo.alt[lang]}
        />
      )}

      {project.player && (
        <PlayerEmbed
          src={project.player.src}
          poster={project.player.poster}
          label={project.player.label[lang]}
          title={project.title[lang]}
        />
      )}

      {(project.proof || live) && (
        <ul className="mt-4 space-y-1 font-bold">
          {project.proof?.map((fact) => (
            <li key={fact.en}>{fact[lang]}</li>
          ))}
          {live && <li>{live}</li>}
        </ul>
      )}

      {project.guide && (
        // A native fold-out: works without JavaScript, and keyboards and screen readers know how to open it.
        <details className="group mt-5 rounded-2xl bg-paper/60 px-4 py-3">
          <summary className="cursor-pointer list-none font-bold [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="mr-2 inline-block transition-transform group-open:rotate-90 motion-reduce:transition-none">
              ▸
            </span>
            {t.howTo}
          </summary>
          <h4 className="mt-3 text-sm font-extrabold uppercase tracking-wide">{t.getIt}</h4>
          <p className="mt-1 leading-relaxed">
            <WithCode text={project.guide.get[lang]} />
          </p>
          <h4 className="mt-3 text-sm font-extrabold uppercase tracking-wide">{t.useIt}</h4>
          <ol className="mt-1 list-decimal space-y-1 pl-5 leading-relaxed">
            {project.guide.use.map((step) => (
              <li key={step.en}>
                <WithCode text={step[lang]} />
              </li>
            ))}
          </ol>
        </details>
      )}

      <ul className="mt-5 flex flex-wrap gap-2" aria-label={t.techLabel}>
        {project.tech.map((name) => (
          <li key={name} className={`rounded-full px-3 py-1 text-sm ${done ? "bg-paper/70" : "bg-ink/5 dark:bg-paper/10"}`}>
            {name}
          </li>
        ))}
      </ul>

      {project.links && (
        <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-6">
          {project.links.map((l) => (
            <a
              key={l.href}
              // Links inside this site ("/how-its-built") stay in the current language.
              href={l.href.startsWith("/") ? `/${lang}${l.href}` : l.href}
              className="font-bold underline decoration-2 underline-offset-4 hover:decoration-4"
            >
              {l.label[lang]}
            </a>
          ))}
        </div>
      )}
    </article>
  );
}
