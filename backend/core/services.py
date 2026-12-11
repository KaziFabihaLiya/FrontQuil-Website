import csv
import io
import logging
from django.conf import settings
from django.core.mail import send_mail
from django.http import HttpResponse
from django.utils import timezone
from core.models import AuditLog, NotificationRecord, NotificationStatus

logger = logging.getLogger(__name__)


def record_audit(*, actor, action: str, target_model: str, target_id: str, summary: str, metadata: dict | None = None):
    AuditLog.objects.create(
        actor=actor if (actor and getattr(actor, "is_authenticated", False)) else None,
        action=action,
        target_model=target_model,
        target_id=str(target_id),
        summary=summary,
        metadata=metadata or {},
    )


def send_notification_safe(
    *,
    recipient_email: str,
    subject: str,
    body: str,
    template_key: str,
    related_model: str = "",
    related_id: str = "",
) -> NotificationRecord:
    """Persist notification record first; never lose a form submission on email error."""
    record = NotificationRecord.objects.create(
        recipient_email=recipient_email,
        subject=subject,
        body=body,
        template_key=template_key,
        related_model=related_model,
        related_id=str(related_id),
        status=NotificationStatus.PENDING,
    )
    return attempt_send_notification(record)


def attempt_send_notification(record: NotificationRecord) -> NotificationRecord:
    try:
        send_mail(
            subject=record.subject,
            message=record.body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[record.recipient_email],
            fail_silently=False,
        )
        record.status = NotificationStatus.SENT
        record.sent_at = timezone.now()
        record.error_message = ""
    except Exception as exc:
        logger.warning("Email delivery failed for notification %s: %s", record.id, exc)
        record.status = NotificationStatus.FAILED
        record.error_message = str(exc)[:500]
    record.save(update_fields=["status", "sent_at", "error_message", "retry_count"])
    return record


def _sanitize_csv_cell(value) -> str:
    """Prevent OWASP CSV formula injection while preserving readable text."""
    if value is None:
        return ""
    text = str(value).replace("\r\n", "\n").replace("\r", "\n").strip()
    if text and text[0] in ("=", "+", "-", "@", "\t"):
        return f"'{text}"
    return text


def build_csv_response(*, filename_prefix: str, headers: list[str], rows: list[list]) -> HttpResponse:
    """Build an RFC 4180 compliant, UTF-8 BOM, non-cacheable CSV download."""
    buffer = io.StringIO()
    buffer.write("\ufeff")  # UTF-8 BOM for Excel / Bangla compatibility
    writer = csv.writer(buffer, quoting=csv.QUOTE_MINIMAL, lineterminator="\r\n")
    writer.writerow([_sanitize_csv_cell(h) for h in headers])
    for row in rows:
        writer.writerow([_sanitize_csv_cell(cell) for cell in row])

    today = timezone.now().strftime("%Y-%m-%d")
    response = HttpResponse(buffer.getvalue(), content_type="text/csv; charset=utf-8")
    response["Content-Disposition"] = f'attachment; filename="{filename_prefix}-{today}.csv"'
    response["Cache-Control"] = "no-store, no-cache, must-revalidate, private"
    response["X-Content-Type-Options"] = "nosniff"
    return response
