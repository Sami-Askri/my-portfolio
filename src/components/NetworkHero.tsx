"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { base, getDomains, getProjects, type Locale, UI } from "@/content/i18n";
import { PERSON } from "@/content/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

export default function NetworkHero({ locale }: { locale: Locale }) {
  const t = UI[locale].hero;
  const projects = getProjects(locale);
  const prefix = base(locale);
  const hero = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const routerRef = useRef(router);
  routerRef.current = router;

  useEffect(() => {
    let cleanup: (() => void) | null = null;
    let cancelled = false;
    // Three.js is loaded on demand so it never blocks the first paint.
    import("@/lib/networkScene").then(({ createNetwork }) => {
      if (
        cancelled ||
        !hero.current ||
        !canvas.current ||
        !labels.current ||
        !fade.current
      )
        return;
      cleanup = createNetwork({
        hero: hero.current,
        canvas: canvas.current,
        labels: labels.current,
        fade: fade.current,
        projects: getProjects(locale),
        domains: getDomains(locale),
        contactLabel: UI[locale].hero.talk,
        openLabel: UI[locale].hero.open,
        reduce,
        contactHref: "#contact",
        onOpen: (id) =>
          routerRef.current.push(`${base(locale)}/projects/${id}`),
      });
      if (!cleanup) setFailed(true);
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reduce, locale]);

  return (
    <header id="hero" ref={hero}>
      <canvas ref={canvas} id="nn" />
      <div className="scrim" />
      <div className="intro">
        <p className="role">{t.role}</p>
        <h1>{t.h1}</h1>
        <p className="sub">{t.sub}</p>
        <a className="btn" href="#work">
          {t.explore}
        </a>
        <a className="btn g" href={PERSON.github}>
          GitHub
        </a>
      </div>
      <div ref={labels} id="labels" />
      {failed ? (
        <ul className="fallback">
          {projects.map((p) => (
            <li key={p.id}>
              <Link href={`${prefix}/projects/${p.id}`}>
                <Icon name={p.icon} />
                {p.short}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="hint">{t.hint}</p>
      )}
      <div ref={fade} className="fade" />
    </header>
  );
}
