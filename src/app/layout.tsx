import type { Metadata } from "next";
import "./globals.css";
import { getSiteConfig } from "@/lib/site-data";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: {
      default: site.seoMeta.title,
      template: `%s | ${site.siteName}`,
    },
    description: site.seoMeta.description,
    keywords: site.seoMeta.keywords,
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
