"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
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
  status: string;
  is_lead: boolean;
  is_featured: boolean;
  is_sponsored: boolean;
}

export default function AdminContentPage() {
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const [newArticle, setNewArticle] = useState({
    title: "",
    slug: "",
    section: "insights" as "insights" | "stories",
    content_type: "Insight",
    topic: "Work & Careers",
    journey_type: "",
    geography: "Bangladesh",
    language: "en" as "en" | "bn",
    summary: "",
    body_html: "<p></p>",
    is_lead: false,
    is_featured: false,
    is_sponsored: false,
  });

  const loadArticles = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<{ results?: AdminArticle[] }>(
      "/editorial/admin/articles/"
    );
    if (res.ok && res.data) {
      setArticles(res.data.results ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadArticles();
    }, 0);
    return () => clearTimeout(id);
  }, [loadArticles]);

  async function handleTransition(id: string, status: string) {
    setMessage("");
    const res = await adminFetch(`/editorial/admin/articles/${id}/transition/`, {
      method: "POST",
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMessage(`Updated article status to ${status}.`);
      await loadArticles();
    } else {
      setMessage(res.error || "Could not update status.");
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await adminFetch("/editorial/admin/articles/", {
      method: "POST",
      body: JSON.stringify(newArticle),
    });
    if (res.ok) {
      setShowCreate(false);
      setMessage("Created draft article.");
      await loadArticles();
    } else {
      setMessage(res.error || "Could not create article.");
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-bold text-ink">
              Editorial Content
            </h1>
            <p className="text-sm text-muted">
              Create, review, publish, or withdraw Insights and Stories.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            onClick={() => setShowCreate((prev) => !prev)}
          >
            {showCreate ? "Cancel" : "New article / story"}
          </Button>
        </div>

        {message ? (
          <div className="rounded-md border border-border bg-surface p-3 text-sm text-ink">
            {message}
          </div>
        ) : null}

        {showCreate ? (
          <form
            onSubmit={handleCreate}
            className="space-y-4 rounded-xl border border-border bg-surface p-6"
          >
            <h2 className="font-serif text-lg font-bold text-ink">
              Create Draft
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Title"
                value={newArticle.title}
                onChange={(e) =>
                  setNewArticle((p) => ({ ...p, title: e.target.value }))
                }
                className="rounded-md border border-border px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Slug (e.g. my-article-slug)"
                value={newArticle.slug}
                onChange={(e) =>
                  setNewArticle((p) => ({ ...p, slug: e.target.value }))
                }
                className="rounded-md border border-border px-3 py-2 text-sm"
              />
              <select
                value={newArticle.section}
                onChange={(e) =>
                  setNewArticle((p) => ({
                    ...p,
                    section: e.target.value as "insights" | "stories",
                  }))
                }
                className="rounded-md border border-border px-3 py-2 text-sm"
              >
                <option value="insights">Insights</option>
                <option value="stories">Stories</option>
              </select>
              <select
                value={newArticle.language}
                onChange={(e) =>
                  setNewArticle((p) => ({
                    ...p,
                    language: e.target.value as "en" | "bn",
                  }))
                }
                className="rounded-md border border-border px-3 py-2 text-sm"
              >
                <option value="en">English</option>
                <option value="bn">Bangla</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Summary"
              value={newArticle.summary}
              onChange={(e) =>
                setNewArticle((p) => ({ ...p, summary: e.target.value }))
              }
              className="w-full rounded-md border border-border px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={4}
              placeholder="Body HTML (sanitised server-side)"
              value={newArticle.body_html}
              onChange={(e) =>
                setNewArticle((p) => ({ ...p, body_html: e.target.value }))
              }
              className="w-full rounded-md border border-border px-3 py-2 text-sm"
            />
            <Button type="submit" variant="primary">
              Save Draft
            </Button>
          </form>
        ) : null}

        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          {loading ? (
            <p className="p-6 text-sm text-muted">Loading editorial records...</p>
          ) : articles.length === 0 ? (
            <p className="p-6 text-sm text-muted">No editorial records found.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {articles.map((art) => (
                  <tr key={art.id}>
                    <td className="px-4 py-3 font-medium text-ink">
                      {art.title}
                      {art.is_lead ? (
                        <Badge variant="brand" className="ml-2">
                          Lead
                        </Badge>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-muted">{art.section}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          art.status === "published"
                            ? "success"
                            : art.status === "withdrawn"
                            ? "error"
                            : "neutral"
                        }
                      >
                        {art.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {art.status !== "published" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleTransition(art.id, "published")}
                          >
                            Publish
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => handleTransition(art.id, "withdrawn")}
                          >
                            Withdraw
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
