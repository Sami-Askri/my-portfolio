import Link from "next/link";
import type { CSSProperties } from "react";
import Scene from "@/components/Scene";
import { base, type Locale } from "@/content/i18n";
import { inkOn, SCENES } from "@/content/scenes";
import { PROJECT_SCENE } from "@/content/showcase";
import type { Project } from "@/content/site";

/** A project as a block of its own colour, with its scene running inside. */
export default function ProjectTile({
  p,
  locale,
  wide = false,
}: {
  p: Project;
  locale: Locale;
  wide?: boolean;
}) {
  const id = PROJECT_SCENE[p.id];
  const { bg } = SCENES[id];
  return (
    <article
      className={wide ? "tile wide" : "tile"}
      style={{ "--sbg": bg, "--sink": inkOn(bg) } as CSSProperties}
      data-scene-host
    >
      <Scene id={id} />
      <div className="tcap">
        <h4>
          <Link href={`${base(locale)}/projects/${p.id}`} className="stretch">
            {p.name}
          </Link>
        </h4>
        <p>{p.line}.</p>
      </div>
    </article>
  );
}
