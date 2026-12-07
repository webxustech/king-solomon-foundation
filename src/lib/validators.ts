import { z } from "zod";

export const ALLOWED_SMTP_PORTS = [25, 465, 587, 2525] as const;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

export const safeHttpUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => {
    if (!val) return true;
    try {
      const u = new URL(val);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL must start with https:// or http://.");

export const safeHrefSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((val) => {
    if (val.startsWith("/") && !val.startsWith("//")) return true;
    try {
      const u = new URL(val);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch {
      return false;
    }
  }, "Link must be a relative path (/) or an http(s):// URL.");

export const safeImagePathSchema = z
  .string()
  .trim()
  .max(600)
  .refine((val) => {
    if (!val) return true;
    if (val.startsWith("/") && !val.startsWith("//")) return true;
    try {
      const u = new URL(val);
      return u.protocol === "https:";
    } catch {
      return false;
    }
  }, "Image path must be a relative path (/) or an https:// URL.");

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Please enter a subject.").max(180),
  message: z
    .string()
    .trim()
    .min(10, "Please write a message of at least 10 characters.")
    .max(5000),
  website: z.string().max(0).optional(), // honeypot
});

export const programSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(160).optional(),
  category: z.string().trim().min(2).max(80),
  shortDesc: z.string().trim().min(10).max(1000),
  content: z.string().trim().min(10).max(50000),
  iconName: z.string().trim().min(1).max(60).default("GraduationCap"),
  coverImage: safeImagePathSchema.optional().nullable(),
  impactMetric: z.string().trim().max(120).optional().nullable(),
  location: z.string().trim().max(160).default("Iyara & Ijumu LGA, Kogi State"),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"),
});

export const campaignSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(180).optional(),
  programId: z.string().trim().max(64).optional().nullable(),
  summary: z.string().trim().min(10).max(1000),
  content: z.string().trim().min(10).max(50000),
  coverImage: safeImagePathSchema.optional().nullable(),
  gallery: z.array(safeImagePathSchema).max(20).optional(),
  impactLabel: z.string().trim().max(120).optional().nullable(),
  beneficiaries: z.string().trim().max(160).optional().nullable(),
  location: z.string().trim().max(160).default("Iyara, Ijumu LGA"),
  year: z.string().trim().max(40).optional().nullable(),
  status: z.enum(["ACTIVE", "COMPLETED", "ARCHIVED"]).default("ACTIVE"),
  isFeatured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const blogPostSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().min(2).max(200).optional(),
  postType: z.enum(["NEWS", "EVENT"]).default("NEWS"),
  category: z.string().trim().min(2).max(80).default("Community Outreach"),
  excerpt: z.string().trim().min(10).max(1000),
  content: z.string().trim().min(10).max(50000),
  coverImage: safeImagePathSchema.optional().nullable(),
  authorName: z.string().trim().min(2).max(120).default("KSF Media Desk"),
  eventDate: z.string().trim().max(60).optional().nullable(),
  eventVenue: z.string().trim().max(200).optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"),
});

export const siteSettingsUpdateSchema = z.object({
  siteName: z.string().trim().min(2).max(160).optional(),
  tagline: z.string().trim().min(2).max(240).optional(),
  logoPath: safeImagePathSchema.nullable().optional(),
  contactEmail: z.string().trim().email().max(180).optional(),
  contactPhone: z.string().trim().min(5).max(40).optional(),
  officeAddress: z.string().trim().min(5).max(300).optional(),
  officeHours: z.string().trim().min(3).max(160).optional(),
  facebookUrl: safeHttpUrlSchema.or(z.literal("")).optional(),
  instagramUrl: safeHttpUrlSchema.or(z.literal("")).optional(),
  twitterUrl: safeHttpUrlSchema.or(z.literal("")).optional(),
  youtubeUrl: safeHttpUrlSchema.or(z.literal("")).optional(),
  founderProfile: z
    .object({
      fullName: z.string().trim().max(160),
      popularName: z.string().trim().max(120),
      foundationRole: z.string().trim().max(200),
      publicTitle: z.string().trim().max(300),
      businessTitle: z.string().trim().max(240),
      origin: z.string().trim().max(200),
      education: z.array(z.string().trim().max(200)).max(12),
      portraitImage: safeImagePathSchema,
      quote: z.string().trim().max(600),
      shortBio: z.string().trim().max(2000),
      fullBiography: z.array(z.string().trim().max(3000)).max(20),
      missionStatement: z.string().trim().max(1000),
      visionStatement: z.string().trim().max(1000),
    })
    .optional(),
  heroSlides: z
    .array(
      z.object({
        badge: z.string().trim().max(160),
        titleLine1: z.string().trim().max(160),
        titleHighlight: z.string().trim().max(160),
        description: z.string().trim().max(600),
        primaryCtaLabel: z.string().trim().max(80),
        primaryCtaHref: safeHrefSchema,
        secondaryCtaLabel: z.string().trim().max(80),
        secondaryCtaHref: safeHrefSchema,
        backgroundImage: safeImagePathSchema,
        statLabel: z.string().trim().max(100),
        statValue: z.string().trim().max(60),
      })
    )
    .max(8)
    .optional(),
  impactStats: z
    .array(
      z.object({
        label: z.string().trim().max(140),
        value: z.coerce.number().min(0).max(1_000_000_000),
        suffix: z.string().trim().max(20),
        prefix: z.string().trim().max(20).optional(),
        description: z.string().trim().max(300),
        iconName: z.string().trim().max(60),
      })
    )
    .max(12)
    .optional(),
  leadership: z
    .array(
      z.object({
        name: z.string().trim().max(160),
        role: z.string().trim().max(160),
        location: z.string().trim().max(160),
        bio: z.string().trim().max(600),
        image: safeImagePathSchema,
      })
    )
    .max(20)
    .optional(),
  testimonials: z
    .array(
      z.object({
        name: z.string().trim().max(160),
        role: z.string().trim().max(160),
        community: z.string().trim().max(160),
        quote: z.string().trim().max(1000),
        avatar: safeImagePathSchema,
      })
    )
    .max(20)
    .optional(),
  partners: z
    .array(
      z.object({
        name: z.string().trim().max(160),
        category: z.string().trim().max(120),
      })
    )
    .max(30)
    .optional(),
  seoMeta: z
    .object({
      title: z.string().trim().max(160),
      description: z.string().trim().max(320),
      keywords: z.string().trim().max(500),
    })
    .optional(),
});

export const smtpUpdateSchema = z.object({
  enabled: z.boolean(),
  host: z.string().trim().max(200),
  port: z.coerce
    .number()
    .int()
    .refine(
      (p) => (ALLOWED_SMTP_PORTS as readonly number[]).includes(p),
      "Only standard SMTP ports (25, 465, 587, 2525) are permitted."
    ),
  secure: z.boolean(),
  username: z.string().trim().max(200),
  password: z.string().max(500).optional(),
  fromName: z.string().trim().max(160),
  fromEmail: z.string().trim().email().max(200).or(z.literal("")),
  notifyEmail: z.string().trim().email().max(200).or(z.literal("")),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required.").max(200),
  newPassword: z
    .string()
    .min(10, "New password must be at least 10 characters long.")
    .max(200)
    .regex(/[A-Z]/, "Must include at least one uppercase letter.")
    .regex(/[a-z]/, "Must include at least one lowercase letter.")
    .regex(/[0-9]/, "Must include at least one number."),
  newEmail: z.string().trim().email().max(180).optional(),
  newName: z.string().trim().min(2).max(120).optional(),
});
