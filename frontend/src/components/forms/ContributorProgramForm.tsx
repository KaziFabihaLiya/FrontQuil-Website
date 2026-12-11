"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FormField } from "@/components/ui/FormField";
import {
  MultiStepFormShell,
  type StepMeta,
} from "@/components/forms/MultiStepFormShell";
import { postPublicJson } from "@/lib/publicSubmit";

const EXPERTISE_OPTIONS = [
  "Information Technology",
  "Business and Entrepreneurship",
  "Engineering",
  "Education and Research",
  "Marketing and Communication",
  "Finance and Accounting",
  "Human Resources",
  "Media and Journalism",
  "Career Development",
  "Other",
];

const CONTRIBUTION_OPTIONS = [
  "Online Knowledge-Sharing Sessions",
  "Career Guidance",
  "Student Mentorship",
  "CV and Interview Guidance",
  "Professional Experience Sharing",
  "Educational Articles and Videos",
  "Industry Insights",
  "Other",
];

const STEPS: StepMeta[] = [
  {
    title: "Personal Information",
    description: "Your contact details and location.",
  },
  {
    title: "Professional Background",
    description: "Your current role, education, and LinkedIn profile.",
  },
  {
    title: "Areas of Expertise",
    description: "Select your expertise areas and describe your background.",
  },
  {
    title: "Contribution Preferences",
    description: "How and how often you would like to contribute.",
  },
  {
    title: "Motivation",
    description: "What inspires you to guide students.",
  },
  {
    title: "Declaration",
    description: "Confirm the voluntary nature of the program.",
  },
  {
    title: "Review & Submit",
    description: "Check all your answers before final submission.",
  },
];

function makeIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `fq-cpr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function ContributorProgramForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [idempotencyKey] = useState(makeIdempotencyKey);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    // Step 1
    full_name: "",
    email: "",
    contact_number: "",
    current_location: "",
    age: "",
    // Step 2
    professional_position: "",
    organization_name: "",
    educational_background: "",
    years_of_experience: "",
    linkedin_url: "",
    portfolio_url: "",
    // Step 3
    expertise_areas: [] as string[],
    expertise_other_detail: "",
    experience_summary: "",
    // Step 4
    contribution_preferences: [] as string[],
    contribution_other_detail: "",
    availability_frequency: "",
    preferred_session_format: "",
    mentoring_interest: "",
    // Step 5
    why_contribute: "",
    knowledge_to_share: "",
    additional_suggestions: "",
    // Step 6
    decl_voluntary_unpaid: false,
  });

  function setField<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function toggleMulti(
    key: "expertise_areas" | "contribution_preferences",
    option: string
  ) {
    const current = form[key];
    const next = current.includes(option)
      ? current.filter((x) => x !== option)
      : [...current, option];
    setField(key, next);
  }

  function validateStep(targetStep: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (targetStep === 0 || targetStep === 6) {
      if (!form.full_name.trim()) e.full_name = "Full Name is required.";
      if (!form.email.trim() || !form.email.includes("@")) {
        e.email = "Valid Email Address is required.";
      }
      if (!form.contact_number.trim()) e.contact_number = "Contact Number is required.";
      if (!form.current_location.trim()) e.current_location = "Current Location is required.";
      if (form.age.trim() && (Number.isNaN(Number(form.age)) || Number(form.age) < 18)) {
        e.age = "Please enter a valid Age.";
      }
    }
    if (targetStep === 1 || targetStep === 6) {
      if (!form.professional_position.trim()) {
        e.professional_position = "Current Professional Position/Occupation is required.";
      }
      if (!form.educational_background.trim()) {
        e.educational_background = "Educational Background is required.";
      }
      if (
        form.years_of_experience.trim() === "" ||
        Number.isNaN(Number(form.years_of_experience)) ||
        Number(form.years_of_experience) < 0
      ) {
        e.years_of_experience = "Years of Professional Experience is required.";
      }
      if (!form.linkedin_url.trim() || !form.linkedin_url.startsWith("http")) {
        e.linkedin_url = "Valid LinkedIn Profile Link (https://...) is required.";
      }
    }
    if (targetStep === 2 || targetStep === 6) {
      if (form.expertise_areas.length === 0) {
        e.expertise_areas = "Select at least one area of expertise.";
      }
      if (
        form.expertise_areas.includes("Other") &&
        !form.expertise_other_detail.trim()
      ) {
        e.expertise_other_detail = "Please specify your area of expertise.";
      }
      if (!form.experience_summary.trim()) {
        e.experience_summary = "Please briefly describe your professional experience and expertise.";
      }
    }
    if (targetStep === 3 || targetStep === 6) {
      if (form.contribution_preferences.length === 0) {
        e.contribution_preferences = "Select at least one way you would like to contribute.";
      }
      if (
        form.contribution_preferences.includes("Other") &&
        !form.contribution_other_detail.trim()
      ) {
        e.contribution_other_detail = "Please specify how you would like to contribute.";
      }
      if (!form.availability_frequency) {
        e.availability_frequency = "Please select how frequently you would be available.";
      }
      if (!form.preferred_session_format) {
        e.preferred_session_format = "Please select your preferred session format.";
      }
      if (!form.mentoring_interest) {
        e.mentoring_interest = "Please indicate your mentoring interest.";
      }
    }
    if (targetStep === 4 || targetStep === 6) {
      if (!form.why_contribute.trim()) {
        e.why_contribute = "Please share why you would like to become a FrontQuil Contributor.";
      }
      if (!form.knowledge_to_share.trim()) {
        e.knowledge_to_share = "Please describe what knowledge or experience you would like to share.";
      }
    }
    if (targetStep === 5 || targetStep === 6) {
      if (!form.decl_voluntary_unpaid) {
        e.decl_voluntary_unpaid = "Please acknowledge the voluntary nature of the program.";
      }
    }
    return e;
  }

  function handleNext() {
    setServerError("");
    const stepErrors = validateStep(step);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBack() {
    setErrors({});
    setServerError("");
    setStep((s) => Math.max(0, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit() {
    if (submitting) return;
    setServerError("");
    const allErrors = validateStep(6);
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await postPublicJson("/api/v1/submissions/program/apply/", {
        idempotency_key: idempotencyKey,
        ...form,
        age: form.age.trim() ? Number(form.age) : null,
        years_of_experience: Number(form.years_of_experience),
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
            setServerError("Some fields need attention before submission.");
            return;
          }
        }
        setServerError(
          "Could not save your registration right now. Your answers are preserved — please try again."
        );
        return;
      }

      const ref = encodeURIComponent(String(data?.reference_number ?? ""));
      const notif = encodeURIComponent(String(data?.notification_status ?? "sent"));
      router.push(`/application/contributor/success?ref=${ref}&emailStatus=${notif}`);
    } catch {
      setServerError(
        "Network error while submitting. Your answers are preserved — please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-brand-primary focus:outline-none";

  return (
    <MultiStepFormShell
      steps={STEPS}
      currentStep={step}
      onBack={handleBack}
      onNext={handleNext}
      onSubmit={handleSubmit}
      submitting={submitting}
      submitLabel="Submit Contributor Registration"
      errorSummary={Object.values(errors)}
      serverError={serverError}
      sidebarTitle="FrontQuil Contributor Program"
      sidebarItems={[
        "Completely voluntary initiative; no salary or financial compensation.",
        "Flexible availability — choose activities that fit your schedule.",
        "Connect with students through talks, mentorship, CV guidance, and insights.",
      ]}
    >
      {step === 0 ? (
        <div className="space-y-5">
          <FormField id="cp-name" label="Full Name" required error={errors.full_name}>
            <input
              id="cp-name"
              type="text"
              value={form.full_name}
              onChange={(e) => setField("full_name", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="cp-email" label="Email Address" required error={errors.email}>
              <input
                id="cp-email"
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                className={inputClass}
              />
            </FormField>
            <FormField id="cp-phone" label="Contact Number (WhatsApp)" required error={errors.contact_number}>
              <input
                id="cp-phone"
                type="tel"
                value={form.contact_number}
                onChange={(e) => setField("contact_number", e.target.value)}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <FormField
              id="cp-loc"
              label="Current Location"
              required
              error={errors.current_location}
              className="sm:col-span-2"
            >
              <input
                id="cp-loc"
                type="text"
                value={form.current_location}
                onChange={(e) => setField("current_location", e.target.value)}
                className={inputClass}
              />
            </FormField>
            <FormField id="cp-age" label="Age (optional)" error={errors.age}>
              <input
                id="cp-age"
                type="number"
                min={18}
                max={99}
                value={form.age}
                onChange={(e) => setField("age", e.target.value)}
                className={inputClass}
              />
            </FormField>
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-5">
          <FormField
            id="cp-pos"
            label="Current Professional Position/Occupation"
            required
            error={errors.professional_position}
          >
            <input
              id="cp-pos"
              type="text"
              value={form.professional_position}
              onChange={(e) => setField("professional_position", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField id="cp-org" label="Organization/Company Name (optional)">
            <input
              id="cp-org"
              type="text"
              value={form.organization_name}
              onChange={(e) => setField("organization_name", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="cp-edu"
            label="Educational Background"
            required
            error={errors.educational_background}
          >
            <textarea
              id="cp-edu"
              rows={2}
              value={form.educational_background}
              onChange={(e) => setField("educational_background", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="cp-years"
              label="Years of Professional Experience"
              required
              error={errors.years_of_experience}
            >
              <input
                id="cp-years"
                type="number"
                min={0}
                max={80}
                value={form.years_of_experience}
                onChange={(e) => setField("years_of_experience", e.target.value)}
                className={inputClass}
              />
            </FormField>

            <FormField
              id="cp-li"
              label="LinkedIn Profile Link"
              required
              error={errors.linkedin_url}
            >
              <input
                id="cp-li"
                type="url"
                value={form.linkedin_url}
                onChange={(e) => setField("linkedin_url", e.target.value)}
                className={inputClass}
                placeholder="https://linkedin.com/in/..."
              />
            </FormField>
          </div>

          <FormField
            id="cp-port"
            label="Portfolio or Previous Work Link (optional)"
            error={errors.portfolio_url}
          >
            <input
              id="cp-port"
              type="url"
              value={form.portfolio_url}
              onChange={(e) => setField("portfolio_url", e.target.value)}
              className={inputClass}
              placeholder="https://..."
            />
          </FormField>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-5">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-ink">
              Select your area of expertise *
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {EXPERTISE_OPTIONS.map((opt) => (
                <label
                  key={opt}
                  className="flex items-center gap-2.5 rounded-md border border-border bg-white px-3 py-2 text-sm text-ink"
                >
                  <input
                    type="checkbox"
                    checked={form.expertise_areas.includes(opt)}
                    onChange={() => toggleMulti("expertise_areas", opt)}
                    className="h-4 w-4 rounded border-border text-brand-primary"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
            {errors.expertise_areas ? (
              <p className="text-xs font-medium text-[#B91C1C]">
                {errors.expertise_areas}
              </p>
            ) : null}
          </fieldset>

          {form.expertise_areas.includes("Other") ? (
            <FormField
              id="cp-exp-other"
              label="Please specify your area of expertise"
              required
              error={errors.expertise_other_detail}
            >
              <input
                id="cp-exp-other"
                type="text"
                value={form.expertise_other_detail}
                onChange={(e) => setField("expertise_other_detail", e.target.value)}
                className={inputClass}
              />
            </FormField>
          ) : null}

          <FormField
            id="cp-exp-summary"
            label="Briefly describe your professional experience and expertise."
            required
            error={errors.experience_summary}
          >
            <textarea
              id="cp-exp-summary"
              rows={4}
              value={form.experience_summary}
              onChange={(e) => setField("experience_summary", e.target.value)}
              className={inputClass}
            />
          </FormField>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-5">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-ink">
              How would you like to contribute? *
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {CONTRIBUTION_OPTIONS.map((opt) => (
                <label
                  key={opt}
                  className="flex items-center gap-2.5 rounded-md border border-border bg-white px-3 py-2 text-sm text-ink"
                >
                  <input
                    type="checkbox"
                    checked={form.contribution_preferences.includes(opt)}
                    onChange={() => toggleMulti("contribution_preferences", opt)}
                    className="h-4 w-4 rounded border-border text-brand-primary"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
            {errors.contribution_preferences ? (
              <p className="text-xs font-medium text-[#B91C1C]">
                {errors.contribution_preferences}
              </p>
            ) : null}
          </fieldset>

          {form.contribution_preferences.includes("Other") ? (
            <FormField
              id="cp-contrib-other"
              label="Please specify how you would like to contribute"
              required
              error={errors.contribution_other_detail}
            >
              <input
                id="cp-contrib-other"
                type="text"
                value={form.contribution_other_detail}
                onChange={(e) => setField("contribution_other_detail", e.target.value)}
                className={inputClass}
              />
            </FormField>
          ) : null}

          <FormField
            id="cp-avail"
            label="How frequently would you be available?"
            required
            error={errors.availability_frequency}
          >
            <select
              id="cp-avail"
              value={form.availability_frequency}
              onChange={(e) => setField("availability_frequency", e.target.value)}
              className={inputClass}
            >
              <option value="">Select availability</option>
              <option value="Once a month">Once a month</option>
              <option value="Twice a month">Twice a month</option>
              <option value="Once a week">Once a week</option>
              <option value="Occasionally, depending on availability">
                Occasionally, depending on availability
              </option>
            </select>
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="cp-format"
              label="Preferred session format"
              required
              error={errors.preferred_session_format}
            >
              <select
                id="cp-format"
                value={form.preferred_session_format}
                onChange={(e) =>
                  setField("preferred_session_format", e.target.value)
                }
                className={inputClass}
              >
                <option value="">Select format</option>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
                <option value="Both">Both</option>
              </select>
            </FormField>

            <FormField
              id="cp-mentor"
              label="Would you be interested in mentoring students individually or in small groups?"
              required
              error={errors.mentoring_interest}
            >
              <select
                id="cp-mentor"
                value={form.mentoring_interest}
                onChange={(e) => setField("mentoring_interest", e.target.value)}
                className={inputClass}
              >
                <option value="">Select</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Maybe">Maybe</option>
              </select>
            </FormField>
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="space-y-5">
          <FormField
            id="cp-why"
            label="Why would you like to become a FrontQuil Contributor?"
            required
            error={errors.why_contribute}
          >
            <textarea
              id="cp-why"
              rows={3}
              value={form.why_contribute}
              onChange={(e) => setField("why_contribute", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="cp-share"
            label="What knowledge or experience would you like to share with students?"
            required
            error={errors.knowledge_to_share}
          >
            <textarea
              id="cp-share"
              rows={3}
              value={form.knowledge_to_share}
              onChange={(e) => setField("knowledge_to_share", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="cp-sugg"
            label="Any additional suggestions for FrontQuil? (optional)"
          >
            <textarea
              id="cp-sugg"
              rows={2}
              value={form.additional_suggestions}
              onChange={(e) => setField("additional_suggestions", e.target.value)}
              className={inputClass}
            />
          </FormField>
        </div>
      ) : null}

      {step === 5 ? (
        <div className="space-y-3">
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.decl_voluntary_unpaid}
              onChange={(e) =>
                setField("decl_voluntary_unpaid", e.target.checked)
              }
              className="mt-1 h-4 w-4 rounded border-border text-brand-primary"
            />
            <span>
              I understand that the FrontQuil Contributor Program is a voluntary
              initiative. I agree to share my knowledge and experience without
              expecting financial compensation. *
            </span>
          </label>
          {errors.decl_voluntary_unpaid ? (
            <p className="text-xs font-medium text-[#B91C1C]">
              {errors.decl_voluntary_unpaid}
            </p>
          ) : null}
        </div>
      ) : null}

      {step === 6 ? (
        <div className="space-y-6 text-sm">
          {[
            {
              title: "Personal Information",
              editStep: 0,
              rows: [
                ["Full Name", form.full_name],
                ["Email Address", form.email],
                ["Contact Number (WhatsApp)", form.contact_number],
                ["Current Location", form.current_location],
                ["Age", form.age || "Not provided"],
              ],
            },
            {
              title: "Professional Background",
              editStep: 1,
              rows: [
                ["Position/Occupation", form.professional_position],
                ["Organization", form.organization_name || "—"],
                ["Educational Background", form.educational_background],
                ["Years of Experience", form.years_of_experience],
                ["LinkedIn", form.linkedin_url],
                ["Portfolio", form.portfolio_url || "—"],
              ],
            },
            {
              title: "Areas of Expertise",
              editStep: 2,
              rows: [
                ["Expertise Areas", form.expertise_areas.join(", ")],
                ...(form.expertise_other_detail
                  ? [["Other Specified", form.expertise_other_detail]]
                  : []),
                ["Experience Summary", form.experience_summary],
              ],
            },
            {
              title: "Contribution Preferences",
              editStep: 3,
              rows: [
                ["Contributions", form.contribution_preferences.join(", ")],
                ...(form.contribution_other_detail
                  ? [["Other Specified", form.contribution_other_detail]]
                  : []),
                ["Availability", form.availability_frequency],
                ["Session Format", form.preferred_session_format],
                ["Mentoring Interest", form.mentoring_interest],
              ],
            },
            {
              title: "Motivation",
              editStep: 4,
              rows: [
                ["Why Contribute", form.why_contribute],
                ["Knowledge to Share", form.knowledge_to_share],
                ["Suggestions", form.additional_suggestions || "—"],
              ],
            },
          ].map((section) => (
            <div
              key={section.title}
              className="rounded-lg border border-border bg-surface-soft p-4 space-y-2"
            >
              <div className="flex items-center justify-between border-b border-border pb-2">
                <h3 className="font-serif text-base font-bold text-ink">
                  {section.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setStep(section.editStep)}
                  className="text-xs font-semibold text-brand-primary hover:underline"
                >
                  Edit
                </button>
              </div>
              <dl className="grid gap-2 sm:grid-cols-2">
                {section.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs text-muted">{k}</dt>
                    <dd className="font-medium text-ink break-words">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      ) : null}
    </MultiStepFormShell>
  );
}
