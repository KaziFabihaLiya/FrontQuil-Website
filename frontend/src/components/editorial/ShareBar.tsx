"use client";

import React, { useState, useSyncExternalStore } from "react";

interface ShareBarProps {
  canonicalPath: string;
  title: string;
  summary: string;
}

const emptySubscribe = () => () => {};

export function ShareBar({ canonicalPath, title, summary }: ShareBarProps) {
  const [copied, setCopied] = useState(false);
  const canNativeShare = useSyncExternalStore(
    emptySubscribe,
    () => typeof navigator !== "undefined" && "share" in navigator,
    () => false
  );

  const siteBase = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://frontquil.com"
  ).replace(/\/$/, "");
  const shareUrl = `${siteBase}${canonicalPath}`;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`${title} — ${shareUrl}`);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  async function handleNativeShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: summary, url: shareUrl });
      } catch {
        // User cancelled share sheet
      }
    }
  }

  const linkClass =
    "inline-flex items-center rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand-primary hover:text-brand-primary";

  return (
    <div
      aria-label="Share this page"
      className="flex flex-wrap items-center gap-2 py-2"
    >
      <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted">
        Share:
      </span>
      <a
        href={`https://wa.me/?text=${encodedText}`}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        WhatsApp
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        LinkedIn
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        Facebook
      </a>
      <button type="button" onClick={handleCopy} className={linkClass}>
        {copied ? "Link copied" : "Copy link"}
      </button>
      {canNativeShare ? (
        <button type="button" onClick={handleNativeShare} className={linkClass}>
          Share…
        </button>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {copied ? "Canonical link copied to clipboard." : ""}
      </span>
    </div>
  );
}
