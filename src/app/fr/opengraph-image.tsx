import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "Sami Askri, ingénieur logiciel et IA";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    kicker: "Sami Askri · Ingénieur logiciel et IA",
    title: "Je construis des agents IA et les systèmes qui les font tourner.",
    sub: "CPE Lyon · Siemens Industry Software",
  });
}
