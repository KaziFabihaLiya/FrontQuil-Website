import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { EditorialListingClient } from "@/components/editorial/EditorialListingClient";
import { getArticles, getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Stories",
  description:
    "First-hand Personal Stories and Organisation Journeys shared by practitioners and teams.",
  alternates: {
    canonical: "/stories",
  },
};

const STORY_FILTERS = [
  {
    key: "journey_type",
    label: "Journey Type",
    options: [
      { label: "Personal Story", value: "Personal Story" },
      { label: "Organisation Journey", value: "Organisation Journey" },
    ],
  },
  {
    key: "language",
    label: "Language",
    options: [
      { label: "English", value: "en" },
      { label: "বাংলা (Bangla)", value: "bn" },
    ],
  },
];

export default async function StoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (key: string) => {
    const val = sp[key];
    return typeof val === "string" ? val : undefined;
  };

  const [initial, settings] = await Promise.all([
    getArticles({
      section: "stories",
      journey_type: pick("journey_type"),
      language: pick("language"),
      page: Number(pick("page") ?? "1") || 1,
    }),
    getPublicSettings(),
  ]);

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="space-y-8 py-8 sm:py-12">
        <header className="max-w-3xl space-y-2">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Stories
          </h1>
          <p className="text-base text-muted">
            First-hand Personal Stories and Organisation Journeys — distinct from independent editorial analysis.
          </p>
        </header>

        <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-surface-soft" />}>
          <EditorialListingClient
            section="stories"
            filterDefinitions={STORY_FILTERS}
            initialItems={initial.results}
            initialCount={initial.count}
          />
        </Suspense>
      </PageContainer>
    </SiteShell>
  );
}
