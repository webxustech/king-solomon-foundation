import { z } from "zod";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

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
  content: z.string().trim().min(10),
  iconName: z.string().trim().min(1).max(60).default("GraduationCap"),
  coverImage: z.string().trim().optional().nullable(),
  impactMetric: z.string().trim().max(120).optional().nullable(),
  location: z.string().trim().max(160).default("Iyara & Ijumu LGA, Kogi State"),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"),
});

export const campaignSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(180).optional(),
  programId: z.string().trim().optional().nullable(),
  summary: z.string().trim().min(10).max(1000),
  content: z.string().trim().min(10),
  coverImage: z.string().trim().optional().nullable(),
  gallery: z.array(z.string().trim()).optional(),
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
  content: z.string().trim().min(10),
  coverImage: z.string().trim().optional().nullable(),
  authorName: z.string().trim().min(2).max(120).default("KSF Media Desk"),
  eventDate: z.string().trim().optional().nullable(),
  eventVenue: z.string().trim().max(200).optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"),
});

export const smtpUpdateSchema = z.object({
  enabled: z.boolean(),
  host: z.string().trim().max(200),
  port: z.coerce.number().int().min(1).max(65535),
  secure: z.boolean(),
  username: z.string().trim().max(200),
  password: z.string().max(500).optional(),
  fromName: z.string().trim().max(160),
  fromEmail: z.string().trim().max(200),
  notifyEmail: z.string().trim().max(200),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z
    .string()
    .min(10, "New password must be at least 10 characters long.")
    .regex(/[A-Z]/, "Must include at least one uppercase letter.")
    .regex(/[a-z]/, "Must include at least one lowercase letter.")
    .regex(/[0-9]/, "Must include at least one number."),
  newEmail: z.string().trim().email().optional(),
  newName: z.string().trim().min(2).max(120).optional(),
});
