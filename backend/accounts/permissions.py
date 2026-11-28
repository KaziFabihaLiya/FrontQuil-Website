from rest_framework.permissions import BasePermission, SAFE_METHODS
from accounts.models import StaffRole


class RolePermission(BasePermission):
    """Base RBAC permission checking server-side staff role."""

    allowed_roles: tuple[str, ...] = ()
    allow_read_for_roles: tuple[str, ...] = ()

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not user or not user.is_authenticated or not user.is_active:
            return False
        if user.is_superuser:
            return True
        if user.role in self.allowed_roles:
            return True
        if request.method in SAFE_METHODS and user.role in self.allow_read_for_roles:
            return True
        return False


class IsAnyStaff(RolePermission):
    allowed_roles = (
        StaffRole.ADMINISTRATOR,
        StaffRole.EDITOR,
        StaffRole.VOLUNTEER_COORDINATOR,
        StaffRole.PROJECT_MANAGER,
    )


class IsAdministrator(RolePermission):
    allowed_roles = (StaffRole.ADMINISTRATOR,)


class IsEditorOrAdmin(RolePermission):
    allowed_roles = (StaffRole.ADMINISTRATOR, StaffRole.EDITOR)
    allow_read_for_roles = (StaffRole.PROJECT_MANAGER,)


class IsVolunteerCoordinatorOrAdmin(RolePermission):
    allowed_roles = (StaffRole.ADMINISTRATOR, StaffRole.VOLUNTEER_COORDINATOR)
    allow_read_for_roles = (StaffRole.PROJECT_MANAGER,)


class IsCommercialStaffOrAdmin(RolePermission):
    allowed_roles = (StaffRole.ADMINISTRATOR, StaffRole.PROJECT_MANAGER)
