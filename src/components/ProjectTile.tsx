import Link from "next/link";
import type { CSSProperties } from "react";
import Demo from "@/components/Demo";
import Scene from "@/components/Scene";
import { DEMOS } from "@/content/demos";
import { base, type Locale } from "@/content/i18n";
import { inkOn, SCENES } from "@/content/scenes";
import { PROJECT_SCENE } from "@/content/showcase";
import type { Project } from "@/content/site";

/** A project as a block of its own colour, with its scene running inside. */
export default function ProjectTile({
  p,
  locale,
}: {
  p: Project;
  locale: Locale;
}) {
  const id = PROJECT_SCENE[p.id];
  const { bg } = SCENES[id];
  return (
    <article
      className="tile"
      style={{ "--sbg": bg, "--sink": inkOn(bg) } as CSSProperties}
      data-scene-host
    >
      <Scene id={id} />
      <div className="tcap">
        <h4>
          <Link href={`${base(locale)}/projects/${p.id}`} className="stretch">
            {p.name}
          </Link>
          {DEMOS[p.id] && (
            <Demo id={p.id} name={p.name} locale={locale} link compact />
          )}
        </h4>
        <p>{p.line}.</p>
        <p className="when">{p.ctx}</p>
      </div>
    </article>
  );
}
