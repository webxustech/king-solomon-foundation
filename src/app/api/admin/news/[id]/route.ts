import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { blogPostSchema, slugify } from "@/lib/validators";
import { revalidatePublicContent } from "@/lib/cache";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = blogPostSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid post update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.blogPost.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.slug !== undefined ? { slug: slugify(d.slug) } : {}),
        ...(d.postType !== undefined ? { postType: d.postType } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.excerpt !== undefined ? { excerpt: d.excerpt } : {}),
        ...(d.content !== undefined ? { content: d.content } : {}),
        ...(d.coverImage !== undefined ? { coverImage: d.coverImage || null } : {}),
        ...(d.authorName !== undefined ? { authorName: d.authorName } : {}),
        ...(d.eventDate !== undefined
          ? { eventDate: d.eventDate ? new Date(d.eventDate) : null }
          : {}),
        ...(d.eventVenue !== undefined ? { eventVenue: d.eventVenue || null } : {}),
        ...(d.status !== undefined
          ? {
              status: d.status,
              publishedAt: d.status === "PUBLISHED" ? new Date() : null,
            }
          : {}),
      },
    });

    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "POST_UPDATED",
      details: `Updated ${updated.postType}: ${updated.title}`,
    });

    revalidatePublicContent("posts", [`/news/${updated.slug}`]);

    return NextResponse.json({ post: updated });
  } catch (err) {
    console.error("Update post error:", err);
    return NextResponse.json(
      { error: "Failed to update post." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;
  const { id } = await context.params;

  try {
    const deleted = await prisma.blogPost.delete({ where: { id } });
    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "POST_DELETED",
      details: `Deleted post: ${deleted.title}`,
    });
    revalidatePublicContent("posts", [`/news/${deleted.slug}`]);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }
}
