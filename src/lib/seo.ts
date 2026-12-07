import type { SiteConfigData } from "./defaults";

export function getBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://king-solomon-foundation.vercel.app";
  return raw.replace(/\/+$/, "");
}

export function absoluteUrl(path = "/"): string {
  const base = getBaseUrl();
  if (!path || path === "/") return `${base}/`;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function clampText(text: string, maxLen = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const safe = lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${safe.replace(/[,;:\-–]+$/, "")}.`;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const KSF_FAQS: FaqItem[] = [
  {
    question: "Who founded the King Solomon Foundation (KSF)?",
    answer:
      "The King Solomon Foundation (KSF) was founded by Hon. Olowonawu Solomon, widely known as King Solomon, a philanthropist from Iyara in Ijumu LGA, Managing Director and Chairman of SkyFree Travels and Tours, and Special Adviser (SA) on Grassroots Sensitization to the Executive Governor of Kogi State, Nigeria.",
  },
  {
    question: "Where does the King Solomon Foundation operate?",
    answer:
      "KSF operates primarily in Iyara and across the entire Ijumu Local Government Area of Kogi State, Nigeria, including Ogidi, Ayere, Ekinrin-Adde, and neighboring communities.",
  },
  {
    question: "What education scholarships and student support does KSF provide?",
    answer:
      "KSF distributes free JAMB registration forms (including a 500-form rollout in 2026), sponsors WAEC and GCE examination fees for at least 20 indigent secondary students annually, offers tertiary tuition grants, and delivers yearly writing materials to Primary 1 through Primary 3 pupils across public schools in Ijumu LGA.",
  },
  {
    question: "What is the December 11 Annual Widows Palliative Outreach?",
    answer:
      "Every December 11, Hon. Olowonawu Solomon marks his birthday in Iyara through the King Solomon Foundation by distributing food items, quality clothing, and financial relief packages to widows and elderly residents, alongside business grants for women traders.",
  },
  {
    question: "How does KSF support healthcare and youth empowerment in Ijumu LGA?",
    answer:
      "KSF invests directly in local healthcare institutions, including a ₦1 million grant to the Iyara Anglican Church Nursing School, while training youths in ICT, tailoring, and mechanics and supplying local farmers and artisans with inputs and startup tools.",
  },
  {
    question: "How can communities, schools, or media contact the King Solomon Foundation?",
    answer:
      "You can contact the KSF Secretariat in Iyara, Ijumu LGA via the official Contact page on this website for program inquiries, school outreach coordination, institutional collaboration, or media requests.",
  },
];

export function buildOrganizationJsonLd(site: SiteConfigData) {
  const base = getBaseUrl();
  const sameAs = [
    site.facebookUrl,
    site.instagramUrl,
    site.twitterUrl,
    site.youtubeUrl,
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "NGO",
    "@id": `${base}/#organization`,
    name: site.siteName,
    alternateName: ["KSF", "King Solomon Foundation"],
    url: `${base}/`,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(site.logoPath || "/images/brand/ksf-logo.png"),
    },
    image: absoluteUrl("/images/og-cover.jpg"),
    description: site.founderProfile.missionStatement,
    email: site.contactEmail,
    telephone: site.contactPhone,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Iyara",
      addressLocality: "Ijumu LGA",
      addressRegion: "Kogi State",
      addressCountry: "NG",
    },
    areaServed: [
      { "@type": "Place", name: "Iyara, Kogi State, Nigeria" },
      { "@type": "Place", name: "Ogidi, Ijumu LGA, Kogi State" },
      { "@type": "Place", name: "Ayere, Ijumu LGA, Kogi State" },
      { "@type": "Place", name: "Ekinrin-Adde, Ijumu LGA, Kogi State" },
      { "@type": "AdministrativeArea", name: "Ijumu Local Government Area, Kogi State" },
    ],
    founder: {
      "@type": "Person",
      "@id": `${base}/about#founder`,
      name: site.founderProfile.fullName,
      alternateName: [site.founderProfile.popularName, "King Solomon Olowo"],
      jobTitle: site.founderProfile.publicTitle,
      image: absoluteUrl(site.founderProfile.portraitImage),
      homeLocation: {
        "@type": "Place",
        name: site.founderProfile.origin,
      },
      alumniOf: site.founderProfile.education.map((school) => ({
        "@type": "EducationalOrganization",
        name: school,
      })),
      worksFor: {
        "@type": "Organization",
        name: "SkyFree Travels and Tours",
      },
    },
    sameAs,
  };
}

export function buildWebSiteJsonLd(site: SiteConfigData) {
  const base = getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${base}/#website`,
    name: site.siteName,
    url: `${base}/`,
    description: site.seoMeta.description,
    publisher: {
      "@id": `${base}/#organization`,
    },
    inLanguage: "en-NG",
  };
}

export function buildFaqJsonLd(faqs: FaqItem[] = KSF_FAQS) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildPostJsonLd(
  post: {
    title: string;
    slug: string;
    postType: "NEWS" | "EVENT";
    excerpt: string;
    coverImage?: string | null;
    authorName: string;
    eventDate?: Date | string | null;
    eventVenue?: string | null;
    publishedAt?: Date | string | null;
    updatedAt: Date | string;
  },
  site: SiteConfigData
) {
  const base = getBaseUrl();
  const pageUrl = absoluteUrl(`/news/${post.slug}`);
  const imgUrl = absoluteUrl(post.coverImage || "/images/og-cover.jpg");

  if (post.postType === "EVENT") {
    return {
      "@context": "https://schema.org",
      "@type": "Event",
      name: post.title,
      description: post.excerpt,
      url: pageUrl,
      image: [imgUrl],
      startDate: post.eventDate
        ? new Date(post.eventDate).toISOString()
        : undefined,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      location: {
        "@type": "Place",
        name: post.eventVenue || "Iyara, Ijumu LGA, Kogi State",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Iyara, Ijumu LGA",
          addressRegion: "Kogi State",
          addressCountry: "NG",
        },
      },
      organizer: {
        "@type": "Organization",
        "@id": `${base}/#organization`,
        name: site.siteName,
        url: `${base}/`,
      },
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    image: [imgUrl],
    datePublished: new Date(post.publishedAt || post.updatedAt).toISOString(),
    dateModified: new Date(post.updatedAt).toISOString(),
    author: {
      "@type": "Organization",
      name: post.authorName || site.siteName,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${base}/#organization`,
      name: site.siteName,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl(site.logoPath || "/images/brand/ksf-logo.png"),
      },
    },
  };
}
