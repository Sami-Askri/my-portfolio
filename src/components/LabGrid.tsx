"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import SceneCanvas from "@/components/SceneCanvas";
import { FULL_BLEED, inkOn, type SceneMeta } from "@/content/scenes";

type Item = SceneMeta & { id: string };
export default function LabGrid({ scenes }: { scenes: Item[] }) {
  const kinds = [...new Set(scenes.map((s) => s.kind))];
  const [kind, setKind] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const list = kind ? scenes.filter((s) => s.kind === kind) : scenes;
  const at = list.findIndex((s) => s.id === open);
  const cur = at >= 0 ? list[at] : null;

  // /lab#dj opens that scene directly.
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      setOpen(scenes.some((s) => s.id === id) ? id : null);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [scenes]);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (cur && !d.open) d.showModal();
    if (!cur && d.open) d.close();
  }, [cur]);

  const go = (id: string | null) => {
    window.history.replaceState(
      null,
      "",
      id ? `#${id}` : window.location.pathname,
    );
    setOpen(id);
  };
  const by = (n: number) => go(list[(at + n + list.length) % list.length].id);

  return (
    <>
      <fieldset className="lfilter">
        <legend className="sr">Show</legend>
        <button
          type="button"
          aria-pressed={!kind}
          onClick={() => setKind(null)}
        >
          All {scenes.length}
        </button>
        {kinds.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === kind}
            onClick={() => setKind(k)}
          >
            {k}
          </button>
        ))}
      </fieldset>
      <div className="lgrid">
        {list.map((s) => (
          <button
            key={s.id}
            type="button"
            className="lcell"
            style={{ "--sbg": s.bg, "--sink": inkOn(s.bg) } as CSSProperties}
            onClick={() => go(s.id)}
            data-scene-host
          >
            <SceneCanvas
              id={s.id}
              mod={s.mod}
              bg={s.bg}
              cover={FULL_BLEED.has(s.id)}
            />
            <span>{s.name}</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="lview"
        aria-label={cur?.name}
        style={
          cur
            ? ({ "--sbg": cur.bg, "--sink": inkOn(cur.bg) } as CSSProperties)
            : undefined
        }
        onClose={() => go(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") by(1);
          if (e.key === "ArrowLeft") by(-1);
        }}
      >
        {cur && (
          <>
            <SceneCanvas
              key={cur.id}
              id={cur.id}
              mod={cur.mod}
              bg={cur.bg}
              cover={FULL_BLEED.has(cur.id)}
              alt={cur.line}
              orbit
            />
            <div className="lcap">
              <h2>{cur.name}</h2>
              <p>{cur.line}</p>
              <div className="row">
                <button type="button" className="btn" onClick={() => by(1)}>
                  Next scene
                </button>
                <button type="button" className="btn g" onClick={() => by(-1)}>
                  Previous
                </button>
                <button
                  type="button"
                  className="btn g"
                  onClick={() => go(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
