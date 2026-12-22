// Written answers, used when the model isn't available: no API key, a rate
// limit, or an error. Keeps the assistant useful, and honest about its mode.
import { base, getProjects, type Locale } from "@/content/i18n";
import { PERSON } from "@/content/site";

const mail = `[${PERSON.email}](mailto:${PERSON.email})`;

const ALIASES: Record<string, RegExp> = {
  "agent-buddy": /buddy|claude code|gnome/,
  "rl-cyclist": /cycl|bike|v[ée]lo|pacing/,
  "finance-assistant": /financ|binance|telegram|bank|banque|invest|crypto/,
  scalpaca: /scalpaca|backtest/,
  "rl-trading": /trad|sharpe|bourse/,
  devsecops: /devops|devsecops|ci\/?cd|docker|keycloak|pompier|firefight/,
  renoscope: /renoscope|datathon|spark|real estate|immobili/,
  mbse: /mbse|sysml/,
  "state-machine": /state machine|machine [àa] [ée]tats|simulat/,
  "nutrition-app": /fitness|nutrition|flutter/,
  "rescue-robot": /arduino|rescue|secours|embedded|embarqu/,
};

const ANSWERS: { re: RegExp; en: string; fr: string }[] = [
  {
    re: /service|offer|offre|freelance|build (me|us|for)|need|besoin|help (me|us)|aider|automat|mission|client/,
    en: `Sami can build three kinds of things: AI agents and assistants, workflow automations, and the delivery side (CI/CD, containers, single sign-on). The [services page](/work-with-me) explains how it works. To start, email ${mail} with what the task is and who does it today.`,
    fr: `Sami peut construire trois types de choses : des agents et assistants IA, des automatisations, et toute la partie livraison (CI/CD, conteneurs, authentification unique). La [page services](/work-with-me), en anglais, explique la démarche. Pour commencer, écrivez à ${mail} en décrivant la tâche et qui la fait aujourd'hui.`,
  },
  {
    re: /contact|e-?mail|hire|recrut|embauch|reach|joindre|linkedin|github|\bcv\b|resume/,
    en: `The fastest way is email: ${mail}. He is also on [LinkedIn](${PERSON.linkedin}) and [GitHub](${PERSON.github}).`,
    fr: `Le plus rapide, c'est l'e-mail : ${mail}. Il est aussi sur [LinkedIn](${PERSON.linkedin}) et [GitHub](${PERSON.github}).`,
  },
  {
    re: /siemens|job|work.?study|alternance|experience|exp[ée]rience/,
    en: "Sami is a work-study software engineer at Siemens Industry Software. He extends [systems modeling tools](/projects/mbse) in C++ and Python, and built a [live state machine simulator](/projects/state-machine).",
    fr: "Sami est ingénieur logiciel en alternance chez Siemens Industry Software. Il fait évoluer des [outils de modélisation système](/projects/mbse) en C++ et Python, et a développé un [simulateur de machines à états en direct](/projects/state-machine).",
  },
  {
    re: /\bmcp\b/,
    en: "This site has its own small MCP server at /api/mcp. Connect it to Claude or another MCP client and it can look up Sami's projects and services.",
    fr: "Ce site a son propre petit serveur MCP, sur /api/mcp. Connectez-le à Claude ou à un autre client MCP pour consulter les projets et services de Sami.",
  },
  {
    re: /\b(ai|ia|agents?|rl|llm|machine learning|claude|reinforcement|renforcement)\b/,
    en: "Four projects are about agents: [Agent Buddy](/projects/agent-buddy), a live companion for Claude Code sessions, a [finance assistant](/projects/finance-assistant) on Telegram, a [cyclist that learns pacing](/projects/rl-cyclist), and research into [why RL trading agents struggle](/projects/rl-trading).",
    fr: "Quatre projets portent sur les agents : [Agent Buddy](/projects/agent-buddy), un compagnon pour les sessions Claude Code, un [assistant de finances](/projects/finance-assistant) sur Telegram, un [cycliste qui apprend à gérer son allure](/projects/rl-cyclist), et une recherche sur [les limites des agents de trading par RL](/projects/rl-trading).",
  },
  {
    re: /stack|tech|tools?|outils?|languages?|langages?|python|react|typescript|c\+\+/,
    en: "Python and C++ day to day, TypeScript and React on the web, and GitLab CI/CD, Docker and Keycloak for delivery. The AI side uses PyTorch, Gymnasium and Stable-Baselines3.",
    fr: "Python et C++ au quotidien, TypeScript et React pour le web, et GitLab CI/CD, Docker et Keycloak pour la livraison. Côté IA : PyTorch, Gymnasium et Stable-Baselines3.",
  },
  {
    re: /who|qui est|about|sami|hello|\bhi\b|\bhey\b|bonjour|salut/,
    en: "Sami is a software and AI engineer: he studies computer science engineering at CPE Lyon and works at Siemens Industry Software on a work-study contract. Ask me about his [projects](/#work) or what he can [build for you](/work-with-me).",
    fr: "Sami est ingénieur logiciel et IA : élève ingénieur en informatique à CPE Lyon et en alternance chez Siemens Industry Software. Demandez-moi ses [projets](/#work) ou ce qu'il peut [construire pour vous](/work-with-me).",
  },
];

const FALLBACK = {
  en: `I only have short written answers right now, and none fits that. Try asking about his projects, his services or his stack, or email ${mail}.`,
  fr: `Je n'ai que quelques réponses écrites pour le moment, et aucune ne correspond. Demandez-moi ses projets, ses services ou ses outils, ou écrivez à ${mail}.`,
};

/** `projectId` is the project page the visitor is on, if any. */
export function scriptedAnswer(q: string, locale: Locale, projectId?: string) {
  const t = q.toLowerCase();
  const all = getProjects(locale);
  const p =
    all.find(
      (p) =>
        t.includes(p.short.toLowerCase()) ||
        t.includes(p.name.toLowerCase()) ||
        ALIASES[p.id]?.test(t),
    ) ??
    (/\b(this|it|ce|cette|ça)\b/.test(t)
      ? all.find((p) => p.id === projectId)
      : undefined);
  const localise = (s: string) =>
    s.replace(/\]\(\/(?=projects\/|#)/g, `](${base(locale)}/`);
  if (p) {
    const caveat = p.result
      ? ` ${p.result.rows.map((r) => `${r.label}${locale === "fr" ? " :" : ":"} ${r.text}`).join(", ")}. ${p.result.caveat}`
      : "";
    return localise(`[${p.name}](/projects/${p.id}). ${p.line}.${caveat}`);
  }
  return localise((ANSWERS.find((a) => a.re.test(t)) ?? FALLBACK)[locale]);
}
