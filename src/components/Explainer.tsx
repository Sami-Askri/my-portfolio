"use client";

import { useEffect, useRef, useState } from "react";
import { EXPLAINER_BG, makeExplainers } from "@/lib/explainers";
import { useReducedMotion } from "@/lib/useReducedMotion";

const STEP_SECONDS = 3.2;

/** Plays a project's explainer animation and highlights the step it is on. */
type Labels = { pause: string; play: string; anim: string; joiner: string };

export default function Explainer({
  id,
  steps,
  labels,
}: {
  id: string;
  steps: string[];
  labels: Labels;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useEffect(() => {
    const c = cv.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const draw = makeExplainers(ctx)[id];
    if (!draw) return;
    const n = steps.length;
    let t = reduce ? n * STEP_SECONDS - 0.4 : 0;
    let last = 0;
    let raf = 0;
    let visible = true;
    let shown = -1;

    const frame = () => {
      const w = c.clientWidth;
      const h = c.clientHeight;
      const d = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== Math.round(w * d)) {
        c.width = Math.round(w * d);
        c.height = Math.round(h * d);
      }
      const k = Math.min(w / 800, h / 450);
      ctx.setTransform(
        d * k,
        0,
        0,
        d * k,
        (d * (w - 800 * k)) / 2,
        (d * (h - 450 * k)) / 2,
      );
      ctx.fillStyle = EXPLAINER_BG;
      ctx.fillRect(-400, -200, 1600, 900);
      const u = (t % (n * STEP_SECONDS)) / STEP_SECONDS;
      const s = Math.floor(u);
      draw(t, s, u % 1);
      if (s !== shown) {
        shown = s;
        setStep(s);
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (!visible || pausedRef.current) return;
      t += dt;
      frame();
    };

    const io = new IntersectionObserver((e) => {
      visible = e[0].isIntersecting;
    });
    io.observe(c);
    const ro = new ResizeObserver(frame);
    ro.observe(c);
    frame();
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [id, steps.length, reduce]);

  return (
    <div className="explainer">
      <div className="stage">
        <canvas
          ref={cv}
          role="img"
          aria-label={`${labels.anim} ${steps.join(labels.joiner)}.`}
        />
        {!reduce && (
          <button
            type="button"
            className="pause"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
          >
            {paused ? labels.play : labels.pause}
          </button>
        )}
      </div>
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s} className={i === step ? "on" : undefined}>
            <i>{i + 1}</i>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}
