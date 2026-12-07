import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  site: "ksf-site",
  programs: "ksf-programs",
  campaigns: "ksf-campaigns",
  posts: "ksf-posts",
} as const;

export const PUBLIC_REVALIDATE_SECONDS = 300;

type RevalidationScope = "site" | "programs" | "campaigns" | "posts" | "all";

export function revalidatePublicContent(
  scope: RevalidationScope,
  extraPaths: string[] = []
) {
  try {
    if (scope === "site" || scope === "all") {
      revalidateTag(CACHE_TAGS.site);
      revalidatePath("/", "layout");
    }

    if (scope === "programs" || scope === "all") {
      revalidateTag(CACHE_TAGS.programs);
      revalidatePath("/");
      revalidatePath("/programs");
      revalidatePath("/programs/[slug]", "page");
    }

    if (scope === "campaigns" || scope === "all") {
      revalidateTag(CACHE_TAGS.campaigns);
      revalidatePath("/");
      revalidatePath("/programs");
      revalidatePath("/projects");
      revalidatePath("/projects/[slug]", "page");
      revalidatePath("/campaigns/[slug]", "page");
    }

    if (scope === "posts" || scope === "all") {
      revalidateTag(CACHE_TAGS.posts);
      revalidatePath("/");
      revalidatePath("/news");
      revalidatePath("/news/[slug]", "page");
    }

    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");

    for (const p of extraPaths) {
      if (p) revalidatePath(p);
    }
  } catch (err) {
    console.warn("Revalidation skipped:", err);
  }
}
