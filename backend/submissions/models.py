import uuid
from django.conf import settings
from django.db import models
from editorial.models import Article, ContentLanguage


class SubmissionStatus(models.TextChoices):
    AWAITING_REVIEW = "awaiting_review", "Awaiting Review"
    REVISIONS_REQUESTED = "revisions_requested", "Revisions Requested"
    ACCEPTED = "accepted", "Accepted"
    DECLINED = "declined", "Declined"
    WITHDRAWN = "withdrawn", "Withdrawn"
    PUBLISHED = "published", "Published"


class ContributionType(models.TextChoices):
    INSIGHT_PITCH = "insight_pitch", "Insight / Article Pitch"
    INSIGHT_DRAFT = "insight_draft", "Insight / Full Draft"
    PERSONAL_STORY = "personal_story", "Personal Story"
    ORGANISATION_JOURNEY = "organisation_journey", "Organisation Journey"


class ContributorSubmission(models.Model):
    """Visitor pitch or draft submitted without login."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    idempotency_key = models.CharField(max_length=128, unique=True, null=True, blank=True)
    reference_number = models.CharField(max_length=32, unique=True, db_index=True)

    name = models.CharField(max_length=150)
    private_email = models.EmailField()
    contribution_type = models.CharField(max_length=32, choices=ContributionType.choices, db_index=True)
    language = models.CharField(max_length=8, choices=ContentLanguage.choices, default=ContentLanguage.ENGLISH)
    proposed_title = models.CharField(max_length=255)
    pitch_or_draft = models.TextField()

    bio = models.TextField(blank=True, default="")
    professional_link = models.URLField(blank=True, default="")
    sources = models.TextField(blank=True, default="")

    rights_confirmed = models.BooleanField(default=False)
    organisation_authority_confirmed = models.BooleanField(default=False)

    status = models.CharField(
        max_length=24,
        choices=SubmissionStatus.choices,
        default=SubmissionStatus.AWAITING_REVIEW,
        db_index=True,
    )
    assigned_owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_submissions",
    )
    next_action = models.CharField(max_length=255, blank=True, default="")
    due_date = models.DateField(null=True, blank=True)
    linked_article = models.ForeignKey(
        Article,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="source_submissions",
    )

    # Non-personal campaign attribution
    utm_source = models.CharField(max_length=128, blank=True, default="")
    utm_medium = models.CharField(max_length=128, blank=True, default="")
    utm_campaign = models.CharField(max_length=128, blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]


class ContributorDecision(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    submission = models.ForeignKey(ContributorSubmission, on_delete=models.CASCADE, related_name="decisions")
    decision = models.CharField(max_length=24, choices=SubmissionStatus.choices)
    reason = models.TextField(blank=True, default="")
    decided_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


# --- Contributor Program Registration Models (Part B) ---

EXPERTISE_AREA_OPTIONS = [
    "Information Technology",
    "Business and Entrepreneurship",
    "Engineering",
    "Education and Research",
    "Marketing and Communication",
    "Finance and Accounting",
    "Human Resources",
    "Media and Journalism",
    "Career Development",
    "Other",
]

CONTRIBUTION_PREFERENCE_OPTIONS = [
    "Online Knowledge-Sharing Sessions",
    "Career Guidance",
    "Student Mentorship",
    "CV and Interview Guidance",
    "Professional Experience Sharing",
    "Educational Articles and Videos",
    "Industry Insights",
    "Other",
]

AVAILABILITY_FREQUENCY_CHOICES = [
    ("Once a month", "Once a month"),
    ("Twice a month", "Twice a month"),
    ("Once a week", "Once a week"),
    ("Occasionally, depending on availability", "Occasionally, depending on availability"),
]

SESSION_FORMAT_CHOICES = [
    ("Online", "Online"),
    ("Offline", "Offline"),
    ("Both", "Both"),
]

MENTORING_INTEREST_CHOICES = [
    ("Yes", "Yes"),
    ("No", "No"),
    ("Maybe", "Maybe"),
]

CONTRIBUTOR_CATEGORY_CHOICES = [
    ("", "Unassigned"),
    ("Professional Contributors", "Professional Contributors"),
    ("Educational Contributors", "Educational Contributors"),
    ("Industry Experts", "Industry Experts"),
    ("Retired Professionals", "Retired Professionals"),
    ("Entrepreneurial Contributors", "Entrepreneurial Contributors"),
]


class ContributorProgramStatus(models.TextChoices):
    NEW = "new_awaiting_review", "New — Awaiting Review"
    UNDER_REVIEW = "under_review", "Under Review"
    SHORTLISTED = "shortlisted", "Shortlisted"
    INTERVIEW_INVITED = "interview_invited", "Discussion/Interview Invited"
    ACCEPTED = "accepted", "Accepted"
    DECLINED = "declined", "Declined"
    WITHDRAWN = "withdrawn", "Withdrawn"


class ContributorProgramApplication(models.Model):
    """Exact 6-step, 19-question FrontQuil Contributor Registration application."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    idempotency_key = models.CharField(max_length=128, unique=True, null=True, blank=True)
    reference_number = models.CharField(max_length=32, unique=True, db_index=True)
    status = models.CharField(
        max_length=32,
        choices=ContributorProgramStatus.choices,
        default=ContributorProgramStatus.NEW,
        db_index=True,
    )

    # Step 1 — Personal Information
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    contact_number = models.CharField(max_length=40)
    current_location = models.CharField(max_length=150)
    age = models.PositiveSmallIntegerField(null=True, blank=True)

    # Step 2 — Professional Background
    professional_position = models.CharField(max_length=200)
    organization_name = models.CharField(max_length=200, blank=True, default="")
    educational_background = models.TextField()
    years_of_experience = models.PositiveSmallIntegerField()
    linkedin_url = models.URLField()
    portfolio_url = models.URLField(blank=True, default="")

    # Step 3 — Areas of Expertise
    expertise_areas = models.JSONField(default=list)
    expertise_other_detail = models.CharField(max_length=255, blank=True, default="")
    experience_summary = models.TextField()

    # Step 4 — Contribution Preferences
    contribution_preferences = models.JSONField(default=list)
    contribution_other_detail = models.CharField(max_length=255, blank=True, default="")
    availability_frequency = models.CharField(max_length=64, choices=AVAILABILITY_FREQUENCY_CHOICES)
    preferred_session_format = models.CharField(max_length=16, choices=SESSION_FORMAT_CHOICES)
    mentoring_interest = models.CharField(max_length=16, choices=MENTORING_INTEREST_CHOICES)

    # Step 5 — Motivation
    why_contribute = models.TextField()
    knowledge_to_share = models.TextField()
    additional_suggestions = models.TextField(blank=True, default="")

    # Step 6 — Declaration
    decl_voluntary_unpaid = models.BooleanField(default=False)

    # Staff Program Management
    contributor_category = models.CharField(
        max_length=64,
        choices=CONTRIBUTOR_CATEGORY_CHOICES,
        blank=True,
        default="",
    )
    assigned_reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_contributor_program_apps",
    )
    discussion_status = models.CharField(max_length=64, blank=True, default="")
    approval_status = models.CharField(max_length=64, blank=True, default="")
    next_action = models.CharField(max_length=255, blank=True, default="")
    due_date = models.DateField(null=True, blank=True)
    decision_reason = models.TextField(blank=True, default="")
    engagement_history = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]


class ContributorProgramNote(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey(
        ContributorProgramApplication,
        on_delete=models.CASCADE,
        related_name="internal_notes",
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    note = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class ContributorProgramStatusHistory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey(
        ContributorProgramApplication,
        on_delete=models.CASCADE,
        related_name="status_history",
    )
    from_status = models.CharField(max_length=32, blank=True, default="")
    to_status = models.CharField(max_length=32)
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    reason = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
