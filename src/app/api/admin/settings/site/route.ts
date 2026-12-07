import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { getSiteConfigUncached } from "@/lib/site-data";
import { revalidatePublicContent } from "@/lib/cache";

export async function GET() {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  const site = await getSiteConfigUncached();
  return NextResponse.json({ site });
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  try {
    const body = await req.json();
    const current = await getSiteConfigUncached();

    const updated = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        siteName: String(body.siteName ?? current.siteName).trim(),
        tagline: String(body.tagline ?? current.tagline).trim(),
        logoPath: body.logoPath === "" ? null : (body.logoPath ?? current.logoPath),
        contactEmail: String(body.contactEmail ?? current.contactEmail).trim(),
        contactPhone: String(body.contactPhone ?? current.contactPhone).trim(),
        officeAddress: String(body.officeAddress ?? current.officeAddress).trim(),
        officeHours: String(body.officeHours ?? current.officeHours).trim(),
        facebookUrl: String(body.facebookUrl ?? current.facebookUrl).trim() || null,
        instagramUrl: String(body.instagramUrl ?? current.instagramUrl).trim() || null,
        twitterUrl: String(body.twitterUrl ?? current.twitterUrl).trim() || null,
        youtubeUrl: String(body.youtubeUrl ?? current.youtubeUrl).trim() || null,
        founderProfileJson: JSON.stringify(
          body.founderProfile ?? current.founderProfile
        ),
        heroSlidesJson: JSON.stringify(body.heroSlides ?? current.heroSlides),
        impactStatsJson: JSON.stringify(body.impactStats ?? current.impactStats),
        leadershipJson: JSON.stringify(body.leadership ?? current.leadership),
        testimonialsJson: JSON.stringify(
          body.testimonials ?? current.testimonials
        ),
        partnersJson: JSON.stringify(body.partners ?? current.partners),
        seoMetaJson: JSON.stringify(body.seoMeta ?? current.seoMeta),
      },
      create: {
        id: "default",
        siteName: String(body.siteName ?? current.siteName).trim(),
        tagline: String(body.tagline ?? current.tagline).trim(),
        logoPath: body.logoPath || null,
        contactEmail: String(body.contactEmail ?? current.contactEmail).trim(),
        contactPhone: String(body.contactPhone ?? current.contactPhone).trim(),
        officeAddress: String(body.officeAddress ?? current.officeAddress).trim(),
        officeHours: String(body.officeHours ?? current.officeHours).trim(),
        facebookUrl: String(body.facebookUrl ?? current.facebookUrl).trim() || null,
        instagramUrl: String(body.instagramUrl ?? current.instagramUrl).trim() || null,
        twitterUrl: String(body.twitterUrl ?? current.twitterUrl).trim() || null,
        youtubeUrl: String(body.youtubeUrl ?? current.youtubeUrl).trim() || null,
        founderProfileJson: JSON.stringify(
          body.founderProfile ?? current.founderProfile
        ),
        heroSlidesJson: JSON.stringify(body.heroSlides ?? current.heroSlides),
        impactStatsJson: JSON.stringify(body.impactStats ?? current.impactStats),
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
