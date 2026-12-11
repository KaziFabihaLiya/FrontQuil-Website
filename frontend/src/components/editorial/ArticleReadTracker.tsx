"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export function ArticleReadTracker({
  path,
  slug,
}: {
  path: string;
  slug: string;
}) {
  useEffect(() => {
    trackEvent({
      eventType: "article_read",
      path,
      articleSlug: slug,
    });
  }, [path, slug]);

  return null;
}
