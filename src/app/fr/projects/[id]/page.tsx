import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectView from "@/components/ProjectView";
import { getProject } from "@/content/i18n";
import { PROJECTS } from "@/content/site";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject("fr", (await params).id);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.line}. ${p.desc.split(". ")[0]}.`,
    alternates: {
      canonical: `/fr/projects/${p.id}`,
      languages: { en: `/projects/${p.id}`, fr: `/fr/projects/${p.id}` },
    },
    openGraph: {
      title: p.name,
      description: p.line,
      url: `/fr/projects/${p.id}`,
      locale: "fr_FR",
    },
  };
}

export default async function ProjectPageFr({ params }: Props) {
  const p = getProject("fr", (await params).id);
  if (!p) notFound();
  return (
    <div lang="fr">
      <ProjectView p={p} locale="fr" />
    </div>
  );
}
