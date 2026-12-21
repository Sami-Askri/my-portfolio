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
  const p = getProject("en", (await params).id);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.line}. ${p.desc.split(". ")[0]}.`,
    alternates: {
      canonical: `/projects/${p.id}`,
      languages: { en: `/projects/${p.id}`, fr: `/fr/projects/${p.id}` },
    },
    openGraph: { title: p.name, description: p.line, url: `/projects/${p.id}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const p = getProject("en", (await params).id);
  if (!p) notFound();
  return <ProjectView p={p} locale="en" />;
}
