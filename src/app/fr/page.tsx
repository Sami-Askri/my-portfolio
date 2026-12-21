import type { Metadata } from "next";
import HomePage from "@/components/HomePage";

const description =
  "Sami Askri, ingénieur logiciel et IA : élève ingénieur à CPE Lyon et ingénieur logiciel en alternance chez Siemens Industry Software. Agents IA, apprentissage par renforcement, full-stack et DevSecOps.";

export const metadata: Metadata = {
  title: { absolute: "Sami Askri · Ingénieur logiciel et IA" },
  description,
  alternates: { canonical: "/fr", languages: { en: "/", fr: "/fr" } },
  openGraph: {
    title: "Sami Askri · Ingénieur logiciel et IA",
    description,
    url: "/fr",
    locale: "fr_FR",
  },
};

export default function HomeFr() {
  return (
    <div lang="fr">
      <HomePage locale="fr" />
    </div>
  );
}
