from django.urls import include, path
from rest_framework.routers import DefaultRouter
from partners.views import AdminPartnerEnquiryViewSet, PublicPartnerEnquiryCreateView

router = DefaultRouter()
router.register("admin", AdminPartnerEnquiryViewSet, basename="admin-partners")

urlpatterns = [
    path("", PublicPartnerEnquiryCreateView.as_view(), name="public-partner-create"),
    path("", include(router.urls)),
]
