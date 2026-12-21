import Link from "next/link";
import AskConsole from "@/components/AskConsole";
import Icon from "@/components/Icon";
import NetworkHero from "@/components/NetworkHero";
import ProjectCard from "@/components/ProjectCard";
import Results from "@/components/Results";
import { GROUPS, PERSON, PROJECTS, STACK } from "@/content/site";

export default function Home() {
  return (
    <>
      <NetworkHero />

      <main>
        <section className="band" id="results" aria-labelledby="results-h">
          <div className="wrap lead2">
            <div>
              <p className="kick">Results, with the caveats</p>
              <h2 id="results-h">
                Agents checked against the baseline they have to beat
              </h2>
              <p className="lead">
                Each agent is compared with the simple strategy it has to beat,
                on data it never trained on. The fine print stays next to the
                number.
              </p>
              <Results />
            </div>
            <aside className="glance" aria-label="At a glance">
              <h3>At a glance</h3>
              <dl>
                <dt>Now</dt>
                <dd>
                  Work-study software engineer, {PERSON.employer} (MBSE tools)
                </dd>
                <dt>Studying</dt>
                <dd>Computer science engineering, {PERSON.school}</dd>
                <dt>Builds</dt>
                <dd>
                  Agents and agent tooling, RL environments, full-stack apps,
                  CI/CD and SSO
                </dd>
                <dt>Works in</dt>
                <dd>
                  Python, C++, TypeScript and React, PyTorch, GitLab CI/CD,
                  Docker
                </dd>
              </dl>
            </aside>
          </div>
        </section>

        <section className="band" id="work" aria-labelledby="work-h">
          <div className="wrap">
            <p className="kick">Work</p>
            <h2 id="work-h">
              Nine projects, each with an animation of how it works
            </h2>
            {GROUPS.map((g) => (
              <div key={g.key} className="group">
                <div className="gh">
                  <h3>{g.title}</h3>
                  <p>{g.intro}</p>
                </div>
                <div className="pgrid">
                  {PROJECTS.filter((p) => p.group === g.key).map((p) => (
                    <ProjectCard key={p.id} p={p} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="band alt" id="ask" aria-labelledby="ask-h">
          <div className="wrap ask">
            <div>
              <p className="kick">Ask this portfolio</p>
              <h2 id="ask-h">An agent that knows this site</h2>
              <p className="lead">
                Pick a question or type your own. It searches the projects,
                opens them and answers, showing each tool call on the way.
              </p>
            </div>
            <AskConsole />
          </div>
        </section>

        <section className="band" id="stack" aria-labelledby="stack-h">
          <div className="wrap">
            <p className="kick">Stack</p>
            <h2 id="stack-h">What I build with</h2>
            <div className="sgrid">
              {STACK.map((g) => {
                const used = PROJECTS.filter((p) =>
                  p.tech.some((t) => g.tools.includes(t)),
                );
                return (
                  <article key={g.name} className="sc">
                    <div className="tt">
                      <h3>{g.name}</h3>
                      <span className="ct">{g.tools.length} tools</span>
                    </div>
                    <div className="chips">
                      {g.tools.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                    {used.length > 0 && (
                      <div className="us">
                        <span>Used in</span>
                        {used.map((p) => (
                          <Link
                            key={p.id}
                            href={`/projects/${p.id}`}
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
            <h2 id="contact-h">Let&apos;s talk</h2>
            <p className="lead">
              Roles and collaborations around AI agents, software engineering
              and DevOps.
            </p>
            <div className="row">
              <a className="btn" href={`mailto:${PERSON.email}`}>
                Email me
              </a>
              <a className="btn g" href={PERSON.linkedin}>
                LinkedIn
              </a>
              <a className="btn g" href={PERSON.github}>
                GitHub
              </a>
              <a className="btn g" href="/CV_SamiAskri_EN.pdf">
                CV (EN)
              </a>
              <a className="btn g" href="/CV_SamiAskri_FR.pdf" hrefLang="fr">
                CV (FR)
              </a>
            </div>
            <p className="mail">{PERSON.email}</p>
          </div>
        </section>
      </main>
    </>
  );
}
