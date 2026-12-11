import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Copyright & Permissions",
  description: "Copyright, permissions, and rights clearance standards for FrontQuil.",
  alternates: { canonical: "/copyright-permissions" },
};

export default async function CopyrightPermissionsPage() {
  const settings = await getPublicSettings();

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Copyright &amp; Permissions
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            Contributors must own copyright or hold explicit written permission for
            all submitted text, data visualisations, and imagery. Providing a credit
            or source link alone is not sufficient permission to republish protected
            material.
          </p>
          <p className="text-sm leading-relaxed text-muted">
            If you believe any published material infringes your copyright or
            requires attribution adjustment, please report it via our{" "}
            <Link href="/corrections" className="text-brand-primary hover:underline">
              Corrections &amp; Rights Concerns
            </Link>{" "}
            page.
          </p>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
