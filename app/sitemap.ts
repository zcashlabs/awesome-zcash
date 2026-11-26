import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { lastChecked, tools } from "@/lib/tools";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, lastModified: lastChecked(), changeFrequency: "weekly", priority: 1 },
    ...tools.map((t) => ({
      url: `${siteUrl}/tools/${t.id}/`,
      lastModified: t.last_checked,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
