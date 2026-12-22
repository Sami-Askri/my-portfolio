import Link from "next/link";
import { base, getProjects, type Locale } from "@/content/i18n";

/** Each agent against the simple baseline it had to beat, with the caveat kept next to the number. */
export default function Results({
  locale,
  only,
}: {
  locale: Locale;
  only?: string;
}) {
  const ps = getProjects(locale).filter(
    (p) => p.result && (!only || p.id === only),
  );
  return (
    <div className="results">
      {ps.map((p) => {
        const r = p.result;
        if (!r) return null;
        return (
          <figure key={p.id} className="rfig">
            <figcaption>
              {only ? (
                r.title
              ) : (
                <>
                  <Link href={`${base(locale)}/projects/${p.id}`}>
                    {p.short}
                  </Link>{" "}
                  · {r.title}
                </>
              )}
            </figcaption>
            <p className="big">{r.rows[r.rows.length - 1].text}</p>
            {r.rows.map((row, i) => (
              <div key={row.label} className="row">
                <span className="rlab">{row.label}</span>
                <span className={i ? "bar a" : "bar"}>
                  <i
                    style={{
                      width: `${Math.max(1.5, (row.value / r.max) * 100)}%`,
                    }}
                  />
                  <b>{row.text}</b>
                </span>
              </div>
            ))}
            <p className="cav">{r.caveat}</p>
          </figure>
        );
      })}
    </div>
  );
}
