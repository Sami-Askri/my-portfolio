import Link from "next/link";
import Scene from "@/components/Scene";

export default function NotFound() {
  return (
    <main>
      <header className="phero" data-scene-host>
        <div className="pcopy">
          <h1>Page not found</h1>
          <p className="line">
            This page doesn&apos;t exist, or it moved in the redesign.
          </p>
          <div className="row">
            <Link className="btn" href="/">
              Back to the homepage
            </Link>
          </div>
        </div>
        <Scene id="learning-maze" eager />
      </header>
    </main>
  );
}
