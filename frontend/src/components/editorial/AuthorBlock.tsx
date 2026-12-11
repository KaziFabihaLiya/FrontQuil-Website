import React from "react";
import Link from "next/link";
import type { AuthorSummary } from "@/types/editorial";

interface AuthorBlockProps {
  author: AuthorSummary;
  workHref?: string;
}

export function AuthorBlock({ author, workHref }: AuthorBlockProps) {
  const initials = author.displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex items-start gap-4 rounded-lg border border-border bg-surface p-4">
      {author.avatarUrl ? (
        <img
          src={author.avatarUrl}
          alt={author.displayName}
          loading="lazy"
          className="h-12 w-12 shrink-0 rounded-full object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EBF2FE] font-serif text-sm font-bold text-brand-deep"
        >
          {initials || "FQ"}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-ink">
            {workHref ? (
              <Link href={workHref} className="hover:text-brand-primary hover:underline">
                {author.displayName}
              </Link>
            ) : (
              author.displayName
            )}
          </h3>
          {author.roleLabel ? (
            <span className="text-xs font-medium text-muted">{author.roleLabel}</span>
          ) : null}
        </div>
        {author.bio ? (
          <p className="mt-1 text-sm leading-relaxed text-muted">{author.bio}</p>
        ) : null}
      </div>
    </div>
  );
}
