// Single source of truth for the site's content. Every claim here comes from
// the projects themselves; keep results paired with their caveats.

export type IconKey =
  | "buddy"
  | "bike"
  | "shield"
  | "candles"
  | "house"
  | "blocks"
  | "states"
  | "phone"
  | "robot"
  | "wallet"
  | "flask";

export type Result = {
  title: string;
  max: number;
  rows: { label: string; value: number; text: string }[];
  caveat: string;
};

export type Project = {
  id: string;
  short: string;
  name: string;
  ctx: string;
  line: string;
  desc: string;
  tech: string[];
  steps: string[];
  /** Indexes into DOMAINS: where the project sits in the hero network. */
  dom: number[];
  note?: string;
  link?: string;
  icon: IconKey;
  result?: Result;
};

export const DOMAINS = [
  "AI & agents",
  "Full-stack",
  "DevOps & cloud",
  "Systems & MBSE",
  "Mobile & embedded",
] as const;

/** Most important and recent first. This order drives the hero, the wall and the prev/next links. */
export const PROJECTS: Project[] = [
  {
    id: "agent-buddy",
    short: "Agent Buddy",
    name: "Agent Buddy",
    ctx: "Personal project · December 2026",
    line: "A live companion for every Claude Code session",
    desc: "Running several Claude Code sessions means constantly checking which one is waiting on you. Agent Buddy puts a small animated character for each session in the GNOME top bar: it works while the agent works, waves when it needs you, and celebrates when it is done. Hover a character for its context and usage limits; click it to jump straight into that session.",
    tech: ["Claude Code", "Agent hooks", "GNOME Shell", "JavaScript", "Python"],
    steps: [
      "A Claude Code session starts",
      "Hooks write each session's state",
      "Each buddy shows working, needs you, done or error",
      "Hover for context and limits, click to jump in",
    ],
    dom: [0, 1],
    note: "GitHub release coming soon.",
    icon: "buddy",
  },
  {
    id: "finance-assistant",
    short: "Finance assistant",
    name: "Personal finance assistant",
    ctx: "Personal project · November 2026",
    line: "An agent on Telegram that reviews my accounts and reports on a schedule",
    desc: 'I wanted to ask "how are my accounts doing?" and get a straight answer. This private Telegram agent reads my bank balances through open banking and my crypto balances on an exchange, sums up where things stand, and runs scheduled tasks such as a Monday review with market news. It can only read: my MCP server has no tool to place an order or move money, every scheduled task needs a tap to confirm, and stored history is encrypted. If a bank doesn\'t answer, it says so instead of guessing.',
    tech: ["Python", "Codex", "MCP", "Telegram Bot API", "SQLite"],
    steps: [
      "Ask a question in a private Telegram chat",
      "The agent calls read-only tools through MCP",
      "Scheduled tasks wait for a tap to confirm",
      "The review arrives on its own",
    ],
    dom: [0],
    note: "Private: it runs on my own machine, for my own accounts. The demo uses sample amounts.",
    icon: "wallet",
  },
  {
    id: "renoscope",
    short: "RenoScope",
    name: "RenoScope",
    ctx: "CPE Lyon datathon, team of four · November 2026",
    line: "Where to buy an apartment to renovate in France",
    desc: "A datathon app to explore the French towns where buying an apartment to renovate makes sense, then examine a project at a precise address. I built the data-cleaning layer for property sales, towns, amenities, stations and risk data in a bronze, silver and gold pipeline, and set up the frontend with charts and an interactive map of France.",
    tech: [
      "Python",
      "Spark",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "MapLibre",
    ],
    steps: [
      "Collect public sources as they are",
      "Clean them into Parquet with Spark",
      "Aggregate indicators per town",
      "Explore towns on a map, then inspect an address",
    ],
    dom: [1],
    icon: "house",
  },
  {
    id: "rl-trading",
    short: "RL trading",
    name: "Why don't RL trading agents work?",
    ctx: "Personal research project · ongoing",
    line: "I was told they don't, so I built one to find out",
    desc: "I'd always been told that reinforcement-learning agents don't work for trading, but nobody could tell me why, so I built one to find out. Learning from scratch failed: the agents learned a constant long or short bias, not timing. What worked was letting a PPO agent adjust a rule-based book instead of replacing it: a team of 8 models reached a Sharpe ratio of 1.55 on 2022–26 data, against 0.75 for the rules alone. Many variants were compared on that same period, so real results are probably lower; a demo account (never real money) is the honest check. Intraday on 34 markets, simple rules win up to 78% of weeks before costs, and every one loses after the spread.",
    tech: [
      "Python",
      "PyTorch",
      "Stable-Baselines3",
      "Polars",
      "LightGBM",
      "MetaTrader 5",
    ],
    steps: [
      "A rule book sets a position in each market",
      "A PPO agent adjusts it, penalised for drifting away",
      "The 8-model team against the rules, 2022–26",
      "Intraday, the edge is real but the spread eats it",
    ],
    dom: [0],
    note: "Ongoing research. The code is private for now.",
    icon: "candles",
    result: {
      title: "Sharpe ratio, 2022–26",
      max: 2.5,
      rows: [
        {
          label: "Rule book alone",
          value: 0.75,
          text: "0.75",
        },
        {
          label: "8-model PPO team",
          value: 1.55,
          text: "1.55",
        },
      ],
      caveat:
        "Many variants were compared on this same period, so real results are probably lower. Tested on a demo account only, never real money.",
    },
  },
  {
    id: "rl-cyclist",
    short: "RL pacing",
    name: "Pacing a cyclist with RL",
    ctx: "CPE Lyon · December 2026",
    line: "An agent that learns when to push and when to save energy",
    desc: "A solo time trial is a pacing problem: go too hard and you blow up, too easy and you waste time. I built the cycling simulator from scratch (hills, wind, a draining energy reserve) as a Gymnasium environment, then trained DQN and PPO agents with Stable-Baselines3 to pick one of 7 power levels every 10 metres. A 20-run WandB sweep found PPO settings that finish 6.1% faster than constant pacing on 50 unseen courses.",
    tech: ["Python", "PyTorch", "Gymnasium", "Stable-Baselines3", "WandB"],
    steps: [
      "The simulator builds a course with hills and wind",
      "Every 10 m the agent picks one of 7 power levels",
      "Its energy reserve drains and recovers",
      "Its time is compared with constant pacing",
    ],
    dom: [0],
    icon: "bike",
    result: {
      title: "Finishing time saved vs constant pacing",
      max: 10,
      rows: [
        {
          label: "Constant pacing",
          value: 0,
          text: "0%",
        },
        {
          label: "Best PPO agent",
          value: 6.1,
          text: "6.1% faster",
        },
      ],
      caveat:
        "Best of a 20-run sweep on 50 unseen courses; the sweep's average was about 0%, so the gain depends on getting the settings right.",
    },
  },
  {
    id: "mbse",
    short: "Modeling tools",
    name: "Systems modeling tools",
    ctx: "Siemens Industry Software · work-study since 2024",
    line: "Model-based systems engineering at Siemens",
    desc: "Engineers at large industrial companies design complex systems as models instead of documents. As a work-study software engineer on Siemens' Model-Based Systems Engineering (MBSE) tools, I extend their modeling capabilities around SysML v2 in C++ and Python, and improve how they integrate with the rest of the engineering toolchain.",
    tech: ["C++", "Python", "SysML v2", "Qt", "React"],
    steps: [
      "Requirements are captured in the model",
      "SysML v2 blocks describe the system",
      "Ports and connections link the parts",
      "The model syncs with engineering tools",
    ],
    dom: [3, 1],
    icon: "blocks",
  },
  {
    id: "state-machine",
    short: "State machine sim",
    name: "Live state machine simulator",
    ctx: "Siemens Industry Software · work-study since 2024",
    line: "Run a state machine and watch the diagram react",
    desc: "Engineers model behaviour as state machines but cannot easily see them run. I built a simulator in Python on top of an internal C++ engine that executes complex transitions, and completed the workflow so each state change animates the diagram live in Simcenter Studio.",
    tech: ["Python", "C++", "React", "WebSockets", "Simcenter Studio"],
    steps: [
      "Python drives the simulation",
      "The C++ engine computes each transition",
      "WebSockets stream the state live",
      "The diagram animates in Simcenter Studio",
    ],
    dom: [3, 0],
    icon: "states",
  },
  {
    id: "scalpaca",
    short: "Scalpaca",
    name: "Scalpaca",
    ctx: "Personal project · September 2026",
    line: "A workspace that tests trading rules before anyone believes them",
    desc: "A local trading workspace for testing explicit rules against real broker candles. Pick a strategy, set the costs, run it on a frozen snapshot, then open any trade on the chart to see why it happened. The last 20% of the data stays locked so I can't tune against it. In the demo, a trend-following rule on gold loses 4.96 times its risk over 42 trades, and the app says so. That is the point: it is built to kill bad ideas early.",
    tech: [
      "TypeScript",
      "React",
      "FastAPI",
      "Python",
      "Lightweight Charts",
      "MetaTrader 5",
      "Docker",
      "SQLite",
    ],
    steps: [
      "Broker candles are frozen into a snapshot",
      "The rule replays bar by bar, costs included",
      "Results come with their uncertainty",
      "Any trade opens on the chart",
    ],
    dom: [1],
    note: "Everything is simulated. The app never sends an order.",
    icon: "flask",
  },
  {
    id: "devsecops",
    short: "Firefighter ops",
    name: "Secure delivery for a firefighter ops app",
    ctx: "CPE Lyon · team project",
    line: "CI/CD, containers and single sign-on on a private cloud",
    desc: "A full-stack web app for managing firefighter operations, where I owned delivery and security. I built the GitLab CI/CD pipelines, containerised the services with Docker and deployed them to a private Google Cloud environment, with isolated environments, managed secrets and single sign-on through Keycloak. I also shipped several application features.",
    tech: [
      "GitLab CI/CD",
      "Docker",
      "Keycloak",
      "Google Cloud",
      "React",
      "Python",
      "C++",
      "Kotlin",
      "PostgreSQL",
    ],
    steps: [
      "Code is pushed to GitLab",
      "GitLab CI builds Docker images",
      "Security checks and secrets handling",
      "Deployed to a private Google Cloud",
      "Keycloak handles login and roles",
    ],
    dom: [2, 1],
    icon: "shield",
  },
  {
    id: "nutrition-app",
    short: "Fitness coach",
    name: "Fitness & nutrition coach",
    ctx: "CPE Lyon · project",
    line: "Personal workouts and generated meal plans",
    desc: "A Flutter app that builds personalised workout routines and nutrition plans. Firebase handles accounts and progress tracking, and a Python script generates each user's meal plan from their data.",
    tech: ["Flutter", "Firebase", "Dart", "Python"],
    steps: [
      "Users set goals in the Flutter app",
      "Firebase stores profiles and progress",
      "A Python script generates the meal plan",
      "Workouts and meals update in the app",
    ],
    dom: [4, 1],
    icon: "phone",
  },
  {
    id: "rescue-robot",
    short: "Rescue robot",
    name: "Autonomous rescue robot",
    ctx: "CPE Lyon · project",
    line: "First prototype of a rescue robot",
    desc: "The first prototype of an autonomous rescue robot: I assembled an mBot Ranger and programmed it in C on Arduino.",
    tech: ["C", "Arduino"],
    steps: [
      "Assemble the mBot Ranger",
      "The ultrasonic sensor scans ahead",
      "Turn away from obstacles",
      "Reach the target",
    ],
    dom: [4],
    icon: "robot",
  },
];

export const STACK: { name: string; tools: string[] }[] = [
  {
    name: "AI & agents",
    tools: [
      "Claude Code",
      "Agent hooks",
      "MCP",
      "Codex",
      "PyTorch",
      "Gymnasium",
      "Stable-Baselines3",
      "WandB",
      "LightGBM",
    ],
  },
  {
    name: "Frontend & apps",
    tools: [
      "React",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "Flutter",
      "Dart",
      "Qt",
      "GNOME Shell",
      "MapLibre",
      "Lightweight Charts",
    ],
  },
  {
    name: "Backend & languages",
    tools: [
      "Python",
      "C++",
      "C",
      "Java",
      "Kotlin",
      "PHP",
      "Node.js",
      "FastAPI",
      "WebSockets",
      "Telegram Bot API",
      "MetaTrader 5",
    ],
  },
  {
    name: "DevSecOps & cloud",
    tools: [
      "GitLab CI/CD",
      "Docker",
      "Keycloak",
      "Kubernetes",
      "Terraform",
      "Ansible",
      "Jenkins",
      "AWS",
      "Google Cloud",
      "Git",
      "Jira",
    ],
  },
  {
    name: "Data",
    tools: ["Spark", "Polars", "PostgreSQL", "SQLite", "SQL", "Firebase"],
  },
  {
    name: "Systems & embedded",
    tools: ["SysML v2", "MBSE tools", "Simcenter Studio", "Arduino"],
  },
];

export const PERSON = {
  name: "Sami Askri",
  role: "Software & AI engineer",
  school: "CPE Lyon",
  employer: "Siemens Industry Software",
  email: "sami.askri88@gmail.com",
  github: "https://github.com/Sami-Askri",
  linkedin: "https://www.linkedin.com/in/sami-askri-a90a5326b",
  site: "https://samiaskri.com",
} as const;

export const projectById = (id: string) => PROJECTS.find((p) => p.id === id);
