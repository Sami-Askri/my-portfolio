// English is the source of truth (site.ts). French overrides only the text;
// ids, tech, icons, domains and result values stay shared.

import { DOMAINS, PROJECTS, type Project, STACK } from "./site";

export type Locale = "en" | "fr";
export const LOCALES: Locale[] = ["en", "fr"];

/** Path prefix for a locale: "" for English, "/fr" for French. */
export const base = (l: Locale) => (l === "fr" ? "/fr" : "");

type ProjectText = Pick<
  Project,
  "short" | "name" | "ctx" | "line" | "desc" | "steps"
> & {
  note?: string;
  result?: { title: string; labels: string[]; texts: string[]; caveat: string };
};

const FR_PROJECTS: Record<string, ProjectText> = {
  "agent-buddy": {
    short: "Agent Buddy",
    name: "Agent Buddy",
    ctx: "Projet personnel · décembre 2026",
    line: "Un compagnon en direct pour chaque session Claude Code",
    desc: "Quand on fait tourner plusieurs sessions Claude Code, on passe son temps à vérifier laquelle attend une réponse. Agent Buddy place un petit personnage animé par session dans la barre supérieure de GNOME : il travaille quand l'agent travaille, fait signe quand il a besoin de vous et fête la fin de la tâche. Survolez un personnage pour voir son contexte et ses limites d'utilisation ; cliquez pour ouvrir directement la session.",
    steps: [
      "Une session Claude Code démarre",
      "Des hooks enregistrent l'état de chaque session",
      "Chaque buddy affiche : au travail, besoin de vous, terminé ou erreur",
      "Survol pour le contexte et les limites, clic pour ouvrir la session",
    ],
    note: "Publication sur GitHub prochainement.",
  },
  "finance-assistant": {
    short: "Assistant finances",
    name: "Assistant de finances personnelles",
    ctx: "Projet personnel · novembre 2026",
    line: "Un agent sur Telegram qui fait le point sur mes comptes, à la demande ou à heure fixe",
    desc: "Je voulais demander « où en sont mes comptes ? » et avoir une réponse claire. Cet agent privé sur Telegram lit mes soldes bancaires via l'open banking et mes cryptos sur une plateforme d'échange, résume la situation et exécute des tâches planifiées, comme un bilan du lundi avec les actus du marché. Il ne peut que lire : mon serveur MCP n'a aucun outil pour passer un ordre ou déplacer de l'argent, chaque tâche planifiée demande une confirmation, et l'historique stocké est chiffré. Si une banque ne répond pas, il le dit au lieu de deviner.",
    steps: [
      "Une question dans une conversation Telegram privée",
      "L'agent appelle des outils en lecture seule via MCP",
      "Les tâches planifiées attendent une confirmation",
      "Le bilan arrive tout seul",
    ],
    note: "Privé : il tourne sur ma machine, pour mes propres comptes. La démo utilise des montants d'exemple.",
  },
  scalpaca: {
    short: "Scalpaca",
    name: "Scalpaca",
    ctx: "Projet personnel · septembre 2026",
    line: "Un espace de travail qui teste les règles de trading avant qu'on y croie",
    desc: "Un espace de trading local pour tester des règles explicites sur de vraies bougies de courtier. On choisit une stratégie, on fixe les coûts, on la lance sur des données figées, puis on ouvre n'importe quel trade sur le graphique pour comprendre pourquoi il a eu lieu. Les derniers 20 % des données restent verrouillés pour m'empêcher d'optimiser dessus. Dans la démo, une règle de suivi de tendance sur l'or perd 4,96 fois son risque en 42 trades, et l'application le dit. C'est le but : éliminer tôt les mauvaises idées.",
    steps: [
      "Les bougies du courtier sont figées",
      "La règle est rejouée bougie par bougie, coûts compris",
      "Les résultats affichent leur incertitude",
      "Chaque trade s'ouvre sur le graphique",
    ],
    note: "Tout est simulé. L'application n'envoie jamais d'ordre.",
  },
  "rl-cyclist": {
    short: "Allure RL",
    name: "Gérer l'allure d'un cycliste par RL",
    ctx: "CPE Lyon · décembre 2026",
    line: "Un agent qui apprend quand accélérer et quand économiser son énergie",
    desc: "Un contre-la-montre en solo est un problème de gestion d'effort : trop fort, on explose ; trop doux, on perd du temps. J'ai codé le simulateur de cyclisme de zéro (côtes, vent, réserve d'énergie qui s'épuise) sous forme d'environnement Gymnasium, puis entraîné des agents DQN et PPO avec Stable-Baselines3 pour choisir un niveau de puissance parmi 7 tous les 10 mètres. Une recherche d'hyperparamètres de 20 essais sur WandB a trouvé des réglages PPO qui terminent 6,1 % plus vite qu'une allure constante sur 50 parcours jamais vus.",
    steps: [
      "Le simulateur génère un parcours avec côtes et vent",
      "Tous les 10 m, l'agent choisit un niveau de puissance parmi 7",
      "Sa réserve d'énergie se vide et se recharge",
      "Son temps est comparé à une allure constante",
    ],
    result: {
      title: "Temps gagné par rapport à une allure constante",
      labels: ["Allure constante", "Meilleur agent PPO"],
      texts: ["0 %", "6,1 % plus rapide"],
      caveat:
        "Meilleur résultat d'une recherche de 20 essais sur 50 parcours jamais vus ; la moyenne des essais tournait autour de 0 %, donc le gain dépend des bons réglages.",
    },
  },
  devsecops: {
    short: "Ops pompiers",
    name: "Livraison sécurisée d'une application pour les pompiers",
    ctx: "CPE Lyon · projet d'équipe",
    line: "CI/CD, conteneurs et authentification unique sur un cloud privé",
    desc: "Une application web full-stack de gestion des interventions de pompiers, dont j'avais la responsabilité de la livraison et de la sécurité. J'ai mis en place les pipelines CI/CD GitLab, conteneurisé les services avec Docker et déployé le tout sur un environnement Google Cloud privé, avec des environnements isolés, une gestion des secrets et une authentification unique via Keycloak. J'ai aussi développé plusieurs fonctionnalités de l'application.",
    steps: [
      "Le code est poussé sur GitLab",
      "GitLab CI construit les images Docker",
      "Contrôles de sécurité et gestion des secrets",
      "Déploiement sur un Google Cloud privé",
      "Keycloak gère la connexion et les rôles",
    ],
  },
  "rl-trading": {
    short: "Trading RL",
    name: "Pourquoi les agents de trading par RL ne marchent-ils pas ?",
    ctx: "Projet de recherche personnel · en cours",
    line: "On m'a dit qu'ils ne marchaient pas, alors j'en ai construit un pour comprendre",
    desc: "On m'a toujours dit que les agents d'apprentissage par renforcement ne fonctionnent pas en trading, sans jamais m'expliquer pourquoi. J'en ai donc construit un. Apprendre de zéro a échoué : les agents apprenaient un biais constant à l'achat ou à la vente, pas le bon moment. Ce qui a marché, c'est de laisser un agent PPO ajuster un jeu de règles au lieu de le remplacer : une équipe de 8 modèles atteint un ratio de Sharpe de 1,55 sur 2022–26, contre 0,75 pour les règles seules. Beaucoup de variantes ont été comparées sur cette même période, donc les vrais résultats sont probablement plus bas ; le test honnête, c'est un compte de démonstration (jamais d'argent réel). En intrajournalier sur 34 marchés, des règles simples gagnent jusqu'à 78 % des semaines avant frais, et toutes perdent une fois le spread payé.",
    steps: [
      "Un jeu de règles fixe une position sur chaque marché",
      "Un agent PPO l'ajuste, pénalisé s'il s'en éloigne trop",
      "L'équipe de 8 modèles face aux règles, 2022–26",
      "En intrajournalier, l'avantage existe mais le spread l'absorbe",
    ],
    note: "Recherche en cours. Le code est privé pour l'instant.",
    result: {
      title: "Ratio de Sharpe, 2022–26",
      labels: ["Règles seules", "Équipe de 8 modèles PPO"],
      texts: ["0,75", "1,55"],
      caveat:
        "Beaucoup de variantes ont été comparées sur cette même période, donc les vrais résultats sont probablement plus bas. Testé uniquement sur un compte de démonstration, jamais avec de l'argent réel.",
    },
  },
  renoscope: {
    short: "RenoScope",
    name: "RenoScope",
    ctx: "Datathon CPE Lyon, équipe de quatre · novembre 2026",
    line: "Où acheter un appartement à rénover en France",
    desc: "Une application de datathon pour repérer les communes françaises où acheter un appartement à rénover a du sens, puis étudier un projet à une adresse précise. J'ai construit la couche de nettoyage des données (ventes immobilières, communes, équipements, gares, risques) dans un pipeline bronze, silver et gold, et mis en place le frontend avec des graphiques et une carte interactive de la France.",
    steps: [
      "Collecter les sources publiques telles quelles",
      "Les nettoyer en Parquet avec Spark",
      "Agréger des indicateurs par commune",
      "Explorer les communes sur une carte, puis étudier une adresse",
    ],
  },
  mbse: {
    short: "Outils de modélisation",
    name: "Outils de modélisation système",
    ctx: "Siemens Industry Software · alternance depuis 2024",
    line: "L'ingénierie système basée sur les modèles chez Siemens",
    desc: "Dans les grands groupes industriels, les ingénieurs conçoivent des systèmes complexes sous forme de modèles plutôt que de documents. En alternance comme ingénieur logiciel sur les outils d'ingénierie système basée sur les modèles (MBSE) de Siemens, j'étends leurs capacités de modélisation autour de SysML v2 en C++ et en Python, et j'améliore leur intégration avec le reste de la chaîne d'outils d'ingénierie.",
    steps: [
      "Les exigences sont saisies dans le modèle",
      "Des blocs SysML v2 décrivent le système",
      "Ports et connexions relient les composants",
      "Le modèle se synchronise avec les outils d'ingénierie",
    ],
  },
  "state-machine": {
    short: "Simulateur d'états",
    name: "Simulateur de machines à états en direct",
    ctx: "Siemens Industry Software · alternance depuis 2024",
    line: "Exécuter une machine à états et voir le diagramme réagir",
    desc: "Les ingénieurs modélisent des comportements sous forme de machines à états, mais ne peuvent pas facilement les voir s'exécuter. J'ai développé un simulateur en Python au-dessus d'un moteur C++ interne qui exécute des transitions complexes, et complété le flux pour que chaque changement d'état anime le diagramme en direct dans Simcenter Studio.",
    steps: [
      "Python pilote la simulation",
      "Le moteur C++ calcule chaque transition",
      "Des WebSockets diffusent l'état en direct",
      "Le diagramme s'anime dans Simcenter Studio",
    ],
  },
  "nutrition-app": {
    short: "Coach sport",
    name: "Coach sport et nutrition",
    ctx: "CPE Lyon · projet",
    line: "Des séances personnalisées et des plans de repas générés",
    desc: "Une application Flutter qui crée des programmes d'entraînement et des plans nutritionnels personnalisés. Firebase gère les comptes et le suivi des progrès, et un script Python génère le plan de repas de chaque utilisateur à partir de ses données.",
    steps: [
      "L'utilisateur fixe ses objectifs dans l'app Flutter",
      "Firebase stocke les profils et les progrès",
      "Un script Python génère le plan de repas",
      "Séances et repas se mettent à jour dans l'app",
    ],
  },
  "rescue-robot": {
    short: "Robot de secours",
    name: "Robot de secours autonome",
    ctx: "CPE Lyon · projet",
    line: "Premier prototype d'un robot de secours",
    desc: "Le premier prototype d'un robot de secours autonome : j'ai assemblé un mBot Ranger et je l'ai programmé en C sur Arduino.",
    steps: [
      "Assembler le mBot Ranger",
      "Le capteur à ultrasons scrute devant lui",
      "Se détourner des obstacles",
      "Atteindre la cible",
    ],
  },
};

const FR_DOMAINS = [
  "IA et agents",
  "Full-stack",
  "DevOps et cloud",
  "Systèmes et MBSE",
  "Mobile et embarqué",
] as const;

const FR_STACK: Record<string, string> = {
  "AI & agents": "IA et agents",
  "Frontend & apps": "Frontend et applications",
  "Backend & languages": "Backend et langages",
  "DevSecOps & cloud": "DevSecOps et cloud",
  Data: "Données",
  "Systems & embedded": "Systèmes et embarqué",
};

export function getProjects(l: Locale): Project[] {
  if (l === "en") return PROJECTS;
  return PROJECTS.map((p) => {
    const t = FR_PROJECTS[p.id];
    if (!t) return p;
    const { result: rt, ...text } = t;
    const result =
      p.result && rt
        ? {
            ...p.result,
            title: rt.title,
            caveat: rt.caveat,
            rows: p.result.rows.map((r, i) => ({
              ...r,
              label: rt.labels[i] ?? r.label,
              text: rt.texts[i] ?? r.text,
            })),
          }
        : p.result;
    return { ...p, ...text, result };
  });
}
export const getProject = (l: Locale, id: string) =>
  getProjects(l).find((p) => p.id === id);
export const getDomains = (l: Locale): readonly string[] =>
  l === "fr" ? FR_DOMAINS : DOMAINS;
export const getStack = (l: Locale) =>
  l === "fr"
    ? STACK.map((g) => ({ ...g, label: FR_STACK[g.name] ?? g.name }))
    : STACK.map((g) => ({ ...g, label: g.name }));

export const UI = {
  en: {
    nav: {
      work: "Work",
      ask: "Ask",
      agents: "Agents",
      lab: "3D lab",
      contact: "Contact",
      other: "FR",
      otherLabel: "Version française",
    },
    hero: {
      role: "Software & AI engineer",
      h1: "I build AI agents and the systems they run on.",
      sub: "Engineering student at CPE Lyon and work-study software engineer at Siemens Industry Software. Agents, full-stack and DevSecOps.",
      explore: "Explore projects",
      hint: "Each ringed neuron is a project. Click one.",
      talk: "Let's talk",
      open: "Open project:",
    },
    results: {
      h2: "Agents checked against the baseline they have to beat",
      lead: "Each agent is compared with the simple strategy it has to beat, on data it never trained on. The fine print stays next to the number.",
    },
    glance: {
      title: "At a glance",
      rows: [
        [
          "Now",
          "Work-study software engineer, Siemens Industry Software (MBSE tools)",
        ],
        ["Studying", "Computer science engineering, CPE Lyon"],
        [
          "Builds",
          "Agents and agent tooling, RL environments, full-stack apps, CI/CD and SSO",
        ],
        [
          "Works in",
          "Python, C++, TypeScript and React, PyTorch, GitLab CI/CD, Docker",
        ],
      ],
    },
    work: {
      h2: "Eleven projects",
      lead: "Newest and most important first. Press play next to a name to see the real thing running.",
    },
    tour: {
      h2: "What goes into an agent",
      lead: "Pick a part.",
    },
    nets: {
      h2: "And the networks underneath",
      all: "See the 3D lab",
      allText:
        "Every 3D scene on this site is code: no downloaded models, no video.",
    },
    stack: {
      h2: "What I build with",
      tools: "tools",
      usedIn: "Used in",
    },
    contact: {
      h2: "Let's talk",
      lead: "Roles and collaborations around AI agents, software engineering and DevOps.",
      email: "Email me",
      cvEn: "CV (EN)",
      cvFr: "CV (FR)",
    },
    project: {
      all: "← All projects",
      of: "of",
      built: "Built with",
      across: "Across",
      code: "View the code",
      prev: "Previous",
      next: "Next",
      result: "Result",
      pause: "Pause",
      play: "Play",
      anim: "Animation of how it works:",
      joiner: ", then ",
      demo: "Watch the demo",
      demoOf: "Watch the demo:",
      close: "Close",
      open: "Open the project",
    },
  },
  fr: {
    nav: {
      work: "Projets",
      ask: "Questions",
      agents: "Agents",
      lab: "Labo 3D",
      contact: "Contact",
      other: "EN",
      otherLabel: "English version",
    },
    hero: {
      role: "Ingénieur logiciel et IA",
      h1: "Je construis des agents IA et les systèmes qui les font tourner.",
      sub: "Élève ingénieur à CPE Lyon et ingénieur logiciel en alternance chez Siemens Industry Software. Agents, full-stack et DevSecOps.",
      explore: "Voir les projets",
      hint: "Chaque neurone cerclé est un projet. Cliquez dessus.",
      talk: "Discutons",
      open: "Ouvrir le projet :",
    },
    results: {
      h2: "Des agents comparés à la stratégie qu'ils doivent battre",
      lead: "Chaque agent est comparé à la stratégie simple qu'il doit battre, sur des données qu'il n'a jamais vues à l'entraînement. Les réserves restent à côté du chiffre.",
    },
    glance: {
      title: "En bref",
      rows: [
        [
          "Aujourd'hui",
          "Ingénieur logiciel en alternance, Siemens Industry Software (outils MBSE)",
        ],
        ["Études", "École d'ingénieurs en informatique, CPE Lyon"],
        [
          "Construit",
          "Des agents et outils pour agents, des environnements de RL, des applications full-stack, CI/CD et SSO",
        ],
        [
          "Travaille avec",
          "Python, C++, TypeScript et React, PyTorch, GitLab CI/CD, Docker",
        ],
      ],
    },
    work: {
      h2: "Onze projets",
      lead: "Les plus récents et les plus importants d'abord. Le bouton lecture à côté d'un nom montre le projet en vrai.",
    },
    tour: {
      h2: "Ce qu'il y a dans un agent",
      lead: "Choisissez une pièce.",
    },
    nets: {
      h2: "Et les réseaux en dessous",
      all: "Voir le labo 3D",
      allText:
        "Chaque scène 3D de ce site est du code : ni modèle téléchargé, ni vidéo.",
    },
    stack: {
      h2: "Avec quoi je travaille",
      tools: "outils",
      usedIn: "Utilisé dans",
    },
    contact: {
      h2: "Discutons",
      lead: "Postes et collaborations autour des agents IA, du génie logiciel et du DevOps.",
      email: "M'écrire",
      cvEn: "CV (EN)",
      cvFr: "CV (FR)",
    },
    project: {
      all: "← Tous les projets",
      of: "sur",
      built: "Technologies",
      across: "Domaines :",
      code: "Voir le code",
      prev: "Précédent",
      next: "Suivant",
      result: "Résultat",
      pause: "Pause",
      play: "Lecture",
      anim: "Animation du fonctionnement :",
      joiner: ", puis ",
      demo: "Voir la démo",
      demoOf: "Voir la démo :",
      close: "Fermer",
      open: "Ouvrir le projet",
    },
  },
} as const;

export type UIStrings = (typeof UI)[Locale];
