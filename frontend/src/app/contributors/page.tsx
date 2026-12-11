import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, CheckCircle2, Clock, PenSquare, Users } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ContributorActivitiesPanel } from "@/components/programs/ContributorActivitiesPanel";
import {
  CONTRIBUTOR_RECOGNITION,
  CONTRIBUTOR_SELECTION_STEPS,
  CONTRIBUTOR_TYPES,
} from "@/lib/programData";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Contributor Program",
  description:
    "FrontQuil Contributor Registration – Share Your Knowledge, Inspire Students.",
  alternates: { canonical: "/contributors" },
};

export default async function ContributorsPage() {
  const settings = await getPublicSettings();
  const contributorTypes =
    settings?.contributorTypes && settings.contributorTypes.length > 0
      ? settings.contributorTypes
      : CONTRIBUTOR_TYPES;

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="space-y-16 py-8 sm:py-12">
        {/* Program Hero */}
        <header className="grid gap-8 rounded-2xl border border-border bg-surface-soft p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">Contributor Program</Badge>
              <Badge variant="neutral">Voluntary · Flexible Availability</Badge>
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              FrontQuil Contributor Registration – Share Your Knowledge, Inspire Students
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted">
              We invite experienced corporate professionals, teachers, lecturers,
              researchers, academics, entrepreneurs, business owners, freelancers,
              industry experts, retired professionals, and skilled individuals to
              connect with students through practical guidance and networking.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button href="/contributors/apply" variant="primary" size="lg">
                Register as a Contributor
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="/contributors/pitch" variant="outline" size="lg">
                <PenSquare className="h-4 w-4" aria-hidden="true" />
                Submit an Article Pitch / Story Draft
              </Button>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-surface p-5 text-sm lg:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Program Facts
            </h2>
            <ul className="space-y-2.5 text-ink">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  <strong>Flexibility:</strong> Choose preferred activities and availability—no obligation to join every activity.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  <strong>Compensation:</strong> Completely voluntary; no salary or financial compensation.
                </span>
              </li>
            </ul>
          </div>
        </header>

        {/* Contributor Types */}
        <section aria-labelledby="types-heading" className="space-y-6">
          <div className="space-y-2 border-b border-border pb-4">
            <h2 id="types-heading" className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              Who Can Join as a Contributor
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {contributorTypes.map((type, idx) => (
              <div
                key={type}
                className="rounded-xl border border-border bg-surface p-5"
              >
                <span className="font-mono text-xs font-semibold text-brand-primary">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 font-serif text-lg font-bold text-ink">
                  {type}
                </h3>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Contributor Activities */}
        <section aria-labelledby="activities-heading" className="space-y-6">
          <div className="space-y-2 border-b border-border pb-4">
            <h2 id="activities-heading" className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              Contributor Activities
            </h2>
            <p className="text-sm text-muted">
              Contributors may choose activities according to their interests and
              availability. Select an activity below to learn more.
            </p>
          </div>
          <ContributorActivitiesPanel />
        </section>

        {/* Selection Process & Recognition */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-border bg-surface p-6 sm:p-8 lg:col-span-6">
            <h2 className="font-serif text-2xl font-bold text-ink">
              Contributor Selection Process
            </h2>
            <ol className="space-y-3">
              {CONTRIBUTOR_SELECTION_STEPS.map((step, i) => (
                <li key={step} className="flex items-start gap-3 text-sm text-ink">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EBF2FE] font-mono text-xs font-bold text-brand-deep">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
            <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted">
              <strong>Review criteria:</strong> Professional background, educational
              qualifications where relevant, work experience, expertise, and interest
              in supporting students.
            </p>
          </div>

          <div className="flex flex-col justify-between space-y-5 rounded-xl border border-[#C5DBFC] bg-[#F7FAFF] p-6 sm:p-8 lg:col-span-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-primary">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Possible Recognition</span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-ink">
                How Contributors Are Recognised
              </h2>
              <p className="text-xs leading-relaxed text-muted">
                Recognition depends on participation and suitability; not every form
                of recognition is promised to every applicant.
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-ink">
                {CONTRIBUTOR_RECOGNITION.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D9E6FC] pt-4">
              <Button href="/contributors/apply" variant="primary">
                Register as a Contributor
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Link
                href="/guidelines"
                className="text-xs font-semibold text-brand-primary hover:underline"
              >
                Editorial guidelines →
              </Link>
            </div>
          </div>
        </section>
      </PageContainer>
    </SiteShell>
  );
}
