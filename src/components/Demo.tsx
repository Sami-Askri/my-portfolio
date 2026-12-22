"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DEMOS } from "@/content/demos";
import { base, type Locale, UI } from "@/content/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";

/** A play button that opens a short video of the project running. The video loads only once opened. */
export default function Demo({
  id,
  name,
  locale,
  compact = false,
  link = false,
}: {
  id: string;
  name: string;
  locale: Locale;
  /** Icon only, to sit beside a name. */
  compact?: boolean;
  /** Offer a link to the project page. */
  link?: boolean;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(0);
  const reduce = useReducedMotion();
  const d = DEMOS[id];
  const t = UI[locale].project;
  const src = `/demos/${d.file[locale]}`;
  const current = d.chapters.findLastIndex((c) => now >= c.at - 0.05);

  const show = () => {
    setNow(0);
    setOpen(true);
  };
  useEffect(() => {
    if (open) box.current?.showModal();
  }, [open]);
  const jump = (at: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = at;
    setNow(at);
    v.play().catch(() => {});
  };

  return (
    <>
      <button
        type="button"
        className={compact ? "demo-b icon" : "demo-b"}
        onClick={show}
        aria-haspopup="dialog"
        aria-label={`${t.demoOf} ${name}`}
        title={compact ? t.demo : undefined}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2 1l9 5-9 5z" />
        </svg>
        {!compact && t.demo}
      </button>
      {open &&
        createPortal(
          // biome-ignore lint/a11y/useKeyWithClickEvents: a click on the backdrop closes it; Escape is built into dialog
          <dialog
            ref={box}
            className="demo"
            aria-label={`${name}, ${t.demo}`}
            onClose={() => setOpen(false)}
            onClick={(e) =>
              e.target === e.currentTarget && box.current?.close()
            }
          >
            <div className="demo-h">
              <h2>{name}</h2>
              <button
                type="button"
                onClick={() => box.current?.close()}
                aria-label={t.close}
              >
                ×
              </button>
            </div>
            <video
              ref={video}
              src={`${src}.mp4`}
              poster={`${src}.webp`}
              controls
              muted
              playsInline
              autoPlay={!reduce}
              onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
            />
            {d.chapters.length > 0 && (
              <ol className="demo-c">
                {d.chapters.map((c, i) => (
                  <li key={c.at}>
                    <button
                      type="button"
                      onClick={() => jump(c.at)}
                      aria-current={i === current ? "step" : undefined}
                    >
                      {c.label[locale]}
                    </button>
                  </li>
                ))}
              </ol>
            )}
            <p className="demo-f">
              <span>{d.note[locale]}</span>
              {link && (
                <Link href={`${base(locale)}/projects/${id}`}>{t.open}</Link>
              )}
            </p>
          </dialog>,
          document.body,
        )}
    </>
  );
}
