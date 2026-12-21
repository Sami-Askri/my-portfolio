import Link from "next/link";
import Icon from "@/components/Icon";
import { base, type Locale, UI } from "@/content/i18n";
import type { Project } from "@/content/site";

export default function ProjectCard({
  p,
  locale,
}: {
  p: Project;
  locale: Locale;
}) {
  return (
    <article className="pcard">
      <div className="ph">
        <span className="ic">
          <Icon name={p.icon} />
        </span>
        <div>
          <p className="ctx">{p.ctx}</p>
          <h4>
            <Link href={`${base(locale)}/projects/${p.id}`} className="stretch">
              {p.name}
            </Link>
          </h4>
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
        {UI[locale].work.seeHow}
      </span>
    </article>
  );
}
