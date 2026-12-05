import type { MetadataRoute } from "next";
import { profile } from "@/data/portfolio";

// robots.txt: everything may be crawled; points search engines at the sitemap
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${profile.site}/sitemap.xml`,
  };
}
