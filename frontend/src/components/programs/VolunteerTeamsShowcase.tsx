"use client";

import React, { useState } from "react";
import { CheckCircle2, Users } from "lucide-react";
import { VOLUNTEER_TEAMS } from "@/lib/programData";

export function VolunteerTeamsShowcase() {
  const [activeId, setActiveId] = useState<string>(VOLUNTEER_TEAMS[0].id);
  const activeTeam =
    VOLUNTEER_TEAMS.find((t) => t.id === activeId) ?? VOLUNTEER_TEAMS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div
        role="tablist"
        aria-label="Volunteer teams"
        className="flex flex-col gap-1.5 lg:col-span-5"
      >
        {VOLUNTEER_TEAMS.map((team, idx) => {
          const selected = team.id === activeId;
          return (
            <button
              key={team.id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`team-panel-${team.id}`}
              id={`team-tab-${team.id}`}
              onClick={() => setActiveId(team.id)}
              className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors duration-150 ${
                selected
                  ? "border-brand-primary bg-[#EBF2FE] text-brand-deep"
                  : "border-border bg-surface text-ink hover:bg-surface-soft"
              }`}
            >
              <span>
                <span className="mr-2 font-mono text-xs text-muted">
                  0{idx + 1}
                </span>
                {team.name}
              </span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`team-panel-${activeTeam.id}`}
        aria-labelledby={`team-tab-${activeTeam.id}`}
        className="flex flex-col justify-between rounded-xl border border-border bg-surface p-6 sm:p-8 lg:col-span-7"
      >
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-md bg-surface-soft px-3 py-1 text-xs font-semibold text-brand-deep">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Team Responsibilities</span>
          </div>

          <h3 className="font-serif text-2xl font-bold text-ink">
            {activeTeam.name}
          </h3>

          {activeTeam.overviewNote ? (
            <p className="text-xs italic text-muted">
              {activeTeam.overviewNote}
            </p>
          ) : null}

          <ul className="space-y-3 pt-2">
            {activeTeam.responsibilities.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-ink">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted">
          Volunteers may be assigned to one primary team based on interest and
          ability, with opportunities to collaborate with other teams.
        </p>
      </div>
    </div>
  );
}
