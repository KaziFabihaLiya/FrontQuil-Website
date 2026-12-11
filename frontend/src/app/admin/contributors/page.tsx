"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { adminFetch } from "@/lib/adminApi";

interface InternalNote {
  id: string;
  author_username: string | null;
  note: string;
  created_at: string;
}

interface StatusHistoryItem {
  id: string;
  from_status: string;
  to_status: string;
  changed_by_username: string | null;
  reason: string;
  created_at: string;
}

interface ContributorProgramApp {
  id: string;
  reference_number: string;
  status: string;
  full_name: string;
  email: string;
  contact_number: string;
  current_location: string;
  professional_position: string;
  organization_name: string;
  educational_background: string;
  years_of_experience: number;
  linkedin_url: string;
  portfolio_url: string;
  expertise_areas: string[];
  expertise_other_detail: string;
  experience_summary: string;
  contribution_preferences: string[];
  contribution_other_detail: string;
  availability_frequency: string;
  preferred_session_format: string;
  mentoring_interest: string;
  why_contribute: string;
  knowledge_to_share: string;
  contributor_category: string;
  engagement_history: string;
  internal_notes: InternalNote[];
  status_history: StatusHistoryItem[];
}

const STATUS_OPTIONS = [
  "new_awaiting_review",
  "under_review",
  "shortlisted",
  "interview_invited",
  "accepted",
  "declined",
  "withdrawn",
];

export default function AdminContributorsPage() {
  const [apps, setApps] = useState<ContributorProgramApp[]>([]);
  const [selected, setSelected] = useState<ContributorProgramApp | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [statusReason, setStatusReason] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (search.trim()) qs.set("search", search.trim());
    if (statusFilter) qs.set("status", statusFilter);
    const res = await adminFetch<{ results?: ContributorProgramApp[] }>(
      `/submissions/admin/program-applications/${qs.toString() ? `?${qs.toString()}` : ""}`
    );
    if (res.ok && res.data) {
      const list = res.data.results ?? [];
      setApps(list);
      setSelected((prev) =>
        prev ? list.find((item) => item.id === prev.id) ?? null : null
      );
    }
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  async function handleStatusChange(appId: string, newStatus: string) {
    await adminFetch(`/submissions/admin/program-applications/${appId}/change_status/`, {
      method: "POST",
      body: JSON.stringify({ status: newStatus, reason: statusReason }),
    });
    setStatusReason("");
    await load();
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !noteInput.trim()) return;
    await adminFetch(`/submissions/admin/program-applications/${selected.id}/add_note/`, {
      method: "POST",
      body: JSON.stringify({ note: noteInput }),
    });
    setNoteInput("");
    await load();
  }

  async function patchSelected(payload: Record<string, unknown>) {
    if (!selected) return;
    await adminFetch(`/submissions/admin/program-applications/${selected.id}/`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    await load();
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-bold text-ink">
              Contributor Program Registrations
            </h1>
            <p className="text-sm text-muted">
              Review contributor applications, expertise, availability, and engagement
              history.
            </p>
          </div>
          <a
            href="/api/v1/submissions/admin/program-applications/export_csv/"
            download="frontquil-contributor-registrations.csv"
            className="inline-flex items-center rounded-md border border-brand-primary bg-surface px-4 py-2 text-sm font-medium text-brand-primary transition-colors hover:bg-surface-soft"
          >
            Export CSV
          </a>
        </header>

        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            placeholder="Search ref, name, email, position..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-xs rounded-md border border-border bg-white px-3 py-2 text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-border bg-white px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          {loading ? (
            <p className="p-6 text-sm text-muted">Loading registrations...</p>
          ) : apps.length === 0 ? (
            <p className="p-6 text-sm text-muted">No contributor registrations found.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {apps.map((app) => (
                  <tr key={app.id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      {app.reference_number}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">{app.full_name}</div>
                      <div className="text-xs text-muted">
                        {app.professional_position}
                        {app.organization_name ? ` · ${app.organization_name}` : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {app.availability_frequency} ({app.preferred_session_format})
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="brand">{app.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSelected(app)}
                      >
                        Review
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {selected ? (
          <section className="space-y-6 rounded-xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-ink">
                  {selected.full_name} ({selected.reference_number})
                </h2>
                <p className="text-xs text-muted">
                  {selected.email} · {selected.contact_number} ·{" "}
                  {selected.current_location} · {selected.years_of_experience} yrs exp
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setSelected(null)}
              >
                Close
              </Button>
            </div>

            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted">Expertise Areas</p>
                <p className="font-medium text-ink">
                  {selected.expertise_areas.join(", ")}
                  {selected.expertise_other_detail
                    ? ` (${selected.expertise_other_detail})`
                    : ""}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Contribution Preferences</p>
                <p className="font-medium text-ink">
                  {selected.contribution_preferences.join(", ")}
                  {selected.contribution_other_detail
                    ? ` (${selected.contribution_other_detail})`
                    : ""}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">LinkedIn, Portfolio &amp; Mentoring</p>
                <p className="font-medium text-ink">
                  <a
                    href={selected.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-primary hover:underline"
                  >
                    LinkedIn Profile
                  </a>
                  {selected.portfolio_url ? (
                    <>
                      {" · "}
                      <a
                        href={selected.portfolio_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-primary hover:underline"
                      >
                        Portfolio
                      </a>
                    </>
                  ) : null}{" "}
                  · Mentoring: {selected.mentoring_interest}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Knowledge to Share</p>
                <p className="text-ink">{selected.knowledge_to_share}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-muted">
                  Contributor Category
                </label>
                <select
                  value={selected.contributor_category}
                  onChange={(e) =>
                    patchSelected({ contributor_category: e.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                >
                  <option value="">Unassigned</option>
                  <option value="Professional Contributors">Professional Contributors</option>
                  <option value="Educational Contributors">Educational Contributors</option>
                  <option value="Industry Experts">Industry Experts</option>
                  <option value="Retired Professionals">Retired Professionals</option>
                  <option value="Entrepreneurial Contributors">Entrepreneurial Contributors</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted">
                  Engagement / Activity History
                </label>
                <input
                  type="text"
                  defaultValue={selected.engagement_history}
                  onBlur={(e) =>
                    patchSelected({ engagement_history: e.target.value })
                  }
                  placeholder="Record sessions or activities..."
                  className="mt-1 w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="space-y-3 rounded-lg border border-border bg-surface-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Update Registration Status
              </p>
              <input
                type="text"
                placeholder="Decision reason / audit note (optional)"
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
                className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
              />
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((st) => (
                  <Button
                    key={st}
                    type="button"
                    size="sm"
                    variant={selected.status === st ? "primary" : "outline"}
                    onClick={() => handleStatusChange(selected.id, st)}
                  >
                    {st}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-ink">
                  Internal Staff Notes (Private)
                </h3>
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add internal note..."
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    className="flex-1 rounded-md border border-border px-3 py-1.5 text-sm"
                  />
                  <Button type="submit" size="sm" variant="primary">
                    Add
                  </Button>
                </form>
                <ul className="space-y-2 text-xs">
                  {selected.internal_notes.map((n) => (
                    <li
                      key={n.id}
                      className="rounded border border-border bg-surface-soft p-2.5"
                    >
                      <span className="font-semibold">
                        {n.author_username || "staff"}:
                      </span>{" "}
                      {n.note}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-ink">Status History</h3>
                <ul className="space-y-2 text-xs">
                  {selected.status_history.map((h) => (
                    <li
                      key={h.id}
                      className="rounded border border-border bg-surface-soft p-2.5"
                    >
                      <span className="font-mono font-semibold">
                        {h.from_status || "new"} → {h.to_status}
                      </span>{" "}
                      {h.reason ? `— ${h.reason}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </AdminShell>
  );
}
