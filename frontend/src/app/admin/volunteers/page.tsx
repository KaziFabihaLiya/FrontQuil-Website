"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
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
import { VOLUNTEER_TEAMS } from "@/lib/programData";

interface SessionAttendance {
  session_number: number;
  attended: boolean;
}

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

interface VolunteerProgramApp {
  id: string;
  reference_number: string;
  status: string;
  full_name: string;
  email: string;
  whatsapp_number: string;
  current_location: string;
  age: number;
  gender: string;
  educational_level: string;
  institution_name: string;
  department_class_year: string;
  current_study_status: string;
  preferred_team: string;
  preferred_team_other_detail: string;
  assigned_team: string;
  previous_experience: string;
  current_skills: string;
  skills_to_develop: string;
  motivation: string;
  weekly_hours: string;
  comfortable_online_teamwork: string;
  willing_weekly_sessions: string;
  expected_learnings: string;
  facebook_url: string;
  linkedin_url: string;
  portfolio_url: string;
  additional_info: string;
  requires_guardian_followup: boolean;
  orientation_completed: boolean;
  cert_10_sessions: boolean;
  cert_responsibilities: boolean;
  cert_communication: boolean;
  cert_three_months: boolean;
  cert_final_reflection: boolean;
  session_attendance: SessionAttendance[];
  internal_notes: InternalNote[];
  status_history: StatusHistoryItem[];
  created_at: string;
}

const STATUS_META: { value: string; label: string }[] = [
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

type ReviewTab = "overview" | "decision" | "progress" | "notes";

export default function AdminVolunteersPage() {
  const [apps, setApps] = useState<VolunteerProgramApp[]>([]);
  const [selected, setSelected] = useState<VolunteerProgramApp | null>(null);
  const [reviewTab, setReviewTab] = useState<ReviewTab>("overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [statusReason, setStatusReason] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (search.trim()) qs.set("search", search.trim());
    if (statusFilter) qs.set("status", statusFilter);
    const res = await adminFetch<{ results?: VolunteerProgramApp[] }>(
      `/volunteers/admin/program-applications/${qs.toString() ? `?${qs.toString()}` : ""}`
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

  function openReview(app: VolunteerProgramApp) {
    setSelected(app);
    setReviewTab("overview");
    setFeedbackMsg("");
  }

  async function handleStatusChange(appId: string, newStatus: string) {
    setFeedbackMsg("");
    const res = await adminFetch(
      `/volunteers/admin/program-applications/${appId}/change_status/`,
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
      `/volunteers/admin/program-applications/${selected.id}/add_note/`,
      {
        method: "POST",
        body: JSON.stringify({ note: noteInput }),
      }
    );
    if (res.ok) {
      setNoteInput("");
      setFeedbackMsg("Internal note saved.");
      await load();
    }
  }

  async function toggleSession(
    appId: string,
    sessionNumber: number,
    attended: boolean
  ) {
    await adminFetch(
      `/volunteers/admin/program-applications/${appId}/update_attendance/`,
      {
        method: "POST",
        body: JSON.stringify({ session_number: sessionNumber, attended }),
      }
    );
    await load();
  }

  async function patchSelected(payload: Record<string, unknown>, msg?: string) {
    if (!selected) return;
    const res = await adminFetch(
      `/volunteers/admin/program-applications/${selected.id}/`,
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

  const attendedCount = selected
    ? selected.session_attendance.filter((s) => s.attended).length
    : 0;
  const certCompleteCount = selected
    ? [
        selected.cert_10_sessions,
        selected.cert_responsibilities,
        selected.cert_communication,
        selected.cert_three_months,
        selected.cert_final_reflection,
      ].filter(Boolean).length
    : 0;

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Page Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-6">
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-bold text-ink">
              Volunteer Program Applications (3-Month)
            </h1>
            <p className="text-sm text-muted">
              Screen student applications, track under-18 guardian follow-ups,
              manage weekly attendance, and export records.
            </p>
          </div>
          <a
            href="/api/v1/volunteers/admin/program-applications/export_csv/"
            download="frontquil-volunteer-applications.csv"
            className="inline-flex items-center gap-2 rounded-md border border-brand-primary bg-surface px-4 py-2 text-sm font-medium text-brand-primary transition-colors hover:bg-surface-soft"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </a>
        </header>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <input
              type="search"
              placeholder="Search by reference ID, name, email, or institution..."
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
            application(s)
          </span>
        </div>

        {/* Queue Table */}
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          {loading ? (
            <p className="p-6 text-sm text-muted">Loading applications...</p>
          ) : apps.length === 0 ? (
            <p className="p-6 text-sm text-muted">
              No volunteer program applications match your current filter.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Applicant &amp; Institution</th>
                  <th className="px-4 py-3">Preferred Team</th>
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
                        <div>{app.reference_number}</div>
                        {app.requires_guardian_followup ? (
                          <Badge variant="warning" className="mt-1">
                            Under 18
                          </Badge>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-ink">
                          {app.full_name}
                        </div>
                        <div className="text-xs text-muted">
                          {app.institution_name} · {app.educational_level}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {app.preferred_team === "Others" &&
                        app.preferred_team_other_detail
                          ? `Others (${app.preferred_team_other_detail})`
                          : app.preferred_team}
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

        {/* Organised Tabbed Review Workspace */}
        {selected ? (
          <section
            aria-label="Applicant review workspace"
            className="overflow-hidden rounded-2xl border border-[#C5DBFC] bg-surface shadow-xs"
          >
            {/* Review Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-surface-soft p-6">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand-deep">
                    {selected.reference_number}
                  </span>
                  <Badge variant="brand">
                    {getStatusLabel(selected.status)}
                  </Badge>
                  {selected.requires_guardian_followup ? (
                    <Badge variant="warning">Under 18 · Guardian Follow-up</Badge>
                  ) : null}
                </div>
                <h2 className="font-serif text-2xl font-bold text-ink">
                  {selected.full_name}
                </h2>
                <p className="text-xs text-muted">
                  Applied on{" "}
                  {new Date(selected.created_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  · {selected.current_location} · Age {selected.age}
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

            {/* Under-18 Safeguard Notice */}
            {selected.requires_guardian_followup ? (
              <div className="flex items-start gap-3 border-b border-[#FED7AA] bg-[#FFEDD5] px-6 py-3 text-xs text-[#9A3412]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Under-18 Safeguard:</strong> This applicant is under 18.
                  Confirm parental/guardian consent manually before moving status
                  to Accepted.
                </span>
              </div>
            ) : null}

            {/* Tab Bar */}
            <div
              role="tablist"
              aria-label="Review sections"
              className="flex flex-wrap gap-1 border-b border-border bg-surface px-6 pt-3"
            >
              {(
                [
                  {
                    key: "overview" as const,
                    label: "1. Overview & Answers",
                    icon: FileText,
                  },
                  {
                    key: "decision" as const,
                    label: "2. Status & Team Assignment",
                    icon: UserCheck,
                  },
                  {
                    key: "progress" as const,
                    label: `3. Attendance & Certificate (${attendedCount}/12)`,
                    icon: Award,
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
              {/* TAB 1: OVERVIEW & ANSWERS */}
              {reviewTab === "overview" ? (
                <div className="space-y-6">
                  <p className="text-xs text-muted">
                    Full private application details submitted by the student.
                    Contact details are never shown publicly.
                  </p>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-3 rounded-xl border border-border bg-surface-soft p-5 text-sm">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Contact &amp; Personal
                      </h3>
                      <dl className="space-y-2">
                        <div>
                          <dt className="text-xs text-muted">Email</dt>
                          <dd className="font-medium text-ink">{selected.email}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">WhatsApp</dt>
                          <dd className="font-medium text-ink">
                            {selected.whatsapp_number}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Location &amp; Gender</dt>
                          <dd className="text-ink">
                            {selected.current_location} ·{" "}
                            {selected.gender || "Not specified"}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="space-y-3 rounded-xl border border-border bg-surface-soft p-5 text-sm">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Education
                      </h3>
                      <dl className="space-y-2">
                        <div>
                          <dt className="text-xs text-muted">Level &amp; Institution</dt>
                          <dd className="font-medium text-ink">
                            {selected.educational_level} — {selected.institution_name}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">
                            Department / Class / Year
                          </dt>
                          <dd className="text-ink">
                            {selected.department_class_year}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Study Status</dt>
                          <dd className="text-ink">{selected.current_study_status}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="space-y-3 rounded-xl border border-border bg-surface-soft p-5 text-sm">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Team Preference &amp; Skills
                      </h3>
                      <dl className="space-y-2">
                        <div>
                          <dt className="text-xs text-muted">Preferred Team</dt>
                          <dd className="font-medium text-ink">
                            {selected.preferred_team === "Others" &&
                            selected.preferred_team_other_detail
                              ? `Others (${selected.preferred_team_other_detail})`
                              : selected.preferred_team}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Previous Experience</dt>
                          <dd className="text-ink">{selected.previous_experience}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Current Skills</dt>
                          <dd className="text-ink">{selected.current_skills}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Skills to Develop</dt>
                          <dd className="text-ink">{selected.skills_to_develop}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="space-y-3 rounded-xl border border-border bg-surface-soft p-5 text-sm">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Commitment, Motivation &amp; Links
                      </h3>
                      <dl className="space-y-2">
                        <div>
                          <dt className="text-xs text-muted">Weekly Availability</dt>
                          <dd className="font-medium text-ink">
                            {selected.weekly_hours} · WhatsApp/Online:{" "}
                            {selected.comfortable_online_teamwork} · Sessions:{" "}
                            {selected.willing_weekly_sessions}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Motivation</dt>
                          <dd className="text-ink">{selected.motivation}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Expected Learnings</dt>
                          <dd className="text-ink">{selected.expected_learnings}</dd>
                        </div>
                        {selected.facebook_url ||
                        selected.linkedin_url ||
                        selected.portfolio_url ? (
                          <div className="flex flex-wrap gap-3 pt-1 text-xs">
                            {selected.facebook_url ? (
                              <a
                                href={selected.facebook_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-brand-primary hover:underline"
                              >
                                Facebook <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : null}
                            {selected.linkedin_url ? (
                              <a
                                href={selected.linkedin_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-brand-primary hover:underline"
                              >
                                LinkedIn <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : null}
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
                        ) : null}
                      </dl>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* TAB 2: STATUS & TEAM ASSIGNMENT */}
              {reviewTab === "decision" ? (
                <div className="grid gap-6 md:grid-cols-12">
                  <div className="space-y-5 md:col-span-7">
                    <div className="space-y-3 rounded-xl border border-border bg-surface-soft p-5">
                      <h3 className="text-sm font-semibold text-ink">
                        Recruitment Decision
                      </h3>
                      <p className="text-xs text-muted">
                        Move this applicant through the screening pipeline. Every
                        status change is saved in the audit history.
                      </p>
                      <input
                        type="text"
                        placeholder="Decision reason or interview note (recommended)"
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
                        htmlFor="assigned-team-select"
                        className="text-sm font-semibold text-ink"
                      >
                        Assigned Team (Optional Override)
                      </label>
                      <p className="text-xs text-muted">
                        Assign the volunteer&apos;s final team once accepted.
                      </p>
                      <select
                        id="assigned-team-select"
                        value={selected.assigned_team}
                        onChange={(e) =>
                          patchSelected(
                            { assigned_team: e.target.value },
                            "Assigned team updated."
                          )
                        }
                        className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink"
                      >
                        <option value="">Same as preferred ({selected.preferred_team})</option>
                        {VOLUNTEER_TEAMS.map((t) => (
                          <option key={t.id} value={t.name}>
                            {t.name}
                          </option>
                        ))}
                        <option value="Others">Others</option>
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

              {/* TAB 3: ATTENDANCE & CERTIFICATE */}
              {reviewTab === "progress" ? (
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4 rounded-xl border border-border bg-surface-soft p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-ink">
                        Weekly Session Attendance
                      </h3>
                      <Badge variant={attendedCount >= 10 ? "success" : "neutral"}>
                        {attendedCount} / 12 Attended
                      </Badge>
                    </div>
                    <p className="text-xs text-muted">
                      Click each weekly session to record attendance. At least 10
                      of 12 sessions are required for certificate eligibility.
                    </p>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white border border-border">
                      <div
                        className="h-full bg-brand-primary transition-[width] duration-200"
                        style={{ width: `${Math.round((attendedCount / 12) * 100)}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => {
                        const rec = selected.session_attendance.find(
                          (s) => s.session_number === num
                        );
                        const checked = Boolean(rec?.attended);
                        return (
                          <button
                            key={num}
                            type="button"
                            aria-pressed={checked}
                            onClick={() =>
                              toggleSession(selected.id, num, !checked)
                            }
                            className={`rounded-md border px-2.5 py-2 text-xs font-medium transition-colors ${
                              checked
                                ? "border-brand-primary bg-brand-primary text-white"
                                : "border-border bg-white text-ink hover:bg-surface-soft"
                            }`}
                          >
                            Session {num}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-4 rounded-xl border border-border bg-surface-soft p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-ink">
                        Orientation &amp; Certificate Checklist
                      </h3>
                      <Badge variant={certCompleteCount === 5 ? "success" : "neutral"}>
                        {certCompleteCount} / 5 Criteria
                      </Badge>
                    </div>
                    <p className="text-xs text-muted">
                      Verify completion milestones before issuing a FrontQuil
                      Volunteer Experience Certificate.
                    </p>
                    <div className="space-y-2.5 text-sm">
                      {(
                        [
                          ["orientation_completed", "Orientation session completed"],
                          ["cert_10_sessions", "At least 10 of 12 weekly sessions attended"],
                          ["cert_responsibilities", "Assigned team responsibilities completed"],
                          ["cert_communication", "Regular team communication maintained"],
                          ["cert_three_months", "Active participation through 3-month period"],
                          ["cert_final_reflection", "Final reflection / activity report submitted"],
                        ] as const
                      ).map(([field, label]) => (
                        <label
                          key={field}
                          className="flex items-center gap-3 rounded-md border border-border bg-white px-3 py-2.5 text-xs font-medium text-ink"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(selected[field])}
                            onChange={(e) =>
                              patchSelected(
                                { [field]: e.target.checked },
                                "Checklist updated."
                              )
                            }
                            className="h-4 w-4 rounded border-border text-brand-primary"
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* TAB 4: PRIVATE NOTES */}
              {reviewTab === "notes" ? (
                <div className="space-y-4">
                  <p className="text-xs text-muted">
                    Add private staff notes (e.g., interview impressions or
                    guardian consent verification). These notes are strictly
                    internal and never visible to applicants.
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
