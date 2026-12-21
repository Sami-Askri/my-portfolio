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
      <Link href={`${home}/#ask`}>{t.ask}</Link>
      <Link href={`${home}/#stack`} className="hide">
        {t.stack}
      </Link>
      <Link href={`${home}/#contact`}>{t.contact}</Link>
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
