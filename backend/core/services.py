import logging
from django.conf import settings
from django.core.mail import send_mail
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
