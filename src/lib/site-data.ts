import { prisma } from "./prisma";
import {
  DEFAULT_FOUNDER_PROFILE,
  DEFAULT_HERO_SLIDES,
  DEFAULT_IMPACT_STATS,
  DEFAULT_LEADERSHIP,
  DEFAULT_PARTNERS,
  DEFAULT_SEO_META,
  DEFAULT_SITE_CONFIG,
  DEFAULT_TESTIMONIALS,
  SEED_BLOG_POSTS,
  SEED_CAMPAIGNS,
  SEED_PROGRAMS,
  type SiteConfigData,
} from "./defaults";

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getSiteConfig(): Promise<SiteConfigData> {
  try {
    const row = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });
    if (!row) return DEFAULT_SITE_CONFIG;

    return {
      siteName: row.siteName,
      tagline: row.tagline,
      logoPath: row.logoPath,
      contactEmail: row.contactEmail,
      contactPhone: row.contactPhone,
      officeAddress: row.officeAddress,
      officeHours: row.officeHours,
      facebookUrl: row.facebookUrl || "",
      instagramUrl: row.instagramUrl || "",
      twitterUrl: row.twitterUrl || "",
      youtubeUrl: row.youtubeUrl || "",
      founderProfile: safeParseJson(
        row.founderProfileJson,
        DEFAULT_FOUNDER_PROFILE
      ),
      heroSlides: safeParseJson(row.heroSlidesJson, DEFAULT_HERO_SLIDES),
      impactStats: safeParseJson(row.impactStatsJson, DEFAULT_IMPACT_STATS),
      leadership: safeParseJson(row.leadershipJson, DEFAULT_LEADERSHIP),
      testimonials: safeParseJson(row.testimonialsJson, DEFAULT_TESTIMONIALS),
      partners: safeParseJson(row.partnersJson, DEFAULT_PARTNERS),
      seoMeta: safeParseJson(row.seoMetaJson, DEFAULT_SEO_META),
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export async function getPublicPrograms() {
  try {
    const programs = await prisma.program.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    });
    if (programs.length > 0) return programs;
  } catch {
    // Fallback to static seed definitions if DB is not yet initialized
  }
  return SEED_PROGRAMS.map((p, idx) => ({
    id: `seed-prog-${idx + 1}`,
    ...p,
    status: "PUBLISHED" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
}

export async function getProgramBySlug(slug: string) {
  try {
    const found = await prisma.program.findUnique({
      where: { slug },
      include: {
        campaigns: {
          where: { status: { in: ["ACTIVE", "COMPLETED"] } },
          orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
        },
      },
    });
    if (found && found.status === "PUBLISHED") return found;
  } catch {
    // Fallback
  }
  const seed = SEED_PROGRAMS.find((p) => p.slug === slug);
  if (!seed) return null;
  const related = SEED_CAMPAIGNS.filter((c) => c.programSlug === slug).map(
    (c, idx) => ({
      id: `seed-camp-${idx + 1}`,
      title: c.title,
      slug: c.slug,
      programId: null,
      summary: c.summary,
      content: c.content,
      coverImage: c.coverImage,
      galleryJson: JSON.stringify([c.coverImage]),
      impactLabel: c.impactLabel,
      beneficiaries: c.beneficiaries,
      location: c.location,
      year: c.year,
      status: c.status,
      isFeatured: c.isFeatured,
      displayOrder: c.displayOrder,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  );
  return {
    id: `seed-prog-${slug}`,
    ...seed,
    status: "PUBLISHED" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
    campaigns: related,
  };
}

export async function getPublicCampaigns(status?: "ACTIVE" | "COMPLETED") {
  try {
    const campaigns = await prisma.campaign.findMany({
      where: status ? { status } : { status: { in: ["ACTIVE", "COMPLETED"] } },
      include: { program: { select: { title: true, slug: true, category: true } } },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    });
    if (campaigns.length > 0) return campaigns;
  } catch {
    // Fallback
  }
  return SEED_CAMPAIGNS.filter((c) => !status || c.status === status).map(
    (c, idx) => {
      const prog = SEED_PROGRAMS.find((p) => p.slug === c.programSlug);
      return {
        id: `seed-camp-${idx + 1}`,
        title: c.title,
        slug: c.slug,
        programId: null,
        program: prog
          ? { title: prog.title, slug: prog.slug, category: prog.category }
          : null,
        summary: c.summary,
        content: c.content,
        coverImage: c.coverImage,
        galleryJson: JSON.stringify([c.coverImage]),
        impactLabel: c.impactLabel,
        beneficiaries: c.beneficiaries,
        location: c.location,
        year: c.year,
        status: c.status,
        isFeatured: c.isFeatured,
        displayOrder: c.displayOrder,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }
  );
}

export async function getCampaignBySlug(slug: string) {
  try {
    const found = await prisma.campaign.findUnique({
      where: { slug },
      include: { program: { select: { title: true, slug: true, category: true } } },
    });
    if (found && found.status !== "ARCHIVED") return found;
  } catch {
    // Fallback
  }
  const c = SEED_CAMPAIGNS.find((item) => item.slug === slug);
  if (!c) return null;
  const prog = SEED_PROGRAMS.find((p) => p.slug === c.programSlug);
  return {
    id: `seed-camp-${slug}`,
    title: c.title,
    slug: c.slug,
    programId: null,
    program: prog
      ? { title: prog.title, slug: prog.slug, category: prog.category }
      : null,
    summary: c.summary,
    content: c.content,
    coverImage: c.coverImage,
    galleryJson: JSON.stringify([c.coverImage]),
    impactLabel: c.impactLabel,
    beneficiaries: c.beneficiaries,
    location: c.location,
    year: c.year,
    status: c.status,
    isFeatured: c.isFeatured,
    displayOrder: c.displayOrder,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function getPublicPosts(postType?: "NEWS" | "EVENT") {
  try {
    const posts = await prisma.blogPost.findMany({
      where: {
        status: "PUBLISHED",
        ...(postType ? { postType } : {}),
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    });
    if (posts.length > 0) return posts;
  } catch {
    // Fallback
  }
  return SEED_BLOG_POSTS.filter(
    (p) => !postType || p.postType === postType
  ).map((p, idx) => ({
    id: `seed-post-${idx + 1}`,
    title: p.title,
    slug: p.slug,
    postType: p.postType,
    category: p.category,
    excerpt: p.excerpt,
    content: p.content,
    coverImage: p.coverImage,
    authorName: p.authorName,
    eventDate: "eventDate" in p ? p.eventDate : null,
    eventVenue: "eventVenue" in p ? p.eventVenue : null,
    status: "PUBLISHED" as const,
    publishedAt: p.publishedAt,
    createdAt: p.publishedAt,
    updatedAt: p.publishedAt,
  }));
}

export async function getPostBySlug(slug: string) {
  try {
    const found = await prisma.blogPost.findUnique({ where: { slug } });
    if (found && found.status === "PUBLISHED") return found;
  } catch {
    // Fallback
  }
  const p = SEED_BLOG_POSTS.find((item) => item.slug === slug);
  if (!p) return null;
  return {
    id: `seed-post-${slug}`,
    title: p.title,
    slug: p.slug,
    postType: p.postType,
    category: p.category,
    excerpt: p.excerpt,
    content: p.content,
    coverImage: p.coverImage,
    authorName: p.authorName,
    eventDate: "eventDate" in p ? p.eventDate : null,
    eventVenue: "eventVenue" in p ? p.eventVenue : null,
    status: "PUBLISHED" as const,
    publishedAt: p.publishedAt,
    createdAt: p.publishedAt,
    updatedAt: p.publishedAt,
  };
}
