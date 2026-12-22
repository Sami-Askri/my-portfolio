// Every 3D scene in src/lab, without loading Three.js: name, backdrop, module.
// The posters in public/scenes are one still per scene, shown until it runs live.

export type SceneMeta = {
  name: string;
  kind: string;
  bg: string;
  mod: string;
  line: string;
};

export const SCENES = {
  "desk-agent": {
    name: "Night shift",
    kind: "Agent robots",
    bg: "#0a0a0a",
    mod: "robots",
    line: "A coding agent at its desk. It types, runs the tests, sees one fail, fixes it, and gets to green.",
  },
  "tool-caller": {
    name: "Tool caller",
    kind: "Agent robots",
    bg: "#0a0a0a",
    mod: "robots",
    line: "An agent choosing its next tool. Search, code, database, mail: it reaches for one, uses it, and puts it back.",
  },
  orchestrator: {
    name: "The orchestrator",
    kind: "Agent robots",
    bg: "#0a0a0a",
    mod: "robots",
    line: "One lead agent, four workers. It splits the job, hands out the parts, and stacks up what comes back.",
  },
  guardrail: {
    name: "The guardrail",
    kind: "Agent robots",
    bg: "#0a0a0a",
    mod: "robots",
    line: "Every action gets checked before it goes out. Safe ones pass; the risky one is stopped and sent back.",
  },
  "glass-layers": {
    name: "Glass layers",
    kind: "Neural networks",
    bg: "#0a0a0a",
    mod: "nets",
    line: "A feed-forward network. The signal goes forward in cobalt, then the error comes back in red and nudges the weights.",
  },
  convolution: {
    name: "Convolution city",
    kind: "Neural networks",
    bg: "#0a0a0a",
    mod: "nets",
    line: "A 3×3 window slides over a drawing and builds feature maps. The filters and the arithmetic are real, and height is activation.",
  },
  attention: {
    name: "Attention loom",
    kind: "Neural networks",
    bg: "#0a0a0a",
    mod: "nets",
    line: "A transformer reading a sentence. Each word looks back at the others, and thicker threads mean more attention. The weights are illustrative.",
  },
  "living-neurons": {
    name: "Living neurons",
    kind: "Neural networks",
    bg: "#0a0a0a",
    mod: "nets",
    line: "Closer to biology. Each cell charges up, fires, and sends a spike down its axon. This is a live simulation, so it never repeats.",
  },
  transformer: {
    name: "Transformer tower",
    kind: "Neural networks",
    bg: "#0a0a0a",
    mod: "nets2",
    line: "A transformer block by block. Tokens rise through attention and feed-forward layers, and the side rails carry the shortcut.",
  },
  autoencoder: {
    name: "The squeeze",
    kind: "Neural networks",
    bg: "#0a0a0a",
    mod: "nets2",
    line: "An autoencoder. A shape is squeezed down to a few numbers, then rebuilt on the other side, slightly softer.",
  },
  embeddings: {
    name: "Nearby words",
    kind: "Neural networks",
    bg: "#0a0a0a",
    mod: "nets2",
    line: "An embedding space, simplified to three dimensions. Similar words sit close together, and a query finds its neighbours.",
  },
  "decision-forest": {
    name: "Decision forest",
    kind: "Neural networks",
    bg: "#0a0a0a",
    mod: "last",
    line: "A random forest, planted. A question runs down every tree, each one votes, and the majority wins.",
  },
  "p-agent-buddy": {
    name: "Agent Buddy",
    kind: "Portfolio projects",
    bg: "#0a0a0a",
    mod: "projects",
    line: "Little companions sitting on the desktop bar, one per coding session. Colour says working, needs you, or done.",
  },
  "p-rl-cyclist": {
    name: "RL Cyclist",
    kind: "Portfolio projects",
    bg: "#0a0a0a",
    mod: "projects",
    line: "A learned pacing policy riding a hilly time trial. The bars show effort: spend on the climbs, recover on the descents.",
  },
  "p-devsecops": {
    name: "Secure delivery",
    kind: "Portfolio projects",
    bg: "#0a0a0a",
    mod: "projects",
    line: "Code to cloud for a firefighter operations app: build, scan, deploy, and a locked door at the end.",
  },
  "p-rl-trading": {
    name: "Why RL traders fail",
    kind: "Portfolio projects",
    bg: "#0a0a0a",
    mod: "projects",
    line: "An agent riding a price line and trading at every wiggle. Each trade drops a coin: that is the spread, eating the profit. Prices are made up.",
  },
  "p-renoscope": {
    name: "RenoScope",
    kind: "Portfolio projects",
    bg: "#0a0a0a",
    mod: "projects",
    line: "Where to buy and renovate in France. Public data piles up into a hex map, and the best spots rise.",
  },
  "p-mbse": {
    name: "Modeling tools",
    kind: "Portfolio projects",
    bg: "#0a0a0a",
    mod: "projects",
    line: "Model-based systems engineering: a car comes apart into connected blocks, then goes back together.",
  },
  "p-state-machine": {
    name: "State machine",
    kind: "Portfolio projects",
    bg: "#0a0a0a",
    mod: "projects",
    line: "A state machine you can watch. The robot hops from Idle to Running to Paused, and sometimes to Error.",
  },
  "p-nutrition": {
    name: "Fitness coach",
    kind: "Portfolio projects",
    bg: "#0a0a0a",
    mod: "projects",
    line: "Personal workouts and meal plans. The coach lifts, the phone counts, and the week fills with real food.",
  },
  "p-rescue-robot": {
    name: "Rescue robot",
    kind: "Portfolio projects",
    bg: "#0a0a0a",
    mod: "projects",
    line: "A small rover sweeping its sensor through rubble, picking a way around, and finding who it was sent for.",
  },
  "agent-loop": {
    name: "Think, act, observe",
    kind: "Agent concepts",
    bg: "#0a0a0a",
    mod: "concepts",
    line: "The loop behind every agent. Think, act, observe, and go round again until the job is done.",
  },
  "agent-memory": {
    name: "Long-term memory",
    kind: "Agent concepts",
    bg: "#0a0a0a",
    mod: "concepts",
    line: "What an agent keeps between sessions. It files notes in drawers and pulls the right one out later.",
  },
  rag: {
    name: "Look it up first",
    kind: "Agent concepts",
    bg: "#0a0a0a",
    mod: "concepts",
    line: "Retrieval. The question lights up the closest documents, and only those are handed to the model.",
  },
  mcp: {
    name: "One standard port",
    kind: "Agent concepts",
    bg: "#0a0a0a",
    mod: "concepts",
    line: "The idea behind MCP: one standard port, so any agent can use any tool that speaks it.",
  },
  "context-window": {
    name: "The context window",
    kind: "Agent concepts",
    bg: "#0a0a0a",
    mod: "concepts",
    line: "Everything an agent has in mind sits in one jar. When it is nearly full, it gets pressed into a short summary.",
  },
  debate: {
    name: "Second opinion",
    kind: "Agent concepts",
    bg: "#0a0a0a",
    mod: "concepts",
    line: "Two agents argue and a third one judges. The scale tips back and forth until one answer holds.",
  },
  chess: {
    name: "Thinking ahead",
    kind: "Robots with character",
    bg: "#0a0a0a",
    mod: "more",
    line: "Two agents over a chessboard. One plays, the other plans, and the clock swaps sides.",
  },
  "particle-brain": {
    name: "Particle brain",
    kind: "Other styles",
    bg: "#0a0a0a",
    mod: "styles",
    line: "Fourteen thousand points of light folded into a brain, with thoughts travelling along the folds.",
  },
  hologram: {
    name: "Hologram",
    kind: "Other styles",
    bg: "#0a0a0a",
    mod: "styles",
    line: "A robot projected from a base station, drawn in scan lines that catch and flicker.",
  },
  blueprint: {
    name: "Blueprint",
    kind: "Other styles",
    bg: "#0a0a0a",
    mod: "styles",
    line: "The robot as a technical drawing. It comes apart, every part gets its label, then it closes again.",
  },
  "liquid-metal": {
    name: "Liquid metal",
    kind: "Other styles",
    bg: "#0a0a0a",
    mod: "styles",
    line: "Several models melting into one and pulling apart again, in mirror chrome.",
  },
  "flow-field": {
    name: "Flow field",
    kind: "Other styles",
    bg: "#0a0a0a",
    mod: "styles",
    line: "Three hundred ink threads following an invisible current. Quiet enough to sit behind text.",
  },
  "token-galaxy": {
    name: "Token galaxy",
    kind: "Other styles",
    bg: "#0a0a0a",
    mod: "styles",
    line: "A corpus as a galaxy. Twenty thousand tokens spiral in, get read at the centre, and shoot out as answers.",
  },
  "chip-city": {
    name: "Chip city",
    kind: "Machines and places",
    bg: "#0a0a0a",
    mod: "worlds",
    line: "A circuit board seen as a city at night, with data as traffic on the streets.",
  },
  "data-pipeline": {
    name: "The pipeline",
    kind: "Machines and places",
    bg: "#0a0a0a",
    mod: "worlds",
    line: "Raw data goes in at the top, gets sorted, and lands in the right place. A marble run with rules.",
  },
  "server-room": {
    name: "Night watch",
    kind: "Machines and places",
    bg: "#0a0a0a",
    mod: "worlds",
    line: "A monitoring agent on patrol. One rack turns red, it rolls over, and the light goes green again.",
  },
  "builder-crane": {
    name: "Under construction",
    kind: "Machines and places",
    bg: "#0a0a0a",
    mod: "worlds",
    line: "A crew of small agents building an app. The crane drops in one piece at a time, and the page comes together.",
  },
  "gradient-descent": {
    name: "Downhill",
    kind: "More ideas",
    bg: "#0a0a0a",
    mod: "extras",
    line: "Gradient descent as a marble run. Red marbles take plain steps and can stop in a shallow dip; blue ones have momentum and often roll past it.",
  },
  diffusion: {
    name: "From noise",
    kind: "More ideas",
    bg: "#0a0a0a",
    mod: "extras",
    line: "How image models draw. Start with pure noise and remove a little at every step, until a robot is standing there.",
  },
  "learning-maze": {
    name: "Learning the way",
    kind: "More ideas",
    bg: "#0a0a0a",
    mod: "last",
    line: "Real Q-learning on a small grid. Early on the robot wanders, then the floor lights up with what it has learned.",
  },
  "graph-globe": {
    name: "Connected world",
    kind: "Backgrounds",
    bg: "#0a0a0a",
    mod: "nets2",
    line: "A graph wrapped around a sphere, with messages hopping between neighbours. Works well behind a headline.",
  },
  "signal-ribbons": {
    name: "Signal ribbons",
    kind: "Backgrounds",
    bg: "#0a0a0a",
    mod: "nets2",
    line: "Folded paper ribbons rolling like audio. Leaves plenty of quiet space for a title.",
  },
} as const satisfies Record<string, SceneMeta>;

export type SceneId = keyof typeof SCENES;
export const SCENE_IDS = Object.keys(SCENES) as SceneId[];

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** The text colour that reads best on a backdrop. */
export const inkOn = (bg: string) => (lum(bg) > 0.18 ? "#0a0a0a" : "#f4f1ee");

/** Backdrops that fill the frame edge to edge instead of standing on a floor. */
export const FULL_BLEED = new Set<string>([
  "signal-ribbons",
  "flow-field",
  "living-neurons",
  "particle-brain",
]);
