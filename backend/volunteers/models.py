import uuid
from django.conf import settings
from django.db import models


class VolunteerRole(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=210, unique=True)
    short_description = models.TextField()
    duties = models.TextField()
    expected_output = models.TextField()
    required_skills = models.TextField()
    hours_per_week = models.CharField(max_length=64)
    duration = models.CharField(max_length=64)
    work_mode = models.CharField(max_length=64, default="Remote")
    location = models.CharField(max_length=128, blank=True, default="")
    supervisor_label = models.CharField(max_length=128, default="Editorial & Operations Team")
    payment_status = models.CharField(max_length=64, default="Unpaid / Voluntary")
    deadline = models.DateField(null=True, blank=True)
    is_open = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]


class VolunteerApplicationStatus(models.TextChoices):
    APPLIED = "applied", "Applied"
    CONTACTED = "contacted", "Contacted"
    ACCEPTED = "accepted", "Accepted"
    INDUCTED = "inducted", "Inducted"
    FIRST_TASK_COMPLETED = "first_task_completed", "First task completed"
    ACTIVE = "active", "Active"
    CLOSED = "closed", "Closed"
    DECLINED = "declined", "Declined"
    WITHDRAWN = "withdrawn", "Withdrawn"


class VolunteerApplication(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    role = models.ForeignKey(VolunteerRole, on_delete=models.PROTECT, related_name="applications")
    idempotency_key = models.CharField(max_length=128, unique=True, null=True, blank=True)
    reference_number = models.CharField(max_length=32, unique=True, db_index=True)

    name = models.CharField(max_length=150)
    private_email = models.EmailField()
    skills_example = models.TextField()
    availability = models.CharField(max_length=255)
    reason = models.TextField()
    portfolio_link = models.URLField(blank=True, default="")
    future_contact_consent = models.BooleanField(default=False)

    status = models.CharField(
        max_length=24,
        choices=VolunteerApplicationStatus.choices,
        default=VolunteerApplicationStatus.APPLIED,
        db_index=True,
    )
    supervisor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="supervised_volunteers",
    )
    first_task_completed_at = models.DateTimeField(null=True, blank=True)
    decision_notes = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]


class VolunteerTask(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey(VolunteerApplication, on_delete=models.CASCADE, related_name="tasks")
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")
    due_date = models.DateField(null=True, blank=True)
    is_first_task = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    feedback = models.TextField(blank=True, default="")
    recognition = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
