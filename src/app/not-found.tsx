import Link from "next/link";

export default function NotFound() {
  return (
    <main className="band proj">
      <div className="wrap">
        <h1>Page not found</h1>
        <p className="lead">
          This page doesn&apos;t exist, or it moved in the redesign.
        </p>
        <p>
          <Link className="btn" href="/">
            Back to the homepage
          </Link>
        </p>
      </div>
    </main>
  );
}
