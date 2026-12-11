"use client";

import React from "react";

export interface FilterGroupOption {
  label: string;
  value: string;
}

export interface FilterGroup {
  key: string;
  label: string;
  options: FilterGroupOption[];
  selectedValue: string;
}

interface FilterBarProps {
  groups: FilterGroup[];
  onChange: (key: string, value: string) => void;
  onClearAll: () => void;
  hasActiveFilters: boolean;
}

export function FilterBar({
  groups,
  onChange,
  onClearAll,
  hasActiveFilters,
}: FilterBarProps) {
  return (
    <section
      aria-label="Content filters"
      className="rounded-lg border border-border bg-surface-soft p-4"
    >
      <div className="flex flex-col gap-4">
        {groups.map((group) => (
          <div key={group.key} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <span className="w-28 shrink-0 text-xs font-semibold uppercase tracking-wider text-muted">
              {group.label}
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={group.label}>
              <button
                type="button"
                aria-pressed={group.selectedValue === ""}
                onClick={() => onChange(group.key, "")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  group.selectedValue === ""
                    ? "bg-brand-primary text-white"
                    : "bg-surface text-ink border border-border hover:bg-white"
                }`}
              >
                All
              </button>
              {group.options.map((opt) => {
                const selected = group.selectedValue === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChange(group.key, opt.value)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? "bg-brand-primary text-white"
                        : "bg-surface text-ink border border-border hover:bg-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {hasActiveFilters ? (
        <div className="mt-4 flex justify-end border-t border-border pt-3">
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-brand-primary underline-offset-4 hover:text-brand-deep hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : null}
    </section>
  );
}
