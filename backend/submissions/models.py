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
