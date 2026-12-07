import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";
import { CACHE_TAGS, PUBLIC_REVALIDATE_SECONDS } from "./cache";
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

const STATIC_WEBP_MAP: Record<string, string> = {
  "/images/founder/founder-portrait.png": "/images/founder/founder-portrait.webp",
  "/images/hero/hero-education.jpg": "/images/hero/hero-education.webp",
  "/images/hero/hero-welfare.jpg": "/images/hero/hero-welfare.webp",
  "/images/hero/hero-community.jpg": "/images/hero/hero-community.webp",
  "/images/programs/education-program.jpg":
    "/images/programs/education-program.webp",
  "/images/programs/welfare-program.jpg": "/images/programs/welfare-program.webp",
  "/images/programs/youth-program.jpg": "/images/programs/youth-program.webp",
};

export function optimizeStaticImagePath(
  path: string | null | undefined
): string | null {
  if (!path) return path ?? null;
  return STATIC_WEBP_MAP[path] || path;
}

function optimizeStaticImageUrl(path: string): string {
  return STATIC_WEBP_MAP[path] || path;
}

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getSiteConfigUncached(): Promise<SiteConfigData> {
  try {
    const row = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });
    if (!row) return normalizeSiteConfigImages(DEFAULT_SITE_CONFIG);

    const parsed: SiteConfigData = {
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

    return normalizeSiteConfigImages(parsed);
  } catch {
    return normalizeSiteConfigImages(DEFAULT_SITE_CONFIG);
  }
}

function normalizeSiteConfigImages(config: SiteConfigData): SiteConfigData {
  return {
    ...config,
    logoPath: optimizeStaticImagePath(config.logoPath),
    founderProfile: {
      ...config.founderProfile,
      portraitImage: optimizeStaticImageUrl(config.founderProfile.portraitImage),
    },
    heroSlides: config.heroSlides.map((slide) => ({
      ...slide,
      backgroundImage: optimizeStaticImageUrl(slide.backgroundImage),
    })),
    leadership: config.leadership.map((member) => ({
      ...member,
      image: optimizeStaticImageUrl(member.image),
    })),
    testimonials: config.testimonials.map((t) => ({
      ...t,
      avatar: optimizeStaticImageUrl(t.avatar),
    })),
  };
}

const getCachedSiteConfig = unstable_cache(
  async () => getSiteConfigUncached(),
  ["ksf-site-config"],
  {
    revalidate: PUBLIC_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.site],
  }
);

export const getSiteConfig = cache(async (): Promise<SiteConfigData> => {
  return getCachedSiteConfig();
});

const getCachedPublicPrograms = unstable_cache(
  async () => {
    try {
      const programs = await prisma.program.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      });
      if (programs.length > 0) {
        return programs.map((p) => ({
          ...p,
          coverImage: optimizeStaticImagePath(p.coverImage),
        }));
      }
    } catch {
      // Fallback to static seed definitions if DB is not yet initialized
    }
    return SEED_PROGRAMS.map((p, idx) => ({
      id: `seed-prog-${idx + 1}`,
      ...p,
      coverImage: optimizeStaticImagePath(p.coverImage),
      status: "PUBLISHED" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  },
  ["ksf-public-programs"],
  {
    revalidate: PUBLIC_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.programs],
  }
);

export const getPublicPrograms = cache(async () => {
  return getCachedPublicPrograms();
});

const getCachedProgramBySlug = unstable_cache(
  async (slug: string) => {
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
      if (found && found.status === "PUBLISHED") {
        return {
          ...found,
          coverImage: optimizeStaticImagePath(found.coverImage),
          campaigns: found.campaigns.map((c) => ({
            ...c,
            coverImage: optimizeStaticImagePath(c.coverImage),
          })),
        };
      }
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
        coverImage: optimizeStaticImagePath(c.coverImage),
        galleryJson: JSON.stringify([optimizeStaticImageUrl(c.coverImage)]),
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
      coverImage: optimizeStaticImagePath(seed.coverImage),
      status: "PUBLISHED" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
      campaigns: related,
    };
  },
  ["ksf-program-by-slug"],
  {
    revalidate: PUBLIC_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.programs, CACHE_TAGS.campaigns],
  }
);

export const getProgramBySlug = cache(async (slug: string) => {
  return getCachedProgramBySlug(slug);
});

const getCachedAllPublicCampaigns = unstable_cache(
  async () => {
    try {
      const campaigns = await prisma.campaign.findMany({
        where: { status: { in: ["ACTIVE", "COMPLETED"] } },
        include: {
          program: { select: { title: true, slug: true, category: true } },
        },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      });
      if (campaigns.length > 0) {
        return campaigns.map((c) => ({
          ...c,
          coverImage: optimizeStaticImagePath(c.coverImage),
        }));
      }
    } catch {
      // Fallback
    }
    return SEED_CAMPAIGNS.map((c, idx) => {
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
        coverImage: optimizeStaticImagePath(c.coverImage),
        galleryJson: JSON.stringify([optimizeStaticImageUrl(c.coverImage)]),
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
    });
  },
  ["ksf-public-campaigns"],
  {
    revalidate: PUBLIC_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.campaigns],
  }
);

export const getPublicCampaigns = cache(
  async (status?: "ACTIVE" | "COMPLETED") => {
    const all = await getCachedAllPublicCampaigns();
    return status ? all.filter((c) => c.status === status) : all;
  }
);

const getCachedCampaignBySlug = unstable_cache(
  async (slug: string) => {
    try {
      const found = await prisma.campaign.findUnique({
        where: { slug },
        include: {
          program: { select: { title: true, slug: true, category: true } },
        },
      });
      if (found && found.status !== "ARCHIVED") {
        return {
          ...found,
          coverImage: optimizeStaticImagePath(found.coverImage),
        };
      }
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
      coverImage: optimizeStaticImagePath(c.coverImage),
      galleryJson: JSON.stringify([optimizeStaticImageUrl(c.coverImage)]),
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
  },
  ["ksf-campaign-by-slug"],
  {
    revalidate: PUBLIC_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.campaigns],
  }
);

export const getCampaignBySlug = cache(async (slug: string) => {
  return getCachedCampaignBySlug(slug);
});

const getCachedAllPublicPosts = unstable_cache(
  async () => {
    try {
      const posts = await prisma.blogPost.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      });
      if (posts.length > 0) {
        return posts.map((p) => ({
          ...p,
          coverImage: optimizeStaticImagePath(p.coverImage),
        }));
      }
    } catch {
      // Fallback
    }
    return SEED_BLOG_POSTS.map((p, idx) => ({
      id: `seed-post-${idx + 1}`,
      title: p.title,
      slug: p.slug,
      postType: p.postType,
      category: p.category,
      excerpt: p.excerpt,
      content: p.content,
      coverImage: optimizeStaticImagePath(p.coverImage),
      authorName: p.authorName,
      eventDate: "eventDate" in p ? p.eventDate : null,
      eventVenue: "eventVenue" in p ? p.eventVenue : null,
      status: "PUBLISHED" as const,
      publishedAt: p.publishedAt,
      createdAt: p.publishedAt,
      updatedAt: p.publishedAt,
    }));
  },
  ["ksf-public-posts"],
  {
    revalidate: PUBLIC_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.posts],
  }
);

export const getPublicPosts = cache(async (postType?: "NEWS" | "EVENT") => {
  const all = await getCachedAllPublicPosts();
  return postType ? all.filter((p) => p.postType === postType) : all;
});

const getCachedPostBySlug = unstable_cache(
  async (slug: string) => {
    try {
      const found = await prisma.blogPost.findUnique({ where: { slug } });
      if (found && found.status === "PUBLISHED") {
        return {
          ...found,
          coverImage: optimizeStaticImagePath(found.coverImage),
        };
      }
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
      coverImage: optimizeStaticImagePath(p.coverImage),
      authorName: p.authorName,
      eventDate: "eventDate" in p ? p.eventDate : null,
      eventVenue: "eventVenue" in p ? p.eventVenue : null,
      status: "PUBLISHED" as const,
      publishedAt: p.publishedAt,
      createdAt: p.publishedAt,
      updatedAt: p.publishedAt,
    };
  },
  ["ksf-post-by-slug"],
  {
    revalidate: PUBLIC_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.posts],
  }
);

export const getPostBySlug = cache(async (slug: string) => {
  return getCachedPostBySlug(slug);
});
