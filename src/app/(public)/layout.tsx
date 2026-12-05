import React from "react";
import { getSiteConfig } from "@/lib/site-data";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { Preloader } from "@/components/public/Preloader";
import { AosInit } from "@/components/public/AosInit";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await getSiteConfig();

  return (
    <div className="ksf-public min-h-screen flex flex-col">
      <Preloader />
      <AosInit />
      <Header site={site} />
      <main className="flex-1">{children}</main>
      <Footer site={site} />
    </div>
  );
}
