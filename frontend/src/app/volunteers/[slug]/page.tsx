import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ShareBar } from "@/components/editorial/ShareBar";
import { VolunteerApplicationForm } from "@/components/forms/VolunteerApplicationForm";
import { getOpenVolunteerRoleBySlug, getPublicSettings } from "@/lib/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const role = await getOpenVolunteerRoleBySlug(slug);
  if (!role) {
    return { title: "Role unavailable", robots: { index: false, follow: false } };
  }
  return {
    title: role.title,
    description: role.shortDescription,
    alternates: { canonical: `/volunteers/${role.slug}` },
  };
}

export default async function VolunteerRoleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [role, settings] = await Promise.all([
    getOpenVolunteerRoleBySlug(slug),
    getPublicSettings(),
  ]);

  if (!role) {
    notFound();
  }

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <div className="mx-auto max-w-4xl space-y-10">
          <nav aria-label="Breadcrumb" className="text-sm">
            <Link
              href="/volunteers"
              className="font-medium text-brand-primary underline-offset-4 hover:underline"
            >
              ← Back to open volunteer roles
            </Link>
          </nav>

          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">
                {role.workMode}
                {role.location ? ` · ${role.location}` : ""}
              </Badge>
              <Badge variant="neutral">{role.paymentStatus}</Badge>
              {role.deadline ? (
                <Badge variant="warning">
                  Deadline:{" "}
                  {new Date(role.deadline).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </Badge>
              ) : null}
            </div>

            <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {role.title}
            </h1>
            <p className="text-base leading-relaxed text-muted">
              {role.shortDescription}
            </p>
            <div>
              <Button href="#apply" variant="primary">
                Apply for this role
              </Button>
            </div>
            <ShareBar
              canonicalPath={`/volunteers/${role.slug}`}
              title={role.title}
              summary={role.shortDescription}
            />
          </header>

          <section
            aria-label="Role specifications"
            className="grid gap-6 rounded-xl border border-border bg-surface-soft p-6 sm:grid-cols-2"
          >
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Duties
              </h2>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink">
                {role.duties}
              </p>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Expected output
              </h2>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink">
                {role.expectedOutput}
              </p>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Required skills &amp; experience
              </h2>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink">
                {role.requiredSkills}
              </p>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Hours &amp; duration
                </h2>
                <p className="mt-1 text-ink">
                  {role.hoursPerWeek} · {role.duration}
                </p>
              </div>
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Supervisor / team contact
                </h2>
                <p className="mt-1 text-ink">{role.supervisorLabel}</p>
              </div>
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Compensation
                </h2>
                <p className="mt-1 text-ink">{role.paymentStatus}</p>
              </div>
            </div>
          </section>

          <section id="apply" aria-label="Volunteer application">
            <VolunteerApplicationForm roleId={role.id} roleTitle={role.title} />
          </section>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
