from rest_framework import serializers, viewsets
from rest_framework.decorators import action
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from accounts.permissions import IsEditorOrAdmin
from core.services import record_audit
from people.models import PersonProfile


class PublicPersonSerializer(serializers.ModelSerializer):
    """Strictly public-safe person representation (no private_email)."""

    class Meta:
        model = PersonProfile
        fields = ("id", "display_name", "slug", "bio", "avatar_url", "role_type", "role_label")


class AdminPersonSerializer(serializers.ModelSerializer):
    class Meta:
        model = PersonProfile
        fields = "__all__"


class PublicPeopleListView(ListAPIView):
    permission_classes = (AllowAny,)
    serializer_class = PublicPersonSerializer
    filterset_fields = ("role_type",)

    def get_queryset(self):
        return PersonProfile.objects.public_consented().order_by("display_name")


class AdminPersonViewSet(viewsets.ModelViewSet):
    queryset = PersonProfile.objects.all().order_by("display_name")
    serializer_class = AdminPersonSerializer
    permission_classes = (IsEditorOrAdmin,)
    filterset_fields = ("role_type", "public_consent_granted")
    search_fields = ("display_name", "private_email")

    @action(detail=True, methods=["post"])
    def withdraw_consent(self, request, pk=None):
        person = self.get_object()
        person.withdraw_consent()
        record_audit(
            actor=request.user,
            action="person.consent_withdrawn",
            target_model="PersonProfile",
            target_id=str(person.id),
            summary=f"Withdrew public consent for {person.display_name}.",
        )
        return Response(AdminPersonSerializer(person).data)

    @action(detail=True, methods=["post"])
    def grant_consent(self, request, pk=None):
        person = self.get_object()
        person.grant_consent()
        record_audit(
            actor=request.user,
            action="person.consent_granted",
            target_model="PersonProfile",
            target_id=str(person.id),
            summary=f"Granted public consent for {person.display_name}.",
        )
        return Response(AdminPersonSerializer(person).data)
