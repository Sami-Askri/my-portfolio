"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { base, getProjects, type Locale, UI } from "@/content/i18n";
import { PERSON } from "@/content/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

type Spot = { x: number; y: number; top: number };

/** Nine robots, one per project. Each one is a link. */
export default function Hero({ locale }: { locale: Locale }) {
  const t = UI[locale].hero;
  const projects = getProjects(locale);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const [live, setLive] = useState(false);
  const reduce = useReducedMotion();
  const state = useRef({
    hover: -1,
    look: 0,
    narrow: false,
    at: projects.map((): Spot => ({ x: 0, y: 0, top: 0 })),
    onFrame: () => {},
  });

  useEffect(() => {
    const host = stage.current;
    const el = canvas.current;
    if (!host || !el) return;
    const st = state.current;
    let stop: (() => void) | null = null;
    let gone = false;
    let seen = "";
    const size = () => {
      st.narrow = host.clientWidth < host.clientHeight;
      seen = "";
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(host);
    // Robots stand still on the page, so links only move when the layout does.
    st.onFrame = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      const key = `${w},${h},${st.at[0].x.toFixed(3)},${st.at[0].y.toFixed(3)}`;
      if (key === seen) return;
      seen = key;
      const width = Math.abs(st.at[1].x - st.at[0].x) * w;
      st.at.forEach((p, i) => {
        const a = links.current[i];
        if (!a) return;
        a.style.left = `${p.x * w - width / 2}px`;
        a.style.top = `${p.top * h}px`;
        a.style.width = `${width}px`;
        a.style.height = `${(p.y - p.top) * h}px`;
      });
    };
    const move = (e: PointerEvent) => {
      st.look = (e.clientX / window.innerWidth) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    import("@/lib/stage").then(({ mount }) => {
      if (gone) return;
      stop = mount(el, {
        id: "crew",
        mod: "crew",
        transparent: true,
        still: reduce,
        extra: { state: st },
        onLive: () => setLive(true),
      });
    });
    return () => {
      gone = true;
      stop?.();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, [reduce]);

  const point = (i: number) => {
    state.current.hover = i;
  };

  return (
    <header id="hero">
      <div className="hcopy">
        <h1>{t.h1}</h1>
        <div className="hrow">
          <p>{t.sub}</p>
          <div>
            <a className="btn" href="#work">
              {t.explore}
            </a>
            <a className="btn g" href={PERSON.github}>
              GitHub
            </a>
          </div>
        </div>
      </div>
      <div ref={stage} className={live ? "crew live" : "crew"}>
        <canvas ref={canvas} />
        <nav aria-label={t.projects}>
          {projects.map((p, i) => (
            <Link
              key={p.id}
              href={`${base(locale)}/projects/${p.id}`}
              ref={(el) => {
                links.current[i] = el;
              }}
              onPointerEnter={() => point(i)}
              onPointerLeave={() => point(-1)}
              onFocus={() => point(i)}
              onBlur={() => point(-1)}
            >
              <span>{p.short}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
