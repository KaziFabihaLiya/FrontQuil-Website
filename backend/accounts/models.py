from django.contrib.auth.models import AbstractUser
from django.db import models


class StaffRole(models.TextChoices):
    ADMINISTRATOR = "administrator", "Administrator"
    EDITOR = "editor", "Editor"
    VOLUNTEER_COORDINATOR = "volunteer_coordinator", "Volunteer Coordinator"
    PROJECT_MANAGER = "project_manager", "Project Manager"


class User(AbstractUser):
    """Staff user with strict server-side role assignment."""

    role = models.CharField(
        max_length=32,
        choices=StaffRole.choices,
        default=StaffRole.PROJECT_MANAGER,
        db_index=True,
    )

    def has_staff_role(self, *roles: str) -> bool:
        if not self.is_active:
            return False
        if self.is_superuser:
            return True
        return self.role in roles
