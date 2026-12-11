"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface StepMeta {
  title: string;
  description: string;
}

interface MultiStepFormShellProps {
  steps: StepMeta[];
  currentStep: number; // 0-indexed, where last index is Review
  onBack: () => void;
  onNext: () => void;
  onSubmit?: () => void;
  submitting?: boolean;
  submitLabel?: string;
  errorSummary?: string[];
  serverError?: string;
  sidebarTitle: string;
  sidebarItems: string[];
  children: React.ReactNode;
}

export function MultiStepFormShell({
  steps,
  currentStep,
  onBack,
  onNext,
  onSubmit,
  submitting = false,
  submitLabel = "Submit application",
  errorSummary = [],
  serverError = "",
  sidebarTitle,
  sidebarItems,
  children,
}: MultiStepFormShellProps) {
  const totalSteps = steps.length;
  const isReview = currentStep === totalSteps - 1;
  const activeMeta = steps[currentStep] ?? steps[0];
  const progressPct = Math.round(((currentStep + 1) / totalSteps) * 100);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Main Form Column */}
      <div className="space-y-6 lg:col-span-8">
        {/* Progress Header */}
        <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
            <span>
              Step {currentStep + 1} of {totalSteps}
            </span>
            <span className="text-brand-primary">{progressPct}% complete</span>
          </div>

          <div
            aria-hidden="true"
            className="h-2 w-full overflow-hidden rounded-full bg-surface-soft"
          >
            <div
              className="h-full rounded-full bg-brand-primary transition-[width] duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div aria-live="polite" className="space-y-1">
            <h2 className="font-serif text-2xl font-bold text-ink">
              {activeMeta.title}
            </h2>
            <p className="text-sm text-muted">{activeMeta.description}</p>
          </div>
        </div>

        {/* Accessible Error Summary */}
        {errorSummary.length > 0 || serverError ? (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-4 text-sm text-[#B91C1C] space-y-1.5"
          >
            <p className="font-semibold">
              {serverError || "Please review the required fields below:"}
            </p>
            {errorSummary.length > 0 ? (
              <ul className="list-disc pl-5 text-xs space-y-0.5">
                {errorSummary.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {/* Active Step Fields */}
        <div className="rounded-xl border border-border bg-surface p-6 sm:p-8 space-y-6">
          {children}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
            {currentStep > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                disabled={submitting}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Button>
            ) : (
              <span />
            )}

            {isReview ? (
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={onSubmit}
                disabled={submitting}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                {submitting ? "Submitting..." : submitLabel}
              </Button>
            ) : (
              <Button type="button" variant="primary" size="lg" onClick={onNext}>
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Contextual Program & Progress Sidebar */}
      <aside className="space-y-6 lg:col-span-4">
        <div className="sticky top-24 space-y-5 rounded-xl border border-border bg-surface-soft p-6">
          <h3 className="font-serif text-lg font-bold text-ink">
            {sidebarTitle}
          </h3>
          <ul className="space-y-2 text-xs leading-relaxed text-muted">
            {sidebarItems.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Steps
            </p>
            <ol className="mt-2.5 space-y-1.5 text-xs">
              {steps.map((st, idx) => {
                const done = idx < currentStep;
                const active = idx === currentStep;
                return (
                  <li
                    key={st.title}
                    className={`flex items-center gap-2 ${
                      active
                        ? "font-semibold text-brand-deep"
                        : done
                        ? "text-ink"
                        : "text-muted"
                    }`}
                  >
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        active
                          ? "bg-brand-primary text-white"
                          : done
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-white border border-border text-muted"
                      }`}
                    >
                      {done ? "✓" : idx + 1}
                    </span>
                    <span className="truncate">{st.title}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          <p className="border-t border-border pt-4 text-[11px] leading-relaxed text-muted">
            Your contact details and answers are private and reviewed only by
            authorised FrontQuil staff.{" "}
            <Link href="/privacy" className="text-brand-primary hover:underline">
              Privacy Notice
            </Link>
          </p>
        </div>
      </aside>
    </div>
  );
}
