import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSiteConfig } from "@/lib/site-data";
import { absoluteUrl, clampText, getBaseUrl } from "@/lib/seo";

export const viewport: Viewport = {
  themeColor: "#004540",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  const baseUrl = getBaseUrl();
  const ogImage = absoluteUrl("/images/og-cover.jpg");

  const defaultTitle =
    "King Solomon Foundation | Kogi State Education & Welfare";
  const defaultDesc = clampText(
    "King Solomon Foundation empowers Iyara and Ijumu LGA, Kogi State with 500 free JAMB forms, widow palliatives, youth skills, and health grants. Explore now.",
    155
  );

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: defaultTitle,
      template: "%s | King Solomon Foundation",
    },
    description: defaultDesc,
    keywords: site.seoMeta.keywords,
    authors: [{ name: site.founderProfile.fullName }],
    creator: site.siteName,
    publisher: site.siteName,
    alternates: {
      canonical: "/",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
      shortcut: ["/favicon.ico"],
    },
    manifest: "/manifest.webmanifest",
    openGraph: {
      type: "website",
      locale: "en_NG",
      url: baseUrl,
      siteName: site.siteName,
      title: "King Solomon Foundation, Uplifting Iyara & Ijumu LGA, Kogi State",
      description:
        "See how Hon. Olowonawu Solomon and KSF support students, widows, youths, and healthcare institutions across Ijumu Local Government Area.",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: "King Solomon Foundation (KSF) Official Emblem, Iyara & Ijumu LGA, Kogi State",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "King Solomon Foundation (KSF), Kogi State Grassroots Impact",
      description:
        "500 free JAMB forms, annual WAEC sponsorships, December 11 widow palliatives, and local healthcare grants across Iyara and Ijumu LGA.",
      images: [ogImage],
    },
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
