import React from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description: "How FrontQuil and ASCEND International Limited handle personal and operational data.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const settings = await getPublicSettings();

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Privacy Notice
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            FrontQuil separates private contact details submitted through forms from
            consented public author or volunteer profiles. Private email addresses,
            unpublished drafts, and rights evidence are never exposed on public
            pages or public APIs.
          </p>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-ink">
              Consent &amp; withdrawal
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Public display of author or volunteer profiles and portraits requires
              explicit consent. Withdrawing consent removes the public profile from
              display immediately. Volunteer future-contact consent is collected
              separately from role applications.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-ink">
              Analytics
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Operational analytics measure aggregate article reads, filter usage,
              and campaign attribution without sending names, emails, or submission
              text.
            </p>
          </section>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
