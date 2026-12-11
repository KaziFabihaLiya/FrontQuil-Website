import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { VolunteerProgramForm } from "@/components/forms/VolunteerProgramForm";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Apply — 3-Month Volunteer Program",
  description:
    "FrontQuil Volunteer Recruitment – Three-Month Program application form.",
  alternates: { canonical: "/volunteers/apply" },
};

export default async function VolunteerApplyPage() {
  const settings = await getPublicSettings();

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="space-y-8 py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="text-sm">
          <Link
            href="/volunteers"
            className="font-medium text-brand-primary hover:underline"
          >
            ← Back to Volunteer Program
          </Link>
        </nav>

        <header className="max-w-3xl space-y-3">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            FrontQuil Volunteer Recruitment – Three-Month Program
          </h1>
          <div className="space-y-2 text-sm leading-relaxed text-muted">
            <p>
              Thank you for your interest in joining FrontQuil! FrontQuil is a
              platform that connects students with professionals and creates
              opportunities for learning, networking and personal development.
            </p>
            <p>
              We are inviting enthusiastic students from schools, colleges and
              universities to join our three-month volunteer program. As a
              volunteer, you will have opportunities to work with different teams,
              gain practical experience, develop professional skills and participate
              in 12 free skill-development sessions.
            </p>
            <p className="font-medium text-ink">
              Please note that this is a completely voluntary and unpaid program. No
              salary or financial compensation will be provided.
            </p>
          </div>
        </header>

        <VolunteerProgramForm />
      </PageContainer>
    </SiteShell>
  );
}
