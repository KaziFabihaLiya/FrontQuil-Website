export type EditorialSection = "insights" | "stories";
export type InsightType = "News" | "Trend" | "Insight";
export type InsightTopic =
  | "Work & Careers"
  | "Business & Entrepreneurship"
  | "Skills & Learning"
  | "Technology & AI"
  | "Economy & Policy";
export type StoryJourneyType = "Personal Story" | "Organisation Journey";
export type Geography = "Bangladesh" | "Global";
export type ContentLanguage = "en" | "bn";

export interface AuthorSummary {
  id: string;
  displayName: string;
  slug: string;
  bio?: string | null;
  avatarUrl?: string | null;
  roleLabel?: string | null;
}

export interface EditorialItem {
  id: string;
  slug: string;
  section: EditorialSection;
  contentType?: InsightType | null;
  topic?: InsightTopic | null;
  journeyType?: StoryJourneyType | null;
  geography: Geography;
  language: ContentLanguage;
  title: string;
  summary: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
  imageCredit?: string | null;
  publishedAt: string;
  readTimeMinutes?: number | null;
  isSponsored: boolean;
  sponsorLabel?: string | null;
  author?: AuthorSummary | null;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
}

export interface SiteFooterSettings {
  description: string;
  copyrightText: string;
  socialLinks: SocialLinks;
}
