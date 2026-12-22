import Link from "next/link";
import type { CSSProperties } from "react";
import Scene from "@/components/Scene";

export default function NotFound() {
  return (
    <main>
      <header
        className="phero"
        style={{ "--sbg": "#7ed957", "--sink": "#120d0a" } as CSSProperties}
        data-scene-host
      >
        <div className="pcopy">
          <h1>Nothing here but bugs</h1>
          <p className="line">
            This page doesn&apos;t exist, or it moved in the redesign.
          </p>
          <div className="row">
            <Link className="btn" href="/">
              Back to the homepage
            </Link>
          </div>
        </div>
        <Scene id="bug-hunter" eager />
      </header>
    </main>
  );
}
