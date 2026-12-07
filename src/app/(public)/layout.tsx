import React from "react";
import { getSiteConfig } from "@/lib/site-data";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { AosInit } from "@/components/public/AosInit";
import { JsonLd } from "@/components/public/JsonLd";

export const revalidate = 300;

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await getSiteConfig();

  return (
    <div className="ksf-public min-h-screen flex flex-col">
      <JsonLd data={buildOrganizationJsonLd(site)} />
      <JsonLd data={buildWebSiteJsonLd(site)} />
      <AosInit />
      <Header site={site} />
      <main className="flex-1">{children}</main>
      <Footer site={site} />
    </div>
  );
}
