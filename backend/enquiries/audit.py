from .models import AuditEntry


def record(actor, action, subject, changes=None):
    AuditEntry.objects.create(actor=getattr(actor, "username", "") or str(actor), action=action, subject=str(subject)[:200], changes=changes or {})
