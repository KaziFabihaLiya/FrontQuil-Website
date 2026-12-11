import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { ContributorProgramForm } from "@/components/forms/ContributorProgramForm";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Register — Contributor Program",
  description:
    "FrontQuil Contributor Registration – Share Your Knowledge, Inspire Students.",
  alternates: { canonical: "/contributors/apply" },
};

export default async function ContributorApplyPage() {
  const settings = await getPublicSettings();

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="space-y-8 py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="text-sm">
          <Link
            href="/contributors"
            className="font-medium text-brand-primary hover:underline"
          >
            ← Back to Contributor Program
          </Link>
        </nav>

        <header className="max-w-3xl space-y-3">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            FrontQuil Contributor Registration – Share Your Knowledge, Inspire Students
          </h1>
          <div className="space-y-2 text-sm leading-relaxed text-muted">
            <p>
              FrontQuil believes that knowledge and experience become more valuable
              when shared. We invite experienced professionals, educators,
              entrepreneurs, researchers, retired individuals and skilled people to
              join our Contributor Program.
            </p>
            <p>
              Our objective is to connect experienced individuals with students and
              create opportunities for professional guidance, knowledge sharing and
              networking. Contributors can participate in online sessions, career
              discussions, mentorship activities, experience-sharing programs and
              educational content creation.
            </p>
            <p className="font-medium text-ink">
              This is a completely voluntary initiative. No salary or financial
              compensation will be provided.
            </p>
          </div>
        </header>

        <ContributorProgramForm />
      </PageContainer>
    </SiteShell>
  );
}
