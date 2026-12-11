"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { postPublicJson } from "@/lib/publicSubmit";

const API_BASE = "/api/v1";

type ContributionType =
  | "insight_pitch"
  | "insight_draft"
  | "personal_story"
  | "organisation_journey";

interface FormValues {
  name: string;
  private_email: string;
  contribution_type: ContributionType;
  language: "en" | "bn";
  proposed_title: string;
  pitch_or_draft: string;
  bio: string;
  professional_link: string;
  sources: string;
  rights_confirmed: boolean;
  organisation_authority_confirmed: boolean;
}

interface ReceiptState {
  referenceNumber: string;
  status: string;
  notificationStatus: string;
}

function makeIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `fq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const VALID_TYPES: ContributionType[] = [
  "insight_pitch",
  "insight_draft",
  "personal_story",
  "organisation_journey",
];

export function ContributorForm({
  responseWording,
}: {
  responseWording: string;
}) {
  const searchParams = useSearchParams();
  const initialType = useMemo<ContributionType>(() => {
    const param = searchParams.get("type");
    if (param && VALID_TYPES.includes(param as ContributionType)) {
      return param as ContributionType;
    }
    return "insight_pitch";
  }, [searchParams]);

  const [values, setValues] = useState<FormValues>({
    name: "",
    private_email: "",
    contribution_type: initialType,
    language: "en",
    proposed_title: "",
    pitch_or_draft: "",
    bio: "",
    professional_link: "",
    sources: "",
    rights_confirmed: false,
    organisation_authority_confirmed: false,
  });

  const [idempotencyKey, setIdempotencyKey] = useState<string>(makeIdempotencyKey);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptState | null>(null);

  const isBangla = values.language === "bn";
  const isOrgJourney = values.contribution_type === "organisation_journey";

  function updateField<K extends keyof FormValues>(key: K, val: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function validateClient(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (!values.name.trim()) errs.name = "Please enter your name.";
    if (!values.private_email.trim() || !values.private_email.includes("@")) {
      errs.private_email = "Please enter a valid private email address.";
    }
    if (!values.proposed_title.trim()) {
      errs.proposed_title = "Please enter a proposed title.";
    }
    if (!values.pitch_or_draft.trim()) {
      errs.pitch_or_draft = "Please enter your pitch or draft text.";
    }
    if (!values.rights_confirmed) {
      errs.rights_confirmed =
        "You must confirm ownership or permission for submitted text and materials.";
    }
    if (isOrgJourney && !values.organisation_authority_confirmed) {
      errs.organisation_authority_confirmed =
        "Please confirm you have authority to speak for this organisation.";
    }
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    setServerError("");
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...values,
        idempotency_key: idempotencyKey,
        utm_source: searchParams.get("utm_source") ?? "",
        utm_medium: searchParams.get("utm_medium") ?? "",
        utm_campaign: searchParams.get("utm_campaign") ?? "",
      };

      const res = await postPublicJson(`${API_BASE}/submissions/`, payload);

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        if (data && typeof data === "object") {
          const fieldErrs: Record<string, string> = {};
          for (const [k, v] of Object.entries(data)) {
            if (Array.isArray(v) && v.length > 0) {
              fieldErrs[k] = String(v[0]);
            } else if (typeof v === "string") {
              fieldErrs[k] = v;
            }
          }
          if (Object.keys(fieldErrs).length > 0) {
            setErrors(fieldErrs);
            setServerError("Please review the highlighted fields below.");
            return;
          }
        }
        setServerError(
          "We could not save your submission right now. Your entered text is preserved — please try again."
        );
        return;
      }

      // Non-personal analytics event only
      fetch(`${API_BASE}/core/analytics/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_type: "contributor_submission",
          path: "/contributors",
          utm_source: searchParams.get("utm_source") ?? "",
          utm_medium: searchParams.get("utm_medium") ?? "",
          utm_campaign: searchParams.get("utm_campaign") ?? "",
        }),
      }).catch(() => {});

      setReceipt({
        referenceNumber: String(data?.reference_number ?? ""),
        status: String(data?.status ?? "awaiting_review"),
        notificationStatus: String(data?.notification_status ?? "sent"),
      });
    } catch {
      setServerError(
        "Network error while submitting. Your entered text has been preserved — please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetForAnother() {
    setValues({
      name: "",
      private_email: "",
      contribution_type: initialType,
      language: "en",
      proposed_title: "",
      pitch_or_draft: "",
      bio: "",
      professional_link: "",
      sources: "",
      rights_confirmed: false,
      organisation_authority_confirmed: false,
    });
    setIdempotencyKey(makeIdempotencyKey());
    setErrors({});
    setServerError("");
    setReceipt(null);
  }

  if (receipt) {
    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-6 sm:p-8 space-y-4"
      >
        <Badge variant="success">Saved · Awaiting Review</Badge>
        <h2 className="font-serif text-2xl font-bold text-ink">
          Submission received
        </h2>
        <p className="text-sm leading-relaxed text-ink">
          Your submission has been saved. Please keep your reference number for any follow-up:
        </p>
        <p className="inline-block rounded-md border border-border bg-white px-4 py-2 font-mono text-base font-bold text-ink">
          {receipt.referenceNumber}
        </p>
        <p className="text-sm text-muted">{responseWording}</p>
        {receipt.notificationStatus === "failed" ? (
          <p className="rounded-md border border-[#FED7AA] bg-[#FFEDD5] p-3 text-xs text-[#9A3412]">
            Your submission is safely stored, though the confirmation email could not be sent automatically. Our team has been flagged to retry — please do not resubmit.
          </p>
        ) : (
          <p className="text-xs text-muted">
            An acknowledgement email has been queued to your private email address.
          </p>
        )}
        <div className="pt-2">
          <Button type="button" variant="outline" onClick={handleResetForAnother}>
            Submit another pitch or draft
          </Button>
        </div>
      </section>
    );
  }

  const inputClass =
    "w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-brand-primary focus:outline-none";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-xl border border-border bg-surface p-6 sm:p-8"
    >
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-bold text-ink">
          Submit a pitch or draft
        </h2>
        <p className="text-sm text-muted">
          No account required. Fields marked with * are required.
        </p>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="rounded-md border border-[#FECACA] bg-[#FEE2E2] p-3 text-sm font-medium text-[#B91C1C]"
        >
          {serverError}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="con-name" label="Your name" required error={errors.name}>
          <input
            id="con-name"
            type="text"
            value={values.name}
            onChange={(e) => updateField("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "con-name-error" : undefined}
            className={inputClass}
            placeholder="Full name or preferred byline"
          />
        </FormField>

        <FormField
          id="con-email"
          label="Private email"
          required
          hint="Never published or shared publicly."
          error={errors.private_email}
        >
          <input
            id="con-email"
            type="email"
            value={values.private_email}
            onChange={(e) => updateField("private_email", e.target.value)}
            aria-invalid={Boolean(errors.private_email)}
            aria-describedby={errors.private_email ? "con-email-error" : "con-email-hint"}
            className={inputClass}
            placeholder="you@example.com"
          />
        </FormField>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="con-type"
          label="Contribution type"
          required
          error={errors.contribution_type}
        >
          <select
            id="con-type"
            value={values.contribution_type}
            onChange={(e) =>
              updateField("contribution_type", e.target.value as ContributionType)
            }
            className={inputClass}
          >
            <option value="insight_pitch">Insight / Article Pitch</option>
            <option value="insight_draft">Insight / Full Draft</option>
            <option value="personal_story">Personal Story</option>
            <option value="organisation_journey">Organisation Journey</option>
          </select>
        </FormField>

        <FormField id="con-lang" label="Language" required error={errors.language}>
          <select
            id="con-lang"
            value={values.language}
            onChange={(e) => updateField("language", e.target.value as "en" | "bn")}
            className={inputClass}
          >
            <option value="en">English</option>
            <option value="bn">বাংলা (Bangla)</option>
          </select>
        </FormField>
      </div>

      <FormField
        id="con-title"
        label="Proposed title"
        required
        error={errors.proposed_title}
      >
        <input
          id="con-title"
          type="text"
          lang={isBangla ? "bn" : "en"}
          value={values.proposed_title}
          onChange={(e) => updateField("proposed_title", e.target.value)}
          aria-invalid={Boolean(errors.proposed_title)}
          aria-describedby={errors.proposed_title ? "con-title-error" : undefined}
          className={`${inputClass} ${isBangla ? "font-bn" : ""}`}
          placeholder={isBangla ? "শিরোনাম লিখুন" : "Working headline for your pitch or draft"}
        />
      </FormField>

      <FormField
        id="con-body"
        label="Pitch or full draft"
        required
        hint="Include key points, angle, and why it matters to readers."
        error={errors.pitch_or_draft}
      >
        <textarea
          id="con-body"
          rows={8}
          lang={isBangla ? "bn" : "en"}
          value={values.pitch_or_draft}
          onChange={(e) => updateField("pitch_or_draft", e.target.value)}
          aria-invalid={Boolean(errors.pitch_or_draft)}
          aria-describedby={errors.pitch_or_draft ? "con-body-error" : "con-body-hint"}
          className={`${inputClass} ${isBangla ? "font-bn" : ""}`}
          placeholder={
            isBangla
              ? "আপনার মূল বক্তব্য বা সম্পূর্ণ লেখা এখানে লিখুন..."
              : "Write your pitch summary or full draft here..."
          }
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="con-bio" label="Short bio (optional)" error={errors.bio}>
          <input
            id="con-bio"
            type="text"
            value={values.bio}
            onChange={(e) => updateField("bio", e.target.value)}
            className={inputClass}
            placeholder="Role, background, or area of work"
          />
        </FormField>

        <FormField
          id="con-link"
          label="Professional link (optional)"
          error={errors.professional_link}
        >
          <input
            id="con-link"
            type="url"
            value={values.professional_link}
            onChange={(e) => updateField("professional_link", e.target.value)}
            className={inputClass}
            placeholder="https://..."
          />
        </FormField>
      </div>

      <FormField
        id="con-sources"
        label="Sources or references (optional)"
        error={errors.sources}
      >
        <textarea
          id="con-sources"
          rows={3}
          value={values.sources}
          onChange={(e) => updateField("sources", e.target.value)}
          className={inputClass}
          placeholder="Links or citations supporting factual claims"
        />
      </FormField>

      {/* Copyright & Permissions Notice */}
      <div className="rounded-lg border border-border bg-surface-soft p-4 text-xs leading-relaxed text-muted">
        <strong className="text-ink">Copyright & Permissions Notice:</strong> All
        submitted text and supporting materials must be your original work or used
        with explicit written permission from the rights holder. Credit alone is not
        sufficient. Editorial staff review all submissions before publication; no
        submission is published automatically.
      </div>

      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <input
            id="con-rights"
            type="checkbox"
            checked={values.rights_confirmed}
            onChange={(e) => updateField("rights_confirmed", e.target.checked)}
            aria-invalid={Boolean(errors.rights_confirmed)}
            className="mt-1 h-4 w-4 rounded border-border text-brand-primary"
          />
          <label htmlFor="con-rights" className="text-sm text-ink">
            I confirm this submission is original or properly licensed, and I agree to
            FrontQuil&apos;s editorial review process. *
          </label>
        </div>
        {errors.rights_confirmed ? (
          <p role="alert" className="text-xs font-medium text-[#B91C1C]">
            {errors.rights_confirmed}
          </p>
        ) : null}

        {isOrgJourney ? (
          <div className="space-y-1.5">
            <div className="flex items-start gap-3">
              <input
                id="con-org-auth"
                type="checkbox"
                checked={values.organisation_authority_confirmed}
                onChange={(e) =>
                  updateField("organisation_authority_confirmed", e.target.checked)
                }
                aria-invalid={Boolean(errors.organisation_authority_confirmed)}
                className="mt-1 h-4 w-4 rounded border-border text-brand-primary"
              />
              <label htmlFor="con-org-auth" className="text-sm text-ink">
                I confirm I have authority to speak for and share this Organisation
                Journey account. *
              </label>
            </div>
            {errors.organisation_authority_confirmed ? (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {errors.organisation_authority_confirmed}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="pt-2">
        <Button type="submit" variant="primary" size="lg" disabled={submitting}>
          {submitting ? "Saving submission..." : "Submit to editorial team"}
        </Button>
      </div>
    </form>
  );
}
