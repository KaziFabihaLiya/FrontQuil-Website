from django.urls import include, path
from rest_framework.routers import DefaultRouter
from volunteers.views import (
    AdminVolunteerApplicationViewSet,
    AdminVolunteerRoleViewSet,
    PublicVolunteerApplyView,
    PublicVolunteerRoleDetailView,
    PublicVolunteerRoleListView,
)

router = DefaultRouter()
router.register("admin/roles", AdminVolunteerRoleViewSet, basename="admin-volunteer-roles")
router.register("admin/applications", AdminVolunteerApplicationViewSet, basename="admin-volunteer-applications")

urlpatterns = [
    path("roles/", PublicVolunteerRoleListView.as_view(), name="public-volunteer-roles"),
    path("roles/<slug:slug>/", PublicVolunteerRoleDetailView.as_view(), name="public-volunteer-role-detail"),
    path("apply/", PublicVolunteerApplyView.as_view(), name="public-volunteer-apply"),
    path("", include(router.urls)),
]
