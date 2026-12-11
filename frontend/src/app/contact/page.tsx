import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Contact",
  description: "Official contact channels and participation routes for FrontQuil.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const hasDirectContact = Boolean(
    settings?.publicContactEmail ||
      settings?.publicContactPhone ||
      settings?.publicContactAddress
  );

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <header className="space-y-3">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Contact FrontQuil
            </h1>
            <p className="text-base leading-relaxed text-muted">
              Use the dedicated routes below so your message reaches the right team
              with a tracked reference number.
            </p>
          </header>

          <div className="grid gap-4 sm:grid-cols-3">
            <Link
              href="/contributors"
              className="rounded-lg border border-border bg-surface p-5 hover:border-brand-primary"
            >
              <h2 className="font-serif text-lg font-bold text-ink">
                Editorial pitches
              </h2>
              <p className="mt-1 text-sm text-muted">
                Submit an Insight pitch, draft, or Story →
              </p>
            </Link>
            <Link
              href="/volunteers"
              className="rounded-lg border border-border bg-surface p-5 hover:border-brand-primary"
            >
              <h2 className="font-serif text-lg font-bold text-ink">
                Volunteering
              </h2>
              <p className="mt-1 text-sm text-muted">
                View open roles and apply →
              </p>
            </Link>
            <Link
              href="/partner-with-us"
              className="rounded-lg border border-border bg-surface p-5 hover:border-brand-primary"
            >
              <h2 className="font-serif text-lg font-bold text-ink">
                Partnerships
              </h2>
              <p className="mt-1 text-sm text-muted">
                Submit a commercial enquiry →
              </p>
            </Link>
          </div>

          <section className="rounded-xl border border-border bg-surface-soft p-6 space-y-3 text-sm">
            <h2 className="font-serif text-xl font-bold text-ink">
              Direct organisation details
            </h2>
            {hasDirectContact ? (
              <dl className="space-y-2">
                {settings?.publicContactEmail ? (
                  <div>
                    <dt className="font-semibold text-ink">Email</dt>
                    <dd className="text-muted">
                      <a
                        href={`mailto:${settings.publicContactEmail}`}
                        className="text-brand-primary hover:underline"
                      >
                        {settings.publicContactEmail}
                      </a>
                    </dd>
                  </div>
                ) : null}
                {settings?.publicContactPhone ? (
                  <div>
                    <dt className="font-semibold text-ink">Phone</dt>
                    <dd className="text-muted">{settings.publicContactPhone}</dd>
                  </div>
                ) : null}
                {settings?.publicContactAddress ? (
                  <div>
                    <dt className="font-semibold text-ink">Address</dt>
                    <dd className="whitespace-pre-line text-muted">
                      {settings.publicContactAddress}
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : (
              <p className="text-muted">
                Direct email and office details are configurable in site settings by
                ASCEND International Limited. For corrections or rights concerns,
                please see our{" "}
                <Link href="/corrections" className="text-brand-primary hover:underline">
                  Corrections &amp; Rights page
                </Link>
                .
              </p>
            )}
          </section>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
