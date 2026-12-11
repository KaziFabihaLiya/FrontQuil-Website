import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://frontquil.com").replace(/\/$/, "");

  const staticRoutes = [
    "",
    "/insights",
    "/stories",
    "/volunteers",
    "/contributors",
    "/partner-with-us",
    "/about",
    "/contact",
    "/guidelines",
    "/privacy",
    "/terms",
    "/copyright-permissions",
    "/corrections",
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1.0 : 0.7,
  }));

  const [insights, stories] = await Promise.all([
    getArticles({ section: "insights" }),
    getArticles({ section: "stories" }),
  ]);

  const articleRoutes = [...insights.results, ...stories.results].map((item) => ({
    url: `${siteUrl}/${item.section}/${item.slug}`,
    lastModified: item.publishedAt,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...articleRoutes];
}
