import secrets
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsVolunteerCoordinatorOrAdmin
from core.services import record_audit, send_notification_safe
from volunteers.models import (
    VolunteerApplication,
    VolunteerApplicationStatus,
    VolunteerRole,
    VolunteerTask,
)


class PublicVolunteerRoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = VolunteerRole
        fields = (
            "id",
            "title",
            "slug",
            "short_description",
            "duties",
            "expected_output",
            "required_skills",
            "hours_per_week",
            "duration",
            "work_mode",
            "location",
            "supervisor_label",
            "payment_status",
            "deadline",
        )


class AdminVolunteerRoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = VolunteerRole
        fields = "__all__"


class PublicVolunteerApplicationSerializer(serializers.ModelSerializer):
    role_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = VolunteerApplication
        fields = (
            "role_id",
            "idempotency_key",
            "name",
            "private_email",
            "skills_example",
            "availability",
            "reason",
            "portfolio_link",
            "future_contact_consent",
        )

    def validate_role_id(self, value):
        role = VolunteerRole.objects.filter(pk=value).first()
        if not role:
            raise serializers.ValidationError("Volunteer role not found.")
        if not role.is_open:
            raise serializers.ValidationError("This volunteer role is currently closed.")
        return role


class AdminVolunteerApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = VolunteerApplication
        fields = "__all__"
        read_only_fields = ("id", "reference_number", "created_at", "updated_at")


class PublicVolunteerRoleListView(ListAPIView):
    permission_classes = (AllowAny,)
    serializer_class = PublicVolunteerRoleSerializer

    def get_queryset(self):
        return VolunteerRole.objects.filter(is_open=True).order_by("-created_at")


class PublicVolunteerRoleDetailView(RetrieveAPIView):
    permission_classes = (AllowAny,)
    serializer_class = PublicVolunteerRoleSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return VolunteerRole.objects.filter(is_open=True)


class PublicVolunteerApplyView(APIView):
    permission_classes = (AllowAny,)
    throttle_scope = "public_form"

    def post(self, request):
        idem_key = request.data.get("idempotency_key")
        if idem_key:
            existing = VolunteerApplication.objects.filter(idempotency_key=idem_key).first()
            if existing:
                return Response(
                    {"reference_number": existing.reference_number, "status": existing.status},
                    status=status.HTTP_200_OK,
                )

        serializer = PublicVolunteerApplicationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        role = serializer.validated_data.pop("role_id")

        with transaction.atomic():
            app = VolunteerApplication.objects.create(
                role=role,
                reference_number=f"FQ-VOL-{secrets.token_hex(3).upper()}",
                status=VolunteerApplicationStatus.APPLIED,
                **serializer.validated_data,
            )

        notif = send_notification_safe(
            recipient_email=app.private_email,
            subject=f"FrontQuil volunteer application received ({app.reference_number})",
            body=(
                f"Dear {app.name},\n\n"
                f"Thank you for applying for '{role.title}'.\n"
                f"Reference number: {app.reference_number}\n"
            ),
            template_key="volunteer_acknowledgement",
            related_model="VolunteerApplication",
            related_id=app.id,
        )

        return Response(
            {
                "reference_number": app.reference_number,
                "status": app.status,
                "notification_status": notif.status,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminVolunteerRoleViewSet(viewsets.ModelViewSet):
    queryset = VolunteerRole.objects.all().order_by("-created_at")
    serializer_class = AdminVolunteerRoleSerializer
    permission_classes = (IsVolunteerCoordinatorOrAdmin,)
    filterset_fields = ("is_open",)
    search_fields = ("title", "slug")


class AdminVolunteerApplicationViewSet(viewsets.ModelViewSet):
    queryset = VolunteerApplication.objects.select_related("role", "supervisor").all()
    serializer_class = AdminVolunteerApplicationSerializer
    permission_classes = (IsVolunteerCoordinatorOrAdmin,)
    filterset_fields = ("status", "role")
    search_fields = ("reference_number", "name", "private_email")

    @action(detail=True, methods=["post"])
    def complete_first_task(self, request, pk=None):
        app = self.get_object()
        now = timezone.now()
        app.status = VolunteerApplicationStatus.FIRST_TASK_COMPLETED
        app.first_task_completed_at = now
        app.save(update_fields=["status", "first_task_completed_at", "updated_at"])
        VolunteerTask.objects.filter(application=app, is_first_task=True, completed_at__isnull=True).update(
            completed_at=now
        )
        record_audit(
            actor=request.user,
            action="volunteer.first_task_completed",
            target_model="VolunteerApplication",
            target_id=str(app.id),
            summary=f"Marked first task completed for {app.reference_number}.",
        )
        return Response(AdminVolunteerApplicationSerializer(app).data)

    @action(detail=False, methods=["get"])
    def activation_metrics(self, request):
        accepted_statuses = (
            VolunteerApplicationStatus.ACCEPTED,
            VolunteerApplicationStatus.INDUCTED,
            VolunteerApplicationStatus.FIRST_TASK_COMPLETED,
            VolunteerApplicationStatus.ACTIVE,
            VolunteerApplicationStatus.CLOSED,
        )
        accepted_count = VolunteerApplication.objects.filter(status__in=accepted_statuses).count()
        activated_count = VolunteerApplication.objects.filter(first_task_completed_at__isnull=False).count()
        return Response({
            "accepted_volunteers": accepted_count,
            "first_task_completed_volunteers": activated_count,
            "activation_rate": (activated_count / accepted_count) if accepted_count else 0.0,
        })
