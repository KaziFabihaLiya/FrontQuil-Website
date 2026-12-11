import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { EditorialListingClient } from "@/components/editorial/EditorialListingClient";
import { getArticles, getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Independent News, Trends, and Insights on work, business, skills, technology, and economy.",
  alternates: {
    canonical: "/insights",
  },
};

const INSIGHT_FILTERS = [
  {
    key: "content_type",
    label: "Type",
    options: [
      { label: "News", value: "News" },
      { label: "Trend", value: "Trend" },
      { label: "Insight", value: "Insight" },
    ],
  },
  {
    key: "topic",
    label: "Topic",
    options: [
      { label: "Work & Careers", value: "Work & Careers" },
      { label: "Business & Entrepreneurship", value: "Business & Entrepreneurship" },
      { label: "Skills & Learning", value: "Skills & Learning" },
      { label: "Technology & AI", value: "Technology & AI" },
      { label: "Economy & Policy", value: "Economy & Policy" },
    ],
  },
  {
    key: "geography",
    label: "Geography",
    options: [
      { label: "Bangladesh", value: "Bangladesh" },
      { label: "Global", value: "Global" },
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

export default async function InsightsPage({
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
      section: "insights",
      content_type: pick("content_type"),
      topic: pick("topic"),
      geography: pick("geography"),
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
            Insights
          </h1>
          <p className="text-base text-muted">
            Independent reporting, trends, and analysis across work, business, skills, technology, and policy.
          </p>
        </header>

        <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-surface-soft" />}>
          <EditorialListingClient
            section="insights"
            filterDefinitions={INSIGHT_FILTERS}
            initialItems={initial.results}
            initialCount={initial.count}
          />
        </Suspense>
      </PageContainer>
    </SiteShell>
  );
}
