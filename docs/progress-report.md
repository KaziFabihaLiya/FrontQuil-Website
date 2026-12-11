# FrontQuil.com — Detailed Progress Report

**Project:** FrontQuil.com  
**Commissioning Organisation:** ASCEND International Limited  
**Last Updated:** 2026-12-04  
**Overall Status:** All 10 implementation phases completed, supplied logo assets integrated, and local PostgreSQL port conflict resolved (`5433`). Ready for local Docker database startup, live end-to-end walkthrough, and ASCEND staging/production provisioning.

---

## 1. System Architecture & Tech Stack

| Layer | Technology | Location |
|---|---|---|
| **Frontend** | Next.js 16.4.6 (App Router, TypeScript), React 19.3, Tailwind CSS v4 | `frontend/` |
| **Backend API** | Python 3.14 + Django 5.2 + Django REST Framework 3.18 (`uv` managed) | `backend/` |
| **Database** | PostgreSQL 16 (via `docker-compose.yml`, mapped to host port `5433`) | `docker-compose.yml` |
| **Security & Sanitisation** | Argon2 password hashing, HTTP-only `SameSite=Lax` session cookies, CSRF protection, `nh3` HTML sanitisation, DRF throttling & 4-role RBAC | `backend/config/settings.py`, `backend/accounts/permissions.py` |

---

## 2. Phase-by-Phase Progress Summary

### Phase 1 — Repository Audit & Implementation Plan
- Audited `D:\Projects\FrontQuil` (greenfield workspace) and verified local tooling (`Node v24.12.0`, `npm 11.6.2`, `uv 0.11.3`, `git 2.54.0`, `docker`).
- Documented architecture, route map, relational schema, 4-role RBAC matrix, and 10-phase milestones in [docs/implementation-plan.md](implementation-plan.md).
- Mapped all 15 SRS requirement areas (`NAV` through `DATA`) to code and tests in [docs/traceability-checklist.md](traceability-checklist.md).
- Logged 15 pending ASCEND policy/asset items in [docs/decisions-required.md](decisions-required.md).

### Phase 2 — Design System & Frontend Foundation
- Configured design tokens (`#0866F5`, `#0647B8`, `#141820`, `#687180`, `#FFFFFF`, `#F5F7FA`, `#E6EAF0`), accessible semantic colours, `:focus-visible` outlines, `prefers-reduced-motion` support, and Bangla-capable font stack (`.font-bn` / `[lang="bn"]`) in `frontend/src/app/globals.css` and `frontend/src/app/layout.tsx`.
- Built responsive layout shell:
  - `Header.tsx`: `"FrontQuil home"` logo link, exact 5 nav links (`Insights | Stories | Volunteers | Contributors | About Us`), active state (`aria-current="page"`), and keyboard-operable mobile menu (Escape-to-close).
  - `Footer.tsx`: 7 utility links, approved Facebook/Instagram/LinkedIn links (auto-hides unset links), and copyright notice.
- Built reusable UI & editorial components: `Button.tsx`, `Badge.tsx`, `FormField.tsx`, `PageContainer.tsx`, `SectionHeader.tsx`, `FeaturedLead.tsx`, `ArticleCard.tsx`, `AuthorBlock.tsx`, `EmptyState.tsx`, `FilterBar.tsx`, `Pagination.tsx`.

### Phase 3 — Database, API & Security Foundation
- Created `docker-compose.yml` (PostgreSQL 16) and `.env.example` (no secrets).
- Implemented 7 modular Django apps with initial migrations:
  1. `accounts`: Custom `User` model (`administrator`, `editor`, `volunteer_coordinator`, `project_manager`), DRF RBAC permission classes, `/auth/login/`, `/auth/logout/`, `/auth/me/`, and admin user CRUD.
  2. `core`: `SiteSettings` (singleton config), `NotificationRecord` (email status + retry), `AuditLog`, `AnalyticsEvent` (strictly non-personal), and `seed_dev_data` management command (refuses to run when `DEBUG=false`).
  3. `people`: `PersonProfile` separating `private_email` from consented public profiles, with immediate consent grant/withdrawal.
  4. `editorial`: Single permanent `Article` record for Insights & Stories (`News`/`Trend`/`Insight`, 5 topics, `Personal Story`/`Organisation Journey`, `Bangladesh`/`Global`, `en`/`bn`), `ArticleSource`, `nh3` HTML sanitisation, and workflow (`draft → in_review → approved → published → withdrawn`).
  5. `submissions`: `ContributorSubmission` & `ContributorDecision` with idempotency key, unique `FQ-CON-*` reference, rights/authority validation, and UTM attribution.
  6. `volunteers`: `VolunteerRole`, `VolunteerApplication` (`FQ-VOL-*`), `VolunteerTask`, server-side open-role enforcement, and first-task activation metrics.
  7. `partners`: `PartnerEnquiry` (`FQ-BIZ-*`) with separate tracking for `qualified_discussion`, `quoted`, and `paid_engagement`.

### Phase 4 — Public Editorial Experience
- Wired typed API client (`frontend/src/lib/api.ts`) to homepage (`/`), `/insights`, `/insights/[slug]`, `/stories`, and `/stories/[slug]`.
- Implemented combined URL-persistent filters (`EditorialListingClient.tsx`) with `"All"` per-group reset, `"Clear filters"`, browser Back support, and empty-state reset.
- Added full article/story detail view (`ArticleDetailView.tsx`) with author credit, sanitised body, sources, real-only translations, up to 3 related cards, persistent `"Back to Insights"` / `"Back to Stories"` link, JSON-LD `Article` structured data, Open Graph metadata, `404` on drafts/withdrawn items, `robots.ts`, and `sitemap.ts`.

### Phase 5 — Contributor Submission Journey
- Built `/contributors` guidance page and `ContributorForm.tsx` (no login required, `?type=` preselection, English & বাংলা input mode, copyright/permissions notice & confirmation, conditional Organisation Journey authority confirmation, client + server validation, input preservation on failure, idempotency key, and receipt with email-retry notice).

### Phase 6 — Volunteer Journey
- Built `/volunteers` overview and `/volunteers/[slug]` role detail page (duties, expected output, skills, hours, duration, work mode/location, supervisor label, payment status, deadline; returns `404` for closed roles).
- Built `VolunteerApplicationForm.tsx` with server-enforced open-role check, idempotency key, and separate optional `future_contact_consent`.

### Phase 7 — Partner Enquiry & Information Pages
- Built `/partner-with-us` and `PartnerEnquiryForm.tsx` (Sponsored articles, Organisation profiles, Content production; explicit Sponsored/Paid partnership disclosure, no fake checkout).
- Built all governance and informational routes: `/about`, `/contact`, `/guidelines`, `/privacy`, `/terms`, `/copyright-permissions`, and `/corrections`.

### Phase 8 — Admin / CMS Workspace (`/admin/*`)
- Built `adminApi.ts` (HTTP-only session cookies + `X-CSRFToken`), `admin/layout.tsx` (`noindex`), `AdminShell.tsx` (session guard + role-aware nav), and all CMS modules:
  - `/admin/login` & `/admin` (live DB operational counts + analytics summary)
  - `/admin/content` (create drafts, publish/withdraw transitions)
  - `/admin/people` (separate private email display + grant/withdraw consent)
  - `/admin/contributors` (accept, request revisions, decline)
  - `/admin/volunteers` (activation metrics, open/close roles, mark 1st task done)
  - `/admin/partners` (advance commercial stages)
  - `/admin/settings` (edit site settings, retry failed emails, view audit logs)

### Phase 9 — Sharing, Analytics & Optional Modules
- Built `ShareBar.tsx` (WhatsApp, LinkedIn, Facebook, Copy link with `aria-live`, native Share API) on article/story details and volunteer role pages.
- Built non-personal `analytics.ts`, `ArticleReadTracker.tsx`, and `AdminAnalyticsSummaryView` (excludes staff traffic, stores zero PII).
- Kept reactions, comments, and member accounts disabled by default with zero unapproved UI controls.

### Phase 10 — QA, Handover & Post-Phase Updates
- Created [README.md](../README.md), [docs/operations-and-cms-guide.md](operations-and-cms-guide.md), and [docs/acceptance-test-report.md](acceptance-test-report.md).
- **Logo Integration:** Integrated supplied [Logo.jpeg](../frontend/public/Logo.jpeg) and [blackBGLogo.jpeg](../frontend/public/blackBGLogo.jpeg) into `BrandLogo.tsx` without cropping, distorting, or recolouring.
- **Database Port Fix:** Updated `.env` to map Docker PostgreSQL to host port `5433` (`POSTGRES_PORT=5433`) to avoid conflict with an existing local service on `5432`.

---

## 3. Verification Status

| Check | Command | Result |
|---|---|---|
| **Backend Security & RBAC Tests** | `cd backend; $env:USE_SQLITE_FOR_TESTS="true"; uv run pytest -v` | **4/4 passed** (RBAC across 4 roles + anon, public API isolation of drafts/withdrawn/private data, contributor idempotency + email failure resilience, volunteer closed-role rejection + activation metric) |
| **Frontend Linting** | `cd frontend; npm run lint` | **Passed** (`0 errors`, 4 non-blocking `@next/next/no-img-element` warnings) |
| **Frontend Production Build** | `cd frontend; npm run build` | **Passed** (TypeScript clean, all 26 routes compiled) |

---

## 4. Next Steps to Run Locally & Prepare Staging

1. **Start PostgreSQL & Backend:**
   ```powershell
   cd D:\Projects\FrontQuil
   docker compose up -d
   cd backend
   uv run python manage.py migrate
   uv run python manage.py seed_dev_data
   uv run python manage.py runserver 8000
   ```
2. **Start Frontend (second terminal):**
   ```powershell
   cd D:\Projects\FrontQuil\frontend
   npm run dev
   ```
3. **Pending ASCEND Items (for Production Launch):**
   - Supply final editorial articles/stories, author bios/images, confirmed public/corrections emails, SMTP credentials, and staging/production hosting (see [docs/decisions-required.md](decisions-required.md)).
   - Run live browser responsiveness (`320/360/768/1440` px) and mobile Lighthouse LCP (`<= 2.5s`) checks on staging (see [docs/acceptance-test-report.md](acceptance-test-report.md)).
