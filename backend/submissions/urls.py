from django.urls import include, path
from rest_framework.routers import DefaultRouter
from submissions.views import AdminSubmissionViewSet, PublicSubmissionCreateView

router = DefaultRouter()
router.register("admin", AdminSubmissionViewSet, basename="admin-submissions")

urlpatterns = [
    path("", PublicSubmissionCreateView.as_view(), name="public-submission-create"),
    path("", include(router.urls)),
]
