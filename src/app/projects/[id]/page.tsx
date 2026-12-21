import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Explainer from "@/components/Explainer";
import Icon from "@/components/Icon";
import Results from "@/components/Results";
import { PROJECTS, projectById, STACK } from "@/content/site";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = projectById((await params).id);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.line}. ${p.desc.split(". ")[0]}.`,
    alternates: { canonical: `/projects/${p.id}` },
    openGraph: { title: p.name, description: p.line, url: `/projects/${p.id}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const p = projectById((await params).id);
  if (!p) notFound();
  const i = PROJECTS.indexOf(p);
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const groups = STACK.filter((g) =>
    g.tools.some((t) => p.tech.includes(t)),
  ).map((g) => g.name);

  return (
    <main className="band proj">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/#work">← All projects</Link>
          <span>
            {i + 1} of {PROJECTS.length}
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
          <Explainer id={p.id} steps={p.steps} />
          <div>
            <p className="desc">{p.desc}</p>
            <h2 className="mini-h">Built with</h2>
            <div className="chips">
              {p.tech.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <p className="muted small">Across {groups.join(", ")}.</p>
            {p.link && (
              <a className="btn" href={p.link}>
                View the code
              </a>
            )}
            {p.note && <p className="note">{p.note}</p>}
          </div>
        </div>
        {p.result && (
          <section className="presult" aria-label="Result">
            <Results only={p.id} />
          </section>
        )}
        <nav className="pn2" aria-label="More projects">
          <Link href={`/projects/${prev.id}`} rel="prev">
            <span>Previous</span>
            <b>{prev.name}</b>
          </Link>
          <Link href={`/projects/${next.id}`} rel="next">
            <span>Next</span>
            <b>{next.name}</b>
          </Link>
        </nav>
      </div>
    </main>
  );
}
