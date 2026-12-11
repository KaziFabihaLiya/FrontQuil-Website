import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, Calendar, CheckCircle2, Globe, ShieldCheck } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { VolunteerTeamsShowcase } from "@/components/programs/VolunteerTeamsShowcase";
import { VOLUNTEER_RECRUITMENT_STEPS } from "@/lib/programData";
import { getOpenVolunteerRoles, getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Volunteer Program (3-Month)",
  description:
    "FrontQuil Volunteer Recruitment – Three-Month Program for students from schools, colleges, and universities.",
  alternates: { canonical: "/volunteers" },
};

export default async function VolunteersPage() {
  const [roles, settings] = await Promise.all([
    getOpenVolunteerRoles(),
    getPublicSettings(),
  ]);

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
              <Badge variant="brand">3-Month / 12-Week Program</Badge>
              <Badge variant="neutral">Completely Free · Unpaid</Badge>
              <Badge variant="neutral">Online Teamwork</Badge>
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              FrontQuil Volunteer Recruitment – Three-Month Program
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted">
              Open to enthusiastic students from schools, colleges, and universities.
              Gain practical experience, collaborate across teams, build your network,
              and join 12 weekly skill-development sessions (60–90 minutes via Google
              Meet or Zoom).
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button href="/volunteers/apply" variant="primary" size="lg">
                Apply to the 3-Month Program
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="#teams" variant="outline" size="lg">
                Explore the 7 Teams
              </Button>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-surface p-5 text-sm lg:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Program Facts
            </h2>
            <ul className="space-y-2.5 text-ink">
              <li className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  <strong>Duration:</strong> Three months (12 weeks)
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  <strong>Format:</strong> Online teamwork, WhatsApp &amp; Google Meet / Zoom
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  <strong>Cost &amp; Pay:</strong> Completely free; voluntary &amp; unpaid (no salary or financial compensation)
                </span>
              </li>
            </ul>
          </div>
        </header>

        {/* 7 Volunteer Teams */}
        <section id="teams" aria-labelledby="teams-heading" className="space-y-6">
          <div className="space-y-2 border-b border-border pb-4">
            <h2 id="teams-heading" className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              Seven Volunteer Teams
            </h2>
            <p className="text-sm text-muted">
              Select a team to view its responsibilities. Volunteers may be assigned
              to one primary team based on interest and ability, with opportunities to
              collaborate across teams.
            </p>
          </div>
          <VolunteerTeamsShowcase />
        </section>

        {/* Recruitment Process & Certificate Eligibility */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-border bg-surface p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-serif text-2xl font-bold text-ink">
              Recruitment Process
            </h2>
            <ol className="space-y-3">
              {VOLUNTEER_RECRUITMENT_STEPS.map((step, i) => (
                <li key={step} className="flex items-start gap-3 text-sm text-ink">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EBF2FE] font-mono text-xs font-bold text-brand-deep">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
            <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted">
              <strong>Screening criteria:</strong> Genuine interest, willingness to
              learn, communication, teamwork, commitment, availability, and preferred
              working areas. Previous experience is <strong>not mandatory</strong>.
            </p>
          </div>

          <div className="flex flex-col justify-between space-y-5 rounded-xl border border-[#C5DBFC] bg-[#F7FAFF] p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-primary">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Certificate Eligibility</span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-ink">
                Volunteer Experience Certificate
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Volunteers who successfully complete the three-month program may
                receive an official FrontQuil Volunteer Experience Certificate. A
                certificate is earned through active completion—not guaranteed upon
                application or selection.
              </p>
              <ul className="space-y-2 pt-2 text-xs text-ink">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                  <span>Attend at least 10 of 12 weekly skill-development sessions</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                  <span>Complete assigned team responsibilities &amp; regular communication</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                  <span>Participate through the three-month period &amp; submit a final reflection/activity report</span>
                </li>
              </ul>
            </div>

            <Button href="/volunteers/apply" variant="primary" className="w-full">
              Apply to the 3-Month Program
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </section>

        {/* Optional Individual Open Roles (if any published in CMS) */}
        {roles.length > 0 ? (
          <section aria-labelledby="specific-roles-heading" className="space-y-6">
            <div className="border-b border-border pb-4">
              <h2 id="specific-roles-heading" className="font-serif text-2xl font-bold text-ink">
                Specific Open Volunteer Roles
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {roles.map((role) => (
                <article
                  key={role.id}
                  className="flex flex-col justify-between rounded-xl border border-border bg-surface p-6"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="brand">{role.workMode}</Badge>
                      <Badge variant="neutral">{role.paymentStatus}</Badge>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-ink">
                      <Link href={`/volunteers/${role.slug}`} className="hover:text-brand-primary">
                        {role.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted">{role.shortDescription}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
                    <span>{role.hoursPerWeek} · {role.duration}</span>
                    <Button href={`/volunteers/${role.slug}`} variant="outline" size="sm">
                      View role
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </PageContainer>
    </SiteShell>
  );
}
