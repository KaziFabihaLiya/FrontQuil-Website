import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { EditorialItem } from "@/types/editorial";

interface FeaturedLeadProps {
  item: EditorialItem | null;
}

export function FeaturedLead({ item }: FeaturedLeadProps) {
  if (!item) {
    return (
      <section
        aria-label="Featured invitation"
        className="rounded-xl border border-border bg-surface-soft p-6 sm:p-10"
      >
        <div className="max-w-2xl space-y-4">
          <Badge variant="brand">FrontQuil Editorial</Badge>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Independent insights & first-hand stories on work, business, and skills.
          </h1>
          <p className="text-base leading-relaxed text-muted">
            Our editorial team is curating upcoming features. Share a pitch or first-hand
            account, or explore open volunteer roles to help shape the platform.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button href="/contributors" variant="primary">
              Share your story
            </Button>
            <Button href="/volunteers" variant="outline">
              Volunteer with us
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const href = `/${item.section}/${item.slug}`;
  const isBangla = item.language === "bn";
  const categoryLabel =
    item.section === "stories"
      ? item.journeyType ?? "Story"
      : item.contentType ?? "Insight";

  return (
    <section
      aria-label="Featured story"
      className="grid gap-6 overflow-hidden rounded-xl border border-border bg-surface md:grid-cols-12 md:items-center"
    >
      <Link
        href={href}
        className="block aspect-[16/10] w-full overflow-hidden bg-surface-soft md:col-span-7 md:aspect-[16/11]"
      >
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.imageAlt ?? item.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface-soft text-sm font-medium text-muted">
            Featured Editorial
          </div>
        )}
      </Link>

      <div
        lang={isBangla ? "bn" : "en"}
        className={`flex flex-col justify-center p-6 sm:p-8 md:col-span-5 ${
          isBangla ? "font-bn" : ""
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{categoryLabel}</Badge>
          {item.topic ? <Badge variant="neutral">{item.topic}</Badge> : null}
          {item.isSponsored ? (
            <Badge variant="sponsored">{item.sponsorLabel || "Sponsored"}</Badge>
          ) : null}
        </div>

        <h1 className="mt-4 font-serif text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl lg:text-4xl">
          <Link href={href} className="hover:text-brand-primary">
            {item.title}
          </Link>
        </h1>

        <p className="mt-3 text-base leading-relaxed text-muted">{item.summary}</p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
          {item.author ? <span>By {item.author.displayName}</span> : null}
          <span aria-hidden="true">·</span>
          <time dateTime={item.publishedAt}>
            {new Date(item.publishedAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </time>
        </div>

        <div className="mt-6">
          <Button href={href} variant="primary">
            Read article
          </Button>
        </div>
      </div>
    </section>
  );
}
