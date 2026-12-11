"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit3, ExternalLink, Plus, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { ImageUploadField } from "@/components/ui/ImageUploadField";
import { adminFetch } from "@/lib/adminApi";

interface AdminArticle {
  id: string;
  slug: string;
  section: "insights" | "stories";
  content_type: string;
  topic: string;
  journey_type: string;
  geography: string;
  language: "en" | "bn";
  title: string;
  summary: string;
  body_html: string;
  image_url: string;
  image_alt: string;
  image_credit: string;
  read_time_minutes: number | null;
  status: string;
  is_lead: boolean;
  is_featured: boolean;
  is_sponsored: boolean;
  sponsor_label: string;
  updated_at: string;
}

const INSIGHT_TYPES = ["News", "Trend", "Insight"];
const INSIGHT_TOPICS = [
  "Work & Careers",
  "Business & Entrepreneurship",
  "Skills & Learning",
  "Technology & AI",
  "Economy & Policy",
];
const JOURNEY_TYPES = ["Personal Story", "Organisation Journey"];

function htmlToPlainParagraphs(html: string): string {
  if (!html) return "";
  return html
    .replace(/<\/p>\s*<p>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function plainParagraphsToHtml(text: string): string {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  if (blocks.length === 0) return "<p></p>";
  return blocks
    .map((b) => `<p>${b.replace(/\n/g, "<br />")}</p>`)
    .join("\n");
}

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  in_review: "In Review",
  approved: "Approved",
  published: "Published",
  withdrawn: "Withdrawn",
};

export function EditorialManager({
  section,
}: {
  section: "insights" | "stories";
}) {
  const isStory = section === "stories";
  const singular = isStory ? "Story" : "Article";
  const plural = isStory ? "Stories" : "Insights (Articles)";

  const [items, setItems] = useState<AdminArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [message, setMessage] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    title: "",
    content_type: isStory ? "" : "Insight",
    topic: isStory ? "" : "Work & Careers",
    journey_type: isStory ? "Personal Story" : "",
    geography: "Bangladesh",
    language: "en" as "en" | "bn",
    summary: "",
    body_text: "",
    image_url: "",
    image_alt: "",
    image_credit: "",
    read_time_minutes: "4",
    is_lead: false,
    is_featured: false,
    is_sponsored: false,
    sponsor_label: "",
  };

  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams({ section });
    if (search.trim()) qs.set("search", search.trim());
    if (statusFilter) qs.set("status", statusFilter);
    const res = await adminFetch<{ results?: AdminArticle[] }>(
      `/editorial/admin/articles/?${qs.toString()}`
    );
    if (res.ok && res.data) {
      setItems(res.data.results ?? []);
    }
    setLoading(false);
  }, [section, search, statusFilter]);

  useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setShowForm(true);
  }

  function openEdit(item: AdminArticle) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      content_type: item.content_type || "Insight",
      topic: item.topic || "Work & Careers",
      journey_type: item.journey_type || "Personal Story",
      geography: item.geography || "Bangladesh",
      language: item.language || "en",
      summary: item.summary,
      body_text: htmlToPlainParagraphs(item.body_html),
      image_url: item.image_url || "",
      image_alt: item.image_alt || "",
      image_credit: item.image_credit || "",
      read_time_minutes: item.read_time_minutes
        ? String(item.read_time_minutes)
        : "4",
      is_lead: item.is_lead,
      is_featured: item.is_featured,
      is_sponsored: item.is_sponsored,
      sponsor_label: item.sponsor_label || "",
    });
    setMessage("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setMessage("");

    const payload = {
      section,
      title: form.title,
      content_type: isStory ? "" : form.content_type,
      topic: isStory ? "" : form.topic,
      journey_type: isStory ? form.journey_type : "",
      geography: form.geography,
      language: form.language,
      summary: form.summary,
      body_html: plainParagraphsToHtml(form.body_text),
      image_url: form.image_url,
      image_alt: form.image_alt || form.title,
      image_credit: form.image_credit,
      read_time_minutes: form.read_time_minutes
        ? Number(form.read_time_minutes)
        : null,
      is_lead: form.is_lead,
      is_featured: form.is_featured,
      is_sponsored: form.is_sponsored,
      sponsor_label: form.is_sponsored ? form.sponsor_label || "Sponsored" : "",
    };

    const res = editingId
      ? await adminFetch(`/editorial/admin/articles/${editingId}/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
      : await adminFetch("/editorial/admin/articles/", {
          method: "POST",
          body: JSON.stringify(payload),
        });

    setSaving(false);
    if (res.ok) {
      setShowForm(false);
      setEditingId(null);
      setMessage(
        editingId
          ? `${singular} updated successfully.`
          : `New ${singular.toLowerCase()} saved as a draft. Click Publish when ready.`
      );
      await load();
    } else {
      setMessage(res.error || `Could not save ${singular.toLowerCase()}.`);
    }
  }

  async function handleTransition(id: string, status: string) {
    setMessage("");
    const res = await adminFetch(`/editorial/admin/articles/${id}/transition/`, {
      method: "POST",
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMessage(
        status === "published"
          ? `${singular} is now live on the website.`
          : `${singular} has been withdrawn from public view.`
      );
      await load();
    } else {
      setMessage(res.error || "Could not update status.");
    }
  }

  const inputClass =
    "w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-brand-primary focus:outline-none";

  return (
    <AdminShell>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-6">
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-bold text-ink">{plural}</h1>
            <p className="text-sm text-muted">
              {isStory
                ? "Create, edit, publish, or withdraw first-hand Personal Stories and Organisation Journeys."
                : "Create, edit, publish, or withdraw News, Trends, and Insights."}
            </p>
          </div>
          <Button
            type="button"
            variant={showForm ? "outline" : "primary"}
            onClick={() => (showForm ? setShowForm(false) : openCreate())}
          >
            {showForm ? (
              <>
                <X className="h-4 w-4" />
                Close Editor
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                New {singular}
              </>
            )}
          </Button>
        </header>

        {message ? (
          <div
            aria-live="polite"
            className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm font-medium text-[#15803D]"
          >
            {message}
          </div>
        ) : null}

        {/* Create / Edit Form — Zero Technical Jargon */}
        {showForm ? (
          <form
            onSubmit={handleSave}
            className="space-y-6 rounded-xl border border-[#C5DBFC] bg-surface p-6 sm:p-8"
          >
            <div className="border-b border-border pb-4">
              <h2 className="font-serif text-xl font-bold text-ink">
                {editingId ? `Edit ${singular}` : `Write a New ${singular}`}
              </h2>
              <p className="text-xs text-muted">
                Write naturally in English or বাংলা. Website links are created
                automatically from your headline.
              </p>
            </div>

            <FormField
              id="ed-title"
              label="Headline / Title"
              required
            >
              <input
                id="ed-title"
                type="text"
                required
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                className={inputClass}
                placeholder={`Enter the ${singular.toLowerCase()} headline`}
              />
            </FormField>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {isStory ? (
                <FormField id="ed-journey" label="Story Type" required>
                  <select
                    id="ed-journey"
                    value={form.journey_type}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, journey_type: e.target.value }))
                    }
                    className={inputClass}
                  >
                    {JOURNEY_TYPES.map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </select>
                </FormField>
              ) : (
                <>
                  <FormField id="ed-type" label="Article Type" required>
                    <select
                      id="ed-type"
                      value={form.content_type}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, content_type: e.target.value }))
                      }
                      className={inputClass}
                    >
                      {INSIGHT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id="ed-topic" label="Topic" required>
                    <select
                      id="ed-topic"
                      value={form.topic}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, topic: e.target.value }))
                      }
                      className={inputClass}
                    >
                      {INSIGHT_TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </>
              )}

              <FormField id="ed-geo" label="Region Focus" required>
                <select
                  id="ed-geo"
                  value={form.geography}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, geography: e.target.value }))
                  }
                  className={inputClass}
                >
                  <option value="Bangladesh">Bangladesh</option>
                  <option value="Global">Global</option>
                </select>
              </FormField>

              <FormField id="ed-lang" label="Language" required>
                <select
                  id="ed-lang"
                  value={form.language}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      language: e.target.value as "en" | "bn",
                    }))
                  }
                  className={inputClass}
                >
                  <option value="en">English</option>
                  <option value="bn">বাংলা (Bangla)</option>
                </select>
              </FormField>
            </div>

            <FormField
              id="ed-summary"
              label="Short Summary"
              required
              hint="1–2 sentences shown on cards and social media previews."
            >
              <textarea
                id="ed-summary"
                required
                rows={2}
                value={form.summary}
                onChange={(e) =>
                  setForm((p) => ({ ...p, summary: e.target.value }))
                }
                className={inputClass}
              />
            </FormField>

            <FormField
              id="ed-body"
              label={`${singular} Content`}
              required
              hint="Write normally and press Enter twice between paragraphs — formatting is handled automatically."
            >
              <textarea
                id="ed-body"
                required
                rows={8}
                value={form.body_text}
                onChange={(e) =>
                  setForm((p) => ({ ...p, body_text: e.target.value }))
                }
                className={`${inputClass} ${
                  form.language === "bn" ? "font-bn" : ""
                }`}
                placeholder="Write your paragraphs here..."
              />
            </FormField>

            {/* Optional Picture Upload with Auto-Compression */}
            <div className="grid gap-5 rounded-xl border border-border bg-surface-soft p-5 sm:grid-cols-2">
              <ImageUploadField
                label="Cover Picture (Optional)"
                value={form.image_url}
                onChange={(url) => setForm((p) => ({ ...p, image_url: url }))}
              />

              <div className="space-y-4">
                <FormField
                  id="ed-img-credit"
                  label="Photo Credit / Source (Optional)"
                >
                  <input
                    id="ed-img-credit"
                    type="text"
                    value={form.image_credit}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, image_credit: e.target.value }))
                    }
                    className={inputClass}
                    placeholder="e.g. FrontQuil / Photographer Name"
                  />
                </FormField>

                <FormField
                  id="ed-read-time"
                  label="Estimated Reading Time (Minutes)"
                >
                  <input
                    id="ed-read-time"
                    type="number"
                    min={1}
                    max={60}
                    value={form.read_time_minutes}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        read_time_minutes: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </FormField>
              </div>
            </div>

            {/* Placement & Disclosure Checkboxes */}
            <div className="grid gap-3 rounded-xl border border-border bg-surface-soft p-5 sm:grid-cols-3 text-sm">
              <label className="flex items-start gap-2.5 text-ink">
                <input
                  type="checkbox"
                  checked={form.is_lead}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_lead: e.target.checked }))
                  }
                  className="mt-1 h-4 w-4 rounded border-border text-brand-primary"
                />
                <span>
                  <strong className="block text-xs">Homepage Main Feature</strong>
                  <span className="text-xs text-muted">
                    Show at the very top of the homepage
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-ink">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_featured: e.target.checked }))
                  }
                  className="mt-1 h-4 w-4 rounded border-border text-brand-primary"
                />
                <span>
                  <strong className="block text-xs">Featured Row</strong>
                  <span className="text-xs text-muted">
                    Include in Featured Articles row
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-ink">
                <input
                  type="checkbox"
                  checked={form.is_sponsored}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_sponsored: e.target.checked }))
                  }
                  className="mt-1 h-4 w-4 rounded border-border text-brand-primary"
                />
                <span>
                  <strong className="block text-xs">Sponsored Content</strong>
                  <span className="text-xs text-muted">
                    Show &ldquo;Sponsored&rdquo; disclosure badge
                  </span>
                </span>
              </label>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                  ? `Save ${singular} Changes`
                  : `Save ${singular} as Draft`}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : null}

        {/* Search & Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <input
              type="search"
              placeholder={`Search ${plural.toLowerCase()} by title...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full max-w-sm rounded-md border border-border bg-white px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:border-brand-primary focus:outline-none"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-brand-primary focus:outline-none"
            >
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="in_review">In Review</option>
              <option value="published">Published</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
          </div>
          <span className="text-xs font-medium text-muted">
            {items.length} {singular.toLowerCase()}(s)
          </span>
        </div>

        {/* List Table */}
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          {loading ? (
            <p className="p-6 text-sm text-muted">Loading {plural.toLowerCase()}...</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-sm text-muted">
              No {plural.toLowerCase()} found. Click &ldquo;New {singular}&rdquo; to create one.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Headline</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-soft/50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">
                        {item.title}
                        {item.is_lead ? (
                          <Badge variant="brand" className="ml-2">
                            Homepage Lead
                          </Badge>
                        ) : null}
                        {item.is_sponsored ? (
                          <Badge variant="sponsored" className="ml-2">
                            Sponsored
                          </Badge>
                        ) : null}
                      </div>
                      <div className="text-xs text-muted">
                        {item.language === "bn" ? "বাংলা" : "English"} ·{" "}
                        {item.geography}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {isStory
                        ? item.journey_type || "Story"
                        : `${item.content_type || "Insight"}${
                            item.topic ? ` · ${item.topic}` : ""
                          }`}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          item.status === "published"
                            ? "success"
                            : item.status === "withdrawn"
                            ? "error"
                            : "neutral"
                        }
                      >
                        {STATUS_LABELS[item.status] ?? item.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(item)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Button>

                        {item.status === "published" ? (
                          <>
                            <a
                              href={`/${item.section}/${item.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-surface-soft"
                            >
                              View <ExternalLink className="h-3 w-3" />
                            </a>
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                handleTransition(item.id, "withdrawn")
                              }
                            >
                              Withdraw
                            </Button>
                          </>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="primary"
                            onClick={() =>
                              handleTransition(item.id, "published")
                            }
                          >
                            Publish
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
