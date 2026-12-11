from django.urls import include, path
from rest_framework.routers import DefaultRouter
from volunteers.views import (
    AdminVolunteerApplicationViewSet,
    AdminVolunteerRoleViewSet,
    PublicVolunteerApplyView,
    PublicVolunteerRoleDetailView,
    PublicVolunteerRoleListView,
)
from volunteers.program_views import (
    AdminProgramBatchViewSet,
    AdminVolunteerProgramViewSet,
    PublicVolunteerProgramApplyView,
)

router = DefaultRouter()
router.register("admin/roles", AdminVolunteerRoleViewSet, basename="admin-volunteer-roles")
router.register("admin/applications", AdminVolunteerApplicationViewSet, basename="admin-volunteer-applications")
router.register("admin/program-applications", AdminVolunteerProgramViewSet, basename="admin-volunteer-program-apps")
router.register("admin/batches", AdminProgramBatchViewSet, basename="admin-program-batches")

urlpatterns = [
    path("roles/", PublicVolunteerRoleListView.as_view(), name="public-volunteer-roles"),
    path("roles/<slug:slug>/", PublicVolunteerRoleDetailView.as_view(), name="public-volunteer-role-detail"),
    path("apply/", PublicVolunteerApplyView.as_view(), name="public-volunteer-apply"),
    path("program/apply/", PublicVolunteerProgramApplyView.as_view(), name="public-volunteer-program-apply"),
    path("", include(router.urls)),
]
