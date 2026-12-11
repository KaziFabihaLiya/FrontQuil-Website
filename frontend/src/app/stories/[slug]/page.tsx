import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { ArticleDetailView } from "@/components/editorial/ArticleDetailView";
import { getArticleBySlug, getPublicSettings } from "@/lib/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article || article.section !== "stories") {
    return { title: "Story not found", robots: { index: false, follow: false } };
  }
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/stories/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.summary,
      type: "article",
      publishedTime: article.publishedAt,
      images: article.imageUrl ? [{ url: article.imageUrl }] : undefined,
    },
    twitter: {
      card: article.imageUrl ? "summary_large_image" : "summary",
      title: article.title,
      description: article.summary,
    },
  };
}

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, settings] = await Promise.all([
    getArticleBySlug(slug),
    getPublicSettings(),
  ]);

  if (!article || article.section !== "stories") {
    notFound();
  }

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-8 sm:py-12">
        <ArticleDetailView article={article} />
      </PageContainer>
    </SiteShell>
  );
}
