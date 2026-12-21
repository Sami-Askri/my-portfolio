import Link from "next/link";
import AskConsole from "@/components/AskConsole";
import Icon from "@/components/Icon";
import NetworkHero from "@/components/NetworkHero";
import ProjectCard from "@/components/ProjectCard";
import Results from "@/components/Results";
import {
  base,
  getGroups,
  getProjects,
  getStack,
  type Locale,
  UI,
} from "@/content/i18n";
import { PERSON } from "@/content/site";

export default function HomePage({ locale }: { locale: Locale }) {
  const t = UI[locale];
  const projects = getProjects(locale);
  const prefix = base(locale);

  return (
    <>
      <NetworkHero locale={locale} />

      <main>
        <section className="band" id="results" aria-labelledby="results-h">
          <div className="wrap lead2">
            <div>
              <p className="kick">{t.results.kick}</p>
              <h2 id="results-h">{t.results.h2}</h2>
              <p className="lead">{t.results.lead}</p>
              <Results locale={locale} />
            </div>
            <aside className="glance" aria-labelledby="glance-h">
              <h3 id="glance-h">{t.glance.title}</h3>
              <dl>
                {t.glance.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </section>

        <section className="band" id="work" aria-labelledby="work-h">
          <div className="wrap">
            <p className="kick">{t.work.kick}</p>
            <h2 id="work-h">{t.work.h2}</h2>
            {getGroups(locale).map((g) => (
              <div key={g.key} className="group">
                <div className="gh">
                  <h3>{g.title}</h3>
                  <p>{g.intro}</p>
                </div>
                <div className="pgrid">
                  {projects
                    .filter((p) => p.group === g.key)
                    .map((p) => (
                      <ProjectCard key={p.id} p={p} locale={locale} />
                    ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="band alt" id="ask" aria-labelledby="ask-h">
          <div className="wrap ask">
            <div>
              <p className="kick">{t.ask.kick}</p>
              <h2 id="ask-h">{t.ask.h2}</h2>
              <p className="lead">{t.ask.lead}</p>
              {t.ask.note && <p className="note">{t.ask.note}</p>}
            </div>
            <div lang="en">
              <AskConsole />
            </div>
          </div>
        </section>

        <section className="band" id="stack" aria-labelledby="stack-h">
          <div className="wrap">
            <p className="kick">{t.stack.kick}</p>
            <h2 id="stack-h">{t.stack.h2}</h2>
            <div className="sgrid">
              {getStack(locale).map((g) => {
                const used = projects.filter((p) =>
                  p.tech.some((x) => g.tools.includes(x)),
                );
                return (
                  <article key={g.name} className="sc">
                    <div className="tt">
                      <h3>{g.label}</h3>
                      <span className="ct">
                        {g.tools.length} {t.stack.tools}
                      </span>
                    </div>
                    <div className="chips">
                      {g.tools.map((x) => (
                        <span key={x}>{x}</span>
                      ))}
                    </div>
                    {used.length > 0 && (
                      <div className="us">
                        <span>{t.stack.usedIn}</span>
                        {used.map((p) => (
                          <Link
                            key={p.id}
                            href={`${prefix}/projects/${p.id}`}
                            title={p.name}
                            aria-label={p.name}
                          >
                            <Icon name={p.icon} />
                          </Link>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          className="band contact"
          id="contact"
          aria-labelledby="contact-h"
        >
          <div className="wrap">
            <h2 id="contact-h">{t.contact.h2}</h2>
            <p className="lead">{t.contact.lead}</p>
            <div className="row">
              <a className="btn" href={`mailto:${PERSON.email}`}>
                {t.contact.email}
              </a>
              <a className="btn g" href={PERSON.linkedin}>
                LinkedIn
              </a>
              <a className="btn g" href={PERSON.github}>
                GitHub
              </a>
              <a className="btn g" href="/CV_SamiAskri_EN.pdf" hrefLang="en">
                {t.contact.cvEn}
              </a>
              <a className="btn g" href="/CV_SamiAskri_FR.pdf" hrefLang="fr">
                {t.contact.cvFr}
              </a>
            </div>
            <p className="mail">{PERSON.email}</p>
          </div>
        </section>
      </main>
    </>
  );
}
