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
  return `fq-biz-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

type ServiceType =
  | "sponsored_articles"
  | "organisation_profiles"
  | "content_production";

export function PartnerEnquiryForm() {
  const [values, setValues] = useState({
    organisation: "",
    contact_email: "",
    service_of_interest: "sponsored_articles" as ServiceType,
    audience: "",
    objective: "",
    website_details: "",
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
    if (!values.organisation.trim()) {
      errs.organisation = "Please enter your organisation name.";
    }
    if (!values.contact_email.trim() || !values.contact_email.includes("@")) {
      errs.contact_email = "Please enter a valid contact email.";
    }
    if (!values.audience.trim()) {
      errs.audience = "Please describe your target audience.";
    }
    if (!values.objective.trim()) {
      errs.objective = "Please describe your partnership objective.";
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
      const res = await postPublicJson(`${API_BASE}/partners/`, {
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
          if (Object.keys(fieldErrs).length > 0) {
            setErrors(fieldErrs);
            setServerError("Please review the highlighted fields below.");
            return;
          }
        }
        setServerError(
          "We could not save your enquiry right now. Your entered details are preserved — please try again."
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
        <Badge variant="success">Enquiry Saved · New</Badge>
        <h2 className="font-serif text-2xl font-bold text-ink">
          Partnership enquiry received
        </h2>
        <p className="text-sm text-ink">
          Thank you for reaching out. Your enquiry has been assigned reference number:
        </p>
        <p className="inline-block rounded-md border border-border bg-white px-4 py-2 font-mono text-base font-bold text-ink">
          {receipt.referenceNumber}
        </p>
        <p className="text-sm text-muted">
          Our commercial team will review your brief and follow up to discuss scope,
          editorial alignment, and terms.
        </p>
        {receipt.notificationStatus === "failed" ? (
          <p className="rounded-md border border-[#FED7AA] bg-[#FFEDD5] p-3 text-xs text-[#9A3412]">
            Your enquiry is safely stored, though the confirmation email could not be sent automatically. Our team has been flagged to retry.
          </p>
        ) : null}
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
          Submit a partnership enquiry
        </h2>
        <p className="text-sm text-muted">
          Scope, fees, and terms are agreed manually before any work begins.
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
        <FormField
          id="biz-org"
          label="Organisation"
          required
          error={errors.organisation}
        >
          <input
            id="biz-org"
            type="text"
            value={values.organisation}
            onChange={(e) => updateField("organisation", e.target.value)}
            aria-invalid={Boolean(errors.organisation)}
            className={inputClass}
            placeholder="Company or institution name"
          />
        </FormField>

        <FormField
          id="biz-email"
          label="Contact email"
          required
          error={errors.contact_email}
        >
          <input
            id="biz-email"
            type="email"
            value={values.contact_email}
            onChange={(e) => updateField("contact_email", e.target.value)}
            aria-invalid={Boolean(errors.contact_email)}
            className={inputClass}
            placeholder="partnerships@organisation.com"
          />
        </FormField>
      </div>

      <FormField
        id="biz-service"
        label="Service of interest"
        required
        error={errors.service_of_interest}
      >
        <select
          id="biz-service"
          value={values.service_of_interest}
          onChange={(e) =>
            updateField("service_of_interest", e.target.value as ServiceType)
          }
          className={inputClass}
        >
          <option value="sponsored_articles">Sponsored articles</option>
          <option value="organisation_profiles">Organisation profiles</option>
          <option value="content_production">Content production</option>
        </select>
      </FormField>

      <FormField
        id="biz-audience"
        label="Target audience"
        required
        error={errors.audience}
      >
        <input
          id="biz-audience"
          type="text"
          value={values.audience}
          onChange={(e) => updateField("audience", e.target.value)}
          aria-invalid={Boolean(errors.audience)}
          className={inputClass}
          placeholder="e.g. Early-career professionals, founders, educators"
        />
      </FormField>

      <FormField
        id="biz-objective"
        label="Objective"
        required
        error={errors.objective}
      >
        <textarea
          id="biz-objective"
          rows={4}
          value={values.objective}
          onChange={(e) => updateField("objective", e.target.value)}
          aria-invalid={Boolean(errors.objective)}
          className={inputClass}
          placeholder="Describe what you hope to communicate or achieve"
        />
      </FormField>

      <FormField
        id="biz-website"
        label="Website or relevant details (optional)"
        error={errors.website_details}
      >
        <textarea
          id="biz-website"
          rows={2}
          value={values.website_details}
          onChange={(e) => updateField("website_details", e.target.value)}
          className={inputClass}
          placeholder="Organisation website URL or timeline notes"
        />
      </FormField>

      <Button type="submit" variant="primary" size="lg" disabled={submitting}>
        {submitting ? "Sending enquiry..." : "Send partnership enquiry"}
      </Button>
    </form>
  );
}
