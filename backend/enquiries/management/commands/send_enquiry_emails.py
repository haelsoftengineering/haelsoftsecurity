from datetime import timedelta

from django.conf import settings
from django.core.mail import send_mail
from django.core.management.base import BaseCommand
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from enquiries.audit import record
from enquiries.models import Enquiry

MAX_ATTEMPTS = 10


class Command(BaseCommand):
    help = "Sends waiting enquiry emails. Run it every minute. It runs apart from the website, so a slow mail server never delays a visitor."

    def handle(self, **options):
        if not settings.EMAIL_HOST:
            self.stdout.write("EMAIL_HOST is empty, so no email is sent.")
            return
        waiting = Q(team_notified_at=None) & ~Q(notify_to=[])
        if settings.ACKNOWLEDGEMENT_TEXT:
            waiting |= Q(customer_notified_at=None)
        # Old enquiries are left alone, so turning email on later does not write to past customers.
        recent = timezone.now() - timedelta(days=1)
        keys = list(Enquiry.objects.filter(waiting, submitted_at__gte=recent, email_attempts__lt=MAX_ATTEMPTS).values_list("pk", flat=True))
        for pk in keys:
            with transaction.atomic():
                enquiry = Enquiry.objects.select_for_update(skip_locked=True).filter(pk=pk).first()
                if enquiry:
                    self.send(enquiry)

    def send(self, enquiry):
        try:
            if enquiry.notify_to and not enquiry.team_notified_at:
                link = f"\n\nOpen it: {settings.ADMIN_URL}/admin/enquiries/enquiry/{enquiry.pk}/change/" if settings.ADMIN_URL else ""
                send_mail(f"New enquiry {enquiry.reference}", f"A new enquiry has arrived.\n\nType: {enquiry.get_type_display()}\nReference: {enquiry.reference}{link}", None, enquiry.notify_to)
                enquiry.team_notified_at = timezone.now()
            if settings.ACKNOWLEDGEMENT_TEXT and not enquiry.customer_notified_at:
                message = settings.ACKNOWLEDGEMENT_TEXT.replace("\\n", "\n").replace("{name}", enquiry.full_name).replace("{reference}", enquiry.reference)
                send_mail(f"We have your enquiry {enquiry.reference}", message, None, [enquiry.email])
                enquiry.customer_notified_at = timezone.now()
                if enquiry.status in (Enquiry.Status.SUBMITTED, Enquiry.Status.ROUTED):
                    enquiry.status = Enquiry.Status.ACKNOWLEDGED
                record("system", "acknowledgement sent", enquiry)
        except OSError as error:  # includes every smtplib error
            enquiry.email_attempts += 1
            self.stderr.write(f"{enquiry.reference}: {type(error).__name__}")
            if enquiry.email_attempts == MAX_ATTEMPTS:
                record("system", "email failed", enquiry)
        enquiry.save()
