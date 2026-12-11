# Antigravity Implementation Prompt — FrontQuil Volunteer & Contributor Recruitment + UI Redesign

**Project:** FrontQuil  
**Organisation:** ASCEND International Limited  
**Task:** Extend the existing FrontQuil website with two complete recruitment journeys and a substantial UI/UX redesign.

## 1. Mission and priority

Work inside the existing FrontQuil repository. Inspect the current codebase and running application before changing anything. Preserve working features and architecture where sensible.

The current website feels generic. Redesign it into a distinctive, polished editorial and community platform while implementing the two missing recruitment journeys:

1. **Join as a Volunteer** — use the exact application questions and program information below.
2. **Join as a Contributor** — use the exact application questions and program information below.

These are core features. The forms must be discoverable from navigation, homepage, relevant program pages and footer. They must persist to a database and appear in a staff/admin review area. Do not build decorative forms or fake success states.

**Source of truth:** The attached `FRONTQUIL (1).pdf` is authoritative for program details, questions and answer options. Preserve the meaning and wording of every question. You may improve punctuation, helper text and visual presentation, but do not omit, merge, rename or invent questions or answer options. Where the PDF gives no fixed options, use an appropriate text field rather than inventing options.

## 2. Brand and art direction

Use the supplied FrontQuil logo without altering its proportions, colours or artwork.

Suggested palette:
- Primary blue: `#0866F5` (sample the actual logo and adjust only if needed)
- Deep blue: `#0647B8`
- Ink: `#141820`
- Secondary text: `#687180`
- White: `#FFFFFF`
- Soft neutral: `#F5F7FA`
- Border: `#E6EAF0`

Use mostly white/soft-neutral surfaces, dark editorial typography, electric-blue actions, occasional blue-tinted panels and relevant photography. Blue is an accent, not a full-page background.

The site should feel like a well-art-directed independent publication and active learning community: confident, human, contemporary, editorial, warm and credible.

Use:
- Editorial serif headlines (e.g. DM Serif Display or Source Serif 4) with a refined sans-serif UI/body font (e.g. Inter or Manrope).
- Strong type hierarchy, deliberate whitespace and varied grid layouts.
- Asymmetric feature layouts and intentional image crops.
- Relevant imagery: students collaborating, professional conversations, creative work and learning sessions.
- Thin rules, subtle borders, restrained shadows and purposeful blue accents.
- Consistent iconography (Lucide or equivalent), never emoji as interface icons.
- Proper loading, hover, focus, validation, empty, success and error states.
- Bangla-capable font fallback such as Noto Sans Bengali if Bangla content is supported.

Avoid generic SaaS templates, repeated identical rounded cards, huge gradients, glassmorphism, glowing blobs, decorative noise, random motion, parallax overload, AI-sounding filler copy, fake statistics, fake testimonials and invented partner logos.

## 3. Improve the whole UI — not just the forms

First inspect the current homepage and routes. Produce a concise design audit and then implement the redesign consistently.

### 3.1 Navigation
- Logo on the left.
- Primary links: Insights, Stories, Volunteers, Contributors, About Us.
- Make Volunteers and Contributors prominent and easy to discover.
- A restrained “Join us” CTA may be used without crowding the header.
- Mobile navigation must be accessible and keyboard-operable.
- Show active navigation state.
- Sticky header is optional; if used, keep it compact.

### 3.2 Homepage hierarchy
Preserve the hand-drawn layout's content order while improving its art direction:
1. Header.
2. Featured editorial update: large image on one side, headline and summary on the other.
3. Popular/Featured Articles.
4. Stories.
5. Volunteers/community section.
6. Contributors/professionals section.
7. A distinctive participation section with two separate paths: “Become a Volunteer” and “Become a Contributor”.
8. Footer with verified social links and utility links.

Do not make every section a four-card grid. Vary the composition: editorial split feature, compact article cards, story-led image cards, profile rail (only with consent), interactive team showcase and a clear recruitment CTA panel.

### 3.3 Distinctive, useful interaction design
Make the experience noticeably more interactive without turning it into a gimmick.

**Navigation and content**
- Smooth, restrained route transitions.
- Active navigation indicator.
- Search interface with clear focus and useful empty state, if search exists.
- Filters with visible selected states, URL-persistent values and clear-all.
- Article cards: subtle image crop/scale, title underline/colour transition and small directional arrow movement on hover/focus.
- Optional reading progress indicator on long articles.
- Working share controls: copy-link feedback and real social share URLs.

**Volunteer/community**
- Show the seven volunteer teams through interactive tabs or an accessible accordion. Selecting a team reveals its actual responsibilities.
- Show the 12-week learning program as a visual timeline/progression users can explore.
- Contributor activity types should be browsable through tabs, cards or an interactive list with useful descriptions.
- Distinct CTAs route to the correct program and form.

**Forms**
- Polished multi-step forms with a clear stepper and progress indicator.
- One logical topic per step, not a long wall of fields.
- Back/Continue controls preserve answers.
- Review step before final submission, with Edit links for each section.
- Inline validation and accessible error summary.
- Clearly mark required and optional fields.
- Conditional questions appear only when relevant.
- Mobile-first input sizing and touch targets.
- A real success page shows the saved application reference ID and next steps.

**Motion**
- Restrained 150–250ms transitions.
- Respect `prefers-reduced-motion`.
- Do not use scroll-jacking, autoplay audio/video or animations that delay form completion.
- Essential content must remain visible if animation is disabled or fails.
- Never hide essential information behind hover-only interactions.

## 4. Required routes and entry points

Create or update:
- `/volunteers` — Volunteer Program overview.
- `/volunteers/apply` — Volunteer application.
- `/contributors` — Contributor Program overview.
- `/contributors/apply` — Contributor application.
- `/application/volunteer/success` — Volunteer confirmation.
- `/application/contributor/success` — Contributor confirmation.

Adapt to existing route conventions if necessary, but retain equivalent clear routes.

Add entry points from:
- Header navigation.
- Homepage, with two separate CTAs.
- Footer, with “Join as a Volunteer” and “Join as a Contributor”.
- Volunteer page: “Apply to the 3-Month Program”.
- Contributor page: “Register as a Contributor”.

Never combine the two applications into one generic form.

---

# PART A — VOLUNTEER PROGRAM

## 5. Volunteer program page content

Use these PDF facts accurately:

- **Program name:** FrontQuil Volunteer Recruitment – Three-Month Program.
- **Duration:** Three months / 12 weeks.
- **Audience:** Students from schools, colleges and universities.
- **Cost:** Completely free.
- **Compensation:** Unpaid; no salary or financial compensation.
- **Format:** Online teamwork and online meetings; weekly skill-development sessions.
- **Sessions:** One per week, approximately 60–90 minutes, through Google Meet or Zoom.
- **Purpose:** Practical experience, teamwork, networking and personal development.

Do not imply a guaranteed job, paid placement or guaranteed certificate regardless of participation.

### 5.1 Volunteer teams and responsibilities

Show these seven teams in an engaging, accessible tab/accordion/list:

1. **Graphics Design Team**
   - Create social media posts, banners and promotional materials.
   - Design educational and awareness-based graphics.
   - Maintain visual consistency across FrontQuil platforms.

2. **Content Research Team**
   - Research educational, career and professional topics.
   - Collect useful information and relevant resources.
   - Verify information before publication.

3. **Content Creation Team**
   - Write social media captions and educational content.
   - Develop articles, short posts and creative content.
   - Assist with content planning.

4. **Social Media Management Team**
   - Assist in managing Facebook, Instagram, TikTok and YouTube.
   - Support audience engagement.
   - Help schedule and organise content.

5. **Video and Creative Media Team**
   - Create short videos and reels.
   - Assist with video editing and production.
   - Develop creative educational video ideas.

   Note: the PDF overview calls this “Content Creator Team”, while the application form calls it “Video and Creative Media Team”. Use the application form label in the application and explain the same responsibilities on the program page.

6. **Story Collection and Community Engagement Team**
   - Collect inspiring stories from students and professionals.
   - Conduct interviews and collect experiences.
   - Identify interesting career journeys and success stories.

7. **Research and Development Team**
   - Explore new ideas and opportunities for FrontQuil.
   - Research student needs and career development topics.
   - Suggest improvements for the platform.

Explain that volunteers may be assigned to one primary team based on interest and ability, with opportunities to collaborate with other teams.

### 5.2 Twelve weekly skill-development sessions

Present this as an engaging 12-week timeline/progression, not a dense table.

| Week | Session topic | Key learning areas |
|---|---|---|
| 1 | Introduction to FrontQuil & Personal Development | Goal setting, self-awareness and professional mindset |
| 2 | English Communication Skills | Speaking, vocabulary, confidence and everyday communication |
| 3 | Professional Communication & Networking | Email writing, communication etiquette and building connections |
| 4 | Leadership & Teamwork | Leadership qualities, collaboration and team management |
| 5 | CV and Resume Development | CV writing, formatting and highlighting skills and achievements |
| 6 | LinkedIn & Personal Branding | Building a LinkedIn profile, networking and personal branding |
| 7 | Presentation & Public Speaking | Presentation structure, confidence and speaking techniques |
| 8 | Time Management & Productivity | Prioritisation, planning and meeting deadlines |
| 9 | Critical Thinking & Problem-Solving | Analytical thinking, decision-making and creativity |
| 10 | Digital Skills & Professional Tools | Google Workspace, MS Office, Canva and useful digital tools |
| 11 | Career Planning & Professional Development | Career opportunities, internships, job preparation and skill development |
| 12 | Final Reflection & Future Career Preparation | Learning evaluation, personal development plans and closing activities |

Session format: one session every week, approximately 60–90 minutes, online via Google Meet or Zoom, with discussions, practical activities, assignments and possible guest speakers.

### 5.3 Recruitment and certificate information

Show the recruitment process as a clear sequence:
1. Recruitment announcement.
2. Application submission.
3. Application screening.
4. Short online interview for shortlisted applicants (may be invited).
5. Final selection and confirmation.
6. Orientation session.

Screening criteria: genuine interest, willingness to learn, communication, teamwork, commitment, availability and preferred working areas. Previous experience is **not mandatory**.

Certificate information:
- Volunteers who successfully complete the three-month program may receive an official FrontQuil Volunteer Experience Certificate.
- Suggested eligibility: at least 10 of 12 sessions, assigned responsibilities completed, regular communication, commitment/teamwork, participation through the three-month period, and a final reflection/activity report.
- Never promise a certificate simply for submitting an application or being selected.

## 6. Exact Volunteer Application Form

**Form title:** FrontQuil Volunteer Recruitment – Three-Month Program

**Introduction:**

“Thank you for your interest in joining FrontQuil!

FrontQuil is a platform that connects students with professionals and creates opportunities for learning, networking and personal development.

We are inviting enthusiastic students from schools, colleges and universities to join our three-month volunteer program.

As a volunteer, you will have opportunities to work with different teams, gain practical experience, develop professional skills and participate in 12 free skill-development sessions.

Please note that this is a completely voluntary and unpaid program. No salary or financial compensation will be provided.

If you are passionate about learning, teamwork and contributing to a community, we encourage you to apply.”

### Step 1 — Personal Information
1. **Full Name** — text, required.
2. **Email Address** — email, required.
3. **Contact Number (WhatsApp)** — telephone, required.
4. **Current Location (District/City)** — text, required.
5. **Age** — number, required.
6. **Gender** — optional. Use a respectful select/radio control and include “Prefer not to say”.

### Step 2 — Educational Information
7. **Current Educational Level** — required single-select:
   - School
   - College
   - University
   - Other
8. **Name of Educational Institution** — text, required.
9. **Department/Class/Academic Year** — text, required.
10. **Current Study Status** — required text field. The PDF gives no answer options; do not invent fixed options.

### Step 3 — Team Preferences and Skills
11. **Which team would you like to join?** — required:
   - Graphics Design Team
   - Content Research Team
   - Content Creation Team
   - Social Media Management Team
   - Video and Creative Media Team
   - Story Collection and Community Engagement Team
   - Research and Development Team

   Use single-select if one primary team is expected. If ASCEND confirms multiple preferences, use ranked first/second preference. Do not assume multi-select without confirmation.

12. **Do you have any previous experience in your selected field?** — required:
   - Yes
   - No
   - Currently Learning
13. **What skills do you currently have?** — required textarea.
14. **What skills would you like to develop during this program?** — required textarea.

### Step 4 — Motivation and Commitment
15. **Why do you want to join FrontQuil as a volunteer?** — required long textarea.
16. **How much time can you contribute weekly?** — required single-select:
   - 2–3 hours
   - 4–5 hours
   - 6–8 hours
   - More than 8 hours
17. **Are you comfortable working in a team through WhatsApp and online meetings?** — required:
   - Yes
   - No
18. **Are you willing to participate in weekly skill-development sessions?** — required:
   - Yes
   - No
19. **What do you expect to learn from FrontQuil?** — required textarea.

### Step 5 — Additional Information
20. **Facebook Profile Link** — optional URL.
21. **LinkedIn Profile Link** — optional URL.
22. **Portfolio or Previous Work Link** — optional URL.
23. **Do you have any additional information you would like to share?** — optional textarea.

### Step 6 — Declaration and Agreement

Show each as a separate required checkbox:
- I understand that this is a voluntary and unpaid program.
- I agree to follow FrontQuil's guidelines and team responsibilities.
- I understand that the program duration is three months.
- I will try my best to participate in assigned activities and weekly sessions.

**Applicants under 18:** The PDF requires appropriate parental or guardian consent before participation.
- If age is under 18, show a clear notice that parental/guardian consent is required before participation.
- Include a required confirmation that the applicant will provide/has obtained guardian consent, subject to ASCEND approving the exact wording/process.
- Do not collect guardian identity documents.
- Do not claim consent is verified if only a checkbox was collected.
- Flag under-18 applications for manual staff follow-up before acceptance.

Before submission, show a review screen with all answers grouped by step and an Edit action for each section.

---

# PART B — CONTRIBUTOR PROGRAM

## 7. Contributor program page content

Use these facts accurately:

- **Program name:** FrontQuil Contributor Registration – Share Your Knowledge, Inspire Students.
- **Audience:** Experienced corporate professionals, teachers, lecturers, researchers, academics, entrepreneurs, business owners, freelancers, industry experts, retired professionals and skilled individuals.
- **Purpose:** Connect experienced individuals with students through professional knowledge, career experience, practical advice, guidance and networking.
- **Compensation:** Completely voluntary; no salary or financial compensation.
- **Flexibility:** Contributors select preferred activities and availability. They are not required to participate in every activity.

### 7.1 Contributor types
Present:
- Professional Contributors.
- Educational Contributors.
- Industry Experts.
- Retired Professionals.
- Entrepreneurial Contributors.

### 7.2 Contributor activities
Use an engaging activity selector/list with concise descriptions:
- Online Knowledge-Sharing Sessions.
- Career Talks.
- Mentorship Sessions.
- Experience Sharing.
- CV Guidance.
- Industry Insights.
- Student Q&A.
- Inspirational Stories.
- Educational Articles and Videos.
- Career guidance discussions.

Explain that contributors may choose activities according to their interests and availability.

### 7.3 Recognition
Describe possible recognition accurately:
- Official Contributor Recognition Certificates, where appropriate.
- Recognition posts on FrontQuil social media.
- Contributor introduction features.
- Opportunities to connect with students.
- Appreciation messages and acknowledgements.
- Opportunities to participate in future FrontQuil events.

Do not promise every form of recognition to every applicant.

### 7.4 Contributor selection process
Show:
1. Contributor recruitment announcement.
2. Contributor application.
3. Profile review.
4. Short online discussion, if needed.
5. Final approval and welcome information.

Review criteria: professional background, educational qualifications where relevant, work experience, expertise and interest in supporting students.

## 8. Exact Contributor Application Form

**Form title:** FrontQuil Contributor Registration – Share Your Knowledge, Inspire Students

**Introduction:**

“FrontQuil believes that knowledge and experience become more valuable when shared.

We invite experienced professionals, educators, entrepreneurs, researchers, retired individuals and skilled people to join our Contributor Program.

Our objective is to connect experienced individuals with students and create opportunities for professional guidance, knowledge sharing and networking.

Contributors can participate in online sessions, career discussions, mentorship activities, experience-sharing programs and educational content creation.

This is a completely voluntary initiative. No salary or financial compensation will be provided.”

### Step 1 — Personal Information
1. **Full Name** — text, required.
2. **Email Address** — email, required.
3. **Contact Number** — telephone, required.
4. **Current Location** — text, required.
5. **Age** — number, optional.

### Step 2 — Professional Background
6. **Current Professional Position/Occupation** — text, required.
7. **Organization/Company Name** — text, optional.
8. **Educational Background** — text/textarea, required.
9. **Years of Professional Experience** — number, required.
10. **LinkedIn Profile Link** — URL, required as listed in the PDF.

### Step 3 — Areas of Expertise
11. **Select your area of expertise** — required multi-select:
   - Information Technology.
   - Business and Entrepreneurship.
   - Engineering.
   - Education and Research.
   - Marketing and Communication.
   - Finance and Accounting.
   - Human Resources.
   - Media and Journalism.
   - Career Development.
   - Other.

   If “Other” is selected, reveal a required text field: “Please specify your area of expertise”.

12. **Briefly describe your professional experience and expertise.** — required textarea.

### Step 4 — Contribution Preferences
13. **How would you like to contribute?** — required multi-select:
   - Online Knowledge-Sharing Sessions.
   - Career Guidance.
   - Student Mentorship.
   - CV and Interview Guidance.
   - Professional Experience Sharing.
   - Educational Articles and Videos.
   - Industry Insights.
   - Other.

   If “Other” is selected, reveal a text field to specify.

14. **How frequently would you be available?** — required single-select:
   - Once a month.
   - Twice a month.
   - Once a week.
   - Occasionally, depending on availability.
15. **Preferred session format** — required:
   - Online.
   - Offline.
   - Both.
16. **Would you be interested in mentoring students individually or in small groups?** — required:
   - Yes.
   - No.
   - Maybe.

### Step 5 — Motivation
17. **Why would you like to become a FrontQuil Contributor?** — required textarea.
18. **What knowledge or experience would you like to share with students?** — required textarea.
19. **Any additional suggestions for FrontQuil?** — optional textarea.

### Step 6 — Declaration
Show a required checkbox:
- I understand that the FrontQuil Contributor Program is a voluntary initiative. I agree to share my knowledge and experience without expecting financial compensation.

Before submission, show a review screen with all answers grouped by step and Edit actions.

---

# PART C — FUNCTIONAL REQUIREMENTS FOR BOTH FORMS

## 9. Form UX and validation

Build both as polished, responsive multi-step experiences.

- Desktop: calm two-column layout with the form as the main column and a contextual program summary/progress panel beside it.
- Mobile: single column with a compact stepper.
- Show step title, short explanation and “Step X of Y”.
- Use a clear progress bar or segmented progress indicator.
- Keep labels above fields; never rely on placeholder-only labels.
- Show required/optional status.
- Provide Back and Continue controls; preserve answers between steps.
- Only show “Save and continue” if a real draft-save feature exists.
- Show a review step with Edit links for each section.
- Inline validation and an accessible error summary.
- Focus the first invalid field and associate errors with fields for screen readers.
- Keep valid answers after an error.
- Do not clear the form on network failure.
- Do not store personal application data in analytics, URL query strings or browser logs.

Validation:
- Client-side and server-side validation.
- Email, phone and URL validation without overly restrictive rules.
- Numeric validation for age and years of experience.
- Sensible long-answer limits with helper text.
- Validate at final submit and summarise fields needing attention.

Submission:
- Persist before showing success.
- Generate a unique, non-guessable application reference.
- Prevent duplicate records from double-clicks/retries (idempotency).
- Initial status: `New — Awaiting Review`.
- Send applicant acknowledgement email and notify responsible staff if email is configured.
- If email fails after database save, retain the application and flag delivery failure for authorised retry. Never ask an applicant to resubmit an already saved form.
- Confirmation displays the real reference number, application type, next steps and link back to FrontQuil.
- Do not promise an exact review timeline unless ASCEND confirms it.

Privacy:
- Contact details and full application answers are private.
- Never display applicant email/phone or answers on public pages.
- Only authorised staff can read applications.
- Do not request NID, passport or identity documents.
- Do not expose submitted data in analytics or client error messages.
- Provide a concise privacy notice and link to the full Privacy page.
- Any future marketing consent must be separate from application agreement.

## 10. Admin review and program management

Create separate queues:
- Volunteer Applications.
- Contributor Applications.

Each record includes:
- Unique reference.
- Applicant name.
- Submission date.
- Current status.
- Assigned reviewer/owner.
- Next action and due date.
- Private application details.

Suggested statuses:
- New — Awaiting Review.
- Under Review.
- Shortlisted.
- Discussion/Interview Invited.
- Accepted.
- Declined.
- Withdrawn.

Volunteer-specific management:
- Assigned team.
- Orientation status.
- Program batch/cycle.
- Session attendance (12 sessions).
- Weekly task progress.
- Certificate eligibility checklist.

Contributor-specific management:
- Contributor type/category.
- Expertise areas.
- Selected activities.
- Availability.
- Discussion status.
- Approval status.
- Engagement/activity history.

Admin actions:
- Search, filter, sort and paginate.
- Open private detail view.
- Assign reviewer.
- Add internal notes (never visible to applicant).
- Update status with audit history.
- Record decision reason.
- Send applicant status update using configured templates.
- Export only if authorised and privacy-safe.

Enforce server-side role permissions on every admin API. Hiding a frontend button is not access control.

## 11. Engineering requirements

Inspect the existing architecture first and continue the established stack if sound. Do not rewrite the project just to use a preferred framework.

- Persistent database storage for both application types.
- Separate validated data models for volunteer and contributor applications.
- Secure server-side submission endpoints.
- Staff authentication and role-based authorisation.
- Rate limiting and spam prevention.
- Safe error handling and email delivery tracking.
- Environment variables for secrets; never hard-code credentials.
- `.env.example` with variable names only.
- Database migrations and local development seed data.
- Audit trail for staff status changes.
- Separate production and development configuration.

Suggested entities:
- `volunteer_applications`
- `contributor_applications`
- `application_status_history`
- `application_notes`
- `staff_users`, `roles`, `permissions`
- `email_delivery_logs`
- `program_batches`
- `volunteer_teams`
- `volunteer_attendance`
- `volunteer_tasks`

Normalise as appropriate to the existing ORM/database. Do not store all information in one unvalidated free-form JSON field without a clear architectural reason.

## 12. Accessibility and responsive acceptance

Test at 320, 360, 768, 1024 and 1440 px.

- No page-level horizontal overflow.
- All controls keyboard-operable.
- Visible focus styles.
- Semantic headings and landmarks.
- Proper labels and accessible field errors.
- Screen-reader-announced step changes and submission status.
- Sufficient contrast.
- Comfortable mobile touch targets.
- Reduced-motion support.
- Bangla-capable font fallback.
- Essential information never depends on hover.

## 13. QA acceptance checklist

**Volunteer**
- [ ] Volunteer page accurately explains the three-month unpaid program.
- [ ] All seven teams and responsibilities are present.
- [ ] All 12 weekly sessions are present.
- [ ] All six recruitment stages are explained.
- [ ] Certificate requirements are accurate and not guaranteed.
- [ ] Form contains all 23 questions from the PDF.
- [ ] Answer options match the PDF.
- [ ] Optional fields remain optional.
- [ ] Under-18 applicants see the guardian consent safeguard.
- [ ] Review screen permits editing each step.
- [ ] Successful submit creates one persistent record and reference.
- [ ] Duplicate submission is prevented.
- [ ] Staff can review and manage the application.

**Contributor**
- [ ] Contributor page accurately explains the voluntary program.
- [ ] Contributor categories, activities and recognition are presented.
- [ ] Form contains all 19 questions from the PDF.
- [ ] Answer options match the PDF.
- [ ] “Other” fields appear conditionally where applicable.
- [ ] Review screen permits editing each step.
- [ ] Successful submit creates one persistent record and reference.
- [ ] Duplicate submission is prevented.
- [ ] Staff can review and manage the application.

**UI and interactivity**
- [ ] Visual system is coherent and distinct from a generic template.
- [ ] Homepage hierarchy follows the supplied sketch.
- [ ] Volunteer and Contributor routes are prominent.
- [ ] Cards, filters, tabs, accordions and share controls work.
- [ ] No dead buttons or fake form success.
- [ ] Loading, empty, error, hover, focus and success states exist.
- [ ] Reduced-motion preference is respected.
- [ ] Mobile menu and multi-step forms work on touch devices.
- [ ] No invented statistics, testimonials or unapproved profiles.

**Security and reliability**
- [ ] Public users cannot access application records.
- [ ] Admin APIs enforce server-side permissions.
- [ ] Validation runs server-side.
- [ ] Rate limiting/spam prevention is enabled.
- [ ] Email failure does not erase a saved application.
- [ ] Personal data is not sent to analytics.
- [ ] Application data is not placed in URL parameters or public logs.

## 14. Step-by-step implementation order

Keep the app runnable after each phase.

**Phase 1 — Audit**
1. Inspect repository, routes, components, styling, database and backend.
2. Run the existing site and identify generic UI patterns.
3. Read the PDF and this prompt.
4. Write a concise audit and implementation plan.
5. Identify existing form/CMS functionality to reuse.

**Phase 2 — Design refresh**
1. Define design tokens and typography.
2. Improve header, navigation, page grid and footer.
3. Redesign homepage hierarchy using the supplied sketch.
4. Create editorial card, story card, team panel, contributor activity panel and CTA components.
5. Add responsive states and interaction patterns.
6. Verify visual consistency on mobile and desktop.

**Phase 3 — Program pages**
1. Build Volunteer overview with teams, 12-week program, selection process and certificate conditions.
2. Build Contributor overview with categories, activity types, process and recognition.
3. Add clear application CTAs.

**Phase 4 — Volunteer form**
1. Build the exact six-step application.
2. Add all fields and options from Section 6.
3. Add conditional under-18 guardian consent notice/confirmation.
4. Implement review screen, validation and persistence.
5. Add reference ID, receipt and notification handling.

**Phase 5 — Contributor form**
1. Build the exact six-step application.
2. Add all fields and options from Section 8.
3. Add conditional “Other” fields.
4. Implement review screen, validation and persistence.
5. Add reference ID, receipt and notification handling.

**Phase 6 — Admin**
1. Add separate volunteer and contributor queues.
2. Add private application detail views.
3. Add statuses, assignments, internal notes and audit history.
4. Add volunteer batch, team, attendance and task tracking.
5. Add contributor engagement tracking.
6. Test permissions.

**Phase 7 — Polish and QA**
1. Test all form branches and validation.
2. Test mobile and desktop.
3. Test keyboard and screen reader behaviour.
4. Test double-submit and email/database failure.
5. Verify no private application information is publicly accessible.
6. Fix visual inconsistencies, dead controls and broken routes.
7. Record test results and remaining dependencies.

## 15. Final instruction

Do not respond by only describing what should be done. Implement it in the repository.

Prioritise distinctive editorial design, clear program storytelling and genuinely useful interactions. Both application journeys must be complete, accurate to the PDF, persistent and manageable by staff. Do not simplify away the questions. Do not invent missing answer options or organisation policies. If a decision is not specified in the PDF, use the safest neutral implementation and document it for ASCEND.

At the end, report:
- What was implemented.
- Which routes are working.
- Which form fields and choices were included.
- How application records are stored and reviewed.
- What tests passed/failed.
- What credentials or ASCEND decisions remain required.
