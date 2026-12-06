import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getSiteConfig } from "@/lib/site-data";
import { absoluteUrl, buildBreadcrumbJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/public/PageHero";
import { ContactInquiryForm } from "@/components/public/ContactInquiryForm";
import { JsonLd } from "@/components/public/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact King Solomon Foundation in Iyara",
  description:
    "Reach the King Solomon Foundation (KSF) Secretariat in Iyara, Ijumu LGA, Kogi State for education programs, community partnerships, and media inquiries.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact King Solomon Foundation (KSF), Iyara, Ijumu LGA",
    description:
      "Send a direct inquiry to our grassroots secretariat in Iyara, Kogi State.",
    url: absoluteUrl("/contact"),
    images: [{ url: absoluteUrl("/images/og-cover.jpg") }],
  },
};

export default async function ContactPage() {
  const site = await getSiteConfig();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
        ])}
      />
      <PageHero
        badge="KSF Secretariat"
        title="Contact King Solomon Foundation"
        subtitle="Reach out to our community outreach desk in Iyara, Ijumu LGA for program inquiries, institutional collaboration, or media requests."
        breadcrumbs={[{ label: "Contact Us" }]}
        backgroundImage="/images/hero/hero-community.jpg"
      />

      <section className="e-section bg-white">
        <div className="e-container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
            {[
              {
                icon: MapPin,
                label: "Foundation Office",
                value: site.officeAddress,
              },
              {
                icon: Phone,
                label: "Telephone",
                value: site.contactPhone,
              },
              {
                icon: Mail,
                label: "Email Desk",
                value: site.contactEmail,
              },
              {
                icon: Clock,
                label: "Office Hours",
                value: site.officeHours,
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl p-6"
                style={{
                  backgroundColor: "#F8F7F0",
                  border: "1px solid rgba(0,69,64,0.08)",
                }}
              >
                <span className="w-12 h-12 rounded-xl bg-[#004540] text-[#FFE175] flex items-center justify-center mb-4">
                  <card.icon size={22} />
                </span>
                <div className="text-xs font-bold uppercase tracking-wider text-[#85BF18] mb-1">
                  {card.label}
                </div>
                <div className="font-semibold text-[#15161C] text-sm leading-relaxed break-words">
                  {card.value}
                </div>
              </div>
            ))}
          </div>

          <div
            className="rounded-3xl p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10"
            style={{
              backgroundColor: "#F8F7F0",
              border: "1px solid rgba(0,69,64,0.08)",
            }}
          >
            <div className="lg:col-span-5 space-y-5">
              <span className="e-subtitle">Send an Inquiry</span>
              <h2>We Welcome Your Message</h2>
              <p className="text-[#868681] leading-relaxed">
                Whether you represent a school in Iyara, Ogidi, Ayere, or
                Ekinrin-Adde, a community development association, or a media
                organization, submit your message using the form and our
                secretariat will follow up promptly.
              </p>
              <div
                className="rounded-2xl p-5 text-sm text-white/90"
                style={{ backgroundColor: "#004540" }}
              >
                <div className="font-bold text-[#FFE175] mb-1">
                  Community Coverage
                </div>
                Iyara • Ogidi • Ayere • Ekinrin-Adde • All Wards in Ijumu Local
                Government Area, Kogi State, Nigeria.
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#004540]/8">
              <ContactInquiryForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
