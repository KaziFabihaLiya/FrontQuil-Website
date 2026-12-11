"use client";

import React, { useState } from "react";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { postPublicJson } from "@/lib/publicSubmit";

const API_BASE = "/api/v1";

function makeIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `fq-vol-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

interface VolunteerApplicationFormProps {
  roleId: string;
  roleTitle: string;
}

export function VolunteerApplicationForm({
  roleId,
  roleTitle,
}: VolunteerApplicationFormProps) {
  const [values, setValues] = useState({
    name: "",
    private_email: "",
    skills_example: "",
    availability: "",
    reason: "",
    portfolio_link: "",
    future_contact_consent: false,
  });

  const [idempotencyKey] = useState<string>(makeIdempotencyKey);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    referenceNumber: string;
    notificationStatus: string;
  } | null>(null);

  function updateField<K extends keyof typeof values>(
    key: K,
    val: (typeof values)[K]
  ) {
    setValues((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function validateClient() {
    const errs: Record<string, string> = {};
    if (!values.name.trim()) errs.name = "Please enter your name.";
    if (!values.private_email.trim() || !values.private_email.includes("@")) {
      errs.private_email = "Please enter a valid private email address.";
    }
    if (!values.skills_example.trim()) {
      errs.skills_example = "Please describe your relevant skills or an example.";
    }
    if (!values.availability.trim()) {
      errs.availability = "Please share your weekly availability.";
    }
    if (!values.reason.trim()) {
      errs.reason = "Please share why you are applying for this role.";
    }
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    setServerError("");
    const clientErrs = validateClient();
    if (Object.keys(clientErrs).length > 0) {
      setErrors(clientErrs);
      return;
    }

    setSubmitting(true);
    try {
      const res = await postPublicJson(`${API_BASE}/volunteers/apply/`, {
        role_id: roleId,
        idempotency_key: idempotencyKey,
        ...values,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (data && typeof data === "object") {
          const fieldErrs: Record<string, string> = {};
          for (const [k, v] of Object.entries(data)) {
            if (Array.isArray(v) && v.length > 0) fieldErrs[k] = String(v[0]);
            else if (typeof v === "string") fieldErrs[k] = v;
          }
          if (fieldErrs.role_id) {
            setServerError(fieldErrs.role_id);
            return;
          }
          if (Object.keys(fieldErrs).length > 0) {
            setErrors(fieldErrs);
            setServerError("Please review the highlighted fields below.");
            return;
          }
        }
        setServerError(
          "We could not save your application right now. Your entered details are preserved — please try again."
        );
        return;
      }

      setReceipt({
        referenceNumber: String(data?.reference_number ?? ""),
        notificationStatus: String(data?.notification_status ?? "sent"),
      });
    } catch {
      setServerError(
        "Network error while submitting. Your entered details have been preserved — please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-6 sm:p-8 space-y-4"
      >
        <Badge variant="success">Application Saved · Applied</Badge>
        <h2 className="font-serif text-2xl font-bold text-ink">
          Thank you for applying
        </h2>
        <p className="text-sm text-ink">
          Your application for <strong>{roleTitle}</strong> has been saved. Reference number:
        </p>
        <p className="inline-block rounded-md border border-border bg-white px-4 py-2 font-mono text-base font-bold text-ink">
          {receipt.referenceNumber}
        </p>
        {receipt.notificationStatus === "failed" ? (
          <p className="rounded-md border border-[#FED7AA] bg-[#FFEDD5] p-3 text-xs text-[#9A3412]">
            Your application is safely stored, though the confirmation email could not be sent automatically. Our team has been flagged to retry — please do not resubmit.
          </p>
        ) : (
          <p className="text-xs text-muted">
            An acknowledgement email has been queued to your private email address.
          </p>
        )}
      </section>
    );
  }

  const inputClass =
    "w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-brand-primary focus:outline-none";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-xl border border-border bg-surface p-6 sm:p-8"
    >
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-bold text-ink">
          Apply for {roleTitle}
        </h2>
        <p className="text-sm text-muted">
          No account or identity documents required. Fields marked with * are required.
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
        <FormField id="vol-name" label="Your name" required error={errors.name}>
          <input
            id="vol-name"
            type="text"
            value={values.name}
            onChange={(e) => updateField("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
            className={inputClass}
            placeholder="Full name"
          />
        </FormField>

        <FormField
          id="vol-email"
          label="Private email"
          required
          hint="Used only for coordinator communication."
          error={errors.private_email}
        >
          <input
            id="vol-email"
            type="email"
            value={values.private_email}
            onChange={(e) => updateField("private_email", e.target.value)}
            aria-invalid={Boolean(errors.private_email)}
            className={inputClass}
            placeholder="you@example.com"
          />
        </FormField>
      </div>

      <FormField
        id="vol-skills"
        label="Skills or relevant example"
        required
        error={errors.skills_example}
      >
        <textarea
          id="vol-skills"
          rows={4}
          value={values.skills_example}
          onChange={(e) => updateField("skills_example", e.target.value)}
          aria-invalid={Boolean(errors.skills_example)}
          className={inputClass}
          placeholder="Briefly describe relevant skills, experience, or a sample of work"
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="vol-avail"
          label="Availability"
          required
          error={errors.availability}
        >
          <input
            id="vol-avail"
            type="text"
            value={values.availability}
            onChange={(e) => updateField("availability", e.target.value)}
            aria-invalid={Boolean(errors.availability)}
            className={inputClass}
            placeholder="e.g. 4–5 hours/week, evenings or weekends"
          />
        </FormField>

        <FormField
          id="vol-portfolio"
          label="Portfolio or profile link (optional)"
          error={errors.portfolio_link}
        >
          <input
            id="vol-portfolio"
            type="url"
            value={values.portfolio_link}
            onChange={(e) => updateField("portfolio_link", e.target.value)}
            className={inputClass}
            placeholder="https://..."
          />
        </FormField>
      </div>

      <FormField
        id="vol-reason"
        label="Reason for applying"
        required
        error={errors.reason}
      >
        <textarea
          id="vol-reason"
          rows={3}
          value={values.reason}
          onChange={(e) => updateField("reason", e.target.value)}
          aria-invalid={Boolean(errors.reason)}
          className={inputClass}
          placeholder="What draws you to this role and FrontQuil?"
        />
      </FormField>

      <div className="flex items-start gap-3 rounded-lg border border-border bg-surface-soft p-4">
        <input
          id="vol-future-consent"
          type="checkbox"
          checked={values.future_contact_consent}
          onChange={(e) =>
            updateField("future_contact_consent", e.target.checked)
          }
          className="mt-1 h-4 w-4 rounded border-border text-brand-primary"
        />
        <label htmlFor="vol-future-consent" className="text-sm text-ink">
          (Optional) You may retain my application details to contact me about
          similar volunteer roles in the future.
        </label>
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={submitting}>
        {submitting ? "Submitting application..." : "Submit application"}
      </Button>
    </form>
  );
}
