import uuid
from django.conf import settings
from django.db import models


def default_contributor_types():
    return [
        "Professional Contributors",
        "Educational Contributors",
        "Industry Experts",
        "Retired Professionals",
        "Entrepreneurial Contributors",
    ]


class SiteSettings(models.Model):
    """Configurable site-wide settings managed by Administrators in /admin."""

    site_description = models.TextField(
        default=(
            "FrontQuil is an independent editorial and participation platform published by "
            "ASCEND International Limited, covering work, business, skills, technology, and economy."
        )
    )
    about_description = models.TextField(
        blank=True,
        default=(
            "FrontQuil is an independent editorial and participation platform published by "
            "ASCEND International Limited, connecting students, practitioners, and organisations "
            "across work, business, skills, technology, and economy."
        ),
    )
    about_image_url = models.CharField(max_length=500, blank=True, default="/seed/lead-skills.svg")
    public_contact_email = models.EmailField(blank=True, default="")
    public_contact_address = models.TextField(blank=True, default="")
    public_contact_phone = models.CharField(max_length=64, blank=True, default="")
    corrections_email = models.EmailField(blank=True, default="")
    contributor_response_wording = models.CharField(
        max_length=255,
        default="Every submission receives an immediate reference number and is reviewed by our editorial team.",
    )
    facebook_url = models.URLField(
        blank=True,
        default="https://www.facebook.com/share/1Dio1hjhdz/",
    )
    instagram_url = models.URLField(
        blank=True,
        default="https://www.instagram.com/frontquil?xtok=MTdyd3RiczM0bDE2YQ==",
    )
    linkedin_url = models.URLField(
        blank=True,
        default="https://www.linkedin.com/company/taskatm24/",
    )
    # Optional modules — disabled by default unless explicitly approved by ASCEND
    enable_reactions = models.BooleanField(default=False)
    enable_comments = models.BooleanField(default=False)
    enable_membership = models.BooleanField(default=False)
    contributor_types = models.JSONField(default=default_contributor_types, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Site settings"

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class NotificationStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    SENT = "sent", "Sent"
    FAILED = "failed", "Failed"


class NotificationRecord(models.Model):
    """Email delivery log supporting safe failure retention and staff retry."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    recipient_email = models.EmailField()
    subject = models.CharField(max_length=255)
    body = models.TextField()
    template_key = models.CharField(max_length=64, db_index=True)
    status = models.CharField(
        max_length=16,
        choices=NotificationStatus.choices,
        default=NotificationStatus.PENDING,
        db_index=True,
    )
    error_message = models.TextField(blank=True, default="")
    retry_count = models.PositiveIntegerField(default=0)
    related_model = models.CharField(max_length=64, blank=True, default="")
    related_id = models.CharField(max_length=64, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    sent_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]


class AuditLog(models.Model):
    """Immutable audit trail for significant editorial, consent, and admin actions."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
    )
    action = models.CharField(max_length=128, db_index=True)
    target_model = models.CharField(max_length=64, db_index=True)
    target_id = models.CharField(max_length=64, db_index=True)
    summary = models.TextField()
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]


class UploadedMedia(models.Model):
    """Stores compressed editorial & About Us images persistently in PostgreSQL."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    filename = models.CharField(max_length=255, blank=True, default="")
    content_type = models.CharField(max_length=64, default="image/jpeg")
    data = models.BinaryField()
    created_at = models.DateTimeField(auto_now_add=True)


class AnalyticsEvent(models.Model):
    """Strictly non-personal operational analytics and campaign attribution."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event_type = models.CharField(max_length=64, db_index=True)
    path = models.CharField(max_length=255)
    article_slug = models.CharField(max_length=255, blank=True, default="", db_index=True)
    utm_source = models.CharField(max_length=128, blank=True, default="")
    utm_medium = models.CharField(max_length=128, blank=True, default="")
    utm_campaign = models.CharField(max_length=128, blank=True, default="")
    is_staff_traffic = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]


class UploadedMedia(models.Model):
    """Stores compressed editorial & About Us images persistently in PostgreSQL."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    filename = models.CharField(max_length=255, blank=True, default="")
    content_type = models.CharField(max_length=64, default="image/jpeg")
    data = models.BinaryField()
    created_at = models.DateTimeField(auto_now_add=True)
