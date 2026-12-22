"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

/** A 3D scene: its poster at once, the live version when it comes near. */
export default function SceneCanvas({
  id,
  mod,
  bg,
  alt = "",
  transparent = false,
  orbit = false,
  cover = false,
  eager = false,
  className = "",
}: {
  id: string;
  mod: string;
  bg: string;
  alt?: string;
  transparent?: boolean;
  orbit?: boolean;
  cover?: boolean;
  eager?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    // The poster already is one still frame, so reduced motion needs no 3D.
    if (reduce) return;
    let stop: (() => void) | null = null;
    let gone = false;
    import("@/lib/stage").then(({ mount }) => {
      if (gone || !canvas.current) return;
      stop = mount(canvas.current, {
        id,
        mod,
        transparent,
        orbit,
        onLive: () => setLive(true),
      });
    });
    return () => {
      gone = true;
      stop?.();
      setLive(false);
    };
  }, [id, mod, transparent, orbit, reduce]);

  return (
    <div
      className={`scene ${live ? "live" : ""} ${orbit ? "orbit" : ""} ${className}`}
      style={{ "--sbg": transparent ? "transparent" : bg } as CSSProperties}
    >
      {/* biome-ignore lint/performance/noImgElement: already sized and compressed */}
      <img
        src={`/scenes/${id}.webp`}
        alt={alt}
        width={960}
        height={600}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        style={{ objectFit: cover ? "cover" : "contain" }}
      />
      <canvas ref={canvas} />
    </div>
  );
}
