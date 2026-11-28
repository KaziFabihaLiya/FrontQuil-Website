from django.urls import include, path
from rest_framework.routers import DefaultRouter
from accounts.views import LoginView, LogoutView, MeView, StaffUserViewSet

router = DefaultRouter()
router.register("users", StaffUserViewSet, basename="staff-users")

urlpatterns = [
    path("login/", LoginView.as_view(), name="auth-login"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("me/", MeView.as_view(), name="auth-me"),
    path("", include(router.urls)),
]
