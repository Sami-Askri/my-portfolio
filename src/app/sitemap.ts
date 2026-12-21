import type { MetadataRoute } from "next";
import { PERSON, PROJECTS } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: PERSON.site, changeFrequency: "monthly", priority: 1 },
    ...PROJECTS.map((p) => ({
      url: `${PERSON.site}/projects/${p.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
