# FrontQuil — Antigravity Website Build Brief
**Project:** FrontQuil.com  
**Commissioning organisation:** ASCEND International Limited  
**Specification baseline:** FrontQuil Website Software Requirements Specification, v1.0, 9 November 2026  
**Purpose:** End-to-end implementation brief for the Antigravity coding agent

---

## 0. Your role and delivery expectation

Act as a senior product designer, UX engineer, full-stack architect and QA engineer. Build a **production-minded, fully functional, responsive editorial and participation platform** for FrontQuil—not merely a static landing page or visual mock-up.

Work directly in the existing project repository. First inspect the repository, installed dependencies, current code, environment variables and deployment configuration. Preserve useful existing work. Do not overwrite or scaffold blindly.

The final product must allow:
1. Visitors to discover and read Insights and first-hand Stories.
2. Contributors to submit a pitch or full draft without creating an account.
3. Visitors to explore open volunteer roles and apply to a specific role.
4. Staff to securely review submissions, manage editorial content, roles, applicants and enquiries.
5. Potential commercial partners to submit a partnership enquiry.
6. Editors to curate the homepage and publish or withdraw content without developer intervention.

A journey is not complete just because a button looks clickable. Every visible control must work, lead to a real destination, or be removed until implemented. Do not use fake forms, dead buttons, placeholder navigation, simulated success messages, hard-coded fake metrics, or non-functional admin screens.

**Source-of-truth hierarchy**
- Treat the attached `FrontQuil_Website_Software_Requirements_Specification (1).docx` as the functional source of truth.
- Use the hand-drawn homepage sketch as the intended content order and layout cue.
- Use the FrontQuil logo files as the brand source.
- Use the Buletin screenshot/Dribbble reference for editorial layout inspiration and Global Peace Chain's partner registration page for participation/partnership information architecture. Do not copy their branding, text, images, or exact layouts.
- Where this brief and the SRS differ, follow the SRS. If a decision is marked as requiring ASCEND approval, implement a safe configurable default and document the decision instead of inventing an organisational policy.

## 1. Brand and visual direction

### 1.1 Brand identity
The supplied logo is a vivid electric/royal blue FrontQuil monogram and wordmark. Use the logo asset as supplied; do not redraw, distort, recolour, crop, or add effects to it.

Suggested starting palette, to be checked against the actual logo asset:
- **Primary blue:** `#0866F5` (brand actions, selected states, restrained highlights)
- **Deep blue:** `#0647B8` (hover/active and occasional dark emphasis)
- **Ink:** `#141820` (primary text)
- **Muted text:** `#687180`
- **Page background:** `#FFFFFF`
- **Soft surface:** `#F5F7FA`
- **Borders:** `#E6EAF0`
- **Success / warning / error:** accessible semantic colours, not decorative brand colours.

Use blue intentionally. The site should not become a blue-gradient template. Let white space, typography, editorial photography and strong hierarchy do most of the work. Prefer a light editorial interface; dark mode is not required for the first release.

### 1.2 Design personality
Create a credible, contemporary independent editorial platform: intelligent, human, confident, clean and welcoming. It should feel like a publication with a real editorial team—not a generic SaaS dashboard, AI-generated template, crypto landing page or corporate theme.

**Avoid “AI slop” explicitly:**
- No random gradients, glassmorphism, glowing blobs, floating decorative orbs, excessive rounded cards, giant gradient headlines or meaningless abstract shapes.
- No emoji used as a substitute for icons or photography.
- No repetitive identical cards with identical image crops and generic filler text.
- No made-up testimonials, partner logos, user counts, readership numbers, awards, staff biographies or impact statistics.
- No fabricated news content or stock images presented as real FrontQuil reporting.
- No over-animated scroll effects, parallax overload, cursor gimmicks or animation on every element.
- No generic “Empowering the next generation to unlock limitless possibilities” filler copy.

### 1.3 Typography
Use a deliberate editorial type system:
- Headings: a high-quality editorial serif or distinctive display face (e.g. `DM Serif Display`, `Source Serif 4` or a locally available equivalent).
- Body/UI: clean sans-serif (e.g. `Inter`, `Manrope` or system fallback).
- Keep body copy comfortable to read, line lengths controlled and heading sizes responsive.
- Ensure Bangla text renders correctly using a legible Bangla-capable font stack (e.g. Noto Sans Bengali with appropriate fallback). Do not force English fonts onto Bangla text.

### 1.4 Layout and visual references
**Buletin reference:** borrow the restrained editorial rhythm: compact top navigation, a clear lead story with image and text side-by-side, a tidy multi-column article grid, readable metadata, strong image treatment and clear section headings.

**Global Peace Chain reference:** borrow the clarity of its participation/partner journey: explain the opportunity, eligibility/expectations, benefits or terms, then present a clear form and CTA. Improve on it with better spacing, field grouping, inline validation, responsive behaviour and accessible states.

**Hand-drawn sketch:** preserve its overall homepage sequence:
1. Header with FrontQuil logo and five navigation destinations.
2. Large featured update: image/poster on the left, content details on the right.
3. Popular Articles row.
4. Stories row.
5. Volunteers row.
6. Contributors row.
7. Footer with social media links.

The final design may refine spacing and responsive behaviour, but do not discard this structure.

## 2. Information architecture and routes

Build these public routes and templates:

| Route | Purpose |
|---|---|
| `/` | Homepage |
| `/insights` | Editorial listing for News, Trend and Insight |
| `/insights/:slug` | Full article |
| `/stories` | Personal Stories and Organisation Journeys listing |
| `/stories/:slug` | Full story |
| `/volunteers` | Volunteering overview and current open roles |
| `/volunteers/:slug` | Individual role details and Apply action |
| `/contributors` | Contribution guidelines, process, terms and pitch/draft form |
| `/about` | About FrontQuil, audience, ASCEND's role and editorial approach |
| `/contact` | Contact information and contact route |
| `/guidelines` | Editorial and submission guidelines |
| `/privacy` | Privacy notice |
| `/terms` | Terms of use |
| `/copyright-permissions` | Copyright, permissions and rights concerns |
| `/partner-with-us` | Commercial/partnership information and enquiry form |
| `/corrections` | Corrections and rights concern route or a clearly signposted form |
| `/admin/*` | Restricted staff workspace; never publicly indexed |

Use stable, readable slugs. Use a single permanent content record per article/story and reuse it across the homepage and listing pages. Avoid duplicate content records for the same publication.

Header navigation must be exactly:
**Insights | Stories | Volunteers | Contributors | About Us**

The logo links to `/` and has the accessible name **“FrontQuil home”**. On mobile, all five destinations must be available in a keyboard-operable menu, with the current section indicated.

Footer utility links must resolve to real pages/routes: Contact, Guidelines, Privacy, Terms, Copyright & Permissions, Partner with us, Corrections/Rights concerns and approved social profiles. Hide unset social links; do not show empty icons.

## 3. Homepage implementation

Build the homepage in the order below.

### 3.1 Header
- Logo on the left; five nav destinations in the required order.
- Clear hover, focus, active and mobile menu states.
- Sticky header is optional; if used, keep it compact and do not let it obscure anchor targets.
- Do not add login/profile icons unless membership is explicitly approved and implemented.

### 3.2 Featured update / lead story
- Editor selects one published item as the homepage lead.
- Desktop: large landscape image/poster on the left, headline, summary, content type/source metadata and “Read article” on the right.
- Mobile: stack image and text cleanly.
- Image, headline and CTA all open the same permanent article URL.
- Headline and summary must be real HTML text, not embedded in an image.
- If the selected item is withdrawn/unpublished, automatically fall back to the newest suitable published item. If none exists, show a tasteful participation invitation instead.
- Do not fabricate an article to fill the space.

### 3.3 Popular Articles
- Up to four distinct cards per row on desktop; reduce columns responsively.
- Each card: image, type/topic, title, short summary or excerpt, date/read time if available.
- Proposed ranking: views in the previous 30 days, excluding staff/test traffic. Until reliable analytics exist, label this row **“Featured Articles”** and use editor-selected items. Never label editorial picks as popular.
- “See all” links to `/insights`.
- Do not render empty cards.

### 3.4 Stories
- Show a row of published stories, up to four cards on desktop.
- Support Personal Stories and Organisation Journeys.
- “See all” links to `/stories`.
- Clearly distinguish first-hand accounts from independent analysis.

### 3.5 Volunteers and Contributors
- Separate sections; do not merge them.
- Show public names/photos/details only after explicit consent and approval.
- Author names should link to their published work where available.
- If there are too few approved profiles, show an invitation/role CTA instead of fake profiles.
- Consent withdrawal must remove the public display.

### 3.6 Participation actions
Place relevant calls to action where useful:
- “Share your story” → `/contributors` with Story preselected.
- “Volunteer with us” → `/volunteers`.
- “Partner with us” → `/partner-with-us`.

### 3.7 Footer
Include a concise FrontQuil description, approved social links, utility routes and copyright notice. Use only confirmed organisation/contact details supplied by ASCEND. Do not invent an address, phone number or email.

## 4. Editorial content model and listing behaviour

### 4.1 Content classification
Use one permanent content record, one primary section and one unique URL.

For Insights, store:
- Content type: `News`, `Trend` or `Insight`.
- One primary topic: `Work & Careers`, `Business & Entrepreneurship`, `Skills & Learning`, `Technology & AI`, or `Economy & Policy`.
- Geography: `Bangladesh` or `Global`.
- Language: independent of geography; support English and Bangla.

For Stories, store journey type:
- `Personal Story`
- `Organisation Journey`

Keep language separate from geography. Do not conflate content type, topic, geography and language.

### 4.2 Listing filters
- Default: All, latest published first.
- Filters: one value per group; groups combine.
- Insights: content type, topic, geography and language.
- Stories: journey type and language; geography/language may be added only if the content model supports it consistently.
- “All” resets its own filter group. “Clear filters” resets all groups.
- Encode filter state in URL query parameters so refresh/share reproduces the same selection.
- Empty state must explain that no items match and provide a Clear filters action.
- Browser Back should restore filter state, current page and scroll position where practical.
- Do not create separate hard-coded pages for every filter combination.
- Avoid indexing every filter URL; canonicalise listing pages and set appropriate robots metadata.

### 4.3 Full article/story page
Display:
- Content label/type and topic or journey type.
- Headline and summary.
- Approved author credit and bio.
- Publication date.
- Full body with safe, sanitised rich text.
- Approved image and image credit/alt text.
- Descriptive source links.
- Relevant participation CTA.
- Up to three related content cards.
- English or Bangla as submitted; link a translation only if a real translation exists.
- Visible “Back to [section/topic]” link even for visitors arriving from social media.
- Parent section link.
- One full article/story per page.

SEO and social metadata:
- Unique page title and description.
- Canonical URL.
- Open Graph and social preview image/title/summary.
- Article structured data where appropriate.
- Published items indexable; drafts/private records not indexable.
- Do not expose private content through search, sitemap or API responses.

### 4.4 Editorial workflow and statuses
At minimum, support:
`Draft → In Review → Approved/Scheduled → Published → Withdrawn`

Also support revision requests, declined submissions and contributor withdrawal in the intake workflow. No visitor submission may publish automatically.

## 5. Contributor experience

### 5.1 Contributors information page
Explain clearly:
- Who can contribute.
- Accepted formats (short pitch or full draft).
- Accepted languages (English and Bangla).
- Review process and expected timing.
- Editorial standards and originality.
- Rights/permissions requirements.
- Author credit, bio and recognition.
- Whether a contribution is voluntary/unpaid.
- Payment terms: do not promise payment. For commissioned work, scope, budget and payment must be agreed before work begins.
- Links to guidelines and published examples.

Do not promise a response time until ASCEND confirms staffing. The SRS proposes immediate receipt and a human response within five working days, but explicitly says staffing must be confirmed before publishing that promise. Make the response wording configurable in admin.

### 5.2 Contributor submission form
No login required. Accept a short pitch or full draft in English or Bangla.

Required fields:
- Name.
- Private email.
- Contribution type.
- Language.
- Proposed title.
- Pitch/draft text.
- Rights and editorial-review confirmation.

Optional at intake:
- Bio.
- Professional link.
- Sources.

For Organisation Journey, require confirmation that the submitter has authority to speak for/share the account.

Before submission, show a copyright and permissions notice. Require the submitter to confirm ownership or permission for submitted text/images. Credit alone is not sufficient.

Do not require a photo or identity document at intake. If evidence/photo is needed later, staff can request it.

### 5.3 Submission behaviour
- Validate client-side and server-side.
- Inline, specific errors; preserve entered content after validation/storage failure.
- Save the submission before showing success.
- Generate a unique reference number.
- Show a receipt page with next steps.
- Send an acknowledgement email and notify the responsible team.
- Prevent duplicate records from rapid double-clicks (idempotency).
- If email fails after saving, retain the record and flag email delivery for staff retry. Never tell the user to resubmit an already saved form.
- Store status as `Awaiting Review`.
- Capture campaign attribution (source, medium, campaign) without sending personal data or draft text to analytics.

### 5.4 Staff review actions
Editor can:
- Review submission.
- Request revisions.
- Accept or decline.
- Record withdrawal.
- For an accepted pitch, agree a brief and due date.
- Confirm material edits, byline and final permissions before publication.
- Record decision reason, date and staff member.
- Publish and save permanent URL.
- Send contributor the publication link and thank-you/follow-up message.

## 6. Volunteer experience

### 6.1 Volunteer landing page
Explain:
- Why FrontQuil offers volunteering.
- What volunteers may contribute.
- How selection and induction work.
- Whether roles are paid or unpaid.
- How much time is expected.
- What support/supervision is provided.

List only currently open roles. Each role card should show title, short description, work mode/location, payment status and deadline when supplied.

If no roles are open, show an honest empty state. Do not accept applications against closed roles.

### 6.2 Role detail page
Each open role has a dedicated page and Apply action. Display:
- Duties.
- Expected output.
- Required skills/experience.
- Hours and duration.
- Location or remote/hybrid status.
- Supervisor or team contact/role (public-safe wording).
- Payment status.
- Deadline.
- Application CTA.

### 6.3 Volunteer application form
Carry the role ID into the form and validate on the server that the role is still open at submission.

Required:
- Name.
- Private email.
- Skills or relevant example.
- Availability.
- Reason for applying.

Optional:
- Portfolio link.

Do not ask for identity documents.

Apply the same reliable receipt rules as contributor forms: inline validation, preserve input on failure, save once, reference number, acknowledgement, internal notification and duplicate protection.

### 6.4 Volunteer management workflow
Track:
`Applied → Contacted → Accepted → Inducted → First task completed → Active or Closed`

Also support:
`Declined` and `Withdrawn`.

Coordinator must be able to:
- Assign supervisor.
- Assign first task and due date.
- Record feedback.
- Record recognition.
- Assign next task or record exit.
- Notify applicant of decision.
- Ask separately for consent to retain details for future roles.

Track first-task completion separately from acceptance. The volunteer activation metric must only count accepted volunteers who complete a first task.

## 7. Commercial / partner enquiry

Create `/partner-with-us` as a credible commercial enquiry page, not an ecommerce checkout.

Explain the available services only where confirmed by ASCEND. The SRS names:
- Sponsored articles.
- Organisation profiles.
- Content production.

Clearly label paid placements as **Sponsored** or **Paid partnership** on both cards and full pages.

Form fields:
- Organisation.
- Contact email.
- Service of interest.
- Audience.
- Objective.
- Optional website / relevant details, if approved.

On submit:
- Save a reference.
- Show a receipt.
- Notify and assign to the commercial owner.
- Allow staff to record qualified discussion, quote and paid engagement separately.
- No online checkout or automatic pricing.
- Scope, fees and terms must be agreed manually before work begins.

## 8. Staff workspace / CMS

Build a protected staff workspace under `/admin`. This is a core requirement, not a decorative dashboard.

### 8.1 Roles and permissions
Implement server-side role-based access control (RBAC), not just hidden frontend buttons.

Roles:
- **Administrator:** permissions, users, settings and full system control.
- **Editor:** content, authors, media, labels, editorial review and publishing.
- **Volunteer Coordinator:** volunteer roles, applications, induction and first-task tracking.
- **Project Manager:** review assigned work and overdue items.

A forwarded private URL must not grant access. Every protected API endpoint must verify authentication and permission on the server.

### 8.2 CMS modules
**Dashboard**
- Pending contributor submissions.
- Pending volunteer applications.
- Open roles and upcoming deadlines.
- Overdue next actions.
- Partner enquiries.
- Recent publication activity.
- Operational measures; no fabricated metrics.

**Content management**
- Create/edit articles and stories.
- Manage sections, type, topic, geography, language, slug, title, summary, body, author, bio, image, alt text, source links, rights evidence, status, publication date and sponsor disclosure.
- Preview desktop/mobile.
- Draft, review, approve, schedule (if implemented), publish, correct, unpublish, withdraw or replace image.
- Homepage lead selection and featured card curation.
- Related content selection.
- Maintain audit trail for significant editorial actions.

**People and consent**
- Separate private contact data from public display name, bio and approved photo.
- Store consent status and timestamp.
- Remove public display when consent is withdrawn.
- Do not expose private emails in public APIs.

**Volunteer roles and applications**
- Create/edit/close roles.
- Closing a role disables new applications but retains existing records.
- Review applicants and update status.
- Assign supervisor, induction, first task, due date and feedback.
- Record future-contact consent separately.

**Contributor intake**
- View submission and reference.
- Filter by status/type/date.
- Assign owner and next action/due date.
- Request revisions, accept, decline, withdraw and record reasons.
- Link accepted contribution to a published item.

**Partner enquiries**
- View, assign and update status.
- Record qualified discussions, quotes and paid engagements independently.

**Site settings**
- Edit About, guidelines, contact details, response wording, footer/social URLs and homepage selections without developer intervention.
- Only approved social profile URLs may be published.
- Keep all copy and contact data configurable.

### 8.3 Admin usability
- Search, filter, sort and paginate long tables.
- Clear empty, loading, error and success states.
- Confirm destructive actions.
- Use status badges consistently and accessibly.
- Show ownership, next action and due date for every intake item.
- Keep private information visually and technically separated from public profile information.

## 9. Optional engagement features — do not silently include

The SRS says to show placement in the prototype and quote these separately. Implement only if explicitly approved by ASCEND.

### Reactions
If enabled:
- Article-specific Like/Dislike or approved reaction controls.
- One anonymous browser vote per article; allow switching/removing.
- Counts must be labelled “reactions”, not unique people.
- Same counts on lead feature and full article.
- Accessible selected state and labels.

### Comments
If enabled and moderation is staffed:
- Collect display name, private email and comment.
- Store as Pending.
- Publish only after moderator approval.
- Support approve, reject, hide, report and close discussion.
- Keep email private.
- If moderation is not staffed, hide comment controls and threads completely.

### Member accounts
Do not build or display account registration/login unless separately approved and scoped. Reading, pitching and applying must remain possible without an account. No decorative account icon.

## 10. Social links and sharing

Use these supplied URLs as the initial social destinations; verify each destination and keep URLs editable in admin:
- Facebook: `https://www.facebook.com/share/1Dio1hjhdz/`
- Instagram: `https://www.instagram.com/frontquil?xtok=MTdyd3RiczM0bDE2YQ==`
- LinkedIn: `https://www.linkedin.com/company/taskatm24/`

The supplied LinkedIn URL resolves to a company page named FrontQuil. Do not rename or replace it based on assumptions. Facebook/Instagram may restrict automated inspection; use the exact supplied links unless ASCEND provides canonical profile URLs.

On articles and roles provide:
- WhatsApp share.
- LinkedIn share.
- Facebook share.
- Copy link.
- Native share where supported.

Share the canonical item URL, approved preview image, title and summary. Show a brief accessible confirmation after Copy link. External links should be safe (`rel="noopener noreferrer"` when opening a new tab). Internal links should remain in the same tab.

## 11. Technical architecture and engineering approach

First inspect the current repository and identify its framework. Prefer continuing the established stack if it is sound. If no usable project exists, propose a maintainable full-stack architecture and document the choice before implementation.

Recommended qualities:
- Type-safe frontend and backend.
- Reusable components and page templates.
- Persistent relational database for editorial records, forms, users, roles, permissions, audit logs and settings.
- Secure authentication for staff.
- Server-side validation and authorisation.
- Image storage with controlled access for private uploads.
- Transaction-safe submission persistence.
- Email provider abstraction with retry/error status.
- Analytics that never receives personal form data.
- Environment-based configuration and secrets.
- Database migrations and seed data.
- Staging and production environments.

Do not put secrets in source code or client-side bundles. Provide `.env.example` with variable names and descriptions only. Never commit real credentials.

### Suggested entities
Design a normalised schema. At minimum consider:
- `users`, `roles`, `permissions`, `user_roles`
- `articles`, `authors`, `media_assets`, `article_sources`, `article_topics`
- `contributor_submissions`, `contributor_decisions`
- `volunteer_roles`, `volunteer_applications`, `volunteer_tasks`
- `partner_enquiries`
- `site_settings`, `homepage_selections`
- `notifications` or email delivery records
- `audit_logs`
- `analytics_events` (strictly non-personal)

Use UUIDs or secure non-sequential identifiers for public references where appropriate. Store timestamps consistently (UTC in database; display localised dates). Add indexes for common filters and admin queries. Define retention and deletion behaviour only after ASCEND approves its privacy policy.

### Security requirements
- HTTPS in production.
- Staff authentication and server-side permission checks.
- Password hashing using a modern password hashing algorithm if password auth is selected.
- Secure, HTTP-only, SameSite cookies or a well-designed token strategy.
- CSRF protection where applicable.
- Rate limiting and spam prevention on public forms.
- Server-side validation and sanitisation of rich text.
- Parameterised database queries / ORM-safe access.
- Restrict upload MIME types, size and file signatures; reject unsafe files.
- Private drafts, emails, applications and rights evidence must never be public.
- Separate publication permission from marketing opt-in.
- Do not request identity documents.
- Do not expose secrets or sensitive data in logs.
- Add security headers and safe error handling.
- Protect against IDOR by checking record ownership/role on every request.

### Media and content
- Optimise and resize images; use modern formats where suitable.
- Lazy-load below-the-fold media.
- Reserve image dimensions to prevent layout shift.
- Provide descriptive alt text; decorative images use empty alt.
- Do not use copyrighted reference-site imagery.
- Use supplied brand assets and approved/licensed imagery only.
- Until actual FrontQuil content is supplied, use clearly labelled editorial demo content only in a development seed environment. Never present invented content as real reporting in production.

## 12. Responsive design and accessibility

Test at:
- 360 px mobile.
- 768 px tablet.
- 1440 px desktop.
- Also verify 320 px width without page-level horizontal scrolling.

Requirements:
- Mobile-first responsive layouts.
- Semantic HTML landmarks and heading hierarchy.
- Keyboard-operable navigation, filters, dialogs and forms.
- Visible focus states.
- Proper labels and instructions for every form field.
- Inline errors linked to fields and announced accessibly.
- Accessible status updates after submission.
- Sufficient colour contrast.
- Scalable text and zoom support.
- Meaningful alt text.
- Legible Bangla fonts and correct text shaping.
- Respect reduced-motion preference.
- Do not communicate status by colour alone.

## 13. Performance, SEO and analytics

### Performance
Proposed acceptance target from the SRS: median Largest Contentful Paint within 2.5 seconds on a representative mobile profile across three runs for Home and a full article. Agree device/network settings and document the test conditions.

- Optimise hero images and thumbnails.
- Avoid oversized client bundles.
- Defer offscreen images and non-critical scripts.
- Reserve image space.
- Cache public content appropriately.
- Avoid blocking font loads.
- Measure rather than claim performance.

### SEO
- Unique title, description and canonical URL per published item.
- Open Graph/Twitter metadata.
- XML sitemap for public published pages only.
- `robots.txt` excludes admin, drafts and private routes.
- Structured data where appropriate.
- Proper 404 and withdrawn/unpublished handling.
- Noindex internal admin and form receipt pages.
- Do not index every filter combination.

### Analytics
Measure:
- Article reads.
- Filter usage.
- Invitation clicks.
- Form starts.
- Successful submissions.
- Commercial enquiries.
- Campaign source, medium and campaign through submission.

Never send names, emails, application answers, article drafts or other personal data to analytics. Separate staff/test traffic. Build a basic internal dashboard only from reliable event data; do not show made-up figures.

Weekly reporting should distinguish:
- Contributor participation: unique valid submissions / visits to contribution route, plus published contributions / reviewed submissions from same cohort.
- Volunteer activation: accepted volunteers completing a first task / accepted volunteers in the same cohort; pending cases reported separately.
- Customer interest: valid enquiries, qualified discussions, quotes and paid engagements separately.
- Service/learning: overdue reviews, response time, repeat contributions and outcomes by campaign source.

## 14. Email and notification behaviour

Implement reliable notification flows for:
- Contributor submission acknowledgement.
- Volunteer application acknowledgement.
- Partner enquiry acknowledgement.
- Internal notification to the responsible team.
- Contributor revision/acceptance/decline/withdrawal updates.
- Volunteer decision and induction/first-task updates.
- Partner enquiry assignment/follow-up where configured.

Requirements:
- Email failure must not erase a saved form record.
- Store delivery status and allow authorised staff to retry.
- Never expose internal recipient lists to public users.
- Use configurable templates and verified sender configuration.
- Do not promise response SLAs until ASCEND confirms staffing.

If email credentials are unavailable during development, implement the provider interface, local/dev logging adapter and clear setup documentation. Do not pretend emails were sent.

## 15. Step-by-step execution plan — follow in order

Do not attempt to generate the entire application in one unreviewed code dump. Work in small phases, run the app and tests after each phase, and keep the project runnable.

### Phase 1 — Repository audit and implementation plan
1. Inspect repository structure, package scripts, dependencies, existing pages, API, database and deployment files.
2. Identify what already works and what is missing.
3. Read the SRS and this brief fully.
4. Create `docs/implementation-plan.md` with architecture, route map, data model, permission matrix, dependencies, milestones and unresolved ASCEND decisions.
5. Create a traceability checklist mapping every SRS ID (NAV, HM, ED, INT, CON, VOL, FORM, OPS, CMS, GOV, BIZ, UX, PERF, SEC, DATA) to code areas and tests.
6. Do not start major implementation until the plan is coherent. Then proceed without waiting for user input unless a truly blocking credential or business decision is required.

### Phase 2 — Design system and frontend foundation
1. Inspect and add supplied logo assets to the project in suitable light/dark-background variants without altering them.
2. Define colour tokens, typography, spacing, breakpoints, radii, shadows, button variants, form controls, cards and status styles.
3. Build responsive header, mobile navigation, footer and shared page container.
4. Establish editorial components: featured story, article card, metadata, section header, author block, empty state, filter bar and pagination/load-more.
5. Build initial page layouts using real data shapes, not hard-coded page-specific markup.
6. Verify keyboard navigation, responsive breakpoints and typography including Bangla.

### Phase 3 — Database, API and security foundation
1. Implement database schema and migrations.
2. Add seed data for local development only.
3. Implement server-side validation, error handling, logging and rate limiting.
4. Implement staff authentication and RBAC.
5. Add permission tests for every role and protected route.
6. Ensure public APIs return only published/approved public fields.

### Phase 4 — Public editorial experience
1. Implement homepage sections and editor-managed lead selection.
2. Implement Insights and Stories listings.
3. Implement combined URL-persistent filters, clear/reset, empty states and pagination.
4. Implement article/story detail pages, related content, author blocks, sources and share metadata.
5. Implement return-to-listing behaviour.
6. Implement SEO, sitemap, canonical URLs and robots rules.
7. Verify that unpublished/withdrawn/private content cannot be opened publicly.

### Phase 5 — Contributor submission journey
1. Build contributor guidance and submission form.
2. Implement English/Bangla input handling and required validations.
3. Implement rights/permission confirmations and Organisation Journey authority confirmation.
4. Persist once, generate reference, show receipt and queue notifications.
5. Implement staff review workflow, decisions, revision requests and publication linking.
6. Test double-click, network failure, database failure and email failure.

### Phase 6 — Volunteer journey
1. Build volunteer landing page and open-role cards.
2. Build role detail page and application form.
3. Enforce role-open validation on the server.
4. Implement application receipt and notifications.
5. Implement coordinator workflow, supervisor, induction, first task, due date, feedback and next step.
6. Test closing a role and first-task activation metric.

### Phase 7 — Partner enquiry and information pages
1. Build Partner with us page and commercial enquiry form.
2. Implement enquiry ownership and status tracking.
3. Build About, Contact, Guidelines, Privacy, Terms, Copyright & Permissions and Corrections pages.
4. Keep all organisation claims/contact details configurable and fact-checked.
5. Ensure all footer links resolve.

### Phase 8 — Admin/CMS
1. Build dashboard with real database-backed counts and pending tasks.
2. Build content management and preview/publish/withdraw workflow.
3. Build people/consent management.
4. Build contributor intake queue.
5. Build volunteer role/application management.
6. Build partner enquiry management.
7. Build site settings and homepage curation.
8. Add audit logs, search, filters, pagination and overdue indicators.
9. Test access restrictions with each staff role.

### Phase 9 — Sharing, analytics and optional modules
1. Implement social sharing and copy link.
2. Implement analytics events with privacy protections and campaign attribution.
3. Add internal reporting based only on real data.
4. Do not enable reactions, comments or membership unless ASCEND explicitly approves them and moderation/account requirements are ready. If disabled, remove all UI controls.

### Phase 10 — QA, hardening and handover
1. Run unit, integration, end-to-end, accessibility and security checks.
2. Test at 320, 360, 768 and 1440 px.
3. Run Lighthouse/performance checks and record evidence.
4. Test all forms, duplicate submission, email failure, database failure and retry paths.
5. Test role-based access, direct URL access, IDOR attempts and private data exposure.
6. Test backup and restore to staging; document rollback.
7. Remove all development seed content, test accounts, debug routes and test records from production.
8. Prepare `README.md`, `.env.example`, migration/seed instructions, deployment instructions, admin guide and CMS training notes.
9. Deliver a release checklist and known limitations. Do not mark a feature complete unless it passes its acceptance test.

## 16. Acceptance test checklist

Use this as the minimum release gate. Record expected result, actual result, device/browser, evidence, issue owner and retest result.

### A. Navigation, homepage and responsive UI
- [ ] Logo returns to Home and has accessible label.
- [ ] All five header links work in the required order.
- [ ] Mobile menu is keyboard-operable and exposes all five links.
- [ ] Featured image, headline and CTA open the same permanent URL.
- [ ] Withdrawn lead falls back to a valid published item or invitation.
- [ ] Homepage rows show no empty/fake cards.
- [ ] People sections show only consented public information or an invitation.
- [ ] All pages work at 320/360/768/1440 px with no page-level horizontal overflow.
- [ ] Keyboard-only navigation and form submission work.

### B. Editorial and filters
- [ ] Insights supports News, Trend and Insight.
- [ ] Topic, type, geography and language are separate fields.
- [ ] Filters combine correctly and are encoded in the URL.
- [ ] Refresh/share reproduces filter selection.
- [ ] Clear resets filters.
- [ ] Empty state offers Clear filters.
- [ ] Browser Back restores listing state as far as practical.
- [ ] Full article has author, date, body, approved image/credit, sources and related cards.
- [ ] Bangla content renders correctly.
- [ ] Draft/private/withdrawn content is not publicly accessible or indexed.
- [ ] Social preview metadata is correct.

### C. Contributor journey
- [ ] Pitch and full draft can be submitted without login.
- [ ] English and Bangla accepted.
- [ ] Required fields and rights confirmations validated.
- [ ] Organisation Journey authority confirmation appears when relevant.
- [ ] Rapid double-submit creates one record/reference.
- [ ] Receipt appears only after successful persistence.
- [ ] Acknowledgement/internal notification is sent or delivery failure is recorded.
- [ ] Editor can request revisions, accept, decline and record withdrawal.
- [ ] Accepted contribution can be published with approved byline and permanent URL.
- [ ] Contributor can be sent the final link.

### D. Volunteer journey
- [ ] Only open roles accept applications.
- [ ] Role detail displays duties, output, skills, hours, duration, location/remote status, supervisor, payment status and deadline.
- [ ] Application carries the correct role ID.
- [ ] Closed role is rejected server-side.
- [ ] Coordinator can progress status through the required workflow.
- [ ] Supervisor, first task and due date can be assigned.
- [ ] First-task completion changes activation metric only when completed.
- [ ] Applicant decision is recorded and communicated.
- [ ] Future-contact consent is separate.

### E. Admin, governance and commercial
- [ ] Each staff role can access only permitted functions/data.
- [ ] Forwarded private URL does not grant access.
- [ ] Editor can preview, approve, publish, correct and withdraw content.
- [ ] Rights concern reaches authorised administrator.
- [ ] Consent withdrawal removes public portrait/profile.
- [ ] Partner enquiry reaches its assigned owner.
- [ ] Sponsored content carries visible Sponsored/Paid partnership label.
- [ ] No fake checkout or unapproved payment workflow exists.

### F. Reliability, privacy and operations
- [ ] Database failure preserves visitor input and displays a useful error.
- [ ] Email failure leaves saved record intact and allows staff retry.
- [ ] Private email, drafts and rights evidence never appear publicly.
- [ ] Analytics contains no names, emails or submission text.
- [ ] Rate limiting/spam controls work.
- [ ] Backup and staging restore demonstrated.
- [ ] Release rollback procedure documented.
- [ ] Admin routes excluded from indexing.
- [ ] Performance target tested and results documented.

### G. Optional modules
- [ ] If reactions are disabled, no reaction controls appear.
- [ ] If comments are disabled or moderation is unstaffed, no comment controls/thread appear.
- [ ] If membership is not approved, no account icon/login/register UI appears.
- [ ] If any optional module is enabled, its complete acceptance test passes.

## 17. ASCEND decisions and dependencies — do not invent answers

Create a clearly visible `docs/decisions-required.md` listing these items for ASCEND:
1. Final approved logo files and any brand guide.
2. Approved homepage order and initial featured content.
3. Actual FrontQuil articles, stories, author biographies, portraits and image rights.
4. Approved public contact email, address/phone if any, and corrections/rights contact.
5. Final approved social profile URLs.
6. Languages for the interface versus content (SRS confirms English and Bangla submissions; confirm whether all UI pages must be bilingual at launch).
7. Whether Popular Articles can use view-based ranking at launch or should remain Featured Articles.
8. Whether reactions, comments and/or member accounts are approved. Default: disabled.
9. Whether moderation coverage exists.
10. Which volunteer roles are open, their payment status, deadlines, supervisors and task expectations.
11. Whether response-time promises (e.g. five working days) can be staffed.
12. Commercial services, commercial owner and enquiry notification recipient.
13. Privacy notice, data retention periods, deletion/access request process and consent wording.
14. Hosting, domain, database, email provider, analytics and storage accounts (ASCEND-owned).
15. Whether any legacy URL redirects are required and whether ASCEND controls those domains/URLs.

Do not block unrelated development because these answers are pending. Use configurable settings, safe empty states and clearly labelled development content.

## 18. Required handover deliverables

At completion, provide:
- Working responsive website on staging.
- Production deployment instructions for `FrontQuil.com`.
- Full source code and editable design assets where applicable.
- Database schema, migrations and seed instructions.
- `.env.example` with no secrets.
- Admin user setup and role/permission guide.
- CMS training guide for editors and volunteer coordinator.
- Form workflow and email retry documentation.
- Backup, restore and rollback instructions.
- Test report with evidence and known issues.
- Performance test results.
- List of third-party services and recurring costs.
- List of ASCEND decisions still pending.
- Clear separation of implemented core features and optional/unimplemented modules.

## 19. Final instruction to the Antigravity agent

Prioritise **trust, editorial clarity, usability, accessibility, security and complete workflows** over visual novelty. The website must look carefully art-directed and feel polished, but every design choice must serve the reader or the staff member using it.

Build the real system behind the interface. Do not fake functionality to make a demo look complete. Use real persistence, real permission checks, real form validation, real statuses and truthful empty states. If an external credential or ASCEND decision is missing, implement the safe configurable path, document the dependency and continue with the rest of the project.

Before declaring completion, run the acceptance checklist in Section 16 and report honestly which items pass, fail or remain blocked.
