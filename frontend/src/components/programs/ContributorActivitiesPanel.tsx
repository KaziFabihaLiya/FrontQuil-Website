"use client";

import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { CONTRIBUTOR_ACTIVITIES } from "@/lib/programData";

export function ContributorActivitiesPanel() {
  const [activeId, setActiveId] = useState<string>(CONTRIBUTOR_ACTIVITIES[0].id);
  const current =
    CONTRIBUTOR_ACTIVITIES.find((a) => a.id === activeId) ??
    CONTRIBUTOR_ACTIVITIES[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Contributor activities">
        {CONTRIBUTOR_ACTIVITIES.map((act) => {
          const selected = act.id === activeId;
          return (
            <button
              key={act.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(act.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                selected
                  ? "border-brand-primary bg-brand-primary text-white"
                  : "border-border bg-surface text-ink hover:bg-surface-soft"
              }`}
            >
              {act.title}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        className="rounded-xl border border-border bg-surface-soft p-6"
      >
        <div className="flex items-start gap-3">
          <Sparkles
            className="mt-1 h-4 w-4 shrink-0 text-brand-primary"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-serif text-lg font-bold text-ink">
              {current.title}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {current.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
