from django.urls import include, path
from rest_framework.routers import DefaultRouter
from people.views import AdminPersonViewSet, PublicPeopleListView

router = DefaultRouter()
router.register("admin", AdminPersonViewSet, basename="admin-people")

urlpatterns = [
    path("", PublicPeopleListView.as_view(), name="public-people-list"),
    path("", include(router.urls)),
]
