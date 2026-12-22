// Which 3D scene stands for what, and the words that go with it.
import type { Locale } from "./i18n";
import type { SceneId } from "./scenes";

export const PROJECT_SCENE: Record<string, SceneId> = {
  "agent-buddy": "p-agent-buddy",
  "rl-cyclist": "p-rl-cyclist",
  devsecops: "p-devsecops",
  "rl-trading": "p-rl-trading",
  renoscope: "p-renoscope",
  mbse: "p-mbse",
  "state-machine": "p-state-machine",
  "nutrition-app": "p-nutrition",
  "rescue-robot": "p-rescue-robot",
};

/** Same order as STACK in site.ts. */
export const STACK_SCENE: SceneId[] = [
  "particle-brain",
  "builder-crane",
  "chip-city",
  "data-pipeline",
  "fishing",
  "blueprint",
];

export const OFFER_SCENE: SceneId[] = ["mcp", "inbox", "guardrail"];

type Two = Record<Locale, string>;

/** The parts of an agent, as explained on the home page. */
export const TOUR: { id: SceneId; name: Two; text: Two }[] = [
  {
    id: "agent-loop",
    name: { en: "The loop", fr: "La boucle" },
    text: {
      en: "Think, act, look at what happened, repeat. That loop is what makes it an agent and not a chatbot.",
      fr: "Réfléchir, agir, regarder le résultat, recommencer. C'est cette boucle qui en fait un agent et pas un chatbot.",
    },
  },
  {
    id: "tool-caller",
    name: { en: "Tools", fr: "Les outils" },
    text: {
      en: "A model can only write text. Tools let it search, send, query and change things.",
      fr: "Un modèle ne sait qu'écrire du texte. Les outils lui permettent de chercher, d'envoyer et de modifier.",
    },
  },
  {
    id: "mcp",
    name: { en: "MCP", fr: "MCP" },
    text: {
      en: "One standard plug between agents and your systems. This site has its own MCP server.",
      fr: "Une prise standard entre les agents et vos systèmes. Ce site a son propre serveur MCP.",
    },
  },
  {
    id: "rag",
    name: { en: "Retrieval", fr: "La recherche" },
    text: {
      en: "Look it up first, then answer. The agent works from your documents instead of guessing.",
      fr: "Chercher d'abord, répondre ensuite. L'agent part de vos documents au lieu de deviner.",
    },
  },
  {
    id: "agent-memory",
    name: { en: "Memory", fr: "La mémoire" },
    text: {
      en: "What it learned yesterday goes in a drawer it can open again tomorrow.",
      fr: "Ce qu'il a appris hier est rangé dans un tiroir qu'il pourra rouvrir demain.",
    },
  },
  {
    id: "context-window",
    name: { en: "Context", fr: "Le contexte" },
    text: {
      en: "There is only so much it can hold at once. Choosing what goes in is half the work.",
      fr: "Il ne peut pas tout garder en tête. Choisir ce qu'on y met, c'est la moitié du travail.",
    },
  },
  {
    id: "orchestrator",
    name: { en: "Teams", fr: "Les équipes" },
    text: {
      en: "One agent plans and hands out the work. Smaller ones each do a single job.",
      fr: "Un agent planifie et distribue le travail. De plus petits font chacun une seule tâche.",
    },
  },
  {
    id: "debate",
    name: { en: "Second opinion", fr: "Un second avis" },
    text: {
      en: "Two agents disagree, a third one weighs the arguments. Mistakes surface sooner.",
      fr: "Deux agents débattent, un troisième pèse les arguments. Les erreurs ressortent plus tôt.",
    },
  },
  {
    id: "guardrail",
    name: { en: "Guardrails", fr: "Les garde-fous" },
    text: {
      en: "Every action passes a check before it happens, and the risky ones get stopped here.",
      fr: "Chaque action passe un contrôle avant d'être exécutée, et les plus risquées s'arrêtent ici.",
    },
  },
  {
    id: "human-approval",
    name: { en: "Your approval", fr: "Votre accord" },
    text: {
      en: "For anything that matters, it stops and asks a person first.",
      fr: "Pour tout ce qui compte, il s'arrête et demande d'abord à un humain.",
    },
  },
  {
    id: "sandbox",
    name: { en: "Sandbox", fr: "Le bac à sable" },
    text: {
      en: "It can build and break things in here without touching anything real.",
      fr: "Il peut construire et casser ici sans toucher à quoi que ce soit de réel.",
    },
  },
  {
    id: "evals",
    name: { en: "Evals", fr: "Les évaluations" },
    text: {
      en: "Exam day. If you don't test an agent, you don't know if it works.",
      fr: "Jour d'examen. Sans test, impossible de savoir si un agent fonctionne.",
    },
  },
];

/** The wall of networks on the home page. */
export const NETS: { id: SceneId; name: Two }[] = [
  {
    id: "transformer",
    name: { en: "Transformer", fr: "Transformer" },
  },
  {
    id: "living-neurons",
    name: { en: "Spiking neurons", fr: "Neurones à impulsions" },
  },
  {
    id: "convolution",
    name: { en: "Convolution", fr: "Convolution" },
  },
  {
    id: "gradient-descent",
    name: { en: "Gradient descent", fr: "Descente de gradient" },
  },
  {
    id: "attention",
    name: { en: "Attention", fr: "Attention" },
  },
  {
    id: "autoencoder",
    name: { en: "Autoencoder", fr: "Auto-encodeur" },
  },
  {
    id: "diffusion",
    name: { en: "Diffusion", fr: "Diffusion" },
  },
];
