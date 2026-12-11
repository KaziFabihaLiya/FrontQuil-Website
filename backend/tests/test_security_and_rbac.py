import os
import pytest
from django.utils import timezone
from rest_framework.test import APIClient
from accounts.models import StaffRole, User
from editorial.models import Article, ArticleStatus, EditorialSection
from people.models import PersonProfile, PersonRoleType
from volunteers.models import VolunteerApplication, VolunteerApplicationStatus, VolunteerRole

os.environ.setdefault("USE_SQLITE_FOR_TESTS", "true")


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def staff_users(db):
    users = {}
    for role in StaffRole.values:
        u = User.objects.create_user(username=f"user_{role}", password="StrongPassword!123", role=role)
        users[role] = u
    return users


@pytest.mark.django_db
def test_rbac_protects_admin_routes_from_anon_and_wrong_roles(api_client, staff_users):
    # Unauthenticated user blocked from all admin endpoints
    for url in [
        "/api/v1/auth/users/",
        "/api/v1/core/admin/settings/",
        "/api/v1/core/admin/dashboard/",
        "/api/v1/editorial/admin/articles/",
        "/api/v1/volunteers/admin/roles/",
        "/api/v1/partners/admin/",
    ]:
        res = api_client.get(url)
        assert res.status_code in (401, 403), f"Expected 401/403 for anon on {url}, got {res.status_code}"

    # Editor can manage articles, but CANNOT manage users, site settings, or volunteer roles
    api_client.force_authenticate(user=staff_users[StaffRole.EDITOR])
    assert api_client.get("/api/v1/editorial/admin/articles/").status_code == 200
    assert api_client.get("/api/v1/auth/users/").status_code == 403
    assert api_client.get("/api/v1/core/admin/settings/").status_code == 403
    assert api_client.post("/api/v1/volunteers/admin/roles/", {}).status_code == 403

    # Volunteer Coordinator can manage volunteer roles, but CANNOT create articles or partner enquiries
    api_client.force_authenticate(user=staff_users[StaffRole.VOLUNTEER_COORDINATOR])
    assert api_client.get("/api/v1/volunteers/admin/roles/").status_code == 200
    assert api_client.post("/api/v1/editorial/admin/articles/", {}).status_code == 403
    assert api_client.get("/api/v1/partners/admin/").status_code == 403

    # Project Manager has read-only access on editorial/volunteers and manage access on partners
    api_client.force_authenticate(user=staff_users[StaffRole.PROJECT_MANAGER])
    assert api_client.get("/api/v1/editorial/admin/articles/").status_code == 200
    assert api_client.post("/api/v1/editorial/admin/articles/", {}).status_code == 403
    assert api_client.get("/api/v1/partners/admin/").status_code == 200


@pytest.mark.django_db
def test_public_apis_never_expose_drafts_withdrawn_or_private_data(api_client):
    consented = PersonProfile.objects.create(
        display_name="Public Author",
        slug="public-author",
        private_email="secret-author@example.com",
        role_type=PersonRoleType.AUTHOR,
        public_consent_granted=True,
        consent_timestamp=timezone.now(),
    )
    unconsented = PersonProfile.objects.create(
        display_name="Hidden Person",
        slug="hidden-person",
        private_email="hidden@example.com",
        role_type=PersonRoleType.VOLUNTEER,
        public_consent_granted=False,
    )

    pub = Article.objects.create(
        slug="published-insight",
        section=EditorialSection.INSIGHTS,
        title="Published Insight",
        summary="Public summary",
        body_html="<p>Body</p><script>alert(1)</script>",
        author=consented,
        status=ArticleStatus.PUBLISHED,
        published_at=timezone.now(),
        rights_evidence="PRIVATE LICENSE PDF #123",
    )
    Article.objects.create(
        slug="draft-insight",
        section=EditorialSection.INSIGHTS,
        title="Draft Insight",
        summary="Draft",
        body_html="<p>Draft</p>",
        status=ArticleStatus.DRAFT,
    )
    Article.objects.create(
        slug="withdrawn-insight",
        section=EditorialSection.INSIGHTS,
        title="Withdrawn Insight",
        summary="Withdrawn",
        body_html="<p>Withdrawn</p>",
        status=ArticleStatus.WITHDRAWN,
    )

    # Public list returns only published article & sanitises script tags
    res = api_client.get("/api/v1/editorial/articles/")
    assert res.status_code == 200
    slugs = [item["slug"] for item in res.data["results"]]
    assert slugs == ["published-insight"]

    detail = api_client.get(f"/api/v1/editorial/articles/{pub.slug}/")
    assert detail.status_code == 200
    assert "<script>" not in detail.data["body_html"]
    assert "rights_evidence" not in detail.data
    assert "secret-author@example.com" not in str(detail.data)

    # Draft & withdrawn return 404 publicly
    assert api_client.get("/api/v1/editorial/articles/draft-insight/").status_code == 404
    assert api_client.get("/api/v1/editorial/articles/withdrawn-insight/").status_code == 404

    # Consent withdrawal removes person from public API immediately
    people_res = api_client.get("/api/v1/people/")
    assert [p["slug"] for p in people_res.data["results"]] == ["public-author"]
    assert "secret-author@example.com" not in str(people_res.data)
    assert unconsented.slug not in str(people_res.data)

    consented.withdraw_consent()
    people_after = api_client.get("/api/v1/people/")
    assert people_after.data["results"] == []


@pytest.mark.django_db
def test_contributor_submission_idempotency_and_email_failure_resilience(api_client, monkeypatch):
    # Simulate email provider throwing an exception
    def broken_send_mail(*args, **kwargs):
        raise RuntimeError("SMTP unavailable")

    monkeypatch.setattr("core.services.send_mail", broken_send_mail)

    payload = {
        "idempotency_key": "idem-con-123",
        "name": "Amina Rahman",
        "private_email": "amina@example.com",
        "contribution_type": "organisation_journey",
        "language": "en",
        "proposed_title": "Building a rural skills hub",
        "pitch_or_draft": "Full draft text...",
        "rights_confirmed": True,
        "organisation_authority_confirmed": False,
    }
    # Missing organisation authority must fail validation
    bad = api_client.post("/api/v1/submissions/", payload, format="json")
    assert bad.status_code == 400

    # Valid submission saves even when email fails
    payload["organisation_authority_confirmed"] = True
    res1 = api_client.post("/api/v1/submissions/", payload, format="json")
    assert res1.status_code == 201
    assert res1.data["notification_status"] == "failed"
    ref = res1.data["reference_number"]

    # Double-click with same idempotency_key returns same reference without duplicate
    res2 = api_client.post("/api/v1/submissions/", payload, format="json")
    assert res2.status_code == 200
    assert res2.data["reference_number"] == ref


@pytest.mark.django_db
def test_volunteer_closed_role_rejected_and_activation_metric(api_client, staff_users):
    open_role = VolunteerRole.objects.create(
        title="Open Role",
        slug="open-role",
        short_description="Desc",
        duties="Duties",
        expected_output="Output",
        required_skills="Skills",
        hours_per_week="4h",
        duration="3m",
        is_open=True,
    )
    closed_role = VolunteerRole.objects.create(
        title="Closed Role",
        slug="closed-role",
        short_description="Desc",
        duties="Duties",
        expected_output="Output",
        required_skills="Skills",
        hours_per_week="4h",
        duration="3m",
        is_open=False,
    )

    # Closed role rejected server-side
    closed_res = api_client.post(
        "/api/v1/volunteers/apply/",
        {
            "role_id": str(closed_role.id),
            "name": "Test Applicant",
            "private_email": "app@example.com",
            "skills_example": "Writing",
            "availability": "Weekends",
            "reason": "Want to help",
        },
        format="json",
    )
    assert closed_res.status_code == 400

    # Open role succeeds
    open_res = api_client.post(
        "/api/v1/volunteers/apply/",
        {
            "role_id": str(open_role.id),
            "name": "Test Applicant",
            "private_email": "app@example.com",
            "skills_example": "Writing",
            "availability": "Weekends",
            "reason": "Want to help",
        },
        format="json",
    )
    assert open_res.status_code == 201

    app = VolunteerApplication.objects.first()
    app.status = VolunteerApplicationStatus.ACCEPTED
    app.save()

    api_client.force_authenticate(user=staff_users[StaffRole.VOLUNTEER_COORDINATOR])
    metrics_before = api_client.get("/api/v1/volunteers/admin/applications/activation_metrics/")
    assert metrics_before.data["accepted_volunteers"] == 1
    assert metrics_before.data["first_task_completed_volunteers"] == 0

    api_client.post(f"/api/v1/volunteers/admin/applications/{app.id}/complete_first_task/")
    metrics_after = api_client.get("/api/v1/volunteers/admin/applications/activation_metrics/")
    assert metrics_after.data["first_task_completed_volunteers"] == 1
    assert metrics_after.data["activation_rate"] == 1.0


@pytest.mark.django_db
def test_volunteer_program_23q_under18_and_admin_rbac(api_client, staff_users):
    payload = {
        "idempotency_key": "idem-vpr-1",
        "full_name": "Nadia Islam",
        "email": "nadia@example.com",
        "whatsapp_number": "+8801700000000",
        "current_location": "Dhaka",
        "age": 16,
        "gender": "Prefer not to say",
        "educational_level": "College",
        "institution_name": "Dhaka College",
        "department_class_year": "HSC 1st Year",
        "current_study_status": "Enrolled full-time",
        "preferred_team": "Content Research Team",
        "previous_experience": "Currently Learning",
        "current_skills": "Writing and reading",
        "skills_to_develop": "Research and teamwork",
        "motivation": "Want to learn and contribute",
        "weekly_hours": "4–5 hours",
        "comfortable_online_teamwork": "Yes",
        "willing_weekly_sessions": "Yes",
        "expected_learnings": "Communication and research",
        "decl_unpaid": True,
        "decl_guidelines": True,
        "decl_three_months": True,
        "decl_active_participation": True,
        "under_18_guardian_confirmed": False,
    }
    # Under-18 without guardian confirmation must fail
    bad = api_client.post("/api/v1/volunteers/program/apply/", payload, format="json")
    assert bad.status_code == 400

    # Valid under-18 submission succeeds and flags requires_guardian_followup
    payload["under_18_guardian_confirmed"] = True
    ok = api_client.post("/api/v1/volunteers/program/apply/", payload, format="json")
    assert ok.status_code == 201
    assert ok.data["requires_guardian_followup"] is True
    ref = ok.data["reference_number"]

    # Idempotency prevents duplicate
    dup = api_client.post("/api/v1/volunteers/program/apply/", payload, format="json")
    assert dup.status_code == 200
    assert dup.data["reference_number"] == ref

    # Public & Editor cannot access volunteer program admin queue
    assert api_client.get("/api/v1/volunteers/admin/program-applications/").status_code in (401, 403)
    api_client.force_authenticate(user=staff_users[StaffRole.EDITOR])
    assert api_client.get("/api/v1/volunteers/admin/program-applications/").status_code == 403

    # Volunteer Coordinator can review, change status, and mark session attendance
    api_client.force_authenticate(user=staff_users[StaffRole.VOLUNTEER_COORDINATOR])
    list_res = api_client.get("/api/v1/volunteers/admin/program-applications/")
    assert list_res.status_code == 200
    app_id = list_res.data["results"][0]["id"]
    st_res = api_client.post(
        f"/api/v1/volunteers/admin/program-applications/{app_id}/change_status/",
        {"status": "shortlisted", "reason": "Strong motivation"},
        format="json",
    )
    assert st_res.status_code == 200
    assert st_res.data["status"] == "shortlisted"

    # CSV export allowed for Volunteer Coordinator, blocked for Editor
    csv_ok = api_client.get("/api/v1/volunteers/admin/program-applications/export_csv/")
    assert csv_ok.status_code == 200
    assert "text/csv" in csv_ok["Content-Type"]
    assert "no-store" in csv_ok["Cache-Control"]
    csv_text = csv_ok.content.decode("utf-8")
    assert csv_text.startswith("\ufeff")
    assert "Nadia Islam" in csv_text
    assert "'+8801700000000" in csv_text  # OWASP CSV formula injection safeguard

    api_client.force_authenticate(user=staff_users[StaffRole.EDITOR])
    assert api_client.get("/api/v1/volunteers/admin/program-applications/export_csv/").status_code == 403


@pytest.mark.django_db
def test_contributor_program_19q_conditional_other_and_admin_rbac(api_client, staff_users):
    payload = {
        "idempotency_key": "idem-cpr-1",
        "full_name": "Tariq Mahmud",
        "email": "tariq@example.com",
        "contact_number": "+8801800000000",
        "current_location": "Chattogram",
        "professional_position": "Senior Software Engineer",
        "organization_name": "TechCorp",
        "educational_background": "BSc in CSE",
        "years_of_experience": 7,
        "linkedin_url": "https://linkedin.com/in/tariq",
        "expertise_areas": ["Information Technology", "Other"],
        "expertise_other_detail": "",
        "experience_summary": "7 years in distributed systems",
        "contribution_preferences": ["Career Guidance", "Other"],
        "contribution_other_detail": "",
        "availability_frequency": "Once a month",
        "preferred_session_format": "Online",
        "mentoring_interest": "Yes",
        "why_contribute": "Give back to students",
        "knowledge_to_share": "Software engineering career paths",
        "decl_voluntary_unpaid": True,
    }
    # Missing Other detail must fail
    bad = api_client.post("/api/v1/submissions/program/apply/", payload, format="json")
    assert bad.status_code == 400

    payload["expertise_other_detail"] = "Cloud Architecture"
    payload["contribution_other_detail"] = "Mock Technical Interviews"
    ok = api_client.post("/api/v1/submissions/program/apply/", payload, format="json")
    assert ok.status_code == 201
    ref = ok.data["reference_number"]

    # Idempotency prevents duplicate
    dup = api_client.post("/api/v1/submissions/program/apply/", payload, format="json")
    assert dup.status_code == 200
    assert dup.data["reference_number"] == ref

    # Volunteer Coordinator cannot access contributor program admin queue
    api_client.force_authenticate(user=staff_users[StaffRole.VOLUNTEER_COORDINATOR])
    assert api_client.get("/api/v1/submissions/admin/program-applications/").status_code == 403

    # Editor can review & update status
    api_client.force_authenticate(user=staff_users[StaffRole.EDITOR])
    list_res = api_client.get("/api/v1/submissions/admin/program-applications/")
    assert list_res.status_code == 200
    app_id = list_res.data["results"][0]["id"]
    st_res = api_client.post(
        f"/api/v1/submissions/admin/program-applications/{app_id}/change_status/",
        {"status": "accepted", "reason": "Approved mentor"},
        format="json",
    )
    assert st_res.status_code == 200
    assert st_res.data["status"] == "accepted"

    # CSV export allowed for Editor, blocked for Volunteer Coordinator
    csv_ok = api_client.get("/api/v1/submissions/admin/program-applications/export_csv/")
    assert csv_ok.status_code == 200
    assert "text/csv" in csv_ok["Content-Type"]
    assert "Tariq Mahmud" in csv_ok.content.decode("utf-8")

    api_client.force_authenticate(user=staff_users[StaffRole.VOLUNTEER_COORDINATOR])
    assert api_client.get("/api/v1/submissions/admin/program-applications/export_csv/").status_code == 403
