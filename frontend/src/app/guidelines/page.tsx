import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Editorial & Submission Guidelines",
  description:
    "Standards for contributing Insights and first-hand Stories to FrontQuil.",
  alternates: { canonical: "/guidelines" },
};

export default async function GuidelinesPage() {
  const settings = await getPublicSettings();

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <header className="space-y-3">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Editorial &amp; Submission Guidelines
            </h1>
            <p className="text-base leading-relaxed text-muted">
              Every article and story on FrontQuil is reviewed by editors before
              publication. These guidelines help contributors prepare clear,
              verifiable submissions.
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-ink">
              1. Insights vs. Stories
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              <strong>Insights</strong> (News, Trend, Insight) focus on reported
              developments, analysis, and evidence across Work &amp; Careers, Business
              &amp; Entrepreneurship, Skills &amp; Learning, Technology &amp; AI, and
              Economy &amp; Policy. <strong>Stories</strong> capture first-hand
              Personal Stories and Organisation Journeys.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-ink">
              2. Originality &amp; Sourcing
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Submissions must be original work. Factual claims should include
              descriptive source links or verifiable references. Plagiarism or
              unattributed AI-generated filler will be declined.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-ink">
              3. Languages
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              We accept submissions in both English and বাংলা (Bangla). Submissions
              are published in the language submitted; translations are linked only
              when a full reviewed translation exists.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-ink">
              4. Rights &amp; Permissions
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              You must own or hold written permission for all submitted text and
              images. See{" "}
              <Link
                href="/copyright-permissions"
                className="text-brand-primary hover:underline"
              >
                Copyright &amp; Permissions
              </Link>{" "}
              for details.
            </p>
          </section>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
