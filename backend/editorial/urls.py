from django.urls import include, path
from rest_framework.routers import DefaultRouter
from editorial.views import (
    AdminArticleViewSet,
    HomepageView,
    PublicArticleDetailView,
    PublicArticleListView,
)

router = DefaultRouter()
router.register("admin/articles", AdminArticleViewSet, basename="admin-articles")

urlpatterns = [
    path("homepage/", HomepageView.as_view(), name="editorial-homepage"),
    path("articles/", PublicArticleListView.as_view(), name="public-article-list"),
    path("articles/<slug:slug>/", PublicArticleDetailView.as_view(), name="public-article-detail"),
    path("", include(router.urls)),
]
