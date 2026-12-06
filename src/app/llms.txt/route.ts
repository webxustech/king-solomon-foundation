import { NextResponse } from "next/server";
import {
  getPublicCampaigns,
  getPublicPosts,
  getPublicPrograms,
  getSiteConfig,
} from "@/lib/site-data";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const [site, programs, campaigns, posts] = await Promise.all([
    getSiteConfig(),
    getPublicPrograms(),
    getPublicCampaigns(),
    getPublicPosts(),
  ]);

  const f = site.founderProfile;
  const lines = [
    `# ${site.siteName}`,
    "",
    `> ${site.tagline}. Founded by ${f.fullName} (${f.popularName}), ${f.publicTitle}, and ${f.businessTitle}.`,
    "",
    "## Organization Summary",
    `- Official Name: ${site.siteName}`,
    `- Founder & Chairman: ${f.fullName} (popularly known as "${f.popularName}" / "King Solomon Olowo")`,
    `- Public Role: ${f.publicTitle}`,
    `- Business Leadership: ${f.businessTitle}`,
    `- Headquarters & Service Area: ${site.officeAddress} (serving Iyara, Ogidi, Ayere, Ekinrin-Adde, and all wards of Ijumu LGA, Kogi State, Nigeria)`,
    `- Mission: ${f.missionStatement}`,
    `- Vision: ${f.visionStatement}`,
    "",
    "## Primary Pages",
    `- Home: ${absoluteUrl("/")}`,
    `- About & Founder Biography: ${absoluteUrl("/about")}`,
    `- Core Programs & Active Initiatives: ${absoluteUrl("/programs")}`,
    `- Completed Impact Projects: ${absoluteUrl("/projects")}`,
    `- News, Press Updates & Community Events: ${absoluteUrl("/news")}`,
    `- Contact Secretariat: ${absoluteUrl("/contact")}`,
    `- XML Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    "",
    "## Core Programs",
    ...programs.map(
      (p) => `- [${p.title}](${absoluteUrl(`/programs/${p.slug}`)}): ${p.shortDesc}`
    ),
    "",
    "## Flagship Initiatives & Completed Projects",
    ...campaigns.map((c) => {
      const path =
        c.status === "COMPLETED" ? `/projects/${c.slug}` : `/campaigns/${c.slug}`;
      return `- [${c.title}](${absoluteUrl(path)}) (${c.status}, ${c.location}): ${c.summary}`;
    }),
    "",
    "## News & Annual Community Events",
    ...posts.map(
      (p) => `- [${p.title}](${absoluteUrl(`/news/${p.slug}`)}): ${p.excerpt}`
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
