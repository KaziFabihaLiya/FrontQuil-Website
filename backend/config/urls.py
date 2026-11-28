from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/v1/auth/", include("accounts.urls")),
    path("api/v1/core/", include("core.urls")),
    path("api/v1/people/", include("people.urls")),
    path("api/v1/editorial/", include("editorial.urls")),
    path("api/v1/submissions/", include("submissions.urls")),
    path("api/v1/volunteers/", include("volunteers.urls")),
    path("api/v1/partners/", include("partners.urls")),
]
