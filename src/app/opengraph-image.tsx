import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "Sami Askri, software and AI engineer";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    kicker: "Sami Askri · Software & AI engineer",
    title: "I build AI agents and the systems they run on.",
    sub: "CPE Lyon · Siemens Industry Software",
  });
}
