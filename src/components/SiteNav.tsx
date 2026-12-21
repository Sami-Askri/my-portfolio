import Link from "next/link";

export default function SiteNav() {
  return (
    <nav className="top" aria-label="Main">
      <Link href="/" className="brand">
        Sami Askri
      </Link>
      <Link href="/#work" className="hide">
        Work
      </Link>
      <Link href="/#ask">Ask</Link>
      <Link href="/#stack" className="hide">
        Stack
      </Link>
      <Link href="/#contact">Contact</Link>
    </nav>
  );
}
