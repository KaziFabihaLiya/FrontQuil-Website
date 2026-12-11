"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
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

export default function AdminSettingsPage() {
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
    setSavedMsg(res.ok ? "Site settings saved." : res.error || "Save failed.");
  }

  async function retryNotification(id: string) {
    await adminFetch(`/core/admin/notifications/${id}/retry/`, {
      method: "POST",
    });
    await loadAll();
  }

  const inputClass =
    "w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-ink focus:border-brand-primary focus:outline-none";

  return (
    <AdminShell>
      <div className="space-y-8">
        <header>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Site Settings, Email Retries &amp; Audit Logs
          </h1>
        </header>

        <form
          onSubmit={handleSaveSettings}
          className="space-y-4 rounded-xl border border-border bg-surface p-6"
        >
          <h2 className="font-serif text-lg font-bold text-ink">
            Configurable Site Settings
          </h2>
          {savedMsg ? (
            <p className="text-sm font-medium text-brand-primary">{savedMsg}</p>
          ) : null}
          <FormField id="set-desc" label="Site description (Footer)">
            <textarea
              id="set-desc"
              rows={2}
              value={settings.site_description}
              onChange={(e) =>
                setSettings((p) => ({ ...p, site_description: e.target.value }))
              }
              className={inputClass}
            />
          </FormField>

          <div className="space-y-4 rounded-lg border border-border bg-surface-soft p-4">
            <p className="text-sm font-medium text-ink">
              About Us Page Content (`/about`)
            </p>
            <FormField id="set-about-desc" label="About Us Description">
              <textarea
                id="set-about-desc"
                rows={3}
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
            <FormField
              id="set-about-img"
              label="About Us Image URL"
              hint="Paste an image URL (e.g. https://... or /seed/lead-skills.svg)."
            >
              <input
                id="set-about-img"
                type="text"
                value={settings.about_image_url}
                onChange={(e) =>
                  setSettings((p) => ({
                    ...p,
                    about_image_url: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </FormField>
            {settings.about_image_url ? (
              <div className="aspect-[16/9] max-w-xs overflow-hidden rounded-lg border border-border bg-white">
                <img
                  src={settings.about_image_url}
                  alt="About Us preview"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="set-email" label="Public contact email">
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
            <FormField id="set-corr" label="Corrections email">
              <input
                id="set-corr"
                type="email"
                value={settings.corrections_email}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, corrections_email: e.target.value }))
                }
                className={inputClass}
              />
            </FormField>
          </div>
          <FormField id="set-resp" label="Contributor response wording">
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

          <div className="space-y-3 rounded-lg border border-border bg-surface-soft p-4">
            <p className="text-sm font-medium text-ink">
              &ldquo;Who Can Join as a Contributor&rdquo; Types
            </p>
            <p className="text-xs text-muted">
              Displayed on the public /contributors program page.
            </p>
            <div className="flex flex-wrap gap-2">
              {(settings.contributor_types ?? []).map((type, idx) => (
                <span
                  key={`${type}-${idx}`}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1 text-xs font-medium text-ink"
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
                placeholder="Add contributor type..."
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
                    contributor_types: [...(p.contributor_types ?? []), trimmed],
                  }));
                  setNewContributorType("");
                }}
              >
                Add type
              </Button>
            </div>
          </div>

          <Button type="submit" variant="primary">
            Save settings
          </Button>
        </form>

        <section className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-ink">
            Email Notifications
          </h2>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            {notifications.length === 0 ? (
              <p className="p-6 text-sm text-muted">No notifications queued.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3">Recipient</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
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
                      <td className="px-4 py-3">
                        {n.status === "failed" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => retryNotification(n.id)}
                          >
                            Retry
                          </Button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-ink">Audit Logs</h2>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            {auditLogs.length === 0 ? (
              <p className="p-6 text-sm text-muted">No audit events recorded yet.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-3 text-xs text-muted">
                        {log.actor_username || "system"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{log.action}</td>
                      <td className="px-4 py-3 text-ink">{log.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
