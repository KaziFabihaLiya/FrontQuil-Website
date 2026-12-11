from django.urls import include, path
from rest_framework.routers import DefaultRouter
from submissions.views import AdminSubmissionViewSet, PublicSubmissionCreateView
from submissions.program_views import (
    AdminContributorProgramViewSet,
    PublicContributorProgramApplyView,
)

router = DefaultRouter()
router.register("admin/program-applications", AdminContributorProgramViewSet, basename="admin-contributor-program-apps")
router.register("admin", AdminSubmissionViewSet, basename="admin-submissions")

urlpatterns = [
    path("", PublicSubmissionCreateView.as_view(), name="public-submission-create"),
    path("program/apply/", PublicContributorProgramApplyView.as_view(), name="public-contributor-program-apply"),
    path("", include(router.urls)),
]
