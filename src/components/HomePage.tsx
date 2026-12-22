import Link from "next/link";
import type { CSSProperties } from "react";
import AgentTour from "@/components/AgentTour";
import Icon from "@/components/Icon";
import NetworkHero from "@/components/NetworkHero";
import ProjectTile from "@/components/ProjectTile";
import Results from "@/components/Results";
import Scene from "@/components/Scene";
import {
  base,
  getGroups,
  getProjects,
  getStack,
  type Locale,
  UI,
} from "@/content/i18n";
import { inkOn, SCENES, type SceneId } from "@/content/scenes";
import { NETS, STACK_SCENE, TOUR } from "@/content/showcase";
import { PERSON } from "@/content/site";

const world = (id: SceneId) =>
  ({
    "--sbg": SCENES[id].bg,
    "--sink": inkOn(SCENES[id].bg),
  }) as CSSProperties;

export default function HomePage({ locale }: { locale: Locale }) {
  const t = UI[locale];
  const projects = getProjects(locale);
  const prefix = base(locale);

  return (
    <>
      <NetworkHero locale={locale} />

      <main>
        <section id="work" aria-labelledby="work-h">
          <div className="shead">
            <h2 id="work-h">{t.work.h2}</h2>
            <p className="lead">{t.work.lead}</p>
          </div>
          <div className="wall">
            {getGroups(locale).map((g) => {
              const ps = projects.filter((p) => p.group === g.key);
              return (
                <div key={g.key} className={`wgroup g-${g.key}`}>
                  <div className="ghead">
                    <h3>{g.title}</h3>
                    <p>{g.intro}</p>
                  </div>
                  {ps.map((p, i) => (
                    <ProjectTile
                      key={p.id}
                      p={p}
                      locale={locale}
                      wide={i === 0 && ps.length > 2}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </section>

        <AgentTour
          title={t.tour.h2}
          lead={t.tour.lead}
          stops={TOUR.map((s) => ({
            id: s.id,
            mod: SCENES[s.id].mod,
            bg: SCENES[s.id].bg,
            ink: inkOn(SCENES[s.id].bg),
            name: s.name[locale],
            text: s.text[locale],
          }))}
        />

        <section id="results" className="split" aria-labelledby="results-h">
          <div className="sside" style={world("learning-maze")} data-scene-host>
            <Scene id="learning-maze" />
          </div>
          <div className="sbody">
            <h2 id="results-h">{t.results.h2}</h2>
            <p className="lead">{t.results.lead}</p>
            <Results locale={locale} />
          </div>
        </section>

        <section id="nets" aria-labelledby="nets-h">
          <div className="shead">
            <h2 id="nets-h">{t.nets.h2}</h2>
          </div>
          <div className="nwall">
            {NETS.map((n) => (
              <figure key={n.id} style={world(n.id)} data-scene-host>
                <Scene id={n.id} />
                <figcaption>{n.name[locale]}</figcaption>
              </figure>
            ))}
            <Link href="/lab" className="nall">
              <b>{t.nets.all}</b>
              <span>{t.nets.allText}</span>
            </Link>
          </div>
        </section>

        <section id="stack" aria-labelledby="stack-h">
          <div className="shead">
            <h2 id="stack-h">{t.stack.h2}</h2>
          </div>
          <div className="swall">
            {getStack(locale).map((g, i) => {
              const used = projects.filter((p) =>
                p.tech.some((x) => g.tools.includes(x)),
              );
              return (
                <article
                  key={g.name}
                  style={world(STACK_SCENE[i])}
                  data-scene-host
                >
                  <Scene id={STACK_SCENE[i]} />
                  <div className="scap">
                    <h3>{g.label}</h3>
                    <p>{g.tools.join(", ")}</p>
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
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section
          id="about"
          className="about"
          style={world("desk-agent")}
          aria-labelledby="about-h"
          data-scene-host
        >
          <Scene id="desk-agent" />
          <div>
            <h2 id="about-h">{t.glance.title}</h2>
            <dl>
              {t.glance.rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section
          id="contact"
          className="contact"
          style={world("graph-globe")}
          aria-labelledby="contact-h"
          data-scene-host
        >
          <div className="ccopy">
            <h2 id="contact-h">{t.contact.h2}</h2>
            <p className="lead">{t.contact.lead}</p>
            <div className="row">
              <a className="btn" href={`mailto:${PERSON.email}`}>
                {t.contact.email}
              </a>
              <a className="btn g" href={PERSON.linkedin}>
                LinkedIn
              </a>
              <a className="btn g" href="/CV_SamiAskri_EN.pdf">
                {t.contact.cvEn}
              </a>
              <a className="btn g" href="/CV_SamiAskri_FR.pdf">
                {t.contact.cvFr}
              </a>
            </div>
            <p className="mail">{PERSON.email}</p>
          </div>
          <Scene id="graph-globe" />
        </section>
      </main>
    </>
  );
}
