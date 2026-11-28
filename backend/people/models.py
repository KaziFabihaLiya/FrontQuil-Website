import uuid
from django.db import models
from django.utils import timezone


class PersonRoleType(models.TextChoices):
    AUTHOR = "author", "Author"
    VOLUNTEER = "volunteer", "Volunteer"
    CONTRIBUTOR = "contributor", "Contributor"


class PersonProfileQuerySet(models.QuerySet):
    def public_consented(self):
        return self.filter(
            public_consent_granted=True,
            consent_withdrawn_at__isnull=True,
        )


class PersonProfile(models.Model):
    """Separates private contact info from consented public profile details."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    display_name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=160, unique=True)
    private_email = models.EmailField(blank=True, default="")
    bio = models.TextField(blank=True, default="")
    avatar_url = models.URLField(blank=True, default="")
    role_type = models.CharField(
        max_length=24,
        choices=PersonRoleType.choices,
        default=PersonRoleType.CONTRIBUTOR,
        db_index=True,
    )
    role_label = models.CharField(max_length=100, blank=True, default="")
    public_consent_granted = models.BooleanField(default=False, db_index=True)
    consent_timestamp = models.DateTimeField(null=True, blank=True)
    consent_withdrawn_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = PersonProfileQuerySet.as_manager()

    def withdraw_consent(self):
        self.public_consent_granted = False
        self.consent_withdrawn_at = timezone.now()
        self.save(update_fields=["public_consent_granted", "consent_withdrawn_at", "updated_at"])

    def grant_consent(self):
        self.public_consent_granted = True
        self.consent_timestamp = timezone.now()
        self.consent_withdrawn_at = None
        self.save(update_fields=["public_consent_granted", "consent_timestamp", "consent_withdrawn_at", "updated_at"])

    def __str__(self) -> str:
        return self.display_name
