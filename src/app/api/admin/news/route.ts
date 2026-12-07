import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { blogPostSchema, slugify } from "@/lib/validators";
import { revalidatePublicContent } from "@/lib/cache";

export async function GET() {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  const posts = await prisma.blogPost.findMany({
    orderBy: [{ createdAt: "desc" }],
  });
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  try {
    const body = await req.json();
    const parsed = blogPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid post data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.slug || d.title);
    const existing = await prisma.blogPost.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const created = await prisma.blogPost.create({
      data: {
        title: d.title,
        slug: finalSlug,
        postType: d.postType,
        category: d.category,
        excerpt: d.excerpt,
        content: d.content,
        coverImage: d.coverImage || null,
        authorName: d.authorName,
        eventDate: d.eventDate ? new Date(d.eventDate) : null,
        eventVenue: d.eventVenue || null,
        status: d.status,
        publishedAt: d.status === "PUBLISHED" ? new Date() : null,
      },
    });

    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "POST_CREATED",
      details: `Created ${created.postType}: ${created.title}`,
    });

    revalidatePublicContent("posts", [`/news/${created.slug}`]);

    return NextResponse.json({ post: created }, { status: 201 });
  } catch (err) {
    console.error("Create post error:", err);
    return NextResponse.json(
      { error: "Failed to create post." },
      { status: 500 }
    );
  }
}
