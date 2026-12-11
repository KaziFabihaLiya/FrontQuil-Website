"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { adminFetch } from "@/lib/adminApi";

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

const STATUS_OPTIONS = [
  "new_awaiting_review",
  "under_review",
  "shortlisted",
  "interview_invited",
  "accepted",
  "declined",
  "withdrawn",
];

export default function AdminVolunteersPage() {
  const [apps, setApps] = useState<VolunteerProgramApp[]>([]);
  const [selected, setSelected] = useState<VolunteerProgramApp | null>(null);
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

  async function handleStatusChange(appId: string, newStatus: string) {
    await adminFetch(`/volunteers/admin/program-applications/${appId}/change_status/`, {
      method: "POST",
      body: JSON.stringify({ status: newStatus, reason: statusReason }),
    });
    setStatusReason("");
    await load();
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !noteInput.trim()) return;
    await adminFetch(`/volunteers/admin/program-applications/${selected.id}/add_note/`, {
      method: "POST",
      body: JSON.stringify({ note: noteInput }),
    });
    setNoteInput("");
    await load();
  }

  async function toggleSession(appId: string, sessionNumber: number, attended: boolean) {
    await adminFetch(
      `/volunteers/admin/program-applications/${appId}/update_attendance/`,
      {
        method: "POST",
        body: JSON.stringify({ session_number: sessionNumber, attended }),
      }
    );
    await load();
  }

  async function patchSelected(payload: Record<string, unknown>) {
    if (!selected) return;
    await adminFetch(`/volunteers/admin/program-applications/${selected.id}/`, {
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
              Volunteer Program Applications (3-Month)
            </h1>
            <p className="text-sm text-muted">
              Review applicants, flag under-18 guardian follow-up, track 12-session
              attendance, and manage certificate eligibility.
            </p>
          </div>
          <a
            href="/api/v1/volunteers/admin/program-applications/export_csv/"
            download="frontquil-volunteer-applications.csv"
            className="inline-flex items-center rounded-md border border-brand-primary bg-surface px-4 py-2 text-sm font-medium text-brand-primary transition-colors hover:bg-surface-soft"
          >
            Export CSV
          </a>
        </header>

        {/* Search & Filter */}
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            placeholder="Search ref, name, email, institution..."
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

        {/* Queue Table */}
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          {loading ? (
            <p className="p-6 text-sm text-muted">Loading applications...</p>
          ) : apps.length === 0 ? (
            <p className="p-6 text-sm text-muted">No volunteer program applications found.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {apps.map((app) => (
                  <tr key={app.id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      {app.reference_number}
                      {app.requires_guardian_followup ? (
                        <Badge variant="warning" className="ml-2">
                          Under 18
                        </Badge>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">{app.full_name}</div>
                      <div className="text-xs text-muted">
                        {app.institution_name} · {app.educational_level}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {app.preferred_team}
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

        {/* Private Detail Panel */}
        {selected ? (
          <section className="space-y-6 rounded-xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-ink">
                  {selected.full_name} ({selected.reference_number})
                </h2>
                <p className="text-xs text-muted">
                  {selected.email} · WhatsApp: {selected.whatsapp_number} ·{" "}
                  {selected.current_location} · Age {selected.age}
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
                <p className="text-xs text-muted">Education</p>
                <p className="font-medium text-ink">
                  {selected.educational_level} — {selected.institution_name} (
                  {selected.department_class_year}, {selected.current_study_status})
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Preferred Team &amp; Experience</p>
                <p className="font-medium text-ink">
                  {selected.preferred_team === "Others" && selected.preferred_team_other_detail
                    ? `Others (${selected.preferred_team_other_detail})`
                    : selected.preferred_team}{" "}
                  ({selected.previous_experience})
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Weekly Commitment</p>
                <p className="font-medium text-ink">
                  {selected.weekly_hours} · WhatsApp/Online:{" "}
                  {selected.comfortable_online_teamwork} · Sessions:{" "}
                  {selected.willing_weekly_sessions}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Motivation</p>
                <p className="text-ink">{selected.motivation}</p>
              </div>
            </div>

            {/* Status Update */}
            <div className="space-y-3 rounded-lg border border-border bg-surface-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Update Application Status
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

            {/* 12-Session Attendance & Certificate Checklist */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-lg border border-border p-4">
                <h3 className="text-sm font-semibold text-ink">
                  12-Session Attendance
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => {
                    const rec = selected.session_attendance.find(
                      (s) => s.session_number === num
                    );
                    const checked = Boolean(rec?.attended);
                    return (
                      <label
                        key={num}
                        className="flex items-center gap-1.5 text-xs text-ink"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            toggleSession(selected.id, num, e.target.checked)
                          }
                        />
                        <span>Wk {num}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-border p-4 text-xs">
                <h3 className="text-sm font-semibold text-ink">
                  Orientation &amp; Certificate Checklist
                </h3>
                {(
                  [
                    ["orientation_completed", "Orientation completed"],
                    ["cert_10_sessions", "At least 10 of 12 sessions attended"],
                    ["cert_responsibilities", "Assigned responsibilities completed"],
                    ["cert_communication", "Regular communication maintained"],
                    ["cert_three_months", "Active through 3-month period"],
                    ["cert_final_reflection", "Final reflection/activity report submitted"],
                  ] as const
                ).map(([field, label]) => (
                  <label key={field} className="flex items-center gap-2 text-ink">
                    <input
                      type="checkbox"
                      checked={Boolean(selected[field])}
                      onChange={(e) =>
                        patchSelected({ [field]: e.target.checked })
                      }
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Internal Notes & Audit History */}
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
