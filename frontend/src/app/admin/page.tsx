"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  FileText,
  MailWarning,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { adminFetch } from "@/lib/adminApi";

interface DashboardPayload {
  pending_volunteer_program_apps: number;
  total_volunteer_program_apps: number;
  under18_followup_apps: number;
  pending_contributor_program_apps: number;
  total_contributor_program_apps: number;
  pending_submissions: number;
  open_volunteer_roles: number;
  new_partner_enquiries: number;
  failed_notifications: number;
  published_articles: number;
  draft_articles: number;
  team_breakdown: { preferred_team: string; count: number }[];
  volunteer_status_breakdown: { status: string; count: number }[];
  recent_volunteers: {
    id: string;
    reference_number: string;
    name: string;
    subtitle: string;
    status: string;
    requires_guardian_followup: boolean;
    created_at: string;
  }[];
  recent_contributors: {
    id: string;
    reference_number: string;
    name: string;
    subtitle: string;
    status: string;
    created_at: string;
  }[];
  recent_articles: {
    id: string;
    title: string;
    section: string;
    status: string;
    updated_at: string;
  }[];
}

interface AnalyticsSummary {
  total_events: number;
  events_by_type: { event_type: string; count: number }[];
}

type ActivityTab = "volunteers" | "contributors" | "articles";

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [activeTab, setActiveTab] = useState<ActivityTab>("volunteers");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminFetch<DashboardPayload>("/core/admin/dashboard/"),
      adminFetch<AnalyticsSummary>("/core/admin/analytics-summary/"),
    ]).then(([dashRes, anRes]) => {
      if (dashRes.ok && dashRes.data) setData(dashRes.data);
      if (anRes.ok && anRes.data) setAnalytics(anRes.data);
      setLoading(false);
    });
  }, []);

  const hasAlerts =
    (data?.under18_followup_apps ?? 0) > 0 ||
    (data?.failed_notifications ?? 0) > 0;

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Header + Quick Actions */}
        <header className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-ink">
              Staff Operations Overview
            </h1>
            <p className="mt-1 text-sm text-muted">
              Real-time queues across volunteer recruitment, contributor
              registrations, editorial publishing, and site operations.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button href="/admin/articles" variant="primary" size="sm">
              <FileText className="h-3.5 w-3.5" />
              Manage Insights
            </Button>
            <Button href="/admin/stories" variant="outline" size="sm">
              Manage Stories
            </Button>
            <Button href="/admin/settings" variant="outline" size="sm">
              <Settings className="h-3.5 w-3.5" />
              Edit About Us
            </Button>
          </div>
        </header>

        {/* Attention Required Alerts */}
        {hasAlerts ? (
          <section
            aria-label="Attention required"
            className="flex flex-col gap-3 rounded-xl border border-[#FED7AA] bg-[#FFEDD5] p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3 text-sm text-[#9A3412]">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="space-y-0.5">
                <p className="font-semibold">Action required</p>
                <p className="text-xs">
                  {data?.under18_followup_apps ? (
                    <span>
                      <strong>{data.under18_followup_apps}</strong> under-18
                      volunteer applicant(s) require guardian consent follow-up.{" "}
                    </span>
                  ) : null}
                  {data?.failed_notifications ? (
                    <span>
                      <strong>{data.failed_notifications}</strong> email
                      notification(s) failed delivery and can be retried.
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {data?.under18_followup_apps ? (
                <Button href="/admin/volunteers" variant="outline" size="sm">
                  Review Under-18s
                </Button>
              ) : null}
              {data?.failed_notifications ? (
                <Button href="/admin/settings" variant="outline" size="sm">
                  <MailWarning className="h-3.5 w-3.5" />
                  Retry Emails
                </Button>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* 4 Actionable KPI Cards */}
        <section aria-label="Key queues" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/admin/volunteers"
            className="group rounded-xl border border-border bg-surface p-5 transition-colors hover:border-brand-primary"
          >
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>Volunteer Applications</span>
              <Users className="h-4 w-4 text-brand-primary" />
            </div>
            <p className="mt-2 font-serif text-3xl font-bold text-ink">
              {loading ? "—" : data?.pending_volunteer_program_apps ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted">
              Awaiting review ({data?.total_volunteer_program_apps ?? 0} total)
            </p>
          </Link>

          <Link
            href="/admin/contributors"
            className="group rounded-xl border border-border bg-surface p-5 transition-colors hover:border-brand-primary"
          >
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>Contributor Registrations</span>
              <UserPlus className="h-4 w-4 text-brand-primary" />
            </div>
            <p className="mt-2 font-serif text-3xl font-bold text-ink">
              {loading ? "—" : data?.pending_contributor_program_apps ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted">
              Awaiting review ({data?.total_contributor_program_apps ?? 0} total)
            </p>
          </Link>

          <Link
            href="/admin/articles"
            className="group rounded-xl border border-border bg-surface p-5 transition-colors hover:border-brand-primary"
          >
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>Published Content</span>
              <FileText className="h-4 w-4 text-brand-primary" />
            </div>
            <p className="mt-2 font-serif text-3xl font-bold text-ink">
              {loading ? "—" : data?.published_articles ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted">
              {data?.draft_articles ?? 0} in draft / review
            </p>
          </Link>

          <Link
            href="/admin/partners"
            className="group rounded-xl border border-border bg-surface p-5 transition-colors hover:border-brand-primary"
          >
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>Partner Enquiries</span>
              <Briefcase className="h-4 w-4 text-brand-primary" />
            </div>
            <p className="mt-2 font-serif text-3xl font-bold text-ink">
              {loading ? "—" : data?.new_partner_enquiries ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted">New commercial briefs</p>
          </Link>
        </section>

        {/* Interactive Recent Activity Queue */}
        <section className="rounded-xl border border-border bg-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="font-serif text-lg font-bold text-ink">
                Recent Activity &amp; Pending Queues
              </h2>
              <p className="text-xs text-muted">
                Switch tabs to inspect the latest submissions or editorial updates.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5" role="tablist">
              {(
                [
                  ["volunteers", "Volunteers"],
                  ["contributors", "Contributors"],
                  ["articles", "Editorial"],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tabKey}
                  onClick={() => setActiveTab(tabKey)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeTab === tabKey
                      ? "bg-brand-primary text-white"
                      : "bg-surface-soft text-ink hover:bg-border"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {activeTab === "volunteers" ? (
            data?.recent_volunteers && data.recent_volunteers.length > 0 ? (
              <div className="divide-y divide-border">
                {data.recent_volunteers.map((v) => (
                  <div
                    key={v.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-ink">
                        {v.name}{" "}
                        <span className="font-mono text-xs text-muted">
                          ({v.reference_number})
                        </span>
                        {v.requires_guardian_followup ? (
                          <Badge variant="warning" className="ml-2">
                            Under 18
                          </Badge>
                        ) : null}
                      </p>
                      <p className="text-xs text-muted">{v.subtitle}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="brand">{v.status}</Badge>
                      <Link
                        href="/admin/volunteers"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                      >
                        Review <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-muted">
                No volunteer program applications received yet.
              </p>
            )
          ) : null}

          {activeTab === "contributors" ? (
            data?.recent_contributors && data.recent_contributors.length > 0 ? (
              <div className="divide-y divide-border">
                {data.recent_contributors.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-ink">
                        {c.name}{" "}
                        <span className="font-mono text-xs text-muted">
                          ({c.reference_number})
                        </span>
                      </p>
                      <p className="text-xs text-muted">{c.subtitle}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="brand">{c.status}</Badge>
                      <Link
                        href="/admin/contributors"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                      >
                        Review <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-muted">
                No contributor registrations received yet.
              </p>
            )
          ) : null}

          {activeTab === "articles" ? (
            data?.recent_articles && data.recent_articles.length > 0 ? (
              <div className="divide-y divide-border">
                {data.recent_articles.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-ink">{a.title}</p>
                      <p className="text-xs uppercase text-muted">{a.section}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          a.status === "published"
                            ? "success"
                            : a.status === "withdrawn"
                            ? "error"
                            : "neutral"
                        }
                      >
                        {a.status}
                      </Badge>
                      <Link
                        href={a.section === "stories" ? "/admin/stories" : "/admin/articles"}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                      >
                        Edit <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-muted">
                No editorial articles created yet.
              </p>
            )
          ) : null}
        </section>

        {/* Visual Team Breakdown + Non-Personal Analytics */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-border bg-surface p-6 space-y-4">
            <h2 className="font-serif text-lg font-bold text-ink">
              Volunteer Interest by Team
            </h2>
            {data?.team_breakdown && data.team_breakdown.length > 0 ? (
              <div className="space-y-3">
                {data.team_breakdown.map((row) => {
                  const total = Math.max(1, data.total_volunteer_program_apps);
                  const pct = Math.round((row.count / total) * 100);
                  return (
                    <div key={row.preferred_team} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-ink">
                          {row.preferred_team}
                        </span>
                        <span className="text-muted">
                          {row.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-soft">
                        <div
                          className="h-full rounded-full bg-brand-primary"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-muted">
                Team demand bars will populate once volunteer applications arrive.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-border bg-surface p-6 space-y-4">
            <h2 className="font-serif text-lg font-bold text-ink">
              Public Traffic &amp; Event Analytics
            </h2>
            <p className="text-xs text-muted">
              Privacy-safe aggregate events (staff traffic excluded):{" "}
              <strong className="text-ink">
                {analytics?.total_events ?? 0}
              </strong>
            </p>
            {analytics && analytics.events_by_type.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {analytics.events_by_type.map((ev) => (
                  <div
                    key={ev.event_type}
                    className="flex items-center justify-between rounded-lg border border-border bg-surface-soft px-3 py-2 text-xs"
                  >
                    <span className="font-mono text-muted">
                      {ev.event_type}
                    </span>
                    <strong className="text-ink">{ev.count}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted">
                No public analytics events recorded yet.
              </p>
            )}
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
