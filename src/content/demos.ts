// Short videos of the projects, made with the scripts in ../demos.
// A project without an entry here simply has no demo button.
import type { Locale } from "./i18n";

type Two = Record<Locale, string>;
export type Demo = {
  /** File name in public/demos, without extension. */
  file: Two;
  note: Two;
  /** Start time in seconds, and what happens from there. */
  chapters: { at: number; label: Two }[];
};

const same = (f: string): Two => ({ en: f, fr: f });

export const DEMOS: Record<string, Demo> = {
  "agent-buddy": {
    file: { en: "agent-buddy-en", fr: "agent-buddy-fr" },
    note: {
      en: "A short 3D intro, then the real extension running on GNOME, with sample sessions.",
      fr: "Une courte intro 3D, puis la vraie extension sur GNOME, avec des sessions d'exemple.",
    },
    chapters: [
      { at: 0, label: { en: "The idea", fr: "L'idée" } },
      { at: 12, label: { en: "On GNOME", fr: "Sur GNOME" } },
      { at: 15, label: { en: "Hover for details", fr: "Survoler" } },
      { at: 20, label: { en: "One needs you", fr: "Besoin de vous" } },
      { at: 26.8, label: { en: "An error", fr: "Une erreur" } },
      { at: 30.6, label: { en: "Done", fr: "Terminé" } },
    ],
  },
  "finance-assistant": {
    file: { en: "assistant-en", fr: "assistant-fr" },
    note: {
      en: "A replay of how it works, with sample amounts. My real accounts stay private.",
      fr: "Une reconstitution de son fonctionnement, avec des montants d'exemple. Mes vrais comptes restent privés.",
    },
    chapters: [
      { at: 0, label: { en: "Ask", fr: "Demander" } },
      { at: 7.1, label: { en: "Schedule a review", fr: "Planifier un bilan" } },
      { at: 16, label: { en: "It arrives", fr: "Il arrive" } },
      { at: 23.5, label: { en: "What it won't do", fr: "Ce qu'il refuse" } },
    ],
  },
  renoscope: {
    file: same("renoscope"),
    note: {
      en: "The real app, on public French data. Its interface is in French.",
      fr: "La vraie application, sur des données publiques.",
    },
    chapters: [
      { at: 0, label: { en: "Set a budget", fr: "Fixer un budget" } },
      { at: 6.5, label: { en: "See the towns", fr: "Voir les communes" } },
      { at: 11.3, label: { en: "Open one", fr: "En ouvrir une" } },
      { at: 24.2, label: { en: "Compare three", fr: "En comparer trois" } },
      { at: 27.1, label: { en: "What the data says", fr: "Les constats" } },
    ],
  },
  "rl-cyclist": {
    file: same("rl-cyclist"),
    note: {
      en: "The project's own dashboard, replaying a real test course. Its interface is in French.",
      fr: "Le tableau de bord du projet, qui rejoue un vrai parcours de test.",
    },
    chapters: [
      { at: 0, label: { en: "The score", fr: "Le score" } },
      {
        at: 3.6,
        label: { en: "Agent vs steady pace", fr: "Agent contre allure fixe" },
      },
      { at: 14.5, label: { en: "By terrain", fr: "Par terrain" } },
      { at: 18.3, label: { en: "The settings", fr: "Les réglages" } },
      { at: 22.1, label: { en: "Training", fr: "L'entraînement" } },
    ],
  },
  scalpaca: {
    file: same("scalpaca"),
    note: {
      en: "The real app, running a test on past gold prices. All trades are simulated.",
      fr: "La vraie application, sur des prix passés de l'or. Tous les trades sont simulés.",
    },
    chapters: [
      { at: 0, label: { en: "Pick the rules", fr: "Choisir les règles" } },
      { at: 4.8, label: { en: "Read the result", fr: "Lire le résultat" } },
      { at: 10.4, label: { en: "Inspect a trade", fr: "Examiner un trade" } },
    ],
  },
};
