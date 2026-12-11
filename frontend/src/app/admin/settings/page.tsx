"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Globe, History, Mail, Settings } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { ImageUploadField } from "@/components/ui/ImageUploadField";
import { adminFetch } from "@/lib/adminApi";

interface NotificationItem {
  id: string;
  recipient_email: string;
  subject: string;
  status: string;
  retry_count: number;
  error_message: string;
}

interface AuditItem {
  id: string;
  actor_username: string | null;
  action: string;
  summary: string;
  created_at: string;
}

type SettingsTab = "content" | "contact" | "emails" | "audit";

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("content");
  const [settings, setSettings] = useState({
    site_description: "",
    about_description: "",
    about_image_url: "",
    public_contact_email: "",
    corrections_email: "",
    contributor_response_wording: "",
    facebook_url: "",
    instagram_url: "",
    linkedin_url: "",
    contributor_types: [
      "Professional Contributors",
      "Educational Contributors",
      "Industry Experts",
      "Retired Professionals",
      "Entrepreneurial Contributors",
    ] as string[],
  });
  const [newContributorType, setNewContributorType] = useState("");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditItem[]>([]);
  const [savedMsg, setSavedMsg] = useState("");

  const loadAll = useCallback(async () => {
    const [sRes, nRes, aRes] = await Promise.all([
      adminFetch<typeof settings>("/core/admin/settings/"),
      adminFetch<{ results?: NotificationItem[] }>("/core/admin/notifications/"),
      adminFetch<{ results?: AuditItem[] }>("/core/admin/audit-logs/"),
    ]);
    if (sRes.ok && sRes.data) setSettings(sRes.data);
    if (nRes.ok && nRes.data) setNotifications(nRes.data.results ?? []);
    if (aRes.ok && aRes.data) setAuditLogs(aRes.data.results ?? []);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(id);
  }, [loadAll]);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    const res = await adminFetch("/core/admin/settings/", {
      method: "PATCH",
      body: JSON.stringify(settings),
    });
    setSavedMsg(
      res.ok ? "All website settings saved." : res.error || "Save failed."
    );
  }

  async function retryNotification(id: string) {
    await adminFetch(`/core/admin/notifications/${id}/retry/`, {
      method: "POST",
    });
    await loadAll();
  }

  const inputClass =
    "w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-brand-primary focus:outline-none";

  return (
    <AdminShell>
      <div className="space-y-6">
        <header className="rounded-xl border border-border bg-surface p-6">
          <h1 className="font-serif text-2xl font-bold text-ink">
            Site Settings &amp; System Logs
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage About Us content, contributor categories, contact details,
            social links, email retries, and activity history without needing a
            developer.
          </p>
        </header>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Settings sections"
          className="flex flex-wrap gap-1 rounded-xl border border-border bg-surface p-2"
        >
          {(
            [
              {
                key: "content" as const,
                label: "1. About Us & Website Copy",
                icon: Settings,
              },
              {
                key: "contact" as const,
                label: "2. Contact & Social Links",
                icon: Globe,
              },
              {
                key: "emails" as const,
                label: `3. Email Delivery (${notifications.filter((n) => n.status === "failed").length} failed)`,
                icon: Mail,
              },
              {
                key: "audit" as const,
                label: "4. Activity Log",
                icon: History,
              },
            ]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(tab.key);
                  setSavedMsg("");
                }}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-brand-primary text-white"
                    : "text-ink hover:bg-surface-soft"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {savedMsg ? (
          <div
            aria-live="polite"
            className="flex items-center gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm font-medium text-[#15803D]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        ) : null}

        {activeTab === "content" ? (
          <form
            onSubmit={handleSaveSettings}
            className="space-y-6 rounded-xl border border-border bg-surface p-6 sm:p-8"
          >
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-ink">
                About Us Page
              </h2>
              <FormField
                id="set-about-desc"
                label="About Us Description"
                hint="Shown at the top of the public About Us page."
              >
                <textarea
                  id="set-about-desc"
                  rows={4}
                  value={settings.about_description}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      about_description: e.target.value,
                    }))
                  }
                  className={inputClass}
                />
              </FormField>

              <ImageUploadField
                label="About Us Picture (Optional)"
                value={settings.about_image_url}
                onChange={(url) =>
                  setSettings((p) => ({ ...p, about_image_url: url }))
                }
              />
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h2 className="font-serif text-lg font-bold text-ink">
                Footer &amp; Submission Messages
              </h2>
              <FormField
                id="set-desc"
                label="Short Footer Summary"
                hint="Displayed in the bottom-left column of every page."
              >
                <textarea
                  id="set-desc"
                  rows={2}
                  value={settings.site_description}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      site_description: e.target.value,
                    }))
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField
                id="set-resp"
                label="Contributor Submission Confirmation Message"
              >
                <input
                  id="set-resp"
                  type="text"
                  value={settings.contributor_response_wording}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      contributor_response_wording: e.target.value,
                    }))
                  }
                  className={inputClass}
                />
              </FormField>
            </div>

            <div className="space-y-3 border-t border-border pt-6">
              <h2 className="font-serif text-lg font-bold text-ink">
                &ldquo;Who Can Join as a Contributor&rdquo; Types
              </h2>
              <p className="text-xs text-muted">
                These categories appear on the public Contributor Program page.
              </p>
              <div className="flex flex-wrap gap-2">
                {(settings.contributor_types ?? []).map((type, idx) => (
                  <span
                    key={`${type}-${idx}`}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-soft px-3 py-1.5 text-xs font-medium text-ink"
                  >
                    {type}
                    <button
                      type="button"
                      aria-label={`Remove ${type}`}
                      onClick={() =>
                        setSettings((p) => ({
                          ...p,
                          contributor_types: p.contributor_types.filter(
                            (_, i) => i !== idx
                          ),
                        }))
                      }
                      className="text-muted hover:text-[#B91C1C]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a new contributor type..."
                  value={newContributorType}
                  onChange={(e) => setNewContributorType(e.target.value)}
                  className={inputClass}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const trimmed = newContributorType.trim();
                    if (!trimmed) return;
                    setSettings((p) => ({
                      ...p,
                      contributor_types: [
                        ...(p.contributor_types ?? []),
                        trimmed,
                      ],
                    }));
                    setNewContributorType("");
                  }}
                >
                  Add type
                </Button>
              </div>
            </div>

            <Button type="submit" variant="primary">
              Save Website Copy
            </Button>
          </form>
        ) : null}

        {activeTab === "contact" ? (
          <form
            onSubmit={handleSaveSettings}
            className="space-y-6 rounded-xl border border-border bg-surface p-6 sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="set-email" label="Public Contact Email">
                <input
                  id="set-email"
                  type="email"
                  value={settings.public_contact_email}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      public_contact_email: e.target.value,
                    }))
                  }
                  className={inputClass}
                />
              </FormField>
              <FormField id="set-corr" label="Corrections & Rights Email">
                <input
                  id="set-corr"
                  type="email"
                  value={settings.corrections_email}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      corrections_email: e.target.value,
                    }))
                  }
                  className={inputClass}
                />
              </FormField>
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h2 className="font-serif text-lg font-bold text-ink">
                Official Social Media Links (Shown in Footer)
              </h2>
              <FormField id="set-fb" label="Facebook Page Link">
                <input
                  id="set-fb"
                  type="url"
                  value={settings.facebook_url}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, facebook_url: e.target.value }))
                  }
                  className={inputClass}
                />
              </FormField>
              <FormField id="set-ig" label="Instagram Profile Link">
                <input
                  id="set-ig"
                  type="url"
                  value={settings.instagram_url}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, instagram_url: e.target.value }))
                  }
                  className={inputClass}
                />
              </FormField>
              <FormField id="set-li" label="LinkedIn Company Link">
                <input
                  id="set-li"
                  type="url"
                  value={settings.linkedin_url}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, linkedin_url: e.target.value }))
                  }
                  className={inputClass}
                />
              </FormField>
            </div>

            <Button type="submit" variant="primary">
              Save Contact &amp; Social Links
            </Button>
          </form>
        ) : null}

        {activeTab === "emails" ? (
          <section className="overflow-x-auto rounded-xl border border-border bg-surface">
            {notifications.length === 0 ? (
              <p className="p-6 text-sm text-muted">
                No email notifications recorded yet.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3">Recipient</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {notifications.map((n) => (
                    <tr key={n.id}>
                      <td className="px-4 py-3 font-mono text-xs">
                        {n.recipient_email}
                      </td>
                      <td className="px-4 py-3 text-ink">{n.subject}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            n.status === "sent"
                              ? "success"
                              : n.status === "failed"
                              ? "error"
                              : "warning"
                          }
                        >
                          {n.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {n.status === "failed" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => retryNotification(n.id)}
                          >
                            Retry Send
                          </Button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ) : null}

        {activeTab === "audit" ? (
          <section className="overflow-x-auto rounded-xl border border-border bg-surface">
            {auditLogs.length === 0 ? (
              <p className="p-6 text-sm text-muted">
                No staff actions logged yet.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3">Staff Member</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-3 text-xs font-medium text-ink">
                        {log.actor_username || "system"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-ink">{log.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ) : null}
      </div>
    </AdminShell>
  );
}
