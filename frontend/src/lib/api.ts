import type {
  AuthorSummary,
  EditorialItem,
  SiteFooterSettings,
} from "@/types/editorial";

const BACKEND_ORIGIN =
  process.env.BACKEND_ORIGIN?.replace(/\/$/, "") || "http://127.0.0.1:8000";

const API_BASE =
  typeof window === "undefined"
    ? process.env.BACKEND_INTERNAL_URL?.replace(/\/$/, "") ||
      `${BACKEND_ORIGIN}/api/v1`
    : "/api/v1";

export interface ArticleSourceItem {
  id: number;
  label: string;
  url: string;
}

export interface ArticleTranslationLink {
  slug: string;
  section: "insights" | "stories";
  language: "en" | "bn";
  title: string;
}

export interface EditorialDetailItem extends EditorialItem {
  bodyHtml: string;
  correctionNote?: string | null;
  sources: ArticleSourceItem[];
  relatedArticles: EditorialItem[];
  translations: ArticleTranslationLink[];
}

export interface HomepagePayload {
  lead: EditorialItem | null;
  featuredArticles: EditorialItem[];
  stories: EditorialItem[];
  volunteers: AuthorSummary[];
  contributors: AuthorSummary[];
}

export interface PaginatedArticlesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: EditorialItem[];
}

function mapAuthor(raw: Record<string, unknown> | null | undefined): AuthorSummary | null {
  if (!raw) return null;
  return {
    id: String(raw.id ?? ""),
    displayName: String(raw.display_name ?? ""),
    slug: String(raw.slug ?? ""),
    bio: (raw.bio as string) || null,
    avatarUrl: (raw.avatar_url as string) || null,
    roleLabel: (raw.role_label as string) || null,
  };
}

function mapArticleCard(raw: Record<string, unknown>): EditorialItem {
  return {
    id: String(raw.id ?? ""),
    slug: String(raw.slug ?? ""),
    section: (raw.section as "insights" | "stories") ?? "insights",
    contentType: (raw.content_type as EditorialItem["contentType"]) || null,
    topic: (raw.topic as EditorialItem["topic"]) || null,
    journeyType: (raw.journey_type as EditorialItem["journeyType"]) || null,
    geography: (raw.geography as EditorialItem["geography"]) ?? "Bangladesh",
    language: (raw.language as EditorialItem["language"]) ?? "en",
    title: String(raw.title ?? ""),
    summary: String(raw.summary ?? ""),
    imageUrl: (raw.image_url as string) || null,
    imageAlt: (raw.image_alt as string) || null,
    imageCredit: (raw.image_credit as string) || null,
    publishedAt: String(raw.published_at ?? new Date(0).toISOString()),
    readTimeMinutes: typeof raw.read_time_minutes === "number" ? raw.read_time_minutes : null,
    isSponsored: Boolean(raw.is_sponsored),
    sponsorLabel: (raw.sponsor_label as string) || null,
    author: mapAuthor(raw.author as Record<string, unknown> | null | undefined),
  };
}

async function safeFetchJson<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getHomepageData(): Promise<HomepagePayload> {
  const data = await safeFetchJson<{
    lead: Record<string, unknown> | null;
    featured_articles: Record<string, unknown>[];
    stories: Record<string, unknown>[];
    volunteers: Record<string, unknown>[];
    contributors: Record<string, unknown>[];
  }>("/editorial/homepage/");

  if (!data) {
    return {
      lead: null,
      featuredArticles: [],
      stories: [],
      volunteers: [],
      contributors: [],
    };
  }

  return {
    lead: data.lead ? mapArticleCard(data.lead) : null,
    featuredArticles: (data.featured_articles ?? []).map(mapArticleCard),
    stories: (data.stories ?? []).map(mapArticleCard),
    volunteers: (data.volunteers ?? [])
      .map(mapAuthor)
      .filter((a): a is AuthorSummary => a !== null),
    contributors: (data.contributors ?? [])
      .map(mapAuthor)
      .filter((a): a is AuthorSummary => a !== null),
  };
}

export async function getArticles(params: {
  section?: "insights" | "stories";
  content_type?: string;
  topic?: string;
  journey_type?: string;
  geography?: string;
  language?: string;
  page?: number;
}): Promise<PaginatedArticlesResponse> {
  const qs = new URLSearchParams();
  if (params.section) qs.set("section", params.section);
  if (params.content_type) qs.set("content_type", params.content_type);
  if (params.topic) qs.set("topic", params.topic);
  if (params.journey_type) qs.set("journey_type", params.journey_type);
  if (params.geography) qs.set("geography", params.geography);
  if (params.language) qs.set("language", params.language);
  if (params.page && params.page > 1) qs.set("page", String(params.page));

  const query = qs.toString();
  const data = await safeFetchJson<{
    count: number;
    next: string | null;
    previous: string | null;
    results: Record<string, unknown>[];
  }>(`/editorial/articles/${query ? `?${query}` : ""}`);

  if (!data) {
    return { count: 0, next: null, previous: null, results: [] };
  }

  return {
    count: data.count ?? 0,
    next: data.next ?? null,
    previous: data.previous ?? null,
    results: (data.results ?? []).map(mapArticleCard),
  };
}

export async function getArticleBySlug(
  slug: string
): Promise<EditorialDetailItem | null> {
  const raw = await safeFetchJson<Record<string, unknown>>(
    `/editorial/articles/${encodeURIComponent(slug)}/`
  );
  if (!raw) return null;

  return {
    ...mapArticleCard(raw),
    bodyHtml: String(raw.body_html ?? ""),
    correctionNote: (raw.correction_note as string) || null,
    sources: ((raw.sources as Record<string, unknown>[]) ?? []).map((s) => ({
      id: Number(s.id ?? 0),
      label: String(s.label ?? ""),
      url: String(s.url ?? ""),
    })),
    relatedArticles: ((raw.related_articles as Record<string, unknown>[]) ?? []).map(
      mapArticleCard
    ),
    translations: ((raw.translations as Record<string, unknown>[]) ?? []).map(
      (t) => ({
        slug: String(t.slug ?? ""),
        section: (t.section as "insights" | "stories") ?? "insights",
        language: (t.language as "en" | "bn") ?? "en",
        title: String(t.title ?? ""),
      })
    ),
  };
}

export interface VolunteerRoleItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  duties: string;
  expectedOutput: string;
  requiredSkills: string;
  hoursPerWeek: string;
  duration: string;
  workMode: string;
  location: string;
  supervisorLabel: string;
  paymentStatus: string;
  deadline: string | null;
}

function mapVolunteerRole(raw: Record<string, unknown>): VolunteerRoleItem {
  return {
    id: String(raw.id ?? ""),
    title: String(raw.title ?? ""),
    slug: String(raw.slug ?? ""),
    shortDescription: String(raw.short_description ?? ""),
    duties: String(raw.duties ?? ""),
    expectedOutput: String(raw.expected_output ?? ""),
    requiredSkills: String(raw.required_skills ?? ""),
    hoursPerWeek: String(raw.hours_per_week ?? ""),
    duration: String(raw.duration ?? ""),
    workMode: String(raw.work_mode ?? "Remote"),
    location: String(raw.location ?? ""),
    supervisorLabel: String(raw.supervisor_label ?? "Editorial & Operations Team"),
    paymentStatus: String(raw.payment_status ?? "Unpaid / Voluntary"),
    deadline: (raw.deadline as string) || null,
  };
}

export async function getOpenVolunteerRoles(): Promise<VolunteerRoleItem[]> {
  const data = await safeFetchJson<{ results?: Record<string, unknown>[] } | Record<string, unknown>[]>(
    "/volunteers/roles/"
  );
  if (!data) return [];
  const rows = Array.isArray(data) ? data : data.results ?? [];
  return rows.map(mapVolunteerRole);
}

export async function getOpenVolunteerRoleBySlug(
  slug: string
): Promise<VolunteerRoleItem | null> {
  const raw = await safeFetchJson<Record<string, unknown>>(
    `/volunteers/roles/${encodeURIComponent(slug)}/`
  );
  if (!raw) return null;
  return mapVolunteerRole(raw);
}

export interface PublicSettingsPayload extends SiteFooterSettings {
  aboutDescription: string;
  aboutImageUrl: string;
  contributorResponseWording: string;
  publicContactEmail: string;
  publicContactAddress: string;
  publicContactPhone: string;
  correctionsEmail: string;
  contributorTypes: string[];
}

export async function getPublicSettings(): Promise<PublicSettingsPayload | null> {
  const raw = await safeFetchJson<Record<string, unknown>>("/core/settings/");
  if (!raw) return null;
  return {
    description: String(raw.site_description ?? ""),
    aboutDescription: String(raw.about_description ?? raw.site_description ?? ""),
    aboutImageUrl: String(raw.about_image_url ?? ""),
    copyrightText: "© 2026 FrontQuil · ASCEND International Limited. All rights reserved.",
    contributorResponseWording: String(
      raw.contributor_response_wording ??
        "Every submission receives an immediate reference number and is reviewed by our editorial team."
    ),
    publicContactEmail: String(raw.public_contact_email ?? ""),
    publicContactAddress: String(raw.public_contact_address ?? ""),
    publicContactPhone: String(raw.public_contact_phone ?? ""),
    correctionsEmail: String(raw.corrections_email ?? ""),
    contributorTypes: Array.isArray(raw.contributor_types)
      ? raw.contributor_types.map(String).filter(Boolean)
      : [],
    socialLinks: {
      facebook: (raw.facebook_url as string) || undefined,
      instagram: (raw.instagram_url as string) || undefined,
      linkedin: (raw.linkedin_url as string) || undefined,
    },
  };
}
