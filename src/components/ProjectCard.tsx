import Link from "next/link";
import Icon from "@/components/Icon";
import type { Project } from "@/content/site";

export default function ProjectCard({ p }: { p: Project }) {
  return (
    <article className="pcard">
      <div className="ph">
        <span className="ic">
          <Icon name={p.icon} />
        </span>
        <div>
          <p className="ctx">{p.ctx}</p>
          <h3>
            <Link href={`/projects/${p.id}`} className="stretch">
              {p.name}
            </Link>
          </h3>
        </div>
      </div>
      <p>{p.line}.</p>
      <div className="chips">
        {p.tech.slice(0, 5).map((t) => (
          <span key={t}>{t}</span>
        ))}
        {p.tech.length > 5 && <span>+{p.tech.length - 5}</span>}
      </div>
      <span className="more" aria-hidden="true">
        See how it works →
      </span>
    </article>
  );
}
