import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import Scene from "@/components/Scene";
import { inkOn, SCENES } from "@/content/scenes";
import { FAQ, OFFERS, STEPS } from "@/content/services";
import { OFFER_SCENE } from "@/content/showcase";
import { PERSON } from "@/content/site";

// Not linked from the nav and not indexed until Sami confirms his work-study
// contract allows freelance work (exclusivity clause). Remove `robots` below and
// add the page to the nav and sitemap to launch it.
export const metadata: Metadata = {
  title: "Work with me",
  description:
    "AI agents, automations and delivery pipelines for small teams, built by Sami Askri.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/work-with-me" },
};

export default function WorkWithMe() {
  return (
    <main className="work">
      <header
        className="phero"
        style={{ "--sbg": "#ffc629", "--sink": "#120d0a" } as CSSProperties}
        data-scene-host
      >
        <div className="pcopy">
          <h1>AI agents and automations, built to be used</h1>
          <p className="line">
            I can build assistants, agents and automations for your team, and
            ship them with proper CI/CD and security. You get a working tool,
            not a slide deck.
          </p>
          <div className="row">
            <a
              className="btn"
              href={`mailto:${PERSON.email}?subject=Project%20enquiry`}
            >
              Describe your project
            </a>
            <Link className="btn g" href="/#work">
              See my projects
            </Link>
          </div>
        </div>
        <Scene id="desk-agent" eager />
      </header>

      <section className="band alt" aria-labelledby="offers-h">
        <div className="wrap">
          <h2 id="offers-h">What I can build for you</h2>
          <div className="offers">
            {OFFERS.map((o, i) => (
              <article
                key={o.title}
                className="offer"
                style={
                  {
                    "--sbg": SCENES[OFFER_SCENE[i]].bg,
                    "--sink": inkOn(SCENES[OFFER_SCENE[i]].bg),
                  } as CSSProperties
                }
                data-scene-host
              >
                <Scene id={OFFER_SCENE[i]} />
                <h3>{o.title}</h3>
                <p>{o.text}</p>
                <ul>
                  {o.examples.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
                <p className="proof">
                  Related work:{" "}
                  <Link href={`/projects/${o.proofId}`}>{o.proof}</Link>
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="how-h">
        <div className="wrap">
          <h2 id="how-h">How it works</h2>
          <ol className="how">
            {STEPS.map(([t, d], i) => (
              <li key={t}>
                <i>{i + 1}</i>
                <div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band alt" aria-labelledby="faq-h">
        <div className="wrap faq">
          <h2 id="faq-h">Questions</h2>
          <div>
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section
        className="contact"
        style={{ "--sbg": "#ff6242", "--sink": "#120d0a" } as CSSProperties}
        aria-labelledby="go-h"
        data-scene-host
      >
        <div className="ccopy">
          <h2 id="go-h">Tell me what slows your team down</h2>
          <p className="lead">
            A few lines are enough: what the task is, who does it today, and how
            often.
          </p>
          <div className="row">
            <a
              className="btn"
              href={`mailto:${PERSON.email}?subject=Project%20enquiry`}
            >
              Email me
            </a>
            <a className="btn g" href={PERSON.linkedin}>
              LinkedIn
            </a>
          </div>
        </div>
        <Scene id="paper-planes" transparent />
      </section>
    </main>
  );
}
