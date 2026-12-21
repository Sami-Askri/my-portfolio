import { getProject } from "@/content/i18n";
import { PROJECTS } from "@/content/site";
import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "Projet de Sami Askri";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const p = getProject("fr", (await params).id);
  return ogCard({
    kicker: p ? p.ctx : "Sami Askri",
    title: p ? p.name : "Sami Askri",
    sub: p ? `${p.line}.` : "Ingénieur logiciel et IA",
  });
}
