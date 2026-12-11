from django.db.models import Count
from django.http import HttpResponse
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsAdministrator, IsAnyStaff, IsEditorOrAdmin
from core.models import AnalyticsEvent, AuditLog, NotificationRecord, NotificationStatus, SiteSettings, UploadedMedia
from core.services import attempt_send_notification, record_audit
from editorial.models import Article, ArticleStatus
from partners.models import PartnerEnquiry, PartnerEnquiryStatus
from submissions.models import (
    ContributorProgramApplication,
    ContributorProgramStatus,
    ContributorSubmission,
    SubmissionStatus,
)
from volunteers.models import (
    ProgramApplicationStatus,
    VolunteerApplication,
    VolunteerApplicationStatus,
    VolunteerProgramApplication,
    VolunteerRole,
)


class PublicSiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = (
            "site_description",
            "about_description",
            "about_image_url",
            "public_contact_email",
            "public_contact_address",
            "public_contact_phone",
            "corrections_email",
            "contributor_response_wording",
            "facebook_url",
            "instagram_url",
            "linkedin_url",
            "enable_reactions",
            "enable_comments",
            "enable_membership",
            "contributor_types",
        )


class AdminSiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = "__all__"


class NotificationRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationRecord
        fields = "__all__"


class AuditLogSerializer(serializers.ModelSerializer):
    actor_username = serializers.CharField(source="actor.username", read_only=True, default=None)

    class Meta:
        model = AuditLog
        fields = ("id", "actor_username", "action", "target_model", "target_id", "summary", "metadata", "created_at")


class PublicSettingsView(APIView):
    permission_classes = (AllowAny,)

    def get(self, request):
        return Response(PublicSiteSettingsSerializer(SiteSettings.get_solo()).data)


class AdminSettingsView(APIView):
    permission_classes = (IsAdministrator,)

    def get(self, request):
        return Response(AdminSiteSettingsSerializer(SiteSettings.get_solo()).data)

    def patch(self, request):
        settings_obj = SiteSettings.get_solo()
        serializer = AdminSiteSettingsSerializer(settings_obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        record_audit(
            actor=request.user,
            action="settings.updated",
            target_model="SiteSettings",
            target_id=str(settings_obj.pk),
            summary="Updated site settings.",
        )
        return Response(serializer.data)


class AdminDashboardView(APIView):
    permission_classes = (IsAnyStaff,)

    def get(self, request):
        vol_apps = VolunteerProgramApplication.objects.all()
        contrib_apps = ContributorProgramApplication.objects.all()

        recent_volunteers = [
            {
                "id": str(v.id),
                "reference_number": v.reference_number,
                "name": v.full_name,
                "subtitle": v.preferred_team,
                "status": v.status,
                "requires_guardian_followup": v.requires_guardian_followup,
                "created_at": v.created_at.isoformat(),
            }
            for v in vol_apps[:5]
        ]

        recent_contributors = [
            {
                "id": str(c.id),
                "reference_number": c.reference_number,
                "name": c.full_name,
                "subtitle": c.professional_position,
                "status": c.status,
                "created_at": c.created_at.isoformat(),
            }
            for c in contrib_apps[:5]
        ]

        recent_articles = [
            {
                "id": str(a.id),
                "title": a.title,
                "section": a.section,
                "status": a.status,
                "updated_at": a.updated_at.isoformat(),
            }
            for a in Article.objects.order_by("-updated_at")[:5]
        ]

        team_breakdown = list(
            vol_apps.values("preferred_team").annotate(count=Count("id")).order_by("-count")
        )
        volunteer_status_breakdown = list(
            vol_apps.values("status").annotate(count=Count("id")).order_by("-count")
        )

        return Response({
            "pending_volunteer_program_apps": vol_apps.filter(
                status=ProgramApplicationStatus.NEW
            ).count(),
            "total_volunteer_program_apps": vol_apps.count(),
            "under18_followup_apps": vol_apps.filter(
                requires_guardian_followup=True,
                status__in=[
                    ProgramApplicationStatus.NEW,
                    ProgramApplicationStatus.UNDER_REVIEW,
                    ProgramApplicationStatus.SHORTLISTED,
                ],
            ).count(),
            "pending_contributor_program_apps": contrib_apps.filter(
                status=ContributorProgramStatus.NEW
            ).count(),
            "total_contributor_program_apps": contrib_apps.count(),
            "pending_submissions": ContributorSubmission.objects.filter(
                status=SubmissionStatus.AWAITING_REVIEW
            ).count(),
            "pending_volunteer_applications": VolunteerApplication.objects.filter(
                status=VolunteerApplicationStatus.APPLIED
            ).count(),
            "open_volunteer_roles": VolunteerRole.objects.filter(is_open=True).count(),
            "new_partner_enquiries": PartnerEnquiry.objects.filter(
                status=PartnerEnquiryStatus.NEW
            ).count(),
            "failed_notifications": NotificationRecord.objects.filter(
                status=NotificationStatus.FAILED
            ).count(),
            "published_articles": Article.objects.filter(status=ArticleStatus.PUBLISHED).count(),
            "draft_articles": Article.objects.filter(
                status__in=[ArticleStatus.DRAFT, ArticleStatus.IN_REVIEW]
            ).count(),
            "team_breakdown": team_breakdown,
            "volunteer_status_breakdown": volunteer_status_breakdown,
            "recent_volunteers": recent_volunteers,
            "recent_contributors": recent_contributors,
            "recent_articles": recent_articles,
        })


class AdminNotificationViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = NotificationRecord.objects.all()
    serializer_class = NotificationRecordSerializer
    permission_classes = (IsAdministrator,)

    @action(detail=True, methods=["post"])
    def retry(self, request, pk=None):
        record = self.get_object()
        record.retry_count += 1
        updated = attempt_send_notification(record)
        return Response(NotificationRecordSerializer(updated).data)


class AdminAuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related("actor").all()
    serializer_class = AuditLogSerializer
    permission_classes = (IsAdministrator,)


class AnalyticsTrackView(APIView):
    permission_classes = (AllowAny,)
    throttle_scope = "public_form"

    def post(self, request):
        event_type = str(request.data.get("event_type", ""))[:64]
        path = str(request.data.get("path", "/"))[:255]
        if not event_type:
            return Response({"detail": "event_type is required."}, status=status.HTTP_400_BAD_REQUEST)
        AnalyticsEvent.objects.create(
            event_type=event_type,
            path=path,
            article_slug=str(request.data.get("article_slug", ""))[:255],
            utm_source=str(request.data.get("utm_source", ""))[:128],
            utm_medium=str(request.data.get("utm_medium", ""))[:128],
            utm_campaign=str(request.data.get("utm_campaign", ""))[:128],
            is_staff_traffic=bool(request.user and request.user.is_authenticated),
        )
        return Response({"status": "recorded"}, status=status.HTTP_201_CREATED)


class AdminAnalyticsSummaryView(APIView):
    permission_classes = (IsAnyStaff,)

    def get(self, request):
        non_staff = AnalyticsEvent.objects.filter(is_staff_traffic=False)
        by_type = list(
            non_staff.values("event_type").annotate(count=Count("id")).order_by("-count")
        )
        by_campaign = list(
            non_staff.exclude(utm_source="")
            .values("utm_source", "utm_medium", "utm_campaign")
            .annotate(count=Count("id"))
            .order_by("-count")[:10]
        )
        return Response({
            "total_events": non_staff.count(),
            "events_by_type": by_type,
            "campaign_attribution": by_campaign,
        })


ALLOWED_UPLOAD_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB after client compression


class AdminMediaUploadView(APIView):
    permission_classes = (IsEditorOrAdmin,)
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        file_obj = request.FILES.get("file")
        if not file_obj:
            return Response({"detail": "No image file provided."}, status=status.HTTP_400_BAD_REQUEST)
        if file_obj.content_type not in ALLOWED_UPLOAD_TYPES:
            return Response(
                {"detail": "Only JPEG, PNG, WebP, or GIF images are allowed."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if file_obj.size > MAX_UPLOAD_BYTES:
            return Response(
                {"detail": "Image exceeds maximum size (5 MB)."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        media = UploadedMedia.objects.create(
            filename=str(file_obj.name)[:255],
            content_type=file_obj.content_type,
            data=file_obj.read(),
        )
        return Response(
            {"id": str(media.id), "url": f"/api/v1/core/media/{media.id}/"},
            status=status.HTTP_201_CREATED,
        )


class PublicMediaServeView(APIView):
    permission_classes = (AllowAny,)

    def get(self, request, pk):
        media = UploadedMedia.objects.filter(pk=pk).first()
        if not media:
            return Response(status=status.HTTP_404_NOT_FOUND)
        resp = HttpResponse(bytes(media.data), content_type=media.content_type)
        resp["Cache-Control"] = "public, max-age=31536000, immutable"
        return resp
