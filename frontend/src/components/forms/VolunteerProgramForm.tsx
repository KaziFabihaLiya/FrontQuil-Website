"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FormField } from "@/components/ui/FormField";
import {
  MultiStepFormShell,
  type StepMeta,
} from "@/components/forms/MultiStepFormShell";
import { VOLUNTEER_TEAMS } from "@/lib/programData";
import { postPublicJson } from "@/lib/publicSubmit";

const STEPS: StepMeta[] = [
  {
    title: "Personal Information",
    description: "Basic contact details and location.",
  },
  {
    title: "Educational Information",
    description: "Your current academic level and institution.",
  },
  {
    title: "Team Preferences and Skills",
    description: "Choose your preferred team and share your skills.",
  },
  {
    title: "Motivation and Commitment",
    description: "Weekly availability and online teamwork readiness.",
  },
  {
    title: "Additional Information",
    description: "Optional profile links and extra context.",
  },
  {
    title: "Declaration and Agreement",
    description: "Confirm program terms before reviewing.",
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
  return `fq-vpr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function VolunteerProgramForm() {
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
    whatsapp_number: "",
    current_location: "",
    age: "",
    gender: "",
    // Step 2
    educational_level: "",
    institution_name: "",
    department_class_year: "",
    current_study_status: "",
    // Step 3
    preferred_team: "",
    preferred_team_other_detail: "",
    previous_experience: "",
    current_skills: "",
    skills_to_develop: "",
    // Step 4
    motivation: "",
    weekly_hours: "",
    comfortable_online_teamwork: "",
    willing_weekly_sessions: "",
    expected_learnings: "",
    // Step 5
    facebook_url: "",
    linkedin_url: "",
    portfolio_url: "",
    additional_info: "",
    // Step 6
    decl_unpaid: false,
    decl_guidelines: false,
    decl_three_months: false,
    decl_active_participation: false,
    under_18_guardian_confirmed: false,
  });

  const numericAge = Number(form.age);
  const isUnder18 = form.age !== "" && !Number.isNaN(numericAge) && numericAge < 18;

  function setField<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function validateStep(targetStep: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (targetStep === 0 || targetStep === 6) {
      if (!form.full_name.trim()) e.full_name = "Full Name is required.";
      if (!form.email.trim() || !form.email.includes("@")) {
        e.email = "Valid Email Address is required.";
      }
      if (!form.whatsapp_number.trim()) {
        e.whatsapp_number = "Contact Number (WhatsApp) is required.";
      }
      if (!form.current_location.trim()) {
        e.current_location = "Current Location (District/City) is required.";
      }
      if (!form.age.trim() || Number.isNaN(numericAge) || numericAge < 10 || numericAge > 99) {
        e.age = "Please enter a valid Age (10–99).";
      }
    }
    if (targetStep === 1 || targetStep === 6) {
      if (!form.educational_level) e.educational_level = "Current Educational Level is required.";
      if (!form.institution_name.trim()) e.institution_name = "Name of Educational Institution is required.";
      if (!form.department_class_year.trim()) e.department_class_year = "Department/Class/Academic Year is required.";
      if (!form.current_study_status.trim()) e.current_study_status = "Current Study Status is required.";
    }
    if (targetStep === 2 || targetStep === 6) {
      if (!form.preferred_team) e.preferred_team = "Please select which team you would like to join.";
      if (form.preferred_team === "Others" && !form.preferred_team_other_detail.trim()) {
        e.preferred_team_other_detail = "Please specify your preferred team or area.";
      }
      if (!form.previous_experience) e.previous_experience = "Please indicate your previous experience.";
      if (!form.current_skills.trim()) e.current_skills = "Please describe your current skills.";
      if (!form.skills_to_develop.trim()) e.skills_to_develop = "Please describe the skills you would like to develop.";
    }
    if (targetStep === 3 || targetStep === 6) {
      if (!form.motivation.trim()) e.motivation = "Please explain why you want to join FrontQuil.";
      if (!form.weekly_hours) e.weekly_hours = "Please select your weekly time contribution.";
      if (!form.comfortable_online_teamwork) e.comfortable_online_teamwork = "Please answer regarding WhatsApp & online meetings.";
      if (!form.willing_weekly_sessions) e.willing_weekly_sessions = "Please answer regarding weekly skill-development sessions.";
      if (!form.expected_learnings.trim()) e.expected_learnings = "Please share what you expect to learn.";
    }
    if (targetStep === 5 || targetStep === 6) {
      if (!form.decl_unpaid) e.decl_unpaid = "Please confirm you understand this is a voluntary and unpaid program.";
      if (!form.decl_guidelines) e.decl_guidelines = "Please agree to follow FrontQuil's guidelines and team responsibilities.";
      if (!form.decl_three_months) e.decl_three_months = "Please confirm you understand the three-month duration.";
      if (!form.decl_active_participation) e.decl_active_participation = "Please confirm your commitment to participate.";
      if (isUnder18 && !form.under_18_guardian_confirmed) {
        e.under_18_guardian_confirmed = "Applicants under 18 must confirm parental/guardian consent.";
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
      const res = await postPublicJson("/api/v1/volunteers/program/apply/", {
        idempotency_key: idempotencyKey,
        ...form,
        age: Number(form.age),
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
          "Could not save your application right now. Your answers are preserved — please try again."
        );
        return;
      }

      const ref = encodeURIComponent(String(data?.reference_number ?? ""));
      const notif = encodeURIComponent(String(data?.notification_status ?? "sent"));
      const u18 = data?.requires_guardian_followup ? "1" : "0";
      router.push(`/application/volunteer/success?ref=${ref}&emailStatus=${notif}&under18=${u18}`);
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
      submitLabel="Submit Volunteer Application"
      errorSummary={Object.values(errors)}
      serverError={serverError}
      sidebarTitle="FrontQuil 3-Month Volunteer Program"
      sidebarItems={[
        "Duration: Three months (12 weeks), completely free.",
        "Unpaid voluntary program — no salary or financial compensation.",
        "Weekly 60–90 min online skill-development sessions via Google Meet / Zoom.",
        "Previous experience is not mandatory.",
      ]}
    >
      {step === 0 ? (
        <div className="space-y-5">
          <FormField id="vp-name" label="Full Name" required error={errors.full_name}>
            <input
              id="vp-name"
              type="text"
              value={form.full_name}
              onChange={(e) => setField("full_name", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="vp-email" label="Email Address" required error={errors.email}>
              <input
                id="vp-email"
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                className={inputClass}
              />
            </FormField>

            <FormField
              id="vp-whatsapp"
              label="Contact Number (WhatsApp)"
              required
              error={errors.whatsapp_number}
            >
              <input
                id="vp-whatsapp"
                type="tel"
                value={form.whatsapp_number}
                onChange={(e) => setField("whatsapp_number", e.target.value)}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <FormField
              id="vp-location"
              label="Current Location (District/City)"
              required
              error={errors.current_location}
              className="sm:col-span-2"
            >
              <input
                id="vp-location"
                type="text"
                value={form.current_location}
                onChange={(e) => setField("current_location", e.target.value)}
                className={inputClass}
              />
            </FormField>

            <FormField id="vp-age" label="Age" required error={errors.age}>
              <input
                id="vp-age"
                type="number"
                min={10}
                max={99}
                value={form.age}
                onChange={(e) => setField("age", e.target.value)}
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField id="vp-gender" label="Gender (optional)">
            <select
              id="vp-gender"
              value={form.gender}
              onChange={(e) => setField("gender", e.target.value)}
              className={inputClass}
            >
              <option value="">Select (optional)</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary / Other">Non-binary / Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </FormField>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-5">
          <FormField
            id="vp-ed-level"
            label="Current Educational Level"
            required
            error={errors.educational_level}
          >
            <select
              id="vp-ed-level"
              value={form.educational_level}
              onChange={(e) => setField("educational_level", e.target.value)}
              className={inputClass}
            >
              <option value="">Select level</option>
              <option value="School">School</option>
              <option value="College">College</option>
              <option value="University">University</option>
              <option value="Other">Other</option>
            </select>
          </FormField>

          <FormField
            id="vp-inst"
            label="Name of Educational Institution"
            required
            error={errors.institution_name}
          >
            <input
              id="vp-inst"
              type="text"
              value={form.institution_name}
              onChange={(e) => setField("institution_name", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="vp-dept"
            label="Department/Class/Academic Year"
            required
            error={errors.department_class_year}
          >
            <input
              id="vp-dept"
              type="text"
              value={form.department_class_year}
              onChange={(e) => setField("department_class_year", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="vp-study-status"
            label="Current Study Status"
            required
            error={errors.current_study_status}
          >
            <input
              id="vp-study-status"
              type="text"
              value={form.current_study_status}
              onChange={(e) => setField("current_study_status", e.target.value)}
              className={inputClass}
            />
          </FormField>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-5">
          <FormField
            id="vp-team"
            label="Which team would you like to join?"
            required
            error={errors.preferred_team}
          >
            <select
              id="vp-team"
              value={form.preferred_team}
              onChange={(e) => setField("preferred_team", e.target.value)}
              className={inputClass}
            >
              <option value="">Select a team</option>
              {VOLUNTEER_TEAMS.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name}
                </option>
              ))}
              <option value="Others">Others</option>
            </select>
          </FormField>

          {form.preferred_team === "Others" ? (
            <FormField
              id="vp-team-other"
              label="Please specify your preferred team or area"
              required
              error={errors.preferred_team_other_detail}
            >
              <input
                id="vp-team-other"
                type="text"
                value={form.preferred_team_other_detail}
                onChange={(e) =>
                  setField("preferred_team_other_detail", e.target.value)
                }
                className={inputClass}
              />
            </FormField>
          ) : null}

          <FormField
            id="vp-exp"
            label="Do you have any previous experience in your selected field?"
            required
            error={errors.previous_experience}
          >
            <select
              id="vp-exp"
              value={form.previous_experience}
              onChange={(e) => setField("previous_experience", e.target.value)}
              className={inputClass}
            >
              <option value="">Select an option</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
              <option value="Currently Learning">Currently Learning</option>
            </select>
          </FormField>

          <FormField
            id="vp-cur-skills"
            label="What skills do you currently have?"
            required
            error={errors.current_skills}
          >
            <textarea
              id="vp-cur-skills"
              rows={3}
              value={form.current_skills}
              onChange={(e) => setField("current_skills", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="vp-dev-skills"
            label="What skills would you like to develop during this program?"
            required
            error={errors.skills_to_develop}
          >
            <textarea
              id="vp-dev-skills"
              rows={3}
              value={form.skills_to_develop}
              onChange={(e) => setField("skills_to_develop", e.target.value)}
              className={inputClass}
            />
          </FormField>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-5">
          <FormField
            id="vp-motivation"
            label="Why do you want to join FrontQuil as a volunteer?"
            required
            error={errors.motivation}
          >
            <textarea
              id="vp-motivation"
              rows={4}
              value={form.motivation}
              onChange={(e) => setField("motivation", e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField
            id="vp-hours"
            label="How much time can you contribute weekly?"
            required
            error={errors.weekly_hours}
          >
            <select
              id="vp-hours"
              value={form.weekly_hours}
              onChange={(e) => setField("weekly_hours", e.target.value)}
              className={inputClass}
            >
              <option value="">Select weekly hours</option>
              <option value="2–3 hours">2–3 hours</option>
              <option value="4–5 hours">4–5 hours</option>
              <option value="6–8 hours">6–8 hours</option>
              <option value="More than 8 hours">More than 8 hours</option>
            </select>
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="vp-whatsapp-ok"
              label="Are you comfortable working in a team through WhatsApp and online meetings?"
              required
              error={errors.comfortable_online_teamwork}
            >
              <select
                id="vp-whatsapp-ok"
                value={form.comfortable_online_teamwork}
                onChange={(e) =>
                  setField("comfortable_online_teamwork", e.target.value)
                }
                className={inputClass}
              >
                <option value="">Select</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </FormField>

            <FormField
              id="vp-sessions-ok"
              label="Are you willing to participate in weekly skill-development sessions?"
              required
              error={errors.willing_weekly_sessions}
            >
              <select
                id="vp-sessions-ok"
                value={form.willing_weekly_sessions}
                onChange={(e) =>
                  setField("willing_weekly_sessions", e.target.value)
                }
                className={inputClass}
              >
                <option value="">Select</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </FormField>
          </div>

          <FormField
            id="vp-learn"
            label="What do you expect to learn from FrontQuil?"
            required
            error={errors.expected_learnings}
          >
            <textarea
              id="vp-learn"
              rows={3}
              value={form.expected_learnings}
              onChange={(e) => setField("expected_learnings", e.target.value)}
              className={inputClass}
            />
          </FormField>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="space-y-5">
          <FormField id="vp-fb" label="Facebook Profile Link (optional)">
            <input
              id="vp-fb"
              type="url"
              value={form.facebook_url}
              onChange={(e) => setField("facebook_url", e.target.value)}
              className={inputClass}
              placeholder="https://facebook.com/..."
            />
          </FormField>

          <FormField id="vp-li" label="LinkedIn Profile Link (optional)">
            <input
              id="vp-li"
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setField("linkedin_url", e.target.value)}
              className={inputClass}
              placeholder="https://linkedin.com/in/..."
            />
          </FormField>

          <FormField id="vp-port" label="Portfolio or Previous Work Link (optional)">
            <input
              id="vp-port"
              type="url"
              value={form.portfolio_url}
              onChange={(e) => setField("portfolio_url", e.target.value)}
              className={inputClass}
              placeholder="https://..."
            />
          </FormField>

          <FormField
            id="vp-extra"
            label="Do you have any additional information you would like to share? (optional)"
          >
            <textarea
              id="vp-extra"
              rows={3}
              value={form.additional_info}
              onChange={(e) => setField("additional_info", e.target.value)}
              className={inputClass}
            />
          </FormField>
        </div>
      ) : null}

      {step === 5 ? (
        <div className="space-y-4">
          {[
            {
              key: "decl_unpaid" as const,
              label: "I understand that this is a voluntary and unpaid program.",
            },
            {
              key: "decl_guidelines" as const,
              label:
                "I agree to follow FrontQuil's guidelines and team responsibilities.",
            },
            {
              key: "decl_three_months" as const,
              label: "I understand that the program duration is three months.",
            },
            {
              key: "decl_active_participation" as const,
              label:
                "I will try my best to participate in assigned activities and weekly sessions.",
            },
          ].map((item) => (
            <div key={item.key} className="space-y-1">
              <label className="flex items-start gap-3 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form[item.key]}
                  onChange={(e) => setField(item.key, e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-border text-brand-primary"
                />
                <span>{item.label} *</span>
              </label>
              {errors[item.key] ? (
                <p className="text-xs font-medium text-[#B91C1C]">
                  {errors[item.key]}
                </p>
              ) : null}
            </div>
          ))}

          {isUnder18 ? (
            <div className="mt-4 space-y-3 rounded-lg border border-[#FED7AA] bg-[#FFEDD5] p-4 text-sm text-[#9A3412]">
              <p className="font-semibold">
                Parental / Guardian Consent Required (Under 18)
              </p>
              <p className="text-xs leading-relaxed">
                Because your age is under 18, appropriate parental or guardian consent
                is required before participation. Staff will follow up manually prior
                to acceptance. Do not upload identity documents.
              </p>
              <label className="flex items-start gap-3 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.under_18_guardian_confirmed}
                  onChange={(e) =>
                    setField("under_18_guardian_confirmed", e.target.checked)
                  }
                  className="mt-1 h-4 w-4 rounded border-border text-brand-primary"
                />
                <span>
                  I confirm I have obtained or will provide parental/guardian consent
                  prior to participating. *
                </span>
              </label>
              {errors.under_18_guardian_confirmed ? (
                <p className="text-xs font-medium text-[#B91C1C]">
                  {errors.under_18_guardian_confirmed}
                </p>
              ) : null}
            </div>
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
                ["Contact Number (WhatsApp)", form.whatsapp_number],
                ["Current Location", form.current_location],
                ["Age", form.age],
                ["Gender", form.gender || "Not specified"],
              ],
            },
            {
              title: "Educational Information",
              editStep: 1,
              rows: [
                ["Educational Level", form.educational_level],
                ["Institution", form.institution_name],
                ["Department/Class/Year", form.department_class_year],
                ["Study Status", form.current_study_status],
              ],
            },
            {
              title: "Team Preferences and Skills",
              editStep: 2,
              rows: [
                [
                  "Preferred Team",
                  form.preferred_team === "Others" && form.preferred_team_other_detail
                    ? `Others (${form.preferred_team_other_detail})`
                    : form.preferred_team,
                ],
                ["Previous Experience", form.previous_experience],
                ["Current Skills", form.current_skills],
                ["Skills to Develop", form.skills_to_develop],
              ],
            },
            {
              title: "Motivation and Commitment",
              editStep: 3,
              rows: [
                ["Motivation", form.motivation],
                ["Weekly Hours", form.weekly_hours],
                ["WhatsApp & Online Meetings", form.comfortable_online_teamwork],
                ["Weekly Skill Sessions", form.willing_weekly_sessions],
                ["Expected Learnings", form.expected_learnings],
              ],
            },
            {
              title: "Additional Information",
              editStep: 4,
              rows: [
                ["Facebook", form.facebook_url || "—"],
                ["LinkedIn", form.linkedin_url || "—"],
                ["Portfolio", form.portfolio_url || "—"],
                ["Additional Info", form.additional_info || "—"],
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
