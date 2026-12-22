import secrets

from django.conf import settings
from django.db import models
from django.db.models import Q
from django.utils import timezone

# No 0, O, 1, I or L, so a reference can be read out over the phone.
ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"


def new_reference():
    return f"HS-{timezone.localdate():%y}-{''.join(secrets.choice(ALPHABET) for _ in range(6))}"


class EnquiryQuerySet(models.QuerySet):
    def visible_to(self, user):
        """Managers see every enquiry. Everyone else sees only what is assigned to them and belongs to their role."""
        if user.has_perm("enquiries.view_all_enquiries"):
            return self
        roles = set(user.groups.values_list("name", flat=True))
        types = Q(pk__in=[])
        if "Sales user" in roles:
            types |= ~Q(type=Enquiry.Type.MAINTENANCE)
        if "Support user" in roles:
            types |= Q(type=Enquiry.Type.MAINTENANCE)
        return self.filter(types, assigned_to=user)


class Enquiry(models.Model):
    class Type(models.TextChoices):
        QUOTE = "quote", "Quote"
        SURVEY = "survey", "Consultation or site survey"
        PARTNER = "partner", "Partner or integrator"
        MAINTENANCE = "maintenance", "Maintenance"

    class Status(models.TextChoices):
        SUBMITTED = "submitted", "Submitted"
        ROUTED = "routed", "Routed"
        ACKNOWLEDGED = "acknowledged", "Acknowledged"
        QUALIFIED = "qualified", "Qualified"
        SURVEY = "survey", "Site survey"
        PROPOSAL = "proposal", "Proposal or quotation"
        WON = "won", "Won"
        LOST = "lost", "Lost"
        NURTURE = "nurture", "Nurture"
        AFTER_SALES = "after_sales", "After-sales"

    class Urgency(models.TextChoices):
        LOW = "low", "Low"
        NORMAL = "normal", "Normal"
        HIGH = "high", "High"

    # What the customer sent. Never edited afterwards.
    reference = models.CharField(max_length=16, unique=True, default=new_reference, editable=False)
    type = models.CharField(max_length=20, choices=Type)
    full_name = models.CharField(max_length=200)
    organisation = models.CharField(max_length=200, blank=True)
    email = models.EmailField()
    phone = models.CharField("phone or WhatsApp", max_length=40)
    contact_method = models.CharField("preferred reply", max_length=20, blank=True)
    location = models.CharField(max_length=200)
    solution = models.CharField(max_length=60, blank=True)
    product = models.CharField(max_length=200, blank=True)
    description = models.TextField()
    details = models.JSONField("other answers", default=dict, blank=True)
    source = models.CharField("sent from", max_length=200, blank=True)
    marketing_consent = models.BooleanField("agreed to marketing", default=False)
    submitted_at = models.DateTimeField("received", default=timezone.now, db_index=True)

    # What the team records.
    status = models.CharField(max_length=20, choices=Status, default=Status.SUBMITTED, db_index=True)
    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True, related_name="enquiries")
    fit = models.CharField("fit and project size", max_length=200, blank=True)
    urgency = models.CharField(max_length=10, choices=Urgency, blank=True)
    next_action = models.CharField(max_length=200, blank=True)
    follow_up_on = models.DateField(null=True, blank=True)
    survey_at = models.DateTimeField("site survey date", null=True, blank=True)
    quote_reference = models.CharField("quotation number", max_length=60, blank=True)
    outcome_reason = models.CharField("reason for the outcome", max_length=300, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Housekeeping, hidden in the admin.
    idempotency_key = models.CharField(max_length=64, unique=True, null=True, editable=False)
    visitor_hash = models.CharField(max_length=64, blank=True, db_index=True, editable=False)
    notify_to = models.JSONField(default=list, editable=False)
    team_notified_at = models.DateTimeField(null=True, editable=False)
    customer_notified_at = models.DateTimeField(null=True, editable=False)
    email_attempts = models.PositiveSmallIntegerField(default=0, editable=False)

    objects = EnquiryQuerySet.as_manager()

    class Meta:
        verbose_name_plural = "enquiries"
        ordering = ["-submitted_at"]
        permissions = [("view_all_enquiries", "Can see and assign every enquiry"), ("export_enquiry", "Can export enquiries")]

    def __str__(self):
        return self.reference


class Note(models.Model):
    enquiry = models.ForeignKey(Enquiry, models.CASCADE, related_name="notes")
    text = models.TextField()
    author = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "internal note"
        ordering = ["created_at"]

    def __str__(self):
        return f"Note on {self.enquiry}"


class RoutingRule(models.Model):
    """The first active rule that fits an enquiry decides who gets it."""

    position = models.PositiveSmallIntegerField(default=10, help_text="Rules are tried from the lowest number up.")
    type = models.CharField("type of enquiry", max_length=20, choices=Enquiry.Type, blank=True, help_text="Leave empty for any type.")
    solution = models.CharField(max_length=60, blank=True, help_text="Such as CCTV or Access control, as written in the form. Leave empty for any.")
    location_contains = models.CharField(max_length=100, blank=True, help_text="Such as Lagos. Leave empty for any location.")
    assign_to = models.ForeignKey(settings.AUTH_USER_MODEL, models.CASCADE, null=True, blank=True)
    notify_email = models.EmailField(blank=True, help_text="Told that an enquiry has arrived. The email contains no customer details.")
    active = models.BooleanField(default=True)

    class Meta:
        ordering = ["position", "pk"]

    def __str__(self):
        return f"Rule {self.position}: {self.get_type_display() or 'any type'}"

    def fits(self, enquiry):
        return (
            self.type in ("", enquiry.type)
            and self.solution.casefold() in ("", enquiry.solution.casefold())
            and self.location_contains.casefold() in enquiry.location.casefold()
        )


class AuditEntry(models.Model):
    """Who did what. Free text and customer details are never copied here, only the names of the fields that changed."""

    at = models.DateTimeField(auto_now_add=True, db_index=True)
    actor = models.CharField(max_length=150)
    action = models.CharField(max_length=60)
    subject = models.CharField(max_length=200)
    changes = models.JSONField(default=dict, blank=True)

    class Meta:
        verbose_name_plural = "audit log"
        ordering = ["-at", "-pk"]

    def __str__(self):
        return f"{self.action}: {self.subject}"
