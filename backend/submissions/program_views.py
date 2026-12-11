import secrets
from django.db import transaction
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsEditorOrAdmin
from core.services import build_csv_response, record_audit, send_notification_safe
from submissions.models import (
    CONTRIBUTION_PREFERENCE_OPTIONS,
    EXPERTISE_AREA_OPTIONS,
    ContributorProgramApplication,
    ContributorProgramNote,
    ContributorProgramStatus,
    ContributorProgramStatusHistory,
)


class PublicContributorProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContributorProgramApplication
        fields = (
            "idempotency_key",
            "full_name",
            "email",
            "contact_number",
            "current_location",
            "age",
            "professional_position",
            "organization_name",
            "educational_background",
            "years_of_experience",
            "linkedin_url",
            "portfolio_url",
            "expertise_areas",
            "expertise_other_detail",
            "experience_summary",
            "contribution_preferences",
            "contribution_other_detail",
            "availability_frequency",
            "preferred_session_format",
            "mentoring_interest",
            "why_contribute",
            "knowledge_to_share",
            "additional_suggestions",
            "decl_voluntary_unpaid",
        )

    def validate_expertise_areas(self, value):
        if not isinstance(value, list) or len(value) == 0:
            raise serializers.ValidationError("Select at least one area of expertise.")
        invalid = [v for v in value if v not in EXPERTISE_AREA_OPTIONS]
        if invalid:
            raise serializers.ValidationError(f"Invalid expertise option(s): {', '.join(invalid)}")
        return value

    def validate_contribution_preferences(self, value):
        if not isinstance(value, list) or len(value) == 0:
            raise serializers.ValidationError("Select at least one contribution preference.")
        invalid = [v for v in value if v not in CONTRIBUTION_PREFERENCE_OPTIONS]
        if invalid:
            raise serializers.ValidationError(f"Invalid preference(s): {', '.join(invalid)}")
        return value

    def validate(self, attrs):
        if not attrs.get("decl_voluntary_unpaid"):
            raise serializers.ValidationError(
                {"decl_voluntary_unpaid": "You must acknowledge the voluntary nature of the Contributor Program."}
            )
        if "Other" in attrs.get("expertise_areas", []) and not str(attrs.get("expertise_other_detail", "")).strip():
            raise serializers.ValidationError(
                {"expertise_other_detail": "Please specify your area of expertise."}
            )
        if "Other" in attrs.get("contribution_preferences", []) and not str(attrs.get("contribution_other_detail", "")).strip():
            raise serializers.ValidationError(
                {"contribution_other_detail": "Please specify how you would like to contribute."}
            )
        return attrs


class ContributorProgramNoteSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source="author.username", read_only=True, default=None)

    class Meta:
        model = ContributorProgramNote
        fields = ("id", "author_username", "note", "created_at")


class ContributorProgramStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_username = serializers.CharField(source="changed_by.username", read_only=True, default=None)

    class Meta:
        model = ContributorProgramStatusHistory
        fields = ("id", "from_status", "to_status", "changed_by_username", "reason", "created_at")


class AdminContributorProgramSerializer(serializers.ModelSerializer):
    internal_notes = ContributorProgramNoteSerializer(many=True, read_only=True)
    status_history = ContributorProgramStatusHistorySerializer(many=True, read_only=True)
    assigned_reviewer_username = serializers.CharField(
        source="assigned_reviewer.username", read_only=True, default=None
    )

    class Meta:
        model = ContributorProgramApplication
        fields = "__all__"
        read_only_fields = ("id", "reference_number", "created_at", "updated_at")


class PublicContributorProgramApplyView(APIView):
    permission_classes = (AllowAny,)
    throttle_scope = "public_form"

    def post(self, request):
        idem_key = request.data.get("idempotency_key")
        if idem_key:
            existing = ContributorProgramApplication.objects.filter(idempotency_key=idem_key).first()
            if existing:
                return Response(
                    {"reference_number": existing.reference_number, "status": existing.status},
                    status=status.HTTP_200_OK,
                )

        serializer = PublicContributorProgramSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            app = serializer.save(
                reference_number=f"FQ-CPR-{secrets.token_hex(3).upper()}",
                status=ContributorProgramStatus.NEW,
            )
            ContributorProgramStatusHistory.objects.create(
                application=app,
                from_status="",
                to_status=ContributorProgramStatus.NEW,
                reason="Application submitted",
            )

        notif = send_notification_safe(
            recipient_email=app.email,
            subject=f"FrontQuil Contributor Registration Received ({app.reference_number})",
            body=(
                f"Dear {app.full_name},\n\n"
                f"Thank you for registering for the FrontQuil Contributor Program.\n"
                f"Reference Number: {app.reference_number}\n"
            ),
            template_key="contributor_program_acknowledgement",
            related_model="ContributorProgramApplication",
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


class AdminContributorProgramViewSet(viewsets.ModelViewSet):
    queryset = (
        ContributorProgramApplication.objects.select_related("assigned_reviewer")
        .prefetch_related("internal_notes", "status_history")
        .all()
    )
    serializer_class = AdminContributorProgramSerializer
    permission_classes = (IsEditorOrAdmin,)
    filterset_fields = ("status", "contributor_category", "availability_frequency", "mentoring_interest")
    search_fields = ("reference_number", "full_name", "email", "professional_position", "organization_name")

    @action(detail=True, methods=["post"])
    def change_status(self, request, pk=None):
        app = self.get_object()
        new_status = request.data.get("status")
        reason = request.data.get("reason", "")
        if new_status not in ContributorProgramStatus.values:
            return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)

        old_status = app.status
        app.status = new_status
        if reason:
            app.decision_reason = reason
        app.save(update_fields=["status", "decision_reason", "updated_at"])

        ContributorProgramStatusHistory.objects.create(
            application=app,
            from_status=old_status,
            to_status=new_status,
            changed_by=request.user,
            reason=reason,
        )
        record_audit(
            actor=request.user,
            action="contributor_program.status_changed",
            target_model="ContributorProgramApplication",
            target_id=str(app.id),
            summary=f"Changed {app.reference_number} from {old_status} to {new_status}.",
        )
        return Response(AdminContributorProgramSerializer(app).data)

    @action(detail=True, methods=["post"])
    def add_note(self, request, pk=None):
        app = self.get_object()
        note_text = str(request.data.get("note", "")).strip()
        if not note_text:
            return Response({"detail": "Note cannot be empty."}, status=status.HTTP_400_BAD_REQUEST)
        ContributorProgramNote.objects.create(
            application=app,
            author=request.user,
            note=note_text,
        )
        return Response(AdminContributorProgramSerializer(app).data)

    @action(detail=False, methods=["get"])
    def export_csv(self, request):
        qs = self.filter_queryset(self.get_queryset())
        headers = [
            "Reference ID",
            "Status",
            "Contributor Category",
            "Full Name",
            "Email Address",
            "Contact Number (WhatsApp)",
            "Current Location",
            "Age",
            "Professional Position",
            "Organization / Company",
            "Educational Background",
            "Years of Experience",
            "LinkedIn URL",
            "Portfolio URL",
            "Areas of Expertise",
            "Expertise (Other)",
            "Experience Summary",
            "Contribution Preferences",
            "Contribution (Other)",
            "Availability Frequency",
            "Preferred Session Format",
            "Mentoring Interest",
            "Why Contribute",
            "Knowledge to Share",
            "Additional Suggestions",
            "Engagement History",
            "Submitted At (UTC)",
        ]
        rows = [
            [
                app.reference_number,
                app.get_status_display(),
                app.contributor_category or "Unassigned",
                app.full_name,
                app.email,
                app.contact_number,
                app.current_location,
                app.age if app.age is not None else "",
                app.professional_position,
                app.organization_name,
                app.educational_background,
                app.years_of_experience,
                app.linkedin_url,
                app.portfolio_url,
                ", ".join(app.expertise_areas or []),
                app.expertise_other_detail,
                app.experience_summary,
                ", ".join(app.contribution_preferences or []),
                app.contribution_other_detail,
                app.availability_frequency,
                app.preferred_session_format,
                app.mentoring_interest,
                app.why_contribute,
                app.knowledge_to_share,
                app.additional_suggestions,
                app.engagement_history,
                app.created_at.strftime("%Y-%m-%d %H:%M UTC"),
            ]
            for app in qs
        ]
        record_audit(
            actor=request.user,
            action="contributor_program.exported_csv",
            target_model="ContributorProgramApplication",
            target_id="bulk",
            summary=f"Exported {len(rows)} contributor registration(s) to CSV.",
        )
        return build_csv_response(
            filename_prefix="frontquil-contributor-registrations",
            headers=headers,
            rows=rows,
        )
