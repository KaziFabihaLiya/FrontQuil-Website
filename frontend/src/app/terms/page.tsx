import React from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use for FrontQuil.com, published by ASCEND International Limited.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const settings = await getPublicSettings();

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Terms of Use
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            FrontQuil.com is operated by ASCEND International Limited. By accessing
            this site or submitting pitches, applications, or enquiries, you agree to
            provide accurate information and respect intellectual property rights.
          </p>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-ink">
              Editorial discretion &amp; commercial terms
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Submitting a pitch or draft does not guarantee publication. Community
              contributions are voluntary and unpaid unless a separate written
              commissioning agreement is executed prior to work. Commercial
              partnerships require manual agreement on scope, fees, and terms.
            </p>
          </section>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
