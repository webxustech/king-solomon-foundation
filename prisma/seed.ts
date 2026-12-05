import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "crypto";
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
} from "../src/lib/defaults";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  console.log("Seeding King Solomon Foundation (KSF) database...");

  // 1. Admin User (only created if no admin exists)
  const adminEmail = (
    process.env.ADMIN_SEED_EMAIL || "admin@kingsolomonfoundation.org"
  )
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "ChangeMe@KSF2026!";
  const adminName = process.env.ADMIN_SEED_NAME || "KSF Administrator";

  const existingAdminCount = await prisma.adminUser.count();
  if (existingAdminCount === 0) {
    await prisma.adminUser.create({
      data: {
        name: adminName,
        email: adminEmail,
        passwordHash: hashPassword(adminPassword),
        role: "SUPER_ADMIN",
      },
    });
    console.log(`Created initial admin user: ${adminEmail}`);
  } else {
    console.log("Admin user already exists; skipping admin creation.");
  }

  // 2. Site Settings
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: DEFAULT_SITE_CONFIG.siteName,
      tagline: DEFAULT_SITE_CONFIG.tagline,
      logoPath: DEFAULT_SITE_CONFIG.logoPath,
      contactEmail: DEFAULT_SITE_CONFIG.contactEmail,
      contactPhone: DEFAULT_SITE_CONFIG.contactPhone,
      officeAddress: DEFAULT_SITE_CONFIG.officeAddress,
      officeHours: DEFAULT_SITE_CONFIG.officeHours,
      facebookUrl: DEFAULT_SITE_CONFIG.facebookUrl,
      instagramUrl: DEFAULT_SITE_CONFIG.instagramUrl,
      twitterUrl: DEFAULT_SITE_CONFIG.twitterUrl,
      youtubeUrl: DEFAULT_SITE_CONFIG.youtubeUrl,
      founderProfileJson: JSON.stringify(DEFAULT_FOUNDER_PROFILE),
      heroSlidesJson: JSON.stringify(DEFAULT_HERO_SLIDES),
      impactStatsJson: JSON.stringify(DEFAULT_IMPACT_STATS),
      leadershipJson: JSON.stringify(DEFAULT_LEADERSHIP),
      testimonialsJson: JSON.stringify(DEFAULT_TESTIMONIALS),
      partnersJson: JSON.stringify(DEFAULT_PARTNERS),
      seoMetaJson: JSON.stringify(DEFAULT_SEO_META),
    },
  });

  // 3. Default SMTP Config
  await prisma.smtpConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      enabled: false,
      host: "",
      port: 465,
      secure: true,
      username: "",
      encryptedPassword: "",
      fromName: "King Solomon Foundation",
      fromEmail: DEFAULT_SITE_CONFIG.contactEmail,
      notifyEmail: DEFAULT_SITE_CONFIG.contactEmail,
    },
  });

  // 4. Programs
  const programMap = new Map<string, string>();
  for (const p of SEED_PROGRAMS) {
    const record = await prisma.program.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        title: p.title,
        slug: p.slug,
        category: p.category,
        shortDesc: p.shortDesc,
        content: p.content,
        iconName: p.iconName,
        coverImage: p.coverImage,
        impactMetric: p.impactMetric,
        location: p.location,
        displayOrder: p.displayOrder,
        status: "PUBLISHED",
      },
    });
    programMap.set(p.slug, record.id);
  }

  // 5. Campaigns & Completed Projects
  for (const c of SEED_CAMPAIGNS) {
    await prisma.campaign.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        title: c.title,
        slug: c.slug,
        programId: programMap.get(c.programSlug) || null,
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
      },
    });
  }

  // 6. Blogs/News & Events
  for (const post of SEED_BLOG_POSTS) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: {
        title: post.title,
        slug: post.slug,
        postType: post.postType,
        category: post.category,
        excerpt: post.excerpt,
        content: post.content,
        coverImage: post.coverImage,
        authorName: post.authorName,
        eventDate: "eventDate" in post ? post.eventDate : null,
        eventVenue: "eventVenue" in post ? post.eventVenue : null,
        status: "PUBLISHED",
        publishedAt: post.publishedAt,
      },
    });
  }

  // 7. Sample Welcome Inquiry Message (only if empty)
  const msgCount = await prisma.contactMessage.count();
  if (msgCount === 0) {
    await prisma.contactMessage.create({
      data: {
        name: "Principal, Ijumu Community School",
        email: "principal@ijumuschool.org",
        phone: "+234 803 000 1122",
        subject: "Appreciation for Primary 1–3 Writing Materials Drive",
        message:
          "On behalf of our staff, parents, and pupils in Iyara, we sincerely appreciate Hon. Olowonawu Solomon and the King Solomon Foundation for the annual distribution of exercise books and writing supplies.",
        status: "UNREAD",
      },
    });
  }

  console.log("Seeding completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
