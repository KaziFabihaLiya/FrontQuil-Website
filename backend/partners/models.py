import uuid
from django.conf import settings
from django.db import models


class PartnerServiceType(models.TextChoices):
    SPONSORED_ARTICLES = "sponsored_articles", "Sponsored articles"
    ORGANISATION_PROFILES = "organisation_profiles", "Organisation profiles"
    CONTENT_PRODUCTION = "content_production", "Content production"


class PartnerEnquiryStatus(models.TextChoices):
    NEW = "new", "New"
    QUALIFIED_DISCUSSION = "qualified_discussion", "Qualified discussion"
    QUOTED = "quoted", "Quoted"
    PAID_ENGAGEMENT = "paid_engagement", "Paid engagement"
    CLOSED = "closed", "Closed"


class PartnerEnquiry(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    idempotency_key = models.CharField(max_length=128, unique=True, null=True, blank=True)
    reference_number = models.CharField(max_length=32, unique=True, db_index=True)

    organisation = models.CharField(max_length=200)
    contact_email = models.EmailField()
    service_of_interest = models.CharField(max_length=32, choices=PartnerServiceType.choices)
    audience = models.CharField(max_length=255)
    objective = models.TextField()
    website_details = models.TextField(blank=True, default="")

    assigned_owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="partner_enquiries",
    )
    status = models.CharField(
        max_length=32,
        choices=PartnerEnquiryStatus.choices,
        default=PartnerEnquiryStatus.NEW,
        db_index=True,
    )
    qualified_discussion_notes = models.TextField(blank=True, default="")
    quote_notes = models.TextField(blank=True, default="")
    paid_engagement_notes = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
