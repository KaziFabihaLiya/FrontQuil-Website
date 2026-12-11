# FrontQuil — Section 16 Acceptance Test Report

**Date:** 2026-11-28  
**Automated Checks Executed:**
- `backend/`: `uv run pytest -v` — **4/4 passed**
- `frontend/`: `npm run lint` — **0 errors** (4 non-blocking `@next/next/no-img-element` warnings)
- `frontend/`: `npm run build` — **Passed** (all 26 routes compiled)

---

## Checklist Status

### A. Navigation, Homepage & Responsive UI
- [x] Logo returns to `/` and has accessible label `"FrontQuil home"` (`Header.tsx`).
- [x] Exact 5 header links in order: `Insights | Stories | Volunteers | Contributors | About Us`.
- [x] Mobile menu is keyboard-operable (Escape-to-close, `aria-expanded`, `aria-controls`).
- [x] Lead story image, headline, and CTA open the same permanent URL; withdrawn lead falls back cleanly.
- [x] No empty/fake cards; consented-only people display or invitation CTA.
- [ ] **Pending Staging QA:** Manual/Playwright visual verification at `320/360/768/1440` px and keyboard-only walkthrough against running servers.

### B. Editorial & Filters
- [x] Insights (`News`, `Trend`, `Insight`), 5 topics, `Bangladesh`/`Global`, `English`/`Bangla` separated in schema & filters.
- [x] Combined URL-encoded filters, `"All"` per group, `"Clear filters"`, empty state with Clear action.
- [x] Draft/withdrawn/private content returns `404` publicly (`test_public_apis_never_expose_drafts_withdrawn_or_private_data` **PASSED**).
- [x] Bangla font stack (`.font-bn` / `Noto Sans Bengali`), Open Graph, JSON-LD, `sitemap.xml`, `robots.txt`.

### C. Contributor Journey
- [x] Pitch & full draft without login; English & Bangla supported.
- [x] Rights confirmation & conditional Organisation Journey authority confirmation enforced (`test_contributor_submission_idempotency_and_email_failure_resilience` **PASSED**).
- [x] Double-submit idempotency key returns single record/reference (**PASSED**).
- [x] Email failure retains saved record and flags retry (**PASSED**).
- [x] Staff review decisions (`accept`, `revisions_requested`, `declined`, `withdrawn`, `published`) in `/admin/contributors`.

### D. Volunteer Journey
- [x] Only open roles listed & accepted; closed role rejected server-side (`test_volunteer_closed_role_rejected_and_activation_metric` **PASSED**).
- [x] Role detail shows duties, output, skills, hours, duration, work mode, supervisor, payment, deadline.
- [x] First-task completion updates activation metric only when completed (**PASSED**).
- [x] Separate optional `future_contact_consent` checkbox.

### E. Admin, Governance & Commercial
- [x] Server-side RBAC verified for all 4 roles + anonymous requests (`test_rbac_protects_admin_routes_from_anon_and_wrong_roles` **PASSED**).
- [x] Consent withdrawal removes public display immediately (**PASSED**).
- [x] `/partner-with-us` commercial enquiry with `Sponsored` / `Paid partnership` disclosure and no fake checkout.

### F. Reliability, Privacy & Operations
- [x] Private emails, drafts, and `rights_evidence` never exposed in public APIs (**PASSED**).
- [x] Non-personal analytics only; `/admin/*` marked `noindex` and disallowed in `robots.txt`.
- [x] Backup, staging restore, and rollback documented in `docs/operations-and-cms-guide.md`.
- [ ] **Blocked on Staging/Assets:** Live Lighthouse mobile LCP (`<= 2.5s`) measurement and staging DB restore drill require ASCEND-provisioned staging & media assets (see `docs/decisions-required.md`).

### G. Optional Modules
- [x] Reactions, comments, and member accounts disabled by default; zero unapproved UI controls rendered.
