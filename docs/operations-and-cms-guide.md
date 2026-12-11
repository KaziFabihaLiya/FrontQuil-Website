# FrontQuil — Operations, Backup/Restore & CMS Training Guide

## 1. Staff Roles & Permissions (Server-Enforced RBAC)

Create staff accounts via Django `createsuperuser` or `/admin` (Administrator role):

| Role | Permitted Modules |
|---|---|
| `administrator` | Full control: users, roles, site settings, email retries, audit logs, and all editorial/volunteer/partner modules. |
| `editor` | Content CRUD & workflow transitions (`draft → in_review → approved → published → withdrawn`), People & Consent, Contributor Intake decisions. |
| `volunteer_coordinator` | Volunteer roles (open/close/edit), applications, first-task completion & activation metrics. |
| `project_manager` | Read-only view of editorial/volunteers; manage Partner Enquiries. |

---

## 2. CMS Training Notes

### For Editors
1. **Publishing content:** Navigate to `/admin/content`, create a draft or select an existing item, and click **Publish**. To remove an item from public view immediately, click **Withdraw** (public URLs will return `404` and `sitemap.xml` will exclude it).
2. **Homepage lead fallback:** If the selected lead article is withdrawn, the homepage automatically falls back to the newest published item (or the participation invitation if none exist).
3. **Consent withdrawal:** Navigate to `/admin/people` and click **Withdraw consent**. The person's public profile and portrait are hidden from all public pages and APIs immediately.
4. **Contributor intake:** Review submissions at `/admin/contributors` and record **Accept**, **Revisions**, or **Decline**.

### For Volunteer Coordinators
1. **Opening/closing roles:** At `/admin/volunteers`, toggle **Close role** to immediately block new public applications server-side while retaining existing applicant records.
2. **First-task activation:** After inducting an accepted volunteer, click **Mark 1st task done** only when the first scoped task is completed. The activation rate metric updates only upon first-task completion.

---

## 3. Form Reliability & Email Retry Workflow

- All public forms (`ContributorSubmission`, `VolunteerApplication`, `PartnerEnquiry`) persist the database record inside `transaction.atomic()` **before** attempting email delivery.
- If the email provider fails, the submission remains safely stored with a `NotificationRecord` marked `failed`.
- Administrators can view failed notifications at `/admin/settings` and click **Retry** once SMTP/email credentials are restored.

---

## 4. PostgreSQL Backup, Staging Restore & Rollback

### Daily Backup
```bash
pg_dump "$DATABASE_URL" --format=custom --file="frontquil_backup_$(date +%Y%m%d).dump"
```

### Restore to Staging
```bash
pg_restore --clean --if-exists --no-owner --dbname="$STAGING_DATABASE_URL" frontquil_backup_YYYYMMDD.dump
```

### Release Rollback
1. Re-deploy the previous tagged release image/commit for `frontend/` and `backend/`.
2. If a schema migration must be reverted, run `uv run python manage.py migrate <app_label> <previous_migration_name>` before restarting the previous backend version.
3. Verify `/api/v1/editorial/homepage/` and `/admin/login` return HTTP `200`.

---

## 5. Third-Party Services (ASCEND-Owned)
- **Hosting / Compute:** Managed container or VPS hosting for Next.js + Django
- **Database:** Managed PostgreSQL 16
- **Email Provider:** Transactional SMTP / API (e.g., Resend, Postmark, or SES)
- **Domain & TLS:** `FrontQuil.com` DNS + HTTPS certificates
