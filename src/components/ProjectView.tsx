import Link from "next/link";
import type { CSSProperties } from "react";
import Demo from "@/components/Demo";
import Explainer from "@/components/Explainer";
import Results from "@/components/Results";
import Scene from "@/components/Scene";
import { DEMOS } from "@/content/demos";
import { base, getProjects, getStack, type Locale, UI } from "@/content/i18n";
import { inkOn, SCENES } from "@/content/scenes";
import { PROJECT_SCENE } from "@/content/showcase";
import type { Project } from "@/content/site";

const world = (id: string) => {
  const { bg } = SCENES[PROJECT_SCENE[id]];
  return { "--sbg": bg, "--sink": inkOn(bg) } as CSSProperties;
};

export default function ProjectView({
  p,
  locale,
}: {
  p: Project;
  locale: Locale;
}) {
  const t = UI[locale].project;
  const all = getProjects(locale);
  const prefix = base(locale);
  const i = all.findIndex((x) => x.id === p.id);
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];
  const groups = getStack(locale)
    .filter((g) => g.tools.some((x) => p.tech.includes(x)))
    .map((g) => g.label);

  return (
    <main className="proj">
      <header className="phero" style={world(p.id)} data-scene-host>
        <div className="pcopy">
          <Link href={`${prefix}/#work`} className="back">
            {t.all}
          </Link>
          <h1>{p.name}</h1>
          <p className="line">{p.line}.</p>
          <p className="ctx">{p.ctx}</p>
          {DEMOS[p.id] && <Demo id={p.id} name={p.name} locale={locale} />}
        </div>
        <Scene id={PROJECT_SCENE[p.id]} eager />
      </header>
      <div className="wrap pbody">
        <div className="pvgrid">
          <Explainer id={p.id} steps={p.steps} labels={t} />
          <div>
            <p className="desc">{p.desc}</p>
            <h2 className="mini-h">{t.built}</h2>
            <div className="chips">
              {p.tech.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <p className="muted small">
              {t.across} {groups.join(", ")}.
            </p>
            {p.link && (
              <a className="btn" href={p.link}>
                {t.code}
              </a>
            )}
            {p.note && <p className="note">{p.note}</p>}
          </div>
        </div>
        {p.result && (
          <section className="presult" aria-label={t.result}>
            <Results locale={locale} only={p.id} />
          </section>
        )}
      </div>
      <nav className="pn2" aria-label="More projects">
        {[
          [prev, t.prev, "prev"],
          [next, t.next, "next"],
        ].map(([x, label, rel]) => {
          const q = x as Project;
          return (
            <Link
              key={rel as string}
              href={`${prefix}/projects/${q.id}`}
              rel={rel as string}
              style={world(q.id)}
              data-scene-host
            >
              <Scene id={PROJECT_SCENE[q.id]} />
              <span>{label as string}</span>
              <b>{q.name}</b>
            </Link>
          );
        })}
      </nav>
    </main>
  );
}
