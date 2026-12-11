"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { adminFetch } from "@/lib/adminApi";

interface PartnerEnquiryItem {
  id: string;
  reference_number: string;
  organisation: string;
  contact_email: string;
  service_of_interest: string;
  status: string;
}

export default function AdminPartnersPage() {
  const [items, setItems] = useState<PartnerEnquiryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<{ results?: PartnerEnquiryItem[] }>(
      "/partners/admin/"
    );
    if (res.ok && res.data) setItems(res.data.results ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  async function updateStatus(id: string, status: string) {
    await adminFetch(`/partners/admin/${id}/`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await load();
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <header>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Partner Enquiries
          </h1>
          <p className="text-sm text-muted">
            Track commercial enquiries, qualified discussions, quotes, and paid
            engagements separately.
          </p>
        </header>

        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          {loading ? (
            <p className="p-6 text-sm text-muted">Loading enquiries...</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-sm text-muted">No partner enquiries yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-soft text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Organisation</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Advance Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-mono text-xs">
                      {item.reference_number}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">
                        {item.organisation}
                      </div>
                      <div className="text-xs text-muted">
                        {item.contact_email}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {item.service_of_interest}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="brand">{item.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            updateStatus(item.id, "qualified_discussion")
                          }
                        >
                          Qualified
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => updateStatus(item.id, "quoted")}
                        >
                          Quoted
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          onClick={() => updateStatus(item.id, "paid_engagement")}
                        >
                          Paid
                        </Button>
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
