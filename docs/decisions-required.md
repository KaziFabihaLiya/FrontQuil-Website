# ASCEND Decisions & Missing Assets Required

This document tracks items from Section 17 of `FrontQuil_Antigravity_Build_Instructions.md` plus missing source files identified during the Phase 1 repository audit. Development proceeds using safe, configurable defaults and clearly labelled development seed data until ASCEND confirms each item.

## Missing Source Files (From Phase 1 Repo Audit)
1. **SRS Document:** `FrontQuil_Website_Software_Requirements_Specification (1).docx` is referenced as the functional source of truth but is not present in `D:\Projects\FrontQuil`.
2. **Brand Assets:** ~~FrontQuil logo files~~ **Supplied** in `frontend/public/Logo.jpeg` (light background) and `frontend/public/blackBGLogo.jpeg` (dark background). Integrated into `BrandLogo.tsx`. *(SVG/transparent PNG variants optional later if needed.)*
3. **Visual References:** Hand-drawn homepage sketch, Buletin reference, and Global Peace Chain reference screenshots are not yet in the repository.

---

## Pending ASCEND Decisions (Section 17)
1. **Approved Logo & Brand Guide:** Final logo files (light/dark background variants) and any formal brand guidelines. *(Default: placeholder typographic wordmark in `#0866F5` until supplied.)*
2. **Homepage Order & Initial Featured Content:** Confirmation of homepage sequence and initial lead/featured items. *(Default: sketch sequence from brief, editor-configurable in `/admin/settings`.)*
3. **Actual Editorial Content & Rights:** Real FrontQuil articles, stories, author bios, portraits, and image rights. *(Default: clearly labelled dev seed data only; empty-state invitations in production.)*
4. **Public Contact & Corrections Details:** Confirmed public email, physical address/phone (if any), and corrections/rights contact. *(Default: configurable in `/admin/settings`, empty/omitted if unset.)*
5. **Final Social Profile URLs:** Confirm canonical Facebook, Instagram, and LinkedIn URLs. *(Default: exact URLs from Section 10, editable in `/admin/settings`.)*
6. **UI Language Scope:** Submissions support English & Bangla; confirm whether all UI chrome/static pages must be bilingual at launch. *(Default: English UI with full Bangla content & font support.)*
7. **Popular vs Featured Articles:** Confirm whether launch uses view-based "Popular Articles" or editor-picked "Featured Articles". *(Default: labelled **Featured Articles** until reliable analytics exist.)*
8. **Optional Modules (Reactions, Comments, Member Accounts):** Confirm whether any are approved. *(Default: **disabled** and all UI controls hidden.)*
9. **Moderation Coverage:** Confirm staffing for comment moderation if comments are ever enabled. *(Default: unstaffed -> comments disabled.)*
10. **Open Volunteer Roles:** Confirm active roles, payment status, deadlines, supervisors, and task expectations. *(Default: dev seed examples; honest empty state if none open.)*
11. **Response-Time SLA Wording:** Confirm whether staffing supports a 5-working-day response promise. *(Default: configurable in `/admin/settings`; no SLA promised until confirmed.)*
12. **Commercial Services & Owner:** Confirm service list, commercial owner, and enquiry notification recipient. *(Default: Sponsored articles, Organisation profiles, Content production; configurable recipient.)*
13. **Privacy Notice, Retention & Consent Wording:** Legal copy for `/privacy`, `/terms`, retention periods, and deletion/access process. *(Default: configurable draft templates clearly marked for legal review.)*
14. **ASCEND-Owned Infrastructure & Accounts:** Hosting, domain (`FrontQuil.com`), PostgreSQL, email provider (SMTP/Resend), analytics, and media storage credentials. *(Default: local dev adapters + `.env.example`.)*
15. **Legacy URL Redirects:** Whether any legacy URLs/domains require redirects and whether ASCEND controls them. *(Default: none configured.)*
