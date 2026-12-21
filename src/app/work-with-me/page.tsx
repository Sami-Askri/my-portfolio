import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { type IconKey, PERSON } from "@/content/site";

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

const OFFERS: {
  icon: IconKey;
  title: string;
  text: string;
  examples: string[];
  proof: string;
  proofId: string;
}[] = [
  {
    icon: "buddy",
    title: "AI agents and assistants",
    text: "An assistant that answers from your own documents, or an agent that does a repetitive task end to end, with the guardrails and logs you need to trust it.",
    examples: [
      "Chat over your docs, tickets or wiki",
      "Agents that call your tools and APIs",
      "MCP servers for your internal systems",
    ],
    proof: "Agent Buddy",
    proofId: "agent-buddy",
  },
  {
    icon: "states",
    title: "Workflow automation",
    text: "The weekly copy-paste job, the report someone builds by hand, the inbox that needs triage: automated, documented and handed over.",
    examples: [
      "n8n or Python automations",
      "Data pulled, cleaned and reported",
      "Notifications and approvals",
    ],
    proof: "RenoScope's data pipeline",
    proofId: "renoscope",
  },
  {
    icon: "shield",
    title: "Ship it properly",
    text: "CI/CD, containers, single sign-on and secrets handling, so the tool keeps working after the demo.",
    examples: [
      "GitLab or GitHub CI/CD",
      "Docker and cloud deployment",
      "Keycloak or SSO setup",
    ],
    proof: "Secure delivery for a firefighter ops app",
    proofId: "devsecops",
  },
];

const STEPS = [
  [
    "A 30-minute call",
    "You describe the problem; I ask how it is done today and what good looks like.",
  ],
  [
    "A fixed-scope proposal",
    "What I will build, what I won't, the price and the date. No open-ended hours.",
  ],
  [
    "Build in short rounds",
    "You see something working early, then every few days, and steer as we go.",
  ],
  [
    "Handover",
    "Code in your repository, a short guide, and a walkthrough with whoever maintains it.",
  ],
];

const FAQ = [
  [
    "Which AI models do you use?",
    "Whatever fits your data, budget and privacy constraints: hosted models such as Claude or GPT, or open models you run yourself.",
  ],
  [
    "Do you work in French?",
    "Yes, in French or English. Based in Lyon, working remotely or on site.",
  ],
  [
    "Who owns the code?",
    "You do. Everything lives in your repository from the first day.",
  ],
  [
    "What if the AI part doesn't work well enough?",
    "Then you hear it early, with numbers. My RL projects publish their caveats next to their results; client work gets the same honesty.",
  ],
];

export default function WorkWithMe() {
  return (
    <main className="proj work">
      <section className="band">
        <div className="wrap">
          <p className="kick">Work with me</p>
          <h1>AI agents and automations that actually get used</h1>
          <p className="lead">
            I build assistants, agents and automations for small teams, and ship
            them with the same CI/CD and security I use at work. You get a
            working tool, not a slide deck.
          </p>
          <p>
            <a
              className="btn"
              href={`mailto:${PERSON.email}?subject=Project%20enquiry`}
            >
              Describe your project
            </a>
            <Link className="btn g" href="/#work">
              See my projects
            </Link>
          </p>
        </div>
      </section>

      <section className="band alt" aria-labelledby="offers-h">
        <div className="wrap">
          <h2 id="offers-h">What I can build for you</h2>
          <div className="offers">
            {OFFERS.map((o) => (
              <article key={o.title} className="offer">
                <span className="ic">
                  <Icon name={o.icon} />
                </span>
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

      <section className="band contact" aria-labelledby="go-h">
        <div className="wrap">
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
      </section>
    </main>
  );
}
