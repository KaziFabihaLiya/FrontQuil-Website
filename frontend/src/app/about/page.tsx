import React from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { Button } from "@/components/ui/Button";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "About FrontQuil, our audience, ASCEND International Limited's role, and our independent editorial approach.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const settings = await getPublicSettings();
  const aboutDescription =
    settings?.aboutDescription ||
    settings?.description ||
    "FrontQuil is an independent editorial and participation platform published by ASCEND International Limited, covering work, business, skills, technology, and economy.";
  const aboutImageUrl = settings?.aboutImageUrl || "";

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <div className="mx-auto max-w-4xl space-y-10">
          <header className="grid gap-8 items-center md:grid-cols-12">
            <div className={`space-y-4 ${aboutImageUrl ? "md:col-span-7" : "md:col-span-12"}`}>
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
                About FrontQuil
              </span>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Independent insights &amp; community participation
              </h1>
              <p className="whitespace-pre-line text-base leading-relaxed text-muted">
                {aboutDescription}
              </p>
            </div>

            {aboutImageUrl ? (
              <div className="aspect-[16/11] w-full overflow-hidden rounded-xl border border-border bg-surface-soft md:col-span-5">
                <img
                  src={aboutImageUrl}
                  alt="About FrontQuil"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
          </header>

          <div className="grid gap-6 border-t border-border pt-8 md:grid-cols-3">
            <section className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-ink">
                Our editorial approach
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                FrontQuil separates independent reporting and analysis (
                <strong className="text-ink">Insights</strong>) from first-hand
                accounts (<strong className="text-ink">Stories</strong>), and clearly
                discloses any commercial or sponsored placement.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-ink">
                Who we serve
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Students, professionals, founders, educators, and organisations in
                Bangladesh and globally navigating careers, entrepreneurship, skills,
                and AI.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-ink">
                ASCEND International Limited
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                FrontQuil is commissioned and published by ASCEND International
                Limited, governed by transparent editorial standards and consent
                controls.
              </p>
            </section>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-border pt-6">
            <Button href="/volunteers/apply" variant="primary">
              Join as a Volunteer
            </Button>
            <Button href="/contributors/apply" variant="outline">
              Register as a Contributor
            </Button>
            <Button href="/partner-with-us" variant="secondary">
              Partner with us
            </Button>
          </div>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
