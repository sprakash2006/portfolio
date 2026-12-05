import type { MetadataRoute } from "next";
import { certifications, profile, projects } from "@/data/portfolio";

// sitemap.xml for search engines (the human-readable /sitemap page is separate)
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${profile.site}${path}`;
  return [
    { url: url("/"), changeFrequency: "monthly", priority: 1 },
    { url: url("/cv"), changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((p) => ({ url: url(`/projects/${p.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...certifications.map((c) => ({ url: url(`/certificates/${c.slug}`), changeFrequency: "yearly" as const, priority: 0.4 })),
  ];
}
