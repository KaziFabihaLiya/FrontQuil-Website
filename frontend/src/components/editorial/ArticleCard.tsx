import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { EditorialItem } from "@/types/editorial";

interface ArticleCardProps {
  item: EditorialItem;
}

export function ArticleCard({ item }: ArticleCardProps) {
  const href = `/${item.section}/${item.slug}`;
  const isBangla = item.language === "bn";
  const categoryLabel =
    item.section === "stories"
      ? item.journeyType ?? "Story"
      : item.contentType ?? "Insight";

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-[#C5DBFC]">
      <Link href={href} className="block aspect-[16/10] w-full overflow-hidden bg-surface-soft">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.imageAlt ?? item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface-soft text-xs font-medium text-muted">
            FrontQuil Editorial
          </div>
        )}
      </Link>

      <div
        lang={isBangla ? "bn" : "en"}
        className={`flex flex-1 flex-col p-4 sm:p-5 ${isBangla ? "font-bn" : ""}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{categoryLabel}</Badge>
          {item.topic ? <Badge variant="neutral">{item.topic}</Badge> : null}
          {item.isSponsored ? (
            <Badge variant="sponsored">{item.sponsorLabel || "Sponsored"}</Badge>
          ) : null}
        </div>

        <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-ink underline-offset-4 group-hover:text-brand-primary group-hover:underline">
          <Link href={href} className="focus:outline-none">
            {item.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
          {item.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted">
          <div className="flex items-center gap-2">
            <time dateTime={item.publishedAt}>
              {new Date(item.publishedAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </time>
            {item.readTimeMinutes ? <span>· {item.readTimeMinutes} min</span> : null}
          </div>
          <ArrowRight
            aria-hidden="true"
            className="h-3.5 w-3.5 text-brand-primary transition-transform duration-200 group-hover:translate-x-1"
          />
        </div>
      </div>
    </article>
  );
}
