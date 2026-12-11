"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FileText,
  History,
  MessageSquare,
  UserCheck,
  X,
} from "lucide-react";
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
  age: number | null;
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
  additional_suggestions: string;
  contributor_category: string;
  engagement_history: string;
  internal_notes: InternalNote[];
  status_history: StatusHistoryItem[];
  created_at: string;
}

const STATUS_META = [
  { value: "new_awaiting_review", label: "New — Awaiting Review" },
  { value: "under_review", label: "Under Review" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview_invited", label: "Discussion / Interview Invited" },
  { value: "accepted", label: "Accepted" },
  { value: "declined", label: "Declined" },
  { value: "withdrawn", label: "Withdrawn" },
];

function getStatusLabel(val: string) {
  return STATUS_META.find((s) => s.value === val)?.label ?? val;
}

type ReviewTab = "overview" | "decision" | "engagement" | "notes";

export default function AdminContributorsPage() {
  const [apps, setApps] = useState<ContributorProgramApp[]>([]);
  const [selected, setSelected] = useState<ContributorProgramApp | null>(null);
  const [reviewTab, setReviewTab] = useState<ReviewTab>("overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [statusReason, setStatusReason] = useState("");
  const [engagementDraft, setEngagementDraft] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState("");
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
      setSelected((prev) => {
        if (!prev) return null;
        const found = list.find((item) => item.id === prev.id) ?? null;
        if (found) setEngagementDraft(found.engagement_history || "");
        return found;
      });
    }
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  function openReview(app: ContributorProgramApp) {
    setSelected(app);
    setEngagementDraft(app.engagement_history || "");
    setReviewTab("overview");
    setFeedbackMsg("");
  }

  async function handleStatusChange(appId: string, newStatus: string) {
    setFeedbackMsg("");
    const res = await adminFetch(
      `/submissions/admin/program-applications/${appId}/change_status/`,
      {
        method: "POST",
        body: JSON.stringify({ status: newStatus, reason: statusReason }),
      }
    );
    if (res.ok) {
      setStatusReason("");
      setFeedbackMsg(`Status updated to "${getStatusLabel(newStatus)}".`);
      await load();
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !noteInput.trim()) return;
    const res = await adminFetch(
      `/submissions/admin/program-applications/${selected.id}/add_note/`,
      {
        method: "POST",
        body: JSON.stringify({ note: noteInput }),
      }
    );
    if (res.ok) {
      setNoteInput("");
      setFeedbackMsg("Private note saved.");
      await load();
    }
  }

  async function patchSelected(payload: Record<string, unknown>, msg?: string) {
    if (!selected) return;
    const res = await adminFetch(
      `/submissions/admin/program-applications/${selected.id}/`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
    if (res.ok) {
      if (msg) setFeedbackMsg(msg);
      await load();
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-6">
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-bold text-ink">
              Contributor Program Registrations
            </h1>
            <p className="text-sm text-muted">
              Review professionals, educators, and mentors registering to share
              knowledge with students.
            </p>
          </div>
          <a
            href="/api/v1/submissions/admin/program-applications/export_csv/"
            download="frontquil-contributor-registrations.csv"
            className="inline-flex items-center gap-2 rounded-md border border-brand-primary bg-surface px-4 py-2 text-sm font-medium text-brand-primary transition-colors hover:bg-surface-soft"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </a>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <input
              type="search"
              placeholder="Search by reference ID, name, email, or occupation..."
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
              {STATUS_META.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
          <span className="text-xs font-medium text-muted">
            Showing <strong className="text-ink">{apps.length}</strong>{" "}
            registration(s)
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          {loading ? (
            <p className="p-6 text-sm text-muted">Loading registrations...</p>
          ) : apps.length === 0 ? (
            <p className="p-6 text-sm text-muted">
              No contributor registrations match your filter.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Applicant &amp; Role</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {apps.map((app) => {
                  const isSelected = selected?.id === app.id;
                  return (
                    <tr
                      key={app.id}
                      className={isSelected ? "bg-[#F7FAFF]" : "hover:bg-surface-soft/50"}
                    >
                      <td className="px-4 py-3 font-mono text-xs font-semibold">
                        {app.reference_number}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-ink">{app.full_name}</div>
                        <div className="text-xs text-muted">
                          {app.professional_position}
                          {app.organization_name
                            ? ` · ${app.organization_name}`
                            : ""}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {app.availability_frequency} ({app.preferred_session_format})
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="brand">
                          {getStatusLabel(app.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant={isSelected ? "primary" : "outline"}
                          onClick={() => openReview(app)}
                        >
                          {isSelected ? "Reviewing" : "Review"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Organised 4-Tab Review Workspace */}
        {selected ? (
          <section
            aria-label="Contributor review workspace"
            className="overflow-hidden rounded-2xl border border-[#C5DBFC] bg-surface shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-surface-soft p-6">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand-deep">
                    {selected.reference_number}
                  </span>
                  <Badge variant="brand">
                    {getStatusLabel(selected.status)}
                  </Badge>
                  {selected.contributor_category ? (
                    <Badge variant="neutral">
                      {selected.contributor_category}
                    </Badge>
                  ) : null}
                </div>
                <h2 className="font-serif text-2xl font-bold text-ink">
                  {selected.full_name}
                </h2>
                <p className="text-xs text-muted">
                  {selected.professional_position}
                  {selected.organization_name
                    ? ` · ${selected.organization_name}`
                    : ""}{" "}
                  · {selected.years_of_experience} yrs experience
                </p>
              </div>

              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setSelected(null)}
              >
                <X className="h-4 w-4" />
                Close panel
              </Button>
            </div>

            <div
              role="tablist"
              aria-label="Contributor review sections"
              className="flex flex-wrap gap-1 border-b border-border bg-surface px-6 pt-3"
            >
              {(
                [
                  {
                    key: "overview" as const,
                    label: "1. Overview & Background",
                    icon: FileText,
                  },
                  {
                    key: "decision" as const,
                    label: "2. Status & Category",
                    icon: UserCheck,
                  },
                  {
                    key: "engagement" as const,
                    label: "3. Engagement History",
                    icon: Briefcase,
                  },
                  {
                    key: "notes" as const,
                    label: `4. Private Notes (${selected.internal_notes.length})`,
                    icon: MessageSquare,
                  },
                ]
              ).map((tab) => {
                const Icon = tab.icon;
                const active = reviewTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setReviewTab(tab.key);
                      setFeedbackMsg("");
                    }}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-brand-primary text-brand-deep"
                        : "border-transparent text-muted hover:text-ink"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {feedbackMsg ? (
              <div
                aria-live="polite"
                className="mx-6 mt-4 flex items-center gap-2 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs font-medium text-[#15803D]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{feedbackMsg}</span>
              </div>
            ) : null}

            <div className="p-6">
              {reviewTab === "overview" ? (
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-3 rounded-xl border border-border bg-surface-soft p-5 text-sm">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Contact &amp; Links
                    </h3>
                    <dl className="space-y-2">
                      <div>
                        <dt className="text-xs text-muted">Email</dt>
                        <dd className="font-medium text-ink">{selected.email}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">
                          Contact Number (WhatsApp)
                        </dt>
                        <dd className="font-medium text-ink">
                          {selected.contact_number}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">Location</dt>
                        <dd className="text-ink">{selected.current_location}</dd>
                      </div>
                      <div className="flex flex-wrap gap-3 pt-1 text-xs">
                        <a
                          href={selected.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-brand-primary hover:underline"
                        >
                          LinkedIn Profile <ExternalLink className="h-3 w-3" />
                        </a>
                        {selected.portfolio_url ? (
                          <a
                            href={selected.portfolio_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-brand-primary hover:underline"
                          >
                            Portfolio <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : null}
                      </div>
                    </dl>
                  </div>

                  <div className="space-y-3 rounded-xl border border-border bg-surface-soft p-5 text-sm">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Professional &amp; Educational Background
                    </h3>
                    <dl className="space-y-2">
                      <div>
                        <dt className="text-xs text-muted">Education</dt>
                        <dd className="text-ink">
                          {selected.educational_background}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">Areas of Expertise</dt>
                        <dd className="font-medium text-ink">
                          {selected.expertise_areas.join(", ")}
                          {selected.expertise_other_detail
                            ? ` (${selected.expertise_other_detail})`
                            : ""}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">Experience Summary</dt>
                        <dd className="text-ink">{selected.experience_summary}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="space-y-3 rounded-xl border border-border bg-surface-soft p-5 text-sm">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Contribution Preferences
                    </h3>
                    <dl className="space-y-2">
                      <div>
                        <dt className="text-xs text-muted">Selected Activities</dt>
                        <dd className="font-medium text-ink">
                          {selected.contribution_preferences.join(", ")}
                          {selected.contribution_other_detail
                            ? ` (${selected.contribution_other_detail})`
                            : ""}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">
                          Availability &amp; Format
                        </dt>
                        <dd className="text-ink">
                          {selected.availability_frequency} ·{" "}
                          {selected.preferred_session_format} · Mentoring:{" "}
                          {selected.mentoring_interest}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="space-y-3 rounded-xl border border-border bg-surface-soft p-5 text-sm">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Motivation &amp; Knowledge to Share
                    </h3>
                    <dl className="space-y-2">
                      <div>
                        <dt className="text-xs text-muted">Why Contribute</dt>
                        <dd className="text-ink">{selected.why_contribute}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">Knowledge to Share</dt>
                        <dd className="text-ink">{selected.knowledge_to_share}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              ) : null}

              {reviewTab === "decision" ? (
                <div className="grid gap-6 md:grid-cols-12">
                  <div className="space-y-5 md:col-span-7">
                    <div className="space-y-3 rounded-xl border border-border bg-surface-soft p-5">
                      <h3 className="text-sm font-semibold text-ink">
                        Approval &amp; Status
                      </h3>
                      <p className="text-xs text-muted">
                        Move this contributor through review, discussion, and
                        final approval.
                      </p>
                      <input
                        type="text"
                        placeholder="Decision reason or note (optional)"
                        value={statusReason}
                        onChange={(e) => setStatusReason(e.target.value)}
                        className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-brand-primary focus:outline-none"
                      />
                      <div className="flex flex-wrap gap-2">
                        {STATUS_META.map((st) => (
                          <Button
                            key={st.value}
                            type="button"
                            size="sm"
                            variant={
                              selected.status === st.value ? "primary" : "outline"
                            }
                            onClick={() =>
                              handleStatusChange(selected.id, st.value)
                            }
                          >
                            {st.label}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 rounded-xl border border-border bg-surface-soft p-5">
                      <label
                        htmlFor="contrib-cat-select"
                        className="text-sm font-semibold text-ink"
                      >
                        Contributor Category
                      </label>
                      <p className="text-xs text-muted">
                        Classify this contributor for internal coordination.
                      </p>
                      <select
                        id="contrib-cat-select"
                        value={selected.contributor_category}
                        onChange={(e) =>
                          patchSelected(
                            { contributor_category: e.target.value },
                            "Contributor category updated."
                          )
                        }
                        className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink"
                      >
                        <option value="">Unassigned</option>
                        <option value="Professional Contributors">
                          Professional Contributors
                        </option>
                        <option value="Educational Contributors">
                          Educational Contributors
                        </option>
                        <option value="Industry Experts">Industry Experts</option>
                        <option value="Retired Professionals">
                          Retired Professionals
                        </option>
                        <option value="Entrepreneurial Contributors">
                          Entrepreneurial Contributors
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl border border-border p-5 md:col-span-5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <History className="h-4 w-4 text-brand-primary" />
                      <span>Status Audit History</span>
                    </div>
                    {selected.status_history.length === 0 ? (
                      <p className="text-xs text-muted">No status changes yet.</p>
                    ) : (
                      <ul className="space-y-2 text-xs">
                        {selected.status_history.map((h) => (
                          <li
                            key={h.id}
                            className="rounded-lg border border-border bg-surface-soft p-3"
                          >
                            <div className="font-semibold text-ink">
                              {h.from_status
                                ? `${getStatusLabel(h.from_status)} → `
                                : ""}
                              {getStatusLabel(h.to_status)}
                            </div>
                            {h.reason ? (
                              <p className="mt-1 text-muted">{h.reason}</p>
                            ) : null}
                            <p className="mt-1 text-[11px] text-muted">
                              {h.changed_by_username || "system"} ·{" "}
                              {new Date(h.created_at).toLocaleDateString("en-GB")}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ) : null}

              {reviewTab === "engagement" ? (
                <div className="space-y-4">
                  <p className="text-xs text-muted">
                    Log completed talks, mentorship sessions, or articles
                    contributed by this person.
                  </p>
                  <textarea
                    rows={4}
                    value={engagementDraft}
                    onChange={(e) => setEngagementDraft(e.target.value)}
                    placeholder="e.g. Hosted Career Talk on 12 Dec 2026; mentored 3 students..."
                    className="w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brand-primary focus:outline-none"
                  />
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() =>
                      patchSelected(
                        { engagement_history: engagementDraft },
                        "Engagement history saved."
                      )
                    }
                  >
                    Save Engagement History
                  </Button>
                </div>
              ) : null}

              {reviewTab === "notes" ? (
                <div className="space-y-4">
                  <p className="text-xs text-muted">
                    Add private staff notes for coordination. Never visible to
                    contributors.
                  </p>
                  <form onSubmit={handleAddNote} className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      placeholder="Write a private staff note..."
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      className="flex-1 rounded-md border border-border bg-white px-3.5 py-2 text-sm text-ink focus:border-brand-primary focus:outline-none"
                    />
                    <Button type="submit" variant="primary">
                      <ClipboardList className="h-4 w-4" />
                      Add Note
                    </Button>
                  </form>
                  {selected.internal_notes.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted">
                      No internal notes added yet.
                    </p>
                  ) : (
                    <ul className="space-y-2.5 text-sm">
                      {selected.internal_notes.map((n) => (
                        <li
                          key={n.id}
                          className="rounded-lg border border-border bg-surface-soft p-3.5"
                        >
                          <p className="text-ink">{n.note}</p>
                          <p className="mt-1 text-[11px] text-muted">
                            {n.author_username || "staff"} ·{" "}
                            {new Date(n.created_at).toLocaleString("en-GB")}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    </AdminShell>
  );
}
