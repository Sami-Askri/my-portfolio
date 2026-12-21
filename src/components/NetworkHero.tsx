"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { DOMAINS, PERSON, PROJECTS } from "@/content/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

export default function NetworkHero() {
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
        projects: PROJECTS,
        domains: DOMAINS,
        reduce,
        contactHref: "#contact",
        onOpen: (id) => routerRef.current.push(`/projects/${id}`),
      });
      if (!cleanup) setFailed(true);
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reduce]);

  return (
    <header id="hero" ref={hero}>
      <canvas ref={canvas} id="nn" />
      <div className="scrim" />
      <div className="intro">
        <p className="role">{PERSON.role}</p>
        <h1>I build AI agents and the systems they run on.</h1>
        <p className="sub">
          Engineering student at {PERSON.school} and work-study software
          engineer at {PERSON.employer}. Agents, full-stack and DevSecOps.
        </p>
        <a className="btn" href="#work">
          Explore projects
        </a>
        <a className="btn g" href={PERSON.github}>
          GitHub
        </a>
      </div>
      <div ref={labels} id="labels" />
      {failed ? (
        <ul className="fallback">
          {PROJECTS.map((p) => (
            <li key={p.id}>
              <Link href={`/projects/${p.id}`}>
                <Icon name={p.icon} />
                {p.short}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="hint">Each ringed neuron is a project. Click one.</p>
      )}
      <div ref={fade} className="fade" />
    </header>
  );
}
