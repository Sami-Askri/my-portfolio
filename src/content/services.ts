// What Sami can build for people. Shared by /work-with-me, the assistant and
// the MCP server, so all three always say the same thing.
import type { IconKey } from "./site";

export const OFFERS: {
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

export const STEPS = [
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

export const FAQ = [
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
