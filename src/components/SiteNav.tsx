"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UI } from "@/content/i18n";

export default function SiteNav() {
  const path = usePathname() || "/";
  const fr = path === "/fr" || path.startsWith("/fr/");
  const t = UI[fr ? "fr" : "en"].nav;
  const home = fr ? "/fr" : "";
  // The same page in the other language; pages that exist in one language only go home.
  const rest = fr ? path.slice(3) || "/" : path;
  const bilingual = rest === "/" || rest.startsWith("/projects/");
  const other = fr
    ? rest
    : bilingual
      ? `/fr${rest === "/" ? "" : rest}`
      : "/fr";

  return (
    <nav className="top" aria-label="Main" lang={fr ? "fr" : "en"}>
      <Link href={home || "/"} className="brand">
        Sami Askri
      </Link>
      <Link href={`${home}/#work`} className="hide">
        {t.work}
      </Link>
      <Link href={`${home}/#agents`} className="hide">
        {t.agents}
      </Link>
      <Link href="/lab" className="hide">
        {t.lab}
      </Link>
      <Link href={`${home}/#contact`} className="hide">
        {t.contact}
      </Link>
      <button
        type="button"
        className="askbtn"
        onClick={() => window.dispatchEvent(new Event("assistant:open"))}
      >
        {t.ask}
      </button>
      <Link
        href={other}
        hrefLang={fr ? "en" : "fr"}
        lang={fr ? "en" : "fr"}
        aria-label={t.otherLabel}
        className="lang"
      >
        {t.other}
      </Link>
    </nav>
  );
}
