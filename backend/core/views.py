from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsAdministrator, IsAnyStaff
from core.models import AnalyticsEvent, AuditLog, NotificationRecord, NotificationStatus, SiteSettings
from core.services import attempt_send_notification, record_audit
from editorial.models import Article, ArticleStatus
from partners.models import PartnerEnquiry, PartnerEnquiryStatus
from submissions.models import ContributorSubmission, SubmissionStatus
from volunteers.models import VolunteerApplication, VolunteerApplicationStatus, VolunteerRole


class PublicSiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = (
            "site_description",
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
        return Response({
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
