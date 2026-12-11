import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { AuthorBlock } from "@/components/editorial/AuthorBlock";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import { ShareBar } from "@/components/editorial/ShareBar";
import { ArticleReadTracker } from "@/components/editorial/ArticleReadTracker";
import { ReadingProgress } from "@/components/editorial/ReadingProgress";
import type { EditorialDetailItem } from "@/lib/api";

interface ArticleDetailViewProps {
  article: EditorialDetailItem;
}

export function ArticleDetailView({ article }: ArticleDetailViewProps) {
  const isBangla = article.language === "bn";
  const parentHref = `/${article.section}`;
  const parentLabel = article.section === "stories" ? "Stories" : "Insights";
  const categoryLabel =
    article.section === "stories"
      ? article.journeyType ?? "Story"
      : article.contentType ?? "Insight";

  return (
    <>
      <ReadingProgress />
      <article
        lang={isBangla ? "bn" : "en"}
        className={`mx-auto max-w-4xl space-y-8 ${isBangla ? "font-bn" : ""}`}
      >
      {/* Persistent back-to-section navigation even for social traffic */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted">
        <Link
          href={parentHref}
          className="font-medium text-brand-primary underline-offset-4 hover:text-brand-deep hover:underline"
        >
          ← Back to {parentLabel}
        </Link>
        {article.topic ? (
          <>
            <span aria-hidden="true">/</span>
            <span>{article.topic}</span>
          </>
        ) : null}
      </nav>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{categoryLabel}</Badge>
          {article.topic ? <Badge variant="neutral">{article.topic}</Badge> : null}
          <Badge variant="neutral">{article.geography}</Badge>
          {article.isSponsored ? (
            <Badge variant="sponsored">
              {article.sponsorLabel || "Sponsored / Paid partnership"}
            </Badge>
          ) : null}
        </div>

        <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
          {article.title}
        </h1>

        <p className="text-lg leading-relaxed text-muted">{article.summary}</p>

        <div className="flex flex-wrap items-center gap-3 border-y border-border py-3 text-sm text-muted">
          {article.author ? (
            <span>
              By <strong className="text-ink">{article.author.displayName}</strong>
            </span>
          ) : null}
          <time dateTime={article.publishedAt}>
            {new Date(article.publishedAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
          {article.readTimeMinutes ? (
            <span>· {article.readTimeMinutes} min read</span>
          ) : null}
        </div>

        <ShareBar
          canonicalPath={`/${article.section}/${article.slug}`}
          title={article.title}
          summary={article.summary}
        />
        <ArticleReadTracker
          path={`/${article.section}/${article.slug}`}
          slug={article.slug}
        />

        {/* Link translation only when a real translation exists */}
        {article.translations.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Also available in:</span>
            {article.translations.map((tr) => (
              <Link
                key={tr.slug}
                href={`/${tr.section}/${tr.slug}`}
                className="font-medium text-brand-primary underline-offset-4 hover:underline"
              >
                {tr.language === "bn" ? "বাংলা (Bangla)" : "English"}
              </Link>
            ))}
          </div>
        ) : null}
      </header>

      {article.imageUrl ? (
        <figure className="space-y-2">
          <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-surface-soft">
            <img
              src={article.imageUrl}
              alt={article.imageAlt ?? article.title}
              className="h-full w-full object-cover"
            />
          </div>
          {article.imageCredit ? (
            <figcaption className="text-xs text-muted">
              Image credit: {article.imageCredit}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      {article.correctionNote ? (
        <aside
          aria-label="Editorial correction"
          className="rounded-lg border border-[#FED7AA] bg-[#FFEDD5] p-4 text-sm text-[#9A3412]"
        >
          <strong>Correction note:</strong> {article.correctionNote}
        </aside>
      ) : null}

      {/* Sanitised rich-text body */}
      <div
        className="space-y-4 text-base leading-relaxed text-ink [&_a]:text-brand-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-brand-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:mt-8 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mt-6 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-bold [&_li]:ml-5 [&_li]:list-disc"
        dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
      />

      {article.sources.length > 0 ? (
        <section aria-label="Sources" className="rounded-lg border border-border bg-surface-soft p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            Sources & References
          </h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            {article.sources.map((src) => (
              <li key={src.id}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand-primary underline-offset-4 hover:underline"
                >
                  {src.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {article.author ? (
        <section aria-label="Author">
          <AuthorBlock author={article.author} />
        </section>
      ) : null}

      {/* Participation CTA */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-surface-soft p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">
            Have a perspective or first-hand story?
          </h2>
          <p className="mt-1 text-sm text-muted">
            Contributors can submit a pitch or draft in English or Bangla without creating an account.
          </p>
        </div>
        <Button
          href={article.section === "stories" ? "/contributors?type=personal_story" : "/contributors"}
          variant="primary"
        >
          {article.section === "stories" ? "Share your story" : "Contribute to FrontQuil"}
        </Button>
      </section>

      {article.relatedArticles.length > 0 ? (
        <section aria-label="Related content" className="space-y-4 pt-4">
          <h2 className="font-serif text-2xl font-bold text-ink">Related reading</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {article.relatedArticles.slice(0, 3).map((rel) => (
              <ArticleCard key={rel.id} item={rel} />
            ))}
          </div>
        </section>
      ) : null}
      </article>
    </>
  );
}
