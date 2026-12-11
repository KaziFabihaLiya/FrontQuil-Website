# FrontQuil Upgrade — Phase 1 Audit & Implementation Plan

**Baseline Specification:** `FrontQuil_Volunteer_Contributor_and_UI_Upgrade_Prompt.md`

## 1. Current Implementation Audit

### What Already Works (Preserve)
- **Backend:** Django 5.2 + DRF + PostgreSQL 16 (`docker-compose.yml` port `5433`), 4-role RBAC (`administrator`, `editor`, `volunteer_coordinator`, `project_manager`), `nh3` HTML sanitisation, `NotificationRecord` safe email failure retention + retry, `AuditLog`, `AnalyticsEvent`, and `seed_dev_data`.
- **Frontend:** Next.js 16 (App Router, TypeScript, Tailwind CSS v4), same-origin `/api/v1/[...path]/route.ts` proxy preserving trailing slashes & session/CSRF cookies, supplied `Logo.jpeg` / `blackBGLogo.jpeg`, `/insights`, `/stories`, `/admin/*` workspace, and governance pages.

### Shortcomings & Missing Features Identified
1. **Visual & Interaction Design:**
   - Lacks a consistent icon library (`lucide-react`) — currently uses raw Unicode arrows.
   - Homepage sections use uniform empty-state/card grids instead of varied editorial compositions (asymmetric lead, interactive team showcase, contributor activity preview, and dual-path recruitment CTA).
   - Header lacks a restrained `"Join us"` CTA; Footer lacks `"Join as a Volunteer"` and `"Join as a Contributor"` links.
   - Article detail pages lack a reading progress indicator.
2. **Volunteer Program & 6-Step Application (Part A):**
   - `/volunteers` lacks the Three-Month Program overview, interactive 7 Volunteer Teams, 12-week skill-development timeline, 6-step recruitment sequence, and certificate eligibility rules.
   - `/volunteers/apply` does not exist; existing role form has only 6 fields instead of the exact 6-step, 23-question PDF form + under-18 guardian consent safeguard + review screen + `/application/volunteer/success`.
3. **Contributor Program & 6-Step Application (Part B):**
   - `/contributors` currently only shows an article pitch form; it lacks the Contributor Program overview, 5 contributor types, 10 interactive activities, recognition rules, and 5-step selection process.
   - `/contributors/apply` does not exist with the exact 6-step, 19-question PDF form + conditional `"Other"` fields + review screen + `/application/contributor/success`.
4. **Admin & Database:**
   - Need dedicated normalised models & separate admin queues for `VolunteerProgramApplication` (with batch, team, orientation, 12-session attendance, tasks, certificate checklist) and `ContributorProgramApplication` (with expertise, activities, discussion/approval, engagement history), plus `ApplicationStatusHistory` and `ApplicationNote`.

## 2. Phased Upgrade Plan
- **Phase 1 — Audit:** Documented here.
- **Phase 2 — Design Refresh:** Install `lucide-react`, upgrade Header (`Join us`), Footer (`Join as a Volunteer` / `Join as a Contributor`), Article/Story cards, Reading Progress Bar, and Homepage varied editorial layout + dual recruitment CTA.
- **Phase 3 — Program Overview Pages:** Upgrade `/volunteers` (7 interactive teams, 12-week timeline, recruitment & certificate) and `/contributors` (5 types, 10 interactive activities, recognition & selection, plus link to article pitch).
- **Phase 4 & 5 — Backend Models & Exact 6-Step Forms:** Normalised Django models + migrations + idempotent APIs + `/volunteers/apply` (23 questions, under-18 safeguard, review) + `/contributors/apply` (19 questions, conditional `Other`, review) + `/application/volunteer/success` & `/application/contributor/success`.
- **Phase 6 — Admin Program Management:** Upgrade `/admin/volunteers` and `/admin/contributors` with private detail views, statuses, reviewer assignment, internal notes, audit history, volunteer attendance/tasks/certificate checklist, and contributor engagement tracking.
- **Phase 7 — Polish & QA:** Run backend `pytest` (expanded tests for 23-question & 19-question validation, under-18 flag, conditional `Other`, idempotency, RBAC), frontend `eslint` + `next build`, and complete Section 13 QA Acceptance Checklist.
