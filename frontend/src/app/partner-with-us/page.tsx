import React from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { PartnerEnquiryForm } from "@/components/forms/PartnerEnquiryForm";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Partner with us",
  description:
    "Explore commercial partnerships with FrontQuil: sponsored articles, organisation profiles, and content production.",
  alternates: { canonical: "/partner-with-us" },
};

export default async function PartnerWithUsPage() {
  const settings = await getPublicSettings();

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <header className="space-y-3">
              <Badge variant="brand">Commercial Partnerships</Badge>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Partner with FrontQuil
              </h1>
              <p className="text-base leading-relaxed text-muted">
                We collaborate with organisations on clearly labelled editorial
                partnerships that serve our readers across work, business, skills,
                and technology.
              </p>
            </header>

            <section className="space-y-4 rounded-xl border border-border bg-surface-soft p-6 text-sm leading-relaxed">
              <h2 className="font-serif text-lg font-bold text-ink">
                Available services
              </h2>
              <div>
                <h3 className="font-semibold text-ink">Sponsored articles</h3>
                <p className="mt-1 text-muted">
                  Research-backed or practitioner-led articles aligned with FrontQuil
                  topics, clearly labelled as <strong>Sponsored</strong> or{" "}
                  <strong>Paid partnership</strong>.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-ink">Organisation profiles</h3>
                <p className="mt-1 text-muted">
                  Structured profiles highlighting an organisation&apos;s journey,
                  impact, and leadership with transparent disclosure.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-ink">Content production</h3>
                <p className="mt-1 text-muted">
                  Custom editorial briefs, bilingual (English/Bangla) storytelling,
                  and industry explainers produced to FrontQuil standards.
                </p>
              </div>
              <p className="border-t border-border pt-3 text-xs text-muted">
                All paid placements carry visible Sponsor / Paid partnership labels.
                Scope, fees, and terms are agreed manually before work begins.
              </p>
            </section>
          </div>

          <div className="lg:col-span-7">
            <PartnerEnquiryForm />
          </div>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
