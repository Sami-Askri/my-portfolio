"use client";

import Link from "next/link";
import {
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Icon from "@/components/Icon";
import {
  PERSON,
  PROJECTS,
  type Project,
  projectById,
  STACK,
} from "@/content/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

// A scripted agent: it routes the question to an intent, "calls tools" over this
// site's own content and streams an answer. No model, no network, no key.

type Step = { tool: string; arg: string; body: ReactNode } | { say: string };
type Entry =
  | { kind: "user"; text: string }
  | { kind: "tool"; tool: string; arg: string; body: ReactNode; done: boolean }
  | { kind: "say"; text: string; full: string };

const get = (id: string) => projectById(id) as Project;

const Cards = ({ ids }: { ids: string[] }) => (
  <div className="mini">
    {ids.map((id) => {
      const p = get(id);
      return (
        <Link key={id} href={`/projects/${id}`}>
          <span className="ic">
            <Icon name={p.icon} />
          </span>
          <span>
            <b>{p.short}</b>
            <i>{p.line}</i>
          </span>
        </Link>
      );
    })}
  </div>
);
const Case = ({ id }: { id: string }) => {
  const p = get(id);
  return (
    <div className="case">
      <h3>
        <Link href={`/projects/${id}`}>{p.name}</Link>
      </h3>
      <p className="ctx">{p.ctx}</p>
      <p>{p.desc}</p>
      <div className="chips">
        {p.tech.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  );
};
const Profile = () => (
  <dl className="kv">
    <dt>Name</dt>
    <dd>{PERSON.name}</dd>
    <dt>Role</dt>
    <dd>Work-study software engineer, {PERSON.employer}</dd>
    <dt>School</dt>
    <dd>{PERSON.school}, computer science engineering</dd>
    <dt>Focus</dt>
    <dd>AI agents, reinforcement learning, full-stack, DevSecOps</dd>
  </dl>
);
const Stack = ({ names }: { names?: string[] }) => (
  <dl className="kv">
    {STACK.filter((g) => !names || names.includes(g.name)).map((g) => (
      <div key={g.name}>
        <dt>{g.name}</dt>
        <dd>{g.tools.join(", ")}</dd>
      </div>
    ))}
  </dl>
);
const Contact = () => (
  <dl className="kv">
    <dt>Email</dt>
    <dd>
      <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>
    </dd>
    <dt>LinkedIn</dt>
    <dd>
      <a href={PERSON.linkedin}>sami-askri</a>
    </dd>
    <dt>GitHub</dt>
    <dd>
      <a href={PERSON.github}>Sami-Askri</a>
    </dd>
  </dl>
);

const T = (tool: string, arg: string, body: ReactNode): Step => ({
  tool,
  arg,
  body,
});
const S = (say: string): Step => ({ say });
const AI = ["agent-buddy", "rl-cyclist", "rl-trading"];

type Intent = { q: string; re: RegExp; run: () => Step[] };
const INTENTS: Intent[] = [
  {
    q: "Who is Sami, in one minute?",
    re: /^(who|intro|about|hello|hi|hey)\b|who is|tell me about (him|sami)|one minute/i,
    run: () => [
      T("read_profile", "{}", <Profile />),
      T(
        "list_projects",
        '{ sort: "most relevant" }',
        <Cards ids={PROJECTS.map((p) => p.id)} />,
      ),
      S(
        "Sami is a computer science engineering student at CPE Lyon, on a work-study contract as a software engineer at Siemens Industry Software, where he works on model-based systems engineering tools in C++ and Python.",
      ),
      S(
        "Outside work he builds agent tooling (Agent Buddy, a live companion for Claude Code sessions) and runs reinforcement-learning research, from cyclist pacing to an honest look at why RL trading agents usually fail. Pick any project above to open it.",
      ),
    ],
  },
  {
    q: "Show me the AI and agent work",
    re: /\b(ai|agents?|rl|reinforcement|ml|machine learning|models?|llm|claude|ppo|dqn)\b/i,
    run: () => [
      T("search_projects", '{ domain: "AI & agents" }', <Cards ids={AI} />),
      T(
        "list_stack",
        '{ group: "AI & agents" }',
        <Stack names={["AI & agents"]} />,
      ),
      S(
        "Three projects sit in AI. Agent Buddy is tooling for working with coding agents day to day. RL Cyclist is a Gymnasium environment built from scratch, where PPO learned a pacing strategy 6.1% faster than constant effort on unseen courses (best run of a 20-run sweep). The RL trading project is ongoing research into why such agents rarely work, with the caveats written in.",
      ),
    ],
  },
  {
    q: "What does he do at Siemens?",
    re: /siemens|mbse|sysml|work.?study|job|experience|state machine|simcenter|industr/i,
    run: () => [
      T("open_project", '{ id: "mbse" }', <Case id="mbse" />),
      T("open_project", '{ id: "state-machine" }', <Case id="state-machine" />),
      S(
        "At Siemens Industry Software he works on model-based systems engineering tools: extending SysML v2 modeling in C++ and Python, and building a live state machine simulator that animates diagrams in Simcenter Studio as the model runs.",
      ),
    ],
  },
  {
    q: "Any DevOps or security experience?",
    re: /devops|devsecops|ci\/?cd|\bci\b|docker|keycloak|cloud|kubernetes|deploy|security|gitlab|terraform/i,
    run: () => [
      T("open_project", '{ id: "devsecops" }', <Case id="devsecops" />),
      T(
        "list_stack",
        '{ group: "DevSecOps & cloud" }',
        <Stack names={["DevSecOps & cloud"]} />,
      ),
      S(
        "Yes. On a firefighter operations app he owned delivery and security: GitLab CI/CD pipelines, Docker images, deployment to a private Google Cloud environment, managed secrets and single sign-on through Keycloak.",
      ),
    ],
  },
  {
    q: "Does the RL trading agent make money?",
    re: /trad|profit|sharpe|money|market|crypto|gold|scalp/i,
    run: () => [
      T("open_project", '{ id: "rl-trading" }', <Case id="rl-trading" />),
      S(
        "Short answer: not in a way he would bet real money on, and the project says so. A PPO agent adjusting a rule book reached a Sharpe ratio of 1.55 on 2022–26 data against 0.75 for the rules alone, but many variants were compared on that same period, so real results are probably lower. It only ever trades a demo account.",
      ),
    ],
  },
  {
    q: "Data engineering?",
    re: /data|spark|datathon|renoscope|\bmap\b|parquet/i,
    run: () => [
      T("open_project", '{ id: "renoscope" }', <Case id="renoscope" />),
      S(
        "RenoScope was a datathon team project. His part was the cleaning layer, a bronze, silver and gold pipeline in Spark over public property, town and risk data, plus setting up the React frontend with charts and a map of France.",
      ),
    ],
  },
  {
    q: "What is his stack?",
    re: /stack|tools?|languages?|tech|python|react|typescript|c\+\+|java|flutter/i,
    run: () => [
      T("list_stack", "{}", <Stack />),
      S(
        "Python and C++ day to day, TypeScript and React on the web, Flutter for mobile, and GitLab CI/CD, Docker and Keycloak for delivery. The AI side uses PyTorch, Gymnasium, Stable-Baselines3 and WandB.",
      ),
    ],
  },
  {
    q: "How do I reach him?",
    re: /contact|email|mail|hire|reach|linkedin|github|intern|talk|\bcv\b|resume/i,
    run: () => [
      T("get_contact", "{}", <Contact />),
      S("Email is the fastest way. LinkedIn and GitHub work too."),
    ],
  },
];

const ALIASES: Record<string, RegExp> = {
  "agent-buddy": /buddy/,
  "rl-cyclist": /cycl|bike|pacing/,
  "nutrition-app": /fitness|nutrition|flutter app|mobile app/,
  "rescue-robot": /robot|arduino|embedded/,
};
const projectSteps = (p: Project): Step[] => [
  T("open_project", `{ id: "${p.id}" }`, <Case id={p.id} />),
  S(`${p.name}: ${p.line}. Open it for the animation of how it works.`),
];

function route(text: string): Step[] {
  const t = text.toLowerCase();
  const p = PROJECTS.find(
    (p) =>
      [
        p.id.replace("-", " "),
        p.short.toLowerCase(),
        p.name.toLowerCase(),
      ].some((n) => t.includes(n)) || ALIASES[p.id]?.test(t),
  );
  if (p) return projectSteps(p);
  const i = INTENTS.find((i) => i.re.test(text));
  if (i) return i.run();
  const words = t.split(/\W+/).filter((w) => w.length > 3);
  const hits = PROJECTS.filter((p) =>
    words.some((w) =>
      `${p.desc} ${p.tech.join(" ")}`.toLowerCase().includes(w),
    ),
  );
  const q = `{ query: "${text.slice(0, 40)}" }`;
  if (hits.length)
    return [
      T("search_projects", q, <Cards ids={hits.map((p) => p.id)} />),
      S(
        `I found ${hits.length} project${hits.length > 1 ? "s" : ""} that mention it. Open one for the details.`,
      ),
    ];
  return [
    T("search_projects", q, <p className="muted">No matches.</p>),
    S(
      "I only know what is on this site: his projects, stack and contact details. Try one of the suggestions.",
    ),
  ];
}

export default function AskConsole() {
  const [log, setLog] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const gen = useRef(0);
  const started = useRef(false);

  const wait = useCallback(
    (ms: number) => new Promise((r) => setTimeout(r, reduce ? 0 : ms)),
    [reduce],
  );

  const ask = useCallback(
    async (text: string, steps: Step[]) => {
      const g = ++gen.current;
      setBusy(true);
      setLog((l) => [...l, { kind: "user", text }]);
      for (const s of steps) {
        if (g !== gen.current) return;
        if ("tool" in s) {
          setLog((l) => [
            ...l,
            {
              kind: "tool",
              tool: s.tool,
              arg: s.arg,
              body: s.body,
              done: false,
            },
          ]);
          await wait(420);
          setLog((l) =>
            l.map((e, i) =>
              i === l.length - 1 && e.kind === "tool"
                ? { ...e, done: true }
                : e,
            ),
          );
          await wait(260);
        } else {
          setLog((l) => [
            ...l,
            { kind: "say", text: reduce ? s.say : "", full: s.say },
          ]);
          if (!reduce)
            for (let n = 3; n <= s.say.length + 2; n += 3) {
              if (g !== gen.current) break;
              setLog((l) =>
                l.map((e, i) =>
                  i === l.length - 1 && e.kind === "say"
                    ? { ...e, text: s.say.slice(0, n) }
                    : e,
                ),
              );
              await new Promise((r) => requestAnimationFrame(r));
            }
          setLog((l) =>
            l.map((e, i) =>
              i === l.length - 1 && e.kind === "say"
                ? { ...e, text: s.say }
                : e,
            ),
          );
          await wait(120);
        }
      }
      if (g === gen.current) setBusy(false);
    },
    [reduce, wait],
  );

  // Run the intro once, the first time the console scrolls into view.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting && !started.current) {
          started.current = true;
          ask(INTENTS[0].q, INTENTS[0].run());
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ask]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll whenever the log grows
  useEffect(() => {
    const b = box.current;
    if (b) b.scrollTop = b.scrollHeight;
  }, [log]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    if (!v) return;
    setQ("");
    ask(v, route(v));
  };

  return (
    <div className="con" ref={root}>
      <div className="conbar">
        <span>Ask this portfolio</span>
        <span className="stat">{busy ? "working" : "ready"}</span>
      </div>
      <div className="log" ref={box} aria-live="polite">
        {log.map((e, i) =>
          e.kind === "user" ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: append-only log
            <p key={i} className="u">
              {e.text}
            </p>
          ) : e.kind === "tool" ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: append-only log
            <details key={i} className="t" open={e.done}>
              <summary>
                <span className="fn">{e.tool}</span>
                <span className="arg">{e.arg}</span>
                <span className={e.done ? "st" : "st run"}>
                  {e.done ? "done" : "running"}
                </span>
              </summary>
              <div className="res">{e.body}</div>
            </details>
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: append-only log
            <p key={i} className="say">
              {e.text}
              {e.text.length < e.full.length && <span className="caret" />}
            </p>
          ),
        )}
      </div>
      <div className="sug">
        {INTENTS.map((i) => (
          <button key={i.q} type="button" onClick={() => ask(i.q, i.run())}>
            {i.q}
          </button>
        ))}
      </div>
      <form onSubmit={submit}>
        <label htmlFor="ask-q" className="sr">
          Ask a question about Sami
        </label>
        <input
          id="ask-q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask about a project, the stack, Siemens…"
          autoComplete="off"
        />
        <button type="submit">Ask</button>
      </form>
      <p className="note">
        A scripted agent answering from this site&apos;s own content, not a live
        model.
      </p>
    </div>
  );
}
