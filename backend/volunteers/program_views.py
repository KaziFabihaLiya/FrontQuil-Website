import secrets
from django.db import transaction
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsVolunteerCoordinatorOrAdmin
from core.services import build_csv_response, record_audit, send_notification_safe
from volunteers.models import (
    ProgramApplicationStatus,
    ProgramBatch,
    VolunteerProgramApplication,
    VolunteerProgramNote,
    VolunteerProgramStatusHistory,
    VolunteerSessionAttendance,
)


class PublicVolunteerProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = VolunteerProgramApplication
        fields = (
            "idempotency_key",
            "full_name",
            "email",
            "whatsapp_number",
            "current_location",
            "age",
            "gender",
            "educational_level",
            "institution_name",
            "department_class_year",
            "current_study_status",
            "preferred_team",
            "preferred_team_other_detail",
            "previous_experience",
            "current_skills",
            "skills_to_develop",
            "motivation",
            "weekly_hours",
            "comfortable_online_teamwork",
            "willing_weekly_sessions",
            "expected_learnings",
            "facebook_url",
            "linkedin_url",
            "portfolio_url",
            "additional_info",
            "decl_unpaid",
            "decl_guidelines",
            "decl_three_months",
            "decl_active_participation",
            "under_18_guardian_confirmed",
        )

    def validate_age(self, value):
        if value < 10 or value > 99:
            raise serializers.ValidationError("Please enter a valid age between 10 and 99.")
        return value

    def validate(self, attrs):
        for decl_field in (
            "decl_unpaid",
            "decl_guidelines",
            "decl_three_months",
            "decl_active_participation",
        ):
            if not attrs.get(decl_field):
                raise serializers.ValidationError(
                    {decl_field: "This declaration checkbox is required."}
                )
        if attrs.get("preferred_team") == "Others" and not str(attrs.get("preferred_team_other_detail", "")).strip():
            raise serializers.ValidationError(
                {"preferred_team_other_detail": "Please specify your preferred team or area."}
            )
        if attrs.get("age", 18) < 18 and not attrs.get("under_18_guardian_confirmed"):
            raise serializers.ValidationError(
                {
                    "under_18_guardian_confirmed": (
                        "Applicants under 18 must confirm parental or guardian consent before participation."
                    )
                }
            )
        return attrs


class VolunteerProgramNoteSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source="author.username", read_only=True, default=None)

    class Meta:
        model = VolunteerProgramNote
        fields = ("id", "author_username", "note", "created_at")


class VolunteerProgramStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_username = serializers.CharField(source="changed_by.username", read_only=True, default=None)

    class Meta:
        model = VolunteerProgramStatusHistory
        fields = ("id", "from_status", "to_status", "changed_by_username", "reason", "created_at")


class VolunteerSessionAttendanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = VolunteerSessionAttendance
        fields = ("session_number", "attended", "notes")


class AdminVolunteerProgramSerializer(serializers.ModelSerializer):
    internal_notes = VolunteerProgramNoteSerializer(many=True, read_only=True)
    status_history = VolunteerProgramStatusHistorySerializer(many=True, read_only=True)
    session_attendance = VolunteerSessionAttendanceSerializer(many=True, read_only=True)
    assigned_reviewer_username = serializers.CharField(
        source="assigned_reviewer.username", read_only=True, default=None
    )

    class Meta:
        model = VolunteerProgramApplication
        fields = "__all__"
        read_only_fields = ("id", "reference_number", "created_at", "updated_at")


class ProgramBatchSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProgramBatch
        fields = "__all__"


class PublicVolunteerProgramApplyView(APIView):
    permission_classes = (AllowAny,)
    throttle_scope = "public_form"

    def post(self, request):
        idem_key = request.data.get("idempotency_key")
        if idem_key:
            existing = VolunteerProgramApplication.objects.filter(idempotency_key=idem_key).first()
            if existing:
                return Response(
                    {
                        "reference_number": existing.reference_number,
                        "status": existing.status,
                        "requires_guardian_followup": existing.requires_guardian_followup,
                    },
                    status=status.HTTP_200_OK,
                )

        serializer = PublicVolunteerProgramSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        age = serializer.validated_data["age"]

        with transaction.atomic():
            app = serializer.save(
                reference_number=f"FQ-VPR-{secrets.token_hex(3).upper()}",
                status=ProgramApplicationStatus.NEW,
                requires_guardian_followup=age < 18,
            )
            VolunteerProgramStatusHistory.objects.create(
                application=app,
                from_status="",
                to_status=ProgramApplicationStatus.NEW,
                reason="Application submitted",
            )
            VolunteerSessionAttendance.objects.bulk_create(
                [
                    VolunteerSessionAttendance(application=app, session_number=n, attended=False)
                    for n in range(1, 13)
                ]
            )

        notif = send_notification_safe(
            recipient_email=app.email,
            subject=f"FrontQuil 3-Month Volunteer Application Received ({app.reference_number})",
            body=(
                f"Dear {app.full_name},\n\n"
                f"Thank you for applying to the FrontQuil Volunteer Recruitment – Three-Month Program.\n"
                f"Reference Number: {app.reference_number}\n"
                f"Preferred Team: {app.preferred_team}\n"
            ),
            template_key="volunteer_program_acknowledgement",
            related_model="VolunteerProgramApplication",
            related_id=app.id,
        )

        return Response(
            {
                "reference_number": app.reference_number,
                "status": app.status,
                "requires_guardian_followup": app.requires_guardian_followup,
                "notification_status": notif.status,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminProgramBatchViewSet(viewsets.ModelViewSet):
    queryset = ProgramBatch.objects.all().order_by("-created_at")
    serializer_class = ProgramBatchSerializer
    permission_classes = (IsVolunteerCoordinatorOrAdmin,)


class AdminVolunteerProgramViewSet(viewsets.ModelViewSet):
    queryset = (
        VolunteerProgramApplication.objects.select_related("assigned_reviewer", "batch")
        .prefetch_related("internal_notes", "status_history", "session_attendance")
        .all()
    )
    serializer_class = AdminVolunteerProgramSerializer
    permission_classes = (IsVolunteerCoordinatorOrAdmin,)
    filterset_fields = ("status", "preferred_team", "requires_guardian_followup", "batch")
    search_fields = ("reference_number", "full_name", "email", "institution_name")

    @action(detail=True, methods=["post"])
    def change_status(self, request, pk=None):
        app = self.get_object()
        new_status = request.data.get("status")
        reason = request.data.get("reason", "")
        if new_status not in ProgramApplicationStatus.values:
            return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)

        old_status = app.status
        app.status = new_status
        if reason:
            app.decision_reason = reason
        app.save(update_fields=["status", "decision_reason", "updated_at"])

        VolunteerProgramStatusHistory.objects.create(
            application=app,
            from_status=old_status,
            to_status=new_status,
            changed_by=request.user,
            reason=reason,
        )
        record_audit(
            actor=request.user,
            action="volunteer_program.status_changed",
            target_model="VolunteerProgramApplication",
            target_id=str(app.id),
            summary=f"Changed {app.reference_number} from {old_status} to {new_status}.",
        )
        return Response(AdminVolunteerProgramSerializer(app).data)

    @action(detail=True, methods=["post"])
    def add_note(self, request, pk=None):
        app = self.get_object()
        note_text = str(request.data.get("note", "")).strip()
        if not note_text:
            return Response({"detail": "Note cannot be empty."}, status=status.HTTP_400_BAD_REQUEST)
        VolunteerProgramNote.objects.create(
            application=app,
            author=request.user,
            note=note_text,
        )
        return Response(AdminVolunteerProgramSerializer(app).data)

    @action(detail=True, methods=["post"])
    def update_attendance(self, request, pk=None):
        app = self.get_object()
        session_num = int(request.data.get("session_number", 0))
        attended = bool(request.data.get("attended", False))
        if session_num < 1 or session_num > 12:
            return Response({"detail": "session_number must be 1..12."}, status=status.HTTP_400_BAD_REQUEST)
        rec, _ = VolunteerSessionAttendance.objects.get_or_create(
            application=app, session_number=session_num
        )
        rec.attended = attended
        rec.save(update_fields=["attended"])
        return Response(AdminVolunteerProgramSerializer(app).data)

    @action(detail=False, methods=["get"])
    def export_csv(self, request):
        qs = self.filter_queryset(self.get_queryset())
        headers = [
            "Reference ID",
            "Status",
            "Full Name",
            "Email Address",
            "Contact Number (WhatsApp)",
            "Current Location",
            "Age",
            "Gender",
            "Educational Level",
            "Educational Institution",
            "Department / Class / Year",
            "Current Study Status",
            "Preferred Team",
            "Preferred Team (Other)",
            "Assigned Team",
            "Previous Experience",
            "Current Skills",
            "Skills to Develop",
            "Motivation",
            "Weekly Hours",
            "WhatsApp & Online Meetings",
            "Weekly Skill Sessions",
            "Expected Learnings",
            "Facebook URL",
            "LinkedIn URL",
            "Portfolio URL",
            "Additional Information",
            "Under-18 Guardian Follow-up",
            "Orientation Completed",
            "Sessions Attended (of 12)",
            "Submitted At (UTC)",
        ]
        rows = []
        for app in qs:
            attended_count = sum(1 for s in app.session_attendance.all() if s.attended)
            rows.append([
                app.reference_number,
                app.get_status_display(),
                app.full_name,
                app.email,
                app.whatsapp_number,
                app.current_location,
                app.age,
                app.gender or "Not specified",
                app.educational_level,
                app.institution_name,
                app.department_class_year,
                app.current_study_status,
                app.preferred_team,
                app.preferred_team_other_detail,
                app.assigned_team,
                app.previous_experience,
                app.current_skills,
                app.skills_to_develop,
                app.motivation,
                app.weekly_hours,
                app.comfortable_online_teamwork,
                app.willing_weekly_sessions,
                app.expected_learnings,
                app.facebook_url,
                app.linkedin_url,
                app.portfolio_url,
                app.additional_info,
                "Yes" if app.requires_guardian_followup else "No",
                "Yes" if app.orientation_completed else "No",
                attended_count,
                app.created_at.strftime("%Y-%m-%d %H:%M UTC"),
            ])
        record_audit(
            actor=request.user,
            action="volunteer_program.exported_csv",
            target_model="VolunteerProgramApplication",
            target_id="bulk",
            summary=f"Exported {len(rows)} volunteer application(s) to CSV.",
        )
        return build_csv_response(
            filename_prefix="frontquil-volunteer-applications",
            headers=headers,
            rows=rows,
        )
