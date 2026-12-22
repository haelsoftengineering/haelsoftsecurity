import csv

from django import forms
from django.contrib import admin
from django.db import models
from django.contrib.auth.admin import GroupAdmin, UserAdmin
from django.contrib.auth.models import Group, User
from django.http import HttpResponse
from django.utils import timezone
from django.utils.html import format_html, format_html_join

from .audit import record
from .models import AuditEntry, Enquiry, Note, RoutingRule

# Values of these fields are safe to keep in the audit log. For any other field, only its name is kept.
LOGGED = {"status", "assigned_to", "urgency", "follow_up_on", "survey_at", "position", "type", "active", "is_active", "is_staff", "is_superuser", "groups"}


def shown(value):
    if hasattr(value, "values_list"):  # several related records, such as groups
        return ", ".join(sorted(str(item) for item in value))
    return "" if value is None else str(value)


class AuditedAdmin(admin.ModelAdmin):
    """Records every add, change and delete made in the admin."""

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        changes = {field: shown(form.cleaned_data.get(field)) if field in LOGGED else "changed" for field in form.changed_data}
        record(request.user, f"{'changed' if change else 'added'} {self.opts.verbose_name}", obj, changes)

    def delete_model(self, request, obj):
        record(request.user, f"deleted {self.opts.verbose_name}", obj)
        super().delete_model(request, obj)

    def delete_queryset(self, request, queryset):
        for obj in queryset:
            record(request.user, f"deleted {self.opts.verbose_name}", obj)
        super().delete_queryset(request, queryset)


class NoteInline(admin.TabularInline):
    model = Note
    extra = 1
    fields = ["text", "author", "created_at"]
    readonly_fields = ["author", "created_at"]
    formfield_overrides = {models.TextField: {"widget": forms.Textarea(attrs={"rows": 2, "cols": 70})}}

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


class EnquiryForm(forms.ModelForm):
    def clean(self):
        data = super().clean()
        closing = {Enquiry.Status.WON, Enquiry.Status.LOST, Enquiry.Status.NURTURE}
        if data.get("status") in closing and not data.get("outcome_reason"):
            self.add_error("outcome_reason", "Give a short reason before you close this enquiry.")
        if data.get("status") == Enquiry.Status.SURVEY and not data.get("survey_at"):
            self.add_error("survey_at", "Enter the date agreed with the customer.")
        return data


class FollowUpFilter(admin.SimpleListFilter):
    title = "follow-up"
    parameter_name = "follow_up"

    def lookups(self, request, model_admin):
        return [("due", "Due today or earlier"), ("unassigned", "No one assigned")]

    def queryset(self, request, queryset):
        if self.value() == "due":
            return queryset.filter(follow_up_on__lte=timezone.localdate())
        if self.value() == "unassigned":
            return queryset.filter(assigned_to=None)
        return queryset


@admin.register(Enquiry)
class EnquiryAdmin(AuditedAdmin):
    form = EnquiryForm
    inlines = [NoteInline]
    list_display = ["reference", "type", "full_name", "organisation", "location", "status", "assigned_to", "follow_up_on", "submitted_at"]
    list_filter = ["status", FollowUpFilter, "type", "urgency", ("assigned_to", admin.RelatedOnlyFieldListFilter), "submitted_at"]
    search_fields = ["reference", "full_name", "organisation", "email", "phone", "location", "product"]
    list_select_related = ["assigned_to"]
    list_per_page = 50
    actions = ["export_csv"]
    received = ["reference", "type", "full_name", "organisation", "email", "phone", "contact_method", "location", "solution", "product", "description", "other_answers", "source", "marketing_consent", "submitted_at"]
    fieldsets = [
        ("Progress", {"fields": ["status", "assigned_to", "urgency", "fit", "next_action", "follow_up_on", "survey_at", "quote_reference", "outcome_reason"]}),
        ("What the customer sent", {"fields": received}),
    ]

    @admin.display(description="other answers")
    def other_answers(self, obj):
        return format_html("<dl class='answers'>{}</dl>", format_html_join("", "<div><dt>{}</dt><dd>{}</dd></div>", obj.details.items())) if obj.details else "None"

    def get_queryset(self, request):
        return super().get_queryset(request).visible_to(request.user)

    def get_readonly_fields(self, request, obj=None):
        return self.received + ([] if request.user.has_perm("enquiries.view_all_enquiries") else ["assigned_to"])

    def get_list_filter(self, request):
        return self.list_filter if request.user.has_perm("enquiries.view_all_enquiries") else ["status", "urgency", "submitted_at"]

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "assigned_to":
            kwargs["queryset"] = User.objects.filter(is_active=True, is_staff=True).order_by("username")
        return super().formfield_for_foreignkey(db_field, request, **kwargs)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser

    def has_export_permission(self, request):
        return request.user.has_perm("enquiries.export_enquiry")

    def save_model(self, request, obj, form, change):
        if "assigned_to" in form.changed_data and obj.assigned_to and obj.status == Enquiry.Status.SUBMITTED:
            obj.status = Enquiry.Status.ROUTED
        super().save_model(request, obj, form, change)

    def save_formset(self, request, form, formset, change):
        for note in formset.save(commit=False):
            note.author = request.user
            note.save()
            record(request.user, "added internal note", note.enquiry)
        formset.save_m2m()

    @admin.action(description="Export selected enquiries as CSV", permissions=["export"])
    def export_csv(self, request, queryset):
        response = HttpResponse("\ufeff", content_type="text/csv; charset=utf-8", headers={"Content-Disposition": f'attachment; filename="enquiries-{timezone.localdate()}.csv"', "Cache-Control": "no-store"})
        writer = csv.writer(response)
        names = ["reference", "type", "status", "submitted_at", "full_name", "organisation", "email", "phone", "location", "solution", "product", "description", "assigned_to", "follow_up_on", "outcome_reason", "marketing_consent"]
        writer.writerow(names)
        count = 0
        for enquiry in queryset.select_related("assigned_to"):
            writer.writerow([as_cell(getattr(enquiry, name)) for name in names])
            count += 1
        record(request.user, "exported enquiries", f"{count} enquiries")
        return response


def as_cell(value):
    """A spreadsheet runs text that starts with one of these signs as a formula. A leading quote stops that."""
    if hasattr(value, "tzinfo"):
        value = timezone.localtime(value).strftime("%Y-%m-%d %H:%M")
    value = "" if value is None else str(value)
    return f"'{value}" if value.startswith(("=", "+", "-", "@", "\t", "\r")) else value


@admin.register(RoutingRule)
class RoutingRuleAdmin(AuditedAdmin):
    list_display = ["position", "type", "solution", "location_contains", "assign_to", "notify_email", "active"]
    list_display_links = ["position"]

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "assign_to":
            kwargs["queryset"] = User.objects.filter(is_active=True, is_staff=True).order_by("username")
        return super().formfield_for_foreignkey(db_field, request, **kwargs)


@admin.register(AuditEntry)
class AuditEntryAdmin(admin.ModelAdmin):
    list_display = ["at", "actor", "action", "subject", "changes"]
    list_filter = ["action", "at"]
    search_fields = ["actor", "subject"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


admin.site.unregister(User)
admin.site.unregister(Group)


@admin.register(User)
class AuditedUserAdmin(AuditedAdmin, UserAdmin):
    pass


@admin.register(Group)
class AuditedGroupAdmin(AuditedAdmin, GroupAdmin):
    pass
