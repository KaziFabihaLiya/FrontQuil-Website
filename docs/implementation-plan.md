# FrontQuil — Implementation Plan

**Project:** FrontQuil.com  
**Commissioning organisation:** ASCEND International Limited  
**Baseline:** `FrontQuil_Antigravity_Build_Instructions.md` (SRS v1.0, 9 November 2026)  
**Phase:** Phase 1 — Repository Audit & Implementation Plan

---

## 1. Repository Audit

- **Workspace path:** `D:\Projects\FrontQuil`
- **Existing files:** Only `FrontQuil_Antigravity_Build_Instructions.md` is present.
- **Git status:** Not yet initialized as a repository.
- **Available runtime/tooling:**
  - Node.js `v24.12.0`
  - npm `11.6.2`
  - Git `2.54.0.windows.1`
- **Missing referenced assets (flagged in `docs/decisions-required.md`):**
  - `FrontQuil_Website_Software_Requirements_Specification (1).docx` (functional source of truth; not present in workspace)
  - FrontQuil logo files (electric/royal blue monogram + wordmark)
  - Hand-drawn homepage sketch & visual references (Buletin, Global Peace Chain)

Because no existing codebase is present, we will initialize a clean, maintainable full-stack TypeScript application and keep it runnable at every phase.

---

## 2. Recommended Technical Architecture

**Monorepo structure:**
- `frontend/` — Next.js (App Router, TypeScript, Tailwind CSS)
- `backend/` — Python 3.12 + Django + Django REST Framework (DRF)
- `docker-compose.yml` — Local PostgreSQL 16 service for development (matches staging/production)

| Layer | Choice | Rationale |
|---|---|---|
| **Frontend** | Next.js (App Router, TypeScript) | Unified SSR/SSG for SEO-critical editorial pages, Open Graph previews, canonical URLs, `sitemap.xml`, and `<= 2.5s` mobile LCP. |
| **Styling** | Tailwind CSS + CSS Custom Properties | Strict design-token control (`#0866F5`, `#0647B8`, `#141820`, `#F5F7FA`, `#E6EAF0`), responsive breakpoints (`320`, `360`, `768`, `1440`), editorial serif + sans + `Noto Sans Bengali` font stacks. |
| **Backend & API** | Python + Django + Django REST Framework (DRF) | Battle-tested reliability, built-in ORM migrations, mature permissions, throttling/rate-limiting, and `django-filter` support. |
| **Database** | PostgreSQL 16 | Transactional form persistence, relational editorial records, RBAC, audit logs, and full-text filtering. |
| **Validation** | DRF Serializers (server) + Zod (frontend) | Strict server-side validation & rich-text sanitisation (`bleach`/`nh3`), plus responsive inline client validation. |
| **Authentication & RBAC** | Django Session / HTTP-only `SameSite=Lax` cookies + Argon2/PBKDF2 + DRF custom RBAC permissions | Zero client-exposed secrets, strict server-side 4-role checks, CSRF & IDOR protection. |
| **Email & Notifications** | Django `EmailBackend` / provider abstraction + DB-backed `notifications` queue | Guarantees form persistence even when email fails; supports manual staff retry from `/admin`. |
| **Testing & QA** | `pytest` + `pytest-django` (backend), Vitest + Playwright (frontend/E2E/a11y) | Verifies RBAC, idempotency, email/DB failure recovery, and 320–1440 px layouts. |

---

## 3. Route Map

### Public Routes
| Route | Purpose | Indexing |
|---|---|---|
| `/` | Homepage (Lead story, Featured/Popular Articles, Stories, Volunteers, Contributors, Footer) | Indexable |
| `/insights` | Editorial listing (`News`, `Trend`, `Insight`) with URL-encoded filters | Indexable (canonicalized) |
| `/insights/[slug]` | Full article with author, sources, sharing, related items | Indexable (published only) |
| `/stories` | Stories listing (`Personal Story`, `Organisation Journey`) with URL-encoded filters | Indexable (canonicalized) |
| `/stories/[slug]` | Full story | Indexable (published only) |
| `/volunteers` | Volunteering overview & open roles | Indexable |
| `/volunteers/[slug]` | Role details & Apply CTA | Indexable (when open) |
| `/volunteers/apply` | Volunteer application form (carries `roleId`, server-verified open) | Noindex receipt |
| `/contributors` | Contribution guidelines, terms & pitch/draft submission form | Indexable |
| `/partner-with-us` | Commercial services & partnership enquiry form | Indexable |
| `/about` | About FrontQuil, ASCEND's role & editorial approach | Indexable |
| `/contact` | Contact information & route | Indexable |
| `/guidelines` | Editorial and submission guidelines | Indexable |
| `/privacy` | Privacy notice | Indexable |
| `/terms` | Terms of use | Indexable |
| `/copyright-permissions` | Copyright, permissions & rights concerns | Indexable |
| `/corrections` | Corrections & rights concern route/form | Indexable |
| `/sitemap.xml` & `/robots.txt` | Dynamic sitemap (published public URLs only) & crawler rules | — |

### Restricted Staff Workspace (`/admin/*` — `noindex`, server-auth required)
| Route | Purpose |
|---|---|
| `/admin/login` | Staff sign-in |
| `/admin` | Operational dashboard (pending queues, open roles, overdue items, recent activity) |
| `/admin/content` | Articles & stories CRUD, preview, workflow transitions, homepage curation |
| `/admin/people` | Authors, volunteers, consent status & withdrawal |
| `/admin/contributors` | Contributor intake queue, review decisions, revision requests, publication linking |
| `/admin/volunteers` | Volunteer roles CRUD, applications, supervisor/task assignment, activation tracking |
| `/admin/partners` | Partner enquiries, qualified discussions, quotes & paid engagements |
| `/admin/settings` | Site copy, contact details, social URLs, response-time wording, audit logs |

---

## 4. Relational Data Model (Core Entities)

- **Auth & RBAC:** `users`, `roles`, `permissions`, `user_roles`, `sessions`
- **Editorial:** `articles` (single permanent record for Insights & Stories; `section`, `content_type`, `topic`, `journey_type`, `geography`, `language`, `slug`, `status`, `is_lead`, `is_featured`, `is_sponsored`, `published_at`), `authors` (linked to consent), `media_assets`, `article_sources`, `article_topics`
- **Contributor Intake:** `contributor_submissions` (idempotency key, reference number, `Awaiting Review` status, campaign attribution, rights/authority confirmations), `contributor_decisions`
- **Volunteer Workflow:** `volunteer_roles` (open/closed, deadline, payment status, supervisor), `volunteer_applications` (`Applied → Contacted → Accepted → Inducted → First task completed → Active/Closed/Declined/Withdrawn`, separate future-contact consent), `volunteer_tasks`
- **Commercial:** `partner_enquiries` (separate fields for enquiry, qualified discussion, quote, paid engagement)
- **Operations & Governance:** `site_settings`, `homepage_selections`, `notifications` (email delivery status & retry), `audit_logs`, `analytics_events` (strictly non-personal)

---

## 5. Staff RBAC Permission Matrix

| Capability | Administrator | Editor | Volunteer Coordinator | Project Manager |
|---|---|---|---|---|
| Manage users, roles, permissions & site settings | Yes | No | No | No |
| Create/edit/review/publish/withdraw articles & stories | Yes | Yes | No | Read-only |
| Curate homepage lead & featured cards | Yes | Yes | No | No |
| Review contributor submissions & record decisions | Yes | Yes | No | Assigned view |
| Manage people & withdraw public consent | Yes | Yes | Volunteer profiles | No |
| Create/edit/close volunteer roles | Yes | No | Yes | Read-only |
| Manage volunteer applications, induction & first tasks | Yes | No | Yes | Assigned view |
| Manage partner enquiries, quotes & engagements | Yes | No | No | Assigned view |
| View operational dashboard & overdue items | Yes | Yes | Yes | Yes |
| Retry failed notifications / view audit logs | Yes | Editorial logs | Volunteer logs | No |

---

## 6. Execution Milestones (Small-Chunk Plan)

1. **Phase 1 — Audit & Plan (Current):** Repo audit, `docs/implementation-plan.md`, `docs/traceability-checklist.md`, `docs/decisions-required.md`.
2. **Phase 2 — Design System & Frontend Foundation:** Next.js + Tailwind scaffold, brand tokens, typography (including `Noto Sans Bengali`), header/mobile nav, footer, editorial cards/filters/empty states.
3. **Phase 3 — Database, API & Security Foundation:** Prisma schema, migrations, dev seed, Zod validation, rate limiting, staff auth & RBAC tests.
4. **Phase 4 — Public Editorial Experience:** Homepage curation + fallback, `/insights`, `/stories`, URL-persistent filters, detail pages, SEO/sitemap/robots.
5. **Phase 5 — Contributor Journey:** `/contributors` info & form, English/Bangla, rights/authority checks, idempotent save + receipt + email queue, staff review workflow.
6. **Phase 6 — Volunteer Journey:** `/volunteers`, `/volunteers/[slug]`, server-enforced open-role application, coordinator workflow & first-task activation metric.
7. **Phase 7 — Partner Enquiry & Info Pages:** `/partner-with-us`, `/about`, `/contact`, `/guidelines`, `/privacy`, `/terms`, `/copyright-permissions`, `/corrections`.
8. **Phase 8 — Admin / CMS:** Full `/admin/*` workspace with search/filter/sort/pagination, audit logs, consent withdrawal, email retry.
9. **Phase 9 — Sharing, Analytics & Optional Modules:** WhatsApp/LinkedIn/Facebook/Copy sharing, non-personal analytics + attribution, optional modules disabled by default.
10. **Phase 10 — QA, Hardening & Handover:** Full test suite, 320/360/768/1440 px verification, Lighthouse/LCP check, backup/restore docs, release checklist.
