import hashlib
import hmac
import json
from datetime import timedelta

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import IntegrityError, connection, transaction
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .audit import record
from .models import Enquiry, RoutingRule

# Names used by the website’s form, and the model fields they fill.
FIELDS = {
    "fullName": "full_name",
    "organisation": "organisation",
    "email": "email",
    "phone": "phone",
    "contactMethod": "contact_method",
    "location": "location",
    "solution": "solution",
    "product": "product",
    "description": "description",
    "source": "source",
}
# Answers that only some forms ask for. Anything else in the request is ignored.
DETAILS = {
    "customerType": "Type of customer",
    "quantity": "Number of cameras, doors or sites",
    "stage": "Project stage",
    "budget": "Budget range",
    "premises": "Type of premises",
    "size": "Approximate size",
    "existing": "Existing security system",
    "preferredTime": "Best time to contact",
    "businessType": "Type of business",
    "expertise": "Areas of expertise",
    "systemType": "Type of system",
    "issue": "Type of issue",
    "severity": "How serious it is",
}


def text(body, name, limit=200):
    value = body.get(name, "")
    if not isinstance(value, str):
        raise ValidationError({FIELDS.get(name, "details"): "Send text."})
    value = value.replace("\x00", "").strip()
    if len(value) > limit:
        raise ValidationError({FIELDS.get(name, "details"): "Too long."})
    return value


def too_many(visitor_hash):
    recent = Enquiry.objects.filter(submitted_at__gte=timezone.now() - timedelta(hours=1))
    return recent.count() >= settings.ENQUIRIES_TOTAL or (visitor_hash and recent.filter(visitor_hash=visitor_hash).count() >= settings.ENQUIRIES_PER_VISITOR)


# The website’s server calls this with a secret token and no cookies, so there is no session to forge.
@csrf_exempt
@require_POST
def create_enquiry(request):
    token = settings.ENQUIRY_API_TOKEN
    if len(token) < 32:
        return JsonResponse({"error": "not_configured"}, status=503)
    if not hmac.compare_digest(request.headers.get("Authorization", "").encode(), f"Bearer {token}".encode()):
        return JsonResponse({"error": "unauthorised"}, status=401)

    try:
        body = json.loads(request.body)
    except ValueError:
        body = None
    if not isinstance(body, dict):
        return JsonResponse({"error": "invalid_json"}, status=400)

    try:
        key = text(body, "idempotency_key", 64) or None
        existing = key and Enquiry.objects.filter(idempotency_key=key).first()
        if existing:
            return JsonResponse({"reference": existing.reference})

        visitor = text(body, "visitor")
        visitor_hash = hmac.new(settings.SECRET_KEY.encode(), visitor.encode(), hashlib.sha256).hexdigest() if visitor else ""
        if too_many(visitor_hash):
            return JsonResponse({"error": "too_many"}, status=429)

        enquiry = Enquiry(
            type=text(body, "type"),
            details={label: value for name, label in DETAILS.items() if (value := text(body, name))},
            marketing_consent=body.get("marketing_consent") is True,
            idempotency_key=key,
            visitor_hash=visitor_hash,
            **{field: text(body, name, 4000 if field == "description" else 200) for name, field in FIELDS.items()},
        )
        rule = next((r for r in RoutingRule.objects.filter(active=True).select_related("assign_to") if r.fits(enquiry)), None)
        if rule and rule.assign_to and rule.assign_to.is_active:
            enquiry.assigned_to = rule.assign_to
            enquiry.status = Enquiry.Status.ROUTED
        addresses = {rule.notify_email, rule.assign_to.email if rule.assign_to else ""} - {""} if rule else set()
        enquiry.notify_to = sorted(addresses) or settings.NOTIFY_EMAILS
        enquiry.full_clean(validate_unique=False)
    except ValidationError as error:
        return JsonResponse({"errors": error.message_dict}, status=422)

    try:
        with transaction.atomic():
            enquiry.save()
            record("website", "enquiry received", enquiry, {"type": enquiry.type, "assigned_to": str(enquiry.assigned_to or "")})
    except IntegrityError:
        # The same form was sent twice at the same moment, and the other request saved it first.
        existing = key and Enquiry.objects.filter(idempotency_key=key).first()
        if not existing:
            raise
        enquiry = existing
    return JsonResponse({"reference": enquiry.reference}, status=201)


@require_GET
def health(request):
    with connection.cursor() as cursor:
        cursor.execute("SELECT 1")
    return JsonResponse({"status": "ok"})
