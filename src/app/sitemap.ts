import type { MetadataRoute } from "next";
import {
  getPublicCampaigns,
  getPublicPosts,
  getPublicPrograms,
} from "@/lib/site-data";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [programs, campaigns, posts] = await Promise.all([
    getPublicPrograms(),
    getPublicCampaigns(),
    getPublicPosts(),
  ]);

  const latestUpdate = [
    ...programs.map((p) => new Date(p.updatedAt)),
    ...campaigns.map((c) => new Date(c.updatedAt)),
    ...posts.map((p) => new Date(p.updatedAt)),
  ].sort((a, b) => b.getTime() - a.getTime())[0] || new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: latestUpdate },
    { url: absoluteUrl("/about"), lastModified: latestUpdate },
    { url: absoluteUrl("/programs"), lastModified: latestUpdate },
    { url: absoluteUrl("/projects"), lastModified: latestUpdate },
    { url: absoluteUrl("/news"), lastModified: latestUpdate },
    { url: absoluteUrl("/contact"), lastModified: latestUpdate },
  ];

  const programEntries: MetadataRoute.Sitemap = programs.map((p) => ({
    url: absoluteUrl(`/programs/${p.slug}`),
    lastModified: new Date(p.updatedAt),
  }));

  const campaignEntries: MetadataRoute.Sitemap = campaigns
    .filter((c) => c.status === "ACTIVE")
    .map((c) => ({
      url: absoluteUrl(`/campaigns/${c.slug}`),
      lastModified: new Date(c.updatedAt),
    }));

  const projectEntries: MetadataRoute.Sitemap = campaigns
    .filter((c) => c.status === "COMPLETED")
    .map((c) => ({
      url: absoluteUrl(`/projects/${c.slug}`),
      lastModified: new Date(c.updatedAt),
    }));

  const postEntries: MetadataRoute.Sitemap = posts.map((p) => ({
    url: absoluteUrl(`/news/${p.slug}`),
    lastModified: new Date(p.updatedAt),
  }));

  return [
    ...staticPages,
    ...programEntries,
    ...campaignEntries,
    ...projectEntries,
    ...postEntries,
  ];
}
