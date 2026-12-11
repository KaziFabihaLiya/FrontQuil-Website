const API_BASE = "/api/v1";

/**
 * Sends strictly non-personal operational analytics events.
 * Never pass names, emails, drafts, or form answers.
 */
export function trackEvent(params: {
  eventType: string;
  path: string;
  articleSlug?: string;
}) {
  if (typeof window === "undefined") return;
  const sp = new URLSearchParams(window.location.search);

  fetch(`${API_BASE}/core/analytics/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event_type: params.eventType,
      path: params.path,
      article_slug: params.articleSlug ?? "",
      utm_source: sp.get("utm_source") ?? "",
      utm_medium: sp.get("utm_medium") ?? "",
      utm_campaign: sp.get("utm_campaign") ?? "",
    }),
  }).catch(() => {});
}
