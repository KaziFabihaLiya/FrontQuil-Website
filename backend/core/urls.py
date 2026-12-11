from django.urls import include, path
from rest_framework.routers import DefaultRouter
from core.views import (
    AdminAnalyticsSummaryView,
    AdminAuditLogViewSet,
    AdminDashboardView,
    AdminMediaUploadView,
    AdminNotificationViewSet,
    AdminSettingsView,
    AnalyticsTrackView,
    PublicMediaServeView,
    PublicSettingsView,
)

router = DefaultRouter()
router.register("admin/notifications", AdminNotificationViewSet, basename="admin-notifications")
router.register("admin/audit-logs", AdminAuditLogViewSet, basename="admin-audit-logs")

urlpatterns = [
    path("settings/", PublicSettingsView.as_view(), name="public-settings"),
    path("analytics/", AnalyticsTrackView.as_view(), name="analytics-track"),
    path("media/<uuid:pk>/", PublicMediaServeView.as_view(), name="public-media-serve"),
    path("admin/upload-image/", AdminMediaUploadView.as_view(), name="admin-media-upload"),
    path("admin/settings/", AdminSettingsView.as_view(), name="admin-settings"),
    path("admin/dashboard/", AdminDashboardView.as_view(), name="admin-dashboard"),
    path("admin/analytics-summary/", AdminAnalyticsSummaryView.as_view(), name="admin-analytics-summary"),
    path("", include(router.urls)),
]
