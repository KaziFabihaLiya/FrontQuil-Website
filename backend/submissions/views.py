import secrets
from django.db import transaction
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsEditorOrAdmin
from core.services import record_audit, send_notification_safe
from submissions.models import (
    ContributionType,
    ContributorDecision,
    ContributorSubmission,
    SubmissionStatus,
)


def _generate_ref(prefix: str) -> str:
    return f"{prefix}-{secrets.token_hex(3).upper()}"


class PublicSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContributorSubmission
        fields = (
            "idempotency_key",
            "name",
            "private_email",
            "contribution_type",
            "language",
            "proposed_title",
            "pitch_or_draft",
            "bio",
            "professional_link",
            "sources",
            "rights_confirmed",
            "organisation_authority_confirmed",
            "utm_source",
            "utm_medium",
            "utm_campaign",
        )

    def validate(self, attrs):
        if not attrs.get("rights_confirmed"):
            raise serializers.ValidationError(
                {"rights_confirmed": "You must confirm ownership or permission for submitted content."}
            )
        if (
            attrs.get("contribution_type") == ContributionType.ORGANISATION_JOURNEY
            and not attrs.get("organisation_authority_confirmed")
        ):
            raise serializers.ValidationError(
                {
                    "organisation_authority_confirmed": (
                        "Please confirm you have authority to speak for this organisation."
                    )
                }
            )
        return attrs


class AdminSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContributorSubmission
        fields = "__all__"
        read_only_fields = ("id", "reference_number", "created_at", "updated_at")


class PublicSubmissionCreateView(APIView):
    permission_classes = (AllowAny,)
    throttle_scope = "public_form"

    def post(self, request):
        idem_key = request.data.get("idempotency_key")
        if idem_key:
            existing = ContributorSubmission.objects.filter(idempotency_key=idem_key).first()
            if existing:
                return Response(
                    {"reference_number": existing.reference_number, "status": existing.status},
                    status=status.HTTP_200_OK,
                )

        serializer = PublicSubmissionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            submission = serializer.save(
                reference_number=_generate_ref("FQ-CON"),
                status=SubmissionStatus.AWAITING_REVIEW,
            )

        notif = send_notification_safe(
            recipient_email=submission.private_email,
            subject=f"FrontQuil submission received ({submission.reference_number})",
            body=(
                f"Dear {submission.name},\n\n"
                f"We have received your submission '{submission.proposed_title}'.\n"
                f"Reference number: {submission.reference_number}\n"
            ),
            template_key="contributor_acknowledgement",
            related_model="ContributorSubmission",
            related_id=submission.id,
        )

        return Response(
            {
                "reference_number": submission.reference_number,
                "status": submission.status,
                "notification_status": notif.status,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminSubmissionViewSet(viewsets.ModelViewSet):
    queryset = ContributorSubmission.objects.all().order_by("-created_at")
    serializer_class = AdminSubmissionSerializer
    permission_classes = (IsEditorOrAdmin,)
    filterset_fields = ("status", "contribution_type", "language")
    search_fields = ("reference_number", "name", "proposed_title", "private_email")

    @action(detail=True, methods=["post"])
    def decide(self, request, pk=None):
        submission = self.get_object()
        decision = request.data.get("decision")
        reason = request.data.get("reason", "")
        if decision not in SubmissionStatus.values:
            return Response({"detail": "Invalid decision status."}, status=status.HTTP_400_BAD_REQUEST)

        submission.status = decision
        submission.save(update_fields=["status", "updated_at"])
        ContributorDecision.objects.create(
            submission=submission,
            decision=decision,
            reason=reason,
            decided_by=request.user,
        )
        record_audit(
            actor=request.user,
            action="submission.decided",
            target_model="ContributorSubmission",
            target_id=str(submission.id),
            summary=f"Set submission {submission.reference_number} to {decision}.",
        )
        return Response(AdminSubmissionSerializer(submission).data)
