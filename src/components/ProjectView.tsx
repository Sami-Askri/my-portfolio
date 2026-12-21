import Link from "next/link";
import Explainer from "@/components/Explainer";
import Icon from "@/components/Icon";
import Results from "@/components/Results";
import { base, getProjects, getStack, type Locale, UI } from "@/content/i18n";
import type { Project } from "@/content/site";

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
    <main className="band proj">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href={`${prefix}/#work`}>{t.all}</Link>
          <span>
            {i + 1} {t.of} {all.length}
          </span>
        </nav>
        <header className="pvhead">
          <span className="ic">
            <Icon name={p.icon} />
          </span>
          <div>
            <p className="ctx">{p.ctx}</p>
            <h1>{p.name}</h1>
            <p className="line">{p.line}.</p>
          </div>
        </header>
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
        <nav className="pn2" aria-label="More projects">
          <Link href={`${prefix}/projects/${prev.id}`} rel="prev">
            <span>{t.prev}</span>
            <b>{prev.name}</b>
          </Link>
          <Link href={`${prefix}/projects/${next.id}`} rel="next">
            <span>{t.next}</span>
            <b>{next.name}</b>
          </Link>
        </nav>
      </div>
    </main>
  );
}
