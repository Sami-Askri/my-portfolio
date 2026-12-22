"use client";

import { type CSSProperties, useState } from "react";
import SceneCanvas from "@/components/SceneCanvas";

export type TourStop = {
  id: string;
  mod: string;
  bg: string;
  ink: string;
  name: string;
  text: string;
};

/** One big stage; the whole section takes on the colour of the chosen part. */
export default function AgentTour({
  title,
  lead,
  stops,
}: {
  title: string;
  lead: string;
  stops: TourStop[];
}) {
  const [at, setAt] = useState(0);
  const s = stops[at];
  return (
    <section
      id="agents"
      className="tour"
      aria-labelledby="agents-h"
      style={{ "--sbg": s.bg, "--sink": s.ink } as CSSProperties}
    >
      <div className="tcopy">
        <h2 id="agents-h">{title}</h2>
        <p className="lead">{lead}</p>
        <ul>
          {stops.map((x, i) => (
            <li key={x.id}>
              <button
                type="button"
                aria-pressed={i === at}
                onClick={() => setAt(i)}
              >
                {x.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="tstage" data-scene-host>
        <SceneCanvas key={s.id} id={s.id} mod={s.mod} bg={s.bg} transparent />
        <p className="tsay" aria-live="polite">
          {s.text}
        </p>
      </div>
    </section>
  );
}
