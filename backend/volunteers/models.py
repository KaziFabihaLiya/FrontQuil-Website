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


# --- Three-Month Volunteer Program Recruitment Models (Part A) ---

VOLUNTEER_TEAM_CHOICES = [
    ("Graphics Design Team", "Graphics Design Team"),
    ("Content Research Team", "Content Research Team"),
    ("Content Creation Team", "Content Creation Team"),
    ("Social Media Management Team", "Social Media Management Team"),
    ("Video and Creative Media Team", "Video and Creative Media Team"),
    ("Story Collection and Community Engagement Team", "Story Collection and Community Engagement Team"),
    ("Research and Development Team", "Research and Development Team"),
    ("Others", "Others"),
]

EDUCATION_LEVEL_CHOICES = [
    ("School", "School"),
    ("College", "College"),
    ("University", "University"),
    ("Other", "Other"),
]

EXPERIENCE_CHOICES = [
    ("Yes", "Yes"),
    ("No", "No"),
    ("Currently Learning", "Currently Learning"),
]

WEEKLY_HOURS_CHOICES = [
    ("2–3 hours", "2–3 hours"),
    ("4–5 hours", "4–5 hours"),
    ("6–8 hours", "6–8 hours"),
    ("More than 8 hours", "More than 8 hours"),
]

YES_NO_CHOICES = [
    ("Yes", "Yes"),
    ("No", "No"),
]

GENDER_CHOICES = [
    ("", "Not specified"),
    ("Female", "Female"),
    ("Male", "Male"),
    ("Non-binary / Other", "Non-binary / Other"),
    ("Prefer not to say", "Prefer not to say"),
]


class ProgramApplicationStatus(models.TextChoices):
    NEW = "new_awaiting_review", "New — Awaiting Review"
    UNDER_REVIEW = "under_review", "Under Review"
    SHORTLISTED = "shortlisted", "Shortlisted"
    INTERVIEW_INVITED = "interview_invited", "Discussion/Interview Invited"
    ACCEPTED = "accepted", "Accepted"
    DECLINED = "declined", "Declined"
    WITHDRAWN = "withdrawn", "Withdrawn"


class ProgramBatch(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=120, unique=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.name


class VolunteerProgramApplication(models.Model):
    """Exact 6-step, 23-question FrontQuil Three-Month Volunteer Program application."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    idempotency_key = models.CharField(max_length=128, unique=True, null=True, blank=True)
    reference_number = models.CharField(max_length=32, unique=True, db_index=True)
    status = models.CharField(
        max_length=32,
        choices=ProgramApplicationStatus.choices,
        default=ProgramApplicationStatus.NEW,
        db_index=True,
    )

    # Step 1 — Personal Information
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    whatsapp_number = models.CharField(max_length=40)
    current_location = models.CharField(max_length=150)
    age = models.PositiveSmallIntegerField()
    gender = models.CharField(max_length=32, choices=GENDER_CHOICES, blank=True, default="")

    # Step 2 — Educational Information
    educational_level = models.CharField(max_length=24, choices=EDUCATION_LEVEL_CHOICES)
    institution_name = models.CharField(max_length=200)
    department_class_year = models.CharField(max_length=150)
    current_study_status = models.CharField(max_length=200)

    # Step 3 — Team Preferences and Skills
    preferred_team = models.CharField(max_length=80, choices=VOLUNTEER_TEAM_CHOICES, db_index=True)
    preferred_team_other_detail = models.CharField(max_length=255, blank=True, default="")
    previous_experience = models.CharField(max_length=24, choices=EXPERIENCE_CHOICES)
    current_skills = models.TextField()
    skills_to_develop = models.TextField()

    # Step 4 — Motivation and Commitment
    motivation = models.TextField()
    weekly_hours = models.CharField(max_length=32, choices=WEEKLY_HOURS_CHOICES)
    comfortable_online_teamwork = models.CharField(max_length=8, choices=YES_NO_CHOICES)
    willing_weekly_sessions = models.CharField(max_length=8, choices=YES_NO_CHOICES)
    expected_learnings = models.TextField()

    # Step 5 — Additional Information
    facebook_url = models.URLField(blank=True, default="")
    linkedin_url = models.URLField(blank=True, default="")
    portfolio_url = models.URLField(blank=True, default="")
    additional_info = models.TextField(blank=True, default="")

    # Step 6 — Declaration and Agreement + Under-18 Safeguard
    decl_unpaid = models.BooleanField(default=False)
    decl_guidelines = models.BooleanField(default=False)
    decl_three_months = models.BooleanField(default=False)
    decl_active_participation = models.BooleanField(default=False)
    under_18_guardian_confirmed = models.BooleanField(default=False)
    requires_guardian_followup = models.BooleanField(default=False, db_index=True)

    # Staff Program Management
    assigned_reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_volunteer_program_apps",
    )
    assigned_team = models.CharField(max_length=80, choices=VOLUNTEER_TEAM_CHOICES, blank=True, default="")
    batch = models.ForeignKey(
        ProgramBatch,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="volunteer_applications",
    )
    orientation_completed = models.BooleanField(default=False)
    next_action = models.CharField(max_length=255, blank=True, default="")
    due_date = models.DateField(null=True, blank=True)
    decision_reason = models.TextField(blank=True, default="")
    weekly_task_progress = models.TextField(blank=True, default="")

    # Certificate eligibility checklist
    cert_10_sessions = models.BooleanField(default=False)
    cert_responsibilities = models.BooleanField(default=False)
    cert_communication = models.BooleanField(default=False)
    cert_three_months = models.BooleanField(default=False)
    cert_final_reflection = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]


class VolunteerSessionAttendance(models.Model):
    application = models.ForeignKey(
        VolunteerProgramApplication,
        on_delete=models.CASCADE,
        related_name="session_attendance",
    )
    session_number = models.PositiveSmallIntegerField()
    attended = models.BooleanField(default=False)
    notes = models.CharField(max_length=255, blank=True, default="")

    class Meta:
        unique_together = ("application", "session_number")
        ordering = ["session_number"]


class VolunteerProgramNote(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey(
        VolunteerProgramApplication,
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


class VolunteerProgramStatusHistory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey(
        VolunteerProgramApplication,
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
