"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Locale } from "@/content/i18n";
import { PERSON } from "@/content/site";
import type { Mascot, Mood } from "@/lib/mascotScene";
import { useReducedMotion } from "@/lib/useReducedMotion";

const T = {
  en: {
    open: "Ask Sami's assistant",
    hide: "Hide the assistant",
    title: "Sami's assistant",
    live: "Answers by Claude, an AI model. It can be wrong. Please don't share private details.",
    scripted: "Short written answers for now, not a live AI model.",
    hello:
      "Hello. I know Sami's projects and what he can build for you. What brings you here?",
    placeholder: "Ask about Sami or your project…",
    label: "Your question",
    send: "Send",
    close: "Close",
    thinking: "Thinking…",
    error: `I couldn't answer that. Try again, or email [${PERSON.email}](mailto:${PERSON.email}).`,
    signs: {
      home: "Ask me anything",
      results: "Ask how it was tested",
      work: "Ask about a project",
      stack: "Ask about the stack",
      contact: "Got a project?",
      project: "Any questions?",
      services: "What do you need?",
    },
    ideas: [
      "What can Sami build for me?",
      "Show me his best agent work",
      "What does he do at Siemens?",
    ],
    projectIdeas: [
      "How does this project work?",
      "Could he build something like this for me?",
      "What else has he built?",
    ],
  },
  fr: {
    open: "Interroger l'assistant de Sami",
    hide: "Masquer l'assistant",
    title: "L'assistant de Sami",
    live: "Réponses de Claude, un modèle d'IA. Il peut se tromper. Ne partagez pas d'informations privées.",
    scripted: "De courtes réponses écrites pour l'instant, pas un modèle d'IA.",
    hello:
      "Bonjour\u00a0! Je connais les projets de Sami et ce qu'il peut construire pour vous. Qu'est-ce qui vous amène\u00a0?",
    placeholder: "Une question sur Sami ou votre projet…",
    label: "Votre question",
    send: "Envoyer",
    close: "Fermer",
    thinking: "Je réfléchis…",
    error: `Je n'ai pas pu répondre. Réessayez, ou écrivez à [${PERSON.email}](mailto:${PERSON.email}).`,
    signs: {
      home: "Une question\u00a0?",
      results: "Ça tient la route\u00a0?",
      work: "Lequel vous parle\u00a0?",
      stack: "Et vos outils\u00a0?",
      contact: "Un projet\u00a0?",
      project: "Des questions\u00a0?",
      services: "Un besoin\u00a0?",
    },
    ideas: [
      "Que peut construire Sami pour moi\u00a0?",
      "Montre-moi ses projets d'agents IA",
      "Que fait-il chez Siemens\u00a0?",
    ],
    projectIdeas: [
      "Comment marche ce projet\u00a0?",
      "Peut-il construire quelque chose de similaire pour moi\u00a0?",
      "Qu'a-t-il fait d'autre\u00a0?",
    ],
  },
} as const;
type SignKey = keyof (typeof T)["en"]["signs"];

type Msg = { id: number; role: "user" | "assistant"; content: string };
const HIDE_KEY = "assistant-hidden";
/** After this long without a click, the robot stops asking and sits down. */
const PATIENCE = 36_000;

// Only addresses this site knows become links; anything else stays plain text.
const safe = (href: string) =>
  /^\/(?!\/)[\w\-/#]*$/.test(href) ||
  [PERSON.github, PERSON.linkedin, `mailto:${PERSON.email}`].includes(href);

function rich(text: string, onNavigate: () => void): ReactNode[] {
  // While streaming, hide a link that hasn't fully arrived yet.
  const t = text.replace(/\[([^\]]*)(\]\([^)]*|\]?)$/, "$1");
  const out: ReactNode[] = [];
  let at = 0;
  for (const m of t.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    out.push(t.slice(at, m.index));
    const [, label, href] = m;
    out.push(
      !safe(href) ? (
        label
      ) : href.startsWith("/") ? (
        <Link key={m.index} href={href} onClick={onNavigate}>
          {label}
        </Link>
      ) : (
        <a key={m.index} href={href}>
          {label}
        </a>
      ),
    );
    at = m.index + m[0].length;
  }
  out.push(t.slice(at));
  return out;
}

export default function Assistant() {
  const path = usePathname() || "/";
  const locale: Locale =
    path === "/fr" || path.startsWith("/fr/") ? "fr" : "en";
  const t = T[locale];
  const project = path.match(/\/projects\/([\w-]+)/)?.[1];
  const page: SignKey = project
    ? "project"
    : path === "/work-with-me"
      ? "services"
      : "home";
  const reduce = useReducedMotion();

  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"live" | "scripted" | null>(null);
  const [q, setQ] = useState("");
  const [section, setSection] = useState<SignKey>(page);
  const [mood, setMood] = useState<Mood>("sign");
  const [inHero, setInHero] = useState(false);

  const canvas = useRef<HTMLCanvasElement>(null);
  const bot = useRef<Mascot | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const request = useRef<AbortController | null>(null);
  const nextId = useRef(1);
  const signText = t.signs[section];
  const latest = useRef({ mood, signText });
  latest.current = { mood, signText };

  // Wait until the page itself has settled before adding anything.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(HIDE_KEY)) setHidden(true);
    } catch {}
    const id = setTimeout(() => setReady(true), 1400);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => () => request.current?.abort(), []);
  // The nav's "Ask the robot" button opens the chat from anywhere.
  useEffect(() => {
    const onOpen = () => {
      setReady(true);
      setHidden(false);
      setOpen(true);
      setMood("peek");
    };
    window.addEventListener("assistant:open", onOpen);
    return () => window.removeEventListener("assistant:open", onOpen);
  }, []);

  const showBot = ready && !hidden;
  useEffect(() => {
    if (!showBot || !canvas.current) return;
    let gone = false;
    const el = canvas.current;
    import("@/lib/mascotScene")
      .then(({ createMascot }) => {
        if (gone) return;
        bot.current = createMascot(el, {
          reduce,
          sign: latest.current.signText,
        });
        if (!bot.current) setFailed(true);
        bot.current?.mood(latest.current.mood);
        bot.current?.sign(latest.current.signText);
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      bot.current?.dispose();
      bot.current = null;
    };
  }, [showBot, reduce]);
  useEffect(() => bot.current?.mood(mood), [mood]);
  useEffect(() => bot.current?.sign(signText), [signText]);

  // The sign follows the section on screen.
  useEffect(() => {
    setSection(page);
    setInHero(false);
    if (page !== "home") return;
    const hero = document.getElementById("hero");
    const top = new IntersectionObserver(([e]) => setInHero(e.isIntersecting), {
      rootMargin: "0px 0px -55% 0px",
    });
    if (hero) top.observe(hero);
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) seen.set(e.target.id, e.isIntersecting);
        const now = ["contact", "stack", "work", "results"].find((id) =>
          seen.get(id),
        );
        setSection((now as SignKey) ?? "home");
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const id of ["results", "work", "stack", "contact"]) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => {
      io.disconnect();
      top.disconnect();
    };
  }, [page]);

  // Hold the sign for a while, then sit down until something changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new section or page wakes it up
  useEffect(() => {
    if (open || !showBot) return;
    setMood("sign");
    if (reduce) return;
    const id = setTimeout(() => setMood("rest"), PATIENCE);
    return () => clearTimeout(id);
  }, [open, section, path, reduce, showBot]);

  const show = () => {
    setOpen(true);
    setMood("peek");
  };
  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => opener.current?.focus());
  }, []);
  useEffect(() => {
    if (!open) return;
    // On touch screens this would throw the keyboard over the chat.
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll whenever the chat grows
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, open]);

  const setHiddenFor = (h: boolean) => {
    setHidden(h);
    try {
      if (h) sessionStorage.setItem(HIDE_KEY, "1");
      else sessionStorage.removeItem(HIDE_KEY);
    } catch {}
  };

  const ask = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    const reply: Msg = {
      id: nextId.current + 1,
      role: "assistant",
      content: "",
    };
    const history: Msg[] = [
      ...msgs,
      { id: nextId.current, role: "user", content: question },
    ];
    nextId.current += 2;
    setMsgs([...history, reply]);
    setQ("");
    setBusy(true);
    setMood("think");
    const say = (content: string) =>
      setMsgs((m) => m.map((x) => (x.id === reply.id ? { ...x, content } : x)));
    const ctrl = new AbortController();
    request.current = ctrl;
    let answer = "";
    try {
      // Whole question-and-answer pairs only, so the first message is the visitor's.
      const recent = history.slice(-9);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          project,
          messages: recent.map(({ role, content }) => ({
            role,
            content: content.slice(0, 3000),
          })),
        }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const l of lines) {
          if (!l) continue;
          const e = JSON.parse(l);
          if (e.mode) setMode(e.mode);
          if (e.text) {
            if (!answer) setMood("talk");
            answer += e.text;
            say(answer);
          }
        }
      }
      if (!answer) throw new Error("empty");
    } catch {
      if (ctrl.signal.aborted) return;
      if (!answer) say(t.error);
    }
    setBusy(false);
    // Let it finish "talking", then a small cheer.
    setTimeout(() => {
      setMood((m) => (m === "talk" || m === "think" ? "happy" : m));
      setTimeout(() => setMood((m) => (m === "happy" ? "peek" : m)), 1100);
    }, 900);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(q);
  };
  // On a phone the chat covers the page, so get out of the way after a link.
  const onNavigate = () => {
    if (window.matchMedia("(max-width: 620px)").matches) setOpen(false);
  };

  if (!ready) return null;
  const pill = hidden || failed;
  const ideas = project ? t.projectIdeas : t.ideas;

  return (
    <div
      className={`bot${open ? " on" : ""}${inHero ? " hold" : ""}`}
      lang={locale}
    >
      {!hidden && !failed && <canvas ref={canvas} className="botc" />}
      {open ? (
        <section className="botp" aria-label={t.title}>
          <div className="both">
            <h2>{t.title}</h2>
            <button type="button" onClick={close}>
              {t.close}
            </button>
          </div>
          <div className="botl" ref={log} aria-live="polite" aria-busy={busy}>
            <p className="a">{t.hello}</p>
            {msgs.map((m) => (
              <p key={m.id} className={m.role === "user" ? "u" : "a"}>
                {m.role === "user" ? (
                  m.content
                ) : m.content ? (
                  rich(m.content, onNavigate)
                ) : (
                  <span className="muted">{t.thinking}</span>
                )}
              </p>
            ))}
            {msgs.length === 0 && (
              <div className="boti">
                {ideas.map((i) => (
                  <button key={i} type="button" onClick={() => ask(i)}>
                    {i}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form onSubmit={submit}>
            <label className="sr" htmlFor="bot-q">
              {t.label}
            </label>
            <input
              id="bot-q"
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.placeholder}
              maxLength={600}
              autoComplete="off"
            />
            <button type="submit" disabled={busy || !q.trim()}>
              {t.send}
            </button>
          </form>
          <p className="botn">{mode === "scripted" ? t.scripted : t.live}</p>
        </section>
      ) : (
        <>
          <button
            type="button"
            ref={opener}
            className={pill ? "botpill" : "boto"}
            onClick={() => {
              if (hidden) setHiddenFor(false);
              show();
            }}
            aria-label={pill ? undefined : t.open}
          >
            {pill && t.open}
          </button>
          {!pill && (
            <button
              type="button"
              className="botx"
              onClick={() => setHiddenFor(true)}
              aria-label={t.hide}
              title={t.hide}
            >
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 2l8 8M10 2l-8 8" />
              </svg>
            </button>
          )}
        </>
      )}
    </div>
  );
}
