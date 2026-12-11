import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://frontquil.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/volunteers/apply", "/contributors/apply", "/application/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
