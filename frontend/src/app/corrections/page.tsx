import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Corrections & Rights Concerns",
  description: "How to report factual corrections or copyright/rights concerns to FrontQuil.",
  alternates: { canonical: "/corrections" },
};

export default async function CorrectionsPage() {
  const settings = await getPublicSettings();
  const correctionsEmail = settings?.correctionsEmail || settings?.publicContactEmail;

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Corrections &amp; Rights Concerns
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            FrontQuil is committed to accuracy and respecting intellectual property
            and personal consent. When a factual error is verified, we update the
            published record and add a transparent correction note. When consent is
            withdrawn or a rights concern is upheld, the affected material is
            removed promptly.
          </p>

          <section className="rounded-xl border border-border bg-surface-soft p-6 space-y-3 text-sm">
            <h2 className="font-serif text-lg font-bold text-ink">
              How to submit a concern
            </h2>
            {correctionsEmail ? (
              <p className="text-muted">
                Please email{" "}
                <a
                  href={`mailto:${correctionsEmail}`}
                  className="font-medium text-brand-primary hover:underline"
                >
                  {correctionsEmail}
                </a>{" "}
                with the article URL, the specific passage or asset in question, and
                supporting details.
              </p>
            ) : (
              <p className="text-muted">
                The dedicated corrections email is configurable in site settings by
                ASCEND International Limited. In the meantime, please reach out via
                the{" "}
                <Link href="/contact" className="text-brand-primary hover:underline">
                  Contact page
                </Link>{" "}
                with the article URL and details of your concern.
              </p>
            )}
          </section>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
