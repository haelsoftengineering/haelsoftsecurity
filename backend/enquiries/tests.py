import csv
import io
from unittest import mock

from django.contrib.auth.models import Group, User
from django.core import mail
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.urls import reverse

from .models import AuditEntry, Enquiry, RoutingRule

TOKEN = "t" * 40
QUOTE = {
    "type": "quote", "type_label": "Quote", "source": "Header", "fullName": "Ada Test", "email": "ada@example.com", "phone": "+2348000000000",
    "location": "Ikeja, Lagos", "solution": "CCTV", "customerType": "SME", "description": "Eight cameras for a shop", "marketing_consent": False,
}


@override_settings(ENQUIRY_API_TOKEN=TOKEN, SECURE_SSL_REDIRECT=False, NOTIFY_EMAILS=["team@example.com"], STORAGES={"staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"}})
class Base(TestCase):
    def send(self, token=TOKEN, **changes):
        return self.client.post("/api/enquiries", QUOTE | changes, content_type="application/json", headers={"Authorization": f"Bearer {token}"})

    def person(self, name, *roles):
        user = User.objects.create_user(name, f"{name}@example.com", "a long password 1", is_staff=True)
        user.groups.set(Group.objects.filter(name__in=roles))
        return user

    def enquiry(self, **changes):
        fields = {"type": "quote", "full_name": "Ada Test", "email": "ada@example.com", "phone": "+2348000000000", "location": "Lagos", "description": "Cameras"}
        return Enquiry.objects.create(**fields | changes)


class ApiTests(Base):
    def test_saves_the_enquiry_and_returns_its_reference(self):
        response = self.send(quantity="8", unknown="ignored")
        self.assertEqual(response.status_code, 201)
        enquiry = Enquiry.objects.get()
        self.assertEqual(response.json(), {"reference": enquiry.reference})
        self.assertEqual((enquiry.full_name, enquiry.status), ("Ada Test", "submitted"))
        self.assertEqual(enquiry.details, {"Type of customer": "SME", "Number of cameras, doors or sites": "8"})

    def test_refuses_a_wrong_or_short_token(self):
        self.assertEqual(self.send(token="wrong").status_code, 401)
        self.assertEqual(self.send(token="é").status_code, 401)
        with override_settings(ENQUIRY_API_TOKEN=""):
            self.assertEqual(self.send(token="").status_code, 503)
        self.assertEqual(Enquiry.objects.count(), 0)

    def test_refuses_bad_data(self):
        for changes in ({"type": "other"}, {"email": "no"}, {"fullName": ""}, {"description": "x" * 4001}, {"location": ["a"]}):
            self.assertEqual(self.send(**changes).status_code, 422, changes)
        self.assertEqual(self.client.post("/api/enquiries", "[]", content_type="application/json", headers={"Authorization": f"Bearer {TOKEN}"}).status_code, 400)
        self.assertEqual(self.client.get("/api/enquiries").status_code, 405)

    def test_sending_twice_saves_once(self):
        first, second = self.send(idempotency_key="k1"), self.send(idempotency_key="k1")
        self.assertEqual(first.json(), second.json())
        self.assertEqual(Enquiry.objects.count(), 1)

    def test_limits_one_visitor_without_blocking_others(self):
        for _ in range(5):
            self.assertEqual(self.send(visitor="1.2.3.4").status_code, 201)
        self.assertEqual(self.send(visitor="1.2.3.4").status_code, 429)
        self.assertEqual(self.send(visitor="5.6.7.8").status_code, 201)
        self.assertFalse(Enquiry.objects.filter(visitor_hash__contains="1.2.3").exists())

    def test_first_fitting_rule_assigns_the_owner(self):
        sales, support = self.person("sales", "Sales user"), self.person("support", "Support user")
        RoutingRule.objects.create(position=1, type="maintenance", assign_to=support)
        RoutingRule.objects.create(position=2, type="quote", location_contains="lagos", assign_to=sales)
        self.send()
        self.send(type="maintenance")
        self.send(location="Abuja")
        self.assertEqual([(e.assigned_to, e.status) for e in Enquiry.objects.order_by("pk")], [(sales, "routed"), (support, "routed"), (None, "submitted")])


class AccessTests(Base):
    def test_each_role_sees_only_its_own_enquiries(self):
        sales, support, manager = self.person("sales", "Sales user"), self.person("support", "Support user"), self.person("manager", "Enquiry manager")
        mine = self.enquiry(assigned_to=sales)
        other = self.enquiry()
        fault = self.enquiry(type="maintenance", assigned_to=support)
        misrouted = self.enquiry(type="maintenance", assigned_to=sales)
        expected = {sales: {mine}, support: {fault}, manager: {mine, other, fault, misrouted}, self.person("nobody"): set()}
        for user, enquiries in expected.items():
            self.assertEqual(set(Enquiry.objects.visible_to(user)), enquiries, user)
        self.client.force_login(sales)
        self.assertEqual(self.client.get(reverse("admin:enquiries_enquiry_change", args=[mine.pk])).status_code, 200)
        self.assertRedirects(self.client.get(reverse("admin:enquiries_enquiry_change", args=[other.pk])), reverse("admin:index"))
        for page in ("admin:auth_user_changelist", "admin:enquiries_routingrule_changelist", "admin:enquiries_auditentry_changelist"):
            self.assertEqual(self.client.get(reverse(page)).status_code, 403, page)

    def change(self, enquiry, **changes):
        data = {"status": enquiry.status, "notes-TOTAL_FORMS": "1", "notes-INITIAL_FORMS": "0", "notes-0-text": ""} | changes
        return self.client.post(reverse("admin:enquiries_enquiry_change", args=[enquiry.pk]), data)

    def test_sales_can_update_but_not_reassign_or_rewrite(self):
        sales, other = self.person("sales", "Sales user"), self.person("other", "Sales user")
        enquiry = self.enquiry(assigned_to=sales)
        self.client.force_login(sales)
        self.assertEqual(self.change(enquiry, status="qualified", assigned_to=other.pk, full_name="Changed", **{"notes-0-text": "Called back"}).status_code, 302)
        enquiry.refresh_from_db()
        self.assertEqual((enquiry.status, enquiry.assigned_to, enquiry.full_name), ("qualified", sales, "Ada Test"))
        self.assertEqual(enquiry.notes.get().author, sales)
        self.assertEqual(AuditEntry.objects.get(action="changed enquiry").changes, {"status": "qualified"})
        self.assertFalse(AuditEntry.objects.filter(changes__icontains="Called back").exists())

    def test_closing_needs_a_reason(self):
        self.client.force_login(self.person("manager", "Enquiry manager"))
        enquiry = self.enquiry()
        self.assertContains(self.change(enquiry, status="lost"), "Give a short reason")
        self.assertEqual(self.change(enquiry, status="lost", outcome_reason="Chose another supplier").status_code, 302)

    def test_export_is_limited_recorded_and_safe_in_a_spreadsheet(self):
        manager, sales = self.person("manager", "Enquiry manager"), self.person("sales", "Sales user")
        enquiry = self.enquiry(organisation='=HYPERLINK("http://bad")', assigned_to=sales)
        data = {"action": "export_csv", "_selected_action": [enquiry.pk]}
        self.client.force_login(sales)
        self.assertNotIn("text/csv", self.client.post(reverse("admin:enquiries_enquiry_changelist"), data).headers["Content-Type"])
        self.client.force_login(manager)
        response = self.client.post(reverse("admin:enquiries_enquiry_changelist"), data)
        row = next(csv.DictReader(io.StringIO(response.content.decode("utf-8-sig"))))
        self.assertTrue(row["organisation"].startswith("'="))
        self.assertEqual(AuditEntry.objects.get(action="exported enquiries").actor, "manager")

    def test_nobody_can_change_the_audit_log(self):
        self.client.force_login(User.objects.create_superuser("boss", password="a long password 1"))
        entry = AuditEntry.objects.first()
        self.assertEqual(self.client.post(reverse("admin:enquiries_auditentry_delete", args=[entry.pk]), {"post": "yes"}).status_code, 403)
        self.assertEqual(self.client.post(reverse("admin:enquiries_auditentry_change", args=[entry.pk]), {"actor": "x"}).status_code, 403)

    def test_user_changes_are_recorded_without_the_password(self):
        self.client.force_login(User.objects.create_superuser("boss", password="a long password 1"))
        response = self.client.post(reverse("admin:auth_user_add"), {"username": "new", "usable_password": "true", "password1": "horse battery 9 staple", "password2": "horse battery 9 staple"})
        self.assertEqual(response.status_code, 302)
        self.assertNotIn("horse", str(AuditEntry.objects.get(action="added user").changes))

    def test_repeated_wrong_passwords_lock_the_account(self):
        self.person("sales", "Sales user")
        for _ in range(5):
            self.client.post("/admin/login/", {"username": "sales", "password": "wrong"})
        self.assertEqual(self.client.post("/admin/login/", {"username": "sales", "password": "a long password 1"}).status_code, 429)
        self.assertTrue(AuditEntry.objects.filter(action="sign-in locked").exists())


@override_settings(EMAIL_HOST="mail.example.com")
class EmailTests(Base):
    def run_command(self):
        call_command("send_enquiry_emails", stderr=io.StringIO())

    def test_team_email_has_no_customer_details_and_goes_once(self):
        self.send()
        self.run_command()
        self.run_command()
        message = mail.outbox[0]
        self.assertEqual((len(mail.outbox), message.to), (1, ["team@example.com"]))
        for private in ("Ada", "ada@", "+234", "Eight cameras"):
            self.assertNotIn(private, message.subject + message.body)

    @override_settings(ACKNOWLEDGEMENT_TEXT="Dear {name},\\nYour reference is {reference}. 100% {other}")
    def test_customer_is_told_only_when_text_is_approved(self):
        self.send(fullName="{reference} Ada")
        self.run_command()
        enquiry = Enquiry.objects.get()
        self.assertEqual(mail.outbox[1].to, ["ada@example.com"])
        self.assertIn(f"Your reference is {enquiry.reference}. 100% {{other}}", mail.outbox[1].body)
        self.assertEqual(enquiry.status, "acknowledged")

    def test_a_failed_email_keeps_the_enquiry_and_is_tried_again(self):
        self.send()
        with mock.patch("enquiries.management.commands.send_enquiry_emails.send_mail", side_effect=ConnectionRefusedError):
            self.run_command()
        self.assertEqual(Enquiry.objects.get().email_attempts, 1)
        self.run_command()
        self.assertEqual(len(mail.outbox), 1)


class SignInTests(Base):
    def attempt(self, password, forwarded):
        return self.client.post(reverse("admin:login"), {"username": "boss", "password": password}, headers={"X-Forwarded-For": forwarded})

    @override_settings(TRUSTED_PROXIES=1)
    def test_wrong_passwords_lock_out_the_real_address_only(self):
        self.person("boss")
        for number in range(5):
            # The visitor forges the first entry. The proxy adds the second.
            response = self.attempt("wrong", f"10.0.0.{number}, 203.0.113.5")
        self.assertEqual(response.status_code, 429)
        self.assertEqual(self.attempt("a long password 1", "203.0.113.5").status_code, 429)
        self.assertEqual(self.attempt("a long password 1", "203.0.113.6").status_code, 302)
