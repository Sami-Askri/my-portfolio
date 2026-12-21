import { PROJECTS, projectById } from "@/content/site";
import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "Project by Sami Askri";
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
  const p = projectById((await params).id);
  return ogCard({
    kicker: p ? p.ctx : "Sami Askri",
    title: p ? p.name : "Sami Askri",
    sub: p ? `${p.line}.` : "Software & AI engineer",
  });
}
