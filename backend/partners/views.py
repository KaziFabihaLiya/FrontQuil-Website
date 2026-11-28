import secrets
from django.db import transaction
from rest_framework import serializers, status, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsCommercialStaffOrAdmin
from core.services import send_notification_safe
from partners.models import PartnerEnquiry, PartnerEnquiryStatus


class PublicPartnerEnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerEnquiry
        fields = (
            "idempotency_key",
            "organisation",
            "contact_email",
            "service_of_interest",
            "audience",
            "objective",
            "website_details",
        )


class AdminPartnerEnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerEnquiry
        fields = "__all__"
        read_only_fields = ("id", "reference_number", "created_at", "updated_at")


class PublicPartnerEnquiryCreateView(APIView):
    permission_classes = (AllowAny,)
    throttle_scope = "public_form"

    def post(self, request):
        idem_key = request.data.get("idempotency_key")
        if idem_key:
            existing = PartnerEnquiry.objects.filter(idempotency_key=idem_key).first()
            if existing:
                return Response(
                    {"reference_number": existing.reference_number, "status": existing.status},
                    status=status.HTTP_200_OK,
                )

        serializer = PublicPartnerEnquirySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            enquiry = serializer.save(
                reference_number=f"FQ-BIZ-{secrets.token_hex(3).upper()}",
                status=PartnerEnquiryStatus.NEW,
            )

        notif = send_notification_safe(
            recipient_email=enquiry.contact_email,
            subject=f"FrontQuil partnership enquiry received ({enquiry.reference_number})",
            body=(
                f"Dear {enquiry.organisation} team,\n\n"
                f"We have received your partnership enquiry ({enquiry.reference_number}).\n"
            ),
            template_key="partner_acknowledgement",
            related_model="PartnerEnquiry",
            related_id=enquiry.id,
        )

        return Response(
            {
                "reference_number": enquiry.reference_number,
                "status": enquiry.status,
                "notification_status": notif.status,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminPartnerEnquiryViewSet(viewsets.ModelViewSet):
    queryset = PartnerEnquiry.objects.all().order_by("-created_at")
    serializer_class = AdminPartnerEnquirySerializer
    permission_classes = (IsCommercialStaffOrAdmin,)
    filterset_fields = ("status", "service_of_interest")
    search_fields = ("reference_number", "organisation", "contact_email")
