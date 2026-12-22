import type { MetadataRoute } from "next";
import { PERSON, PROJECTS } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({
    url: `${PERSON.site}${path}`,
    changeFrequency: "monthly" as const,
    priority,
  });
  return [
    page("", 1),
    page("/fr", 0.9),
    page("/lab", 0.6),
    ...PROJECTS.flatMap((p) => [
      page(`/projects/${p.id}`, 0.7),
      page(`/fr/projects/${p.id}`, 0.6),
    ]),
  ];
}
