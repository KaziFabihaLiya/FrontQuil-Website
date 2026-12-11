"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { adminFetch } from "@/lib/adminApi";

interface PersonRecord {
  id: string;
  display_name: string;
  slug: string;
  private_email: string;
  role_type: string;
  public_consent_granted: boolean;
  consent_withdrawn_at: string | null;
}

export default function AdminPeoplePage() {
  const [people, setPeople] = useState<PersonRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPeople = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<{ results?: PersonRecord[] }>("/people/admin/");
    if (res.ok && res.data) {
      setPeople(res.data.results ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadPeople();
    }, 0);
    return () => clearTimeout(id);
  }, [loadPeople]);

  async function toggleConsent(person: PersonRecord) {
    const action = person.public_consent_granted
      ? "withdraw_consent"
      : "grant_consent";
    await adminFetch(`/people/admin/${person.id}/${action}/`, {
      method: "POST",
    });
    await loadPeople();
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <header>
          <h1 className="font-serif text-2xl font-bold text-ink">
            People &amp; Consent
          </h1>
          <p className="text-sm text-muted">
            Private contact data is separated from consented public profiles.
            Withdrawing consent removes public display immediately.
          </p>
        </header>

        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          {loading ? (
            <p className="p-6 text-sm text-muted">Loading people...</p>
          ) : people.length === 0 ? (
            <p className="p-6 text-sm text-muted">No people records yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Public Display Name</th>
                  <th className="px-4 py-3">Private Email (Staff Only)</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Public Consent</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {people.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-ink">
                      {p.display_name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted">
                      {p.private_email || "—"}
                    </td>
                    <td className="px-4 py-3 text-muted">{p.role_type}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={p.public_consent_granted ? "success" : "warning"}
                      >
                        {p.public_consent_granted ? "Consented" : "Withdrawn / None"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        type="button"
                        size="sm"
                        variant={p.public_consent_granted ? "secondary" : "outline"}
                        onClick={() => toggleConsent(p)}
                      >
                        {p.public_consent_granted
                          ? "Withdraw consent"
                          : "Grant consent"}
                      </Button>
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
