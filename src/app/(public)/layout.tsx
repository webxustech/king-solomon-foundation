import React from "react";
import { getSiteConfig } from "@/lib/site-data";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { Preloader } from "@/components/public/Preloader";
import { AosInit } from "@/components/public/AosInit";
import { JsonLd } from "@/components/public/JsonLd";

export const dynamic = "force-dynamic";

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
      <Preloader />
      <AosInit />
      <Header site={site} />
      <main className="flex-1">{children}</main>
      <Footer site={site} />
    </div>
  );
}
