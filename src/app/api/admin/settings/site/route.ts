import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { getSiteConfigUncached } from "@/lib/site-data";
import { revalidatePublicContent } from "@/lib/cache";
import { siteSettingsUpdateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi({ allowedRoles: ["SUPER_ADMIN"] });
  if ("response" in auth) return auth.response;

  const site = await getSiteConfigUncached();
  return NextResponse.json({ site });
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi({ allowedRoles: ["SUPER_ADMIN"] });
  if ("response" in auth) return auth.response;

  try {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Malformed JSON payload." },
        { status: 400 }
      );
    }

    const parsed = siteSettingsUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid website settings." },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const current = await getSiteConfigUncached();

    const updated = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        siteName: body.siteName ?? current.siteName,
        tagline: body.tagline ?? current.tagline,
        logoPath:
          body.logoPath === "" ? null : (body.logoPath ?? current.logoPath),
        contactEmail: body.contactEmail ?? current.contactEmail,
        contactPhone: body.contactPhone ?? current.contactPhone,
        officeAddress: body.officeAddress ?? current.officeAddress,
        officeHours: body.officeHours ?? current.officeHours,
        facebookUrl: (body.facebookUrl ?? current.facebookUrl) || null,
        instagramUrl: (body.instagramUrl ?? current.instagramUrl) || null,
        twitterUrl: (body.twitterUrl ?? current.twitterUrl) || null,
        youtubeUrl: (body.youtubeUrl ?? current.youtubeUrl) || null,
        founderProfileJson: JSON.stringify(
          body.founderProfile ?? current.founderProfile
        ),
        heroSlidesJson: JSON.stringify(body.heroSlides ?? current.heroSlides),
        impactStatsJson: JSON.stringify(
          body.impactStats ?? current.impactStats
        ),
        leadershipJson: JSON.stringify(body.leadership ?? current.leadership),
        testimonialsJson: JSON.stringify(
          body.testimonials ?? current.testimonials
        ),
        partnersJson: JSON.stringify(body.partners ?? current.partners),
        seoMetaJson: JSON.stringify(body.seoMeta ?? current.seoMeta),
      },
      create: {
        id: "default",
        siteName: body.siteName ?? current.siteName,
        tagline: body.tagline ?? current.tagline,
        logoPath: body.logoPath || null,
        contactEmail: body.contactEmail ?? current.contactEmail,
        contactPhone: body.contactPhone ?? current.contactPhone,
        officeAddress: body.officeAddress ?? current.officeAddress,
        officeHours: body.officeHours ?? current.officeHours,
        facebookUrl: (body.facebookUrl ?? current.facebookUrl) || null,
        instagramUrl: (body.instagramUrl ?? current.instagramUrl) || null,
        twitterUrl: (body.twitterUrl ?? current.twitterUrl) || null,
        youtubeUrl: (body.youtubeUrl ?? current.youtubeUrl) || null,
        founderProfileJson: JSON.stringify(
          body.founderProfile ?? current.founderProfile
        ),
        heroSlidesJson: JSON.stringify(body.heroSlides ?? current.heroSlides),
        impactStatsJson: JSON.stringify(
          body.impactStats ?? current.impactStats
        ),
        leadershipJson: JSON.stringify(body.leadership ?? current.leadership),
        testimonialsJson: JSON.stringify(
          body.testimonials ?? current.testimonials
        ),
        partnersJson: JSON.stringify(body.partners ?? current.partners),
        seoMetaJson: JSON.stringify(body.seoMeta ?? current.seoMeta),
      },
    });

    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "SITE_SETTINGS_UPDATED",
      details: `Updated dynamic website info (${updated.siteName})`,
    });

    revalidatePublicContent("site");

    const fresh = await getSiteConfigUncached();
    return NextResponse.json({ ok: true, site: fresh });
  } catch (err) {
    console.error("Update site settings error:", err);
    return NextResponse.json(
      { error: "Failed to save website settings." },
      { status: 500 }
    );
  }
}
