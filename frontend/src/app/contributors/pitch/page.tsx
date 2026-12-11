import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { ContributorForm } from "@/components/forms/ContributorForm";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Submit an Article Pitch or Story Draft",
  description:
    "Submit an Insight pitch, full draft, or first-hand Story in English or Bangla to FrontQuil.",
  alternates: { canonical: "/contributors/pitch" },
};

export default async function ContributorPitchPage() {
  const settings = await getPublicSettings();
  const responseWording =
    settings?.contributorResponseWording ??
    "Every submission receives an immediate reference number and is reviewed by our editorial team.";

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          <nav aria-label="Breadcrumb" className="text-sm">
            <Link
              href="/contributors"
              className="font-medium text-brand-primary hover:underline"
            >
              ← Back to Contributor Program
            </Link>
          </nav>

          <header className="space-y-2">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Submit an Article Pitch or Story Draft
            </h1>
            <p className="text-base text-muted">
              Want to publish an Insight or first-hand Story in English or বাংলা
              (Bangla)? Submit directly below without creating an account.
            </p>
          </header>

          <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface-soft" />}>
            <ContributorForm responseWording={responseWording} />
          </Suspense>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
