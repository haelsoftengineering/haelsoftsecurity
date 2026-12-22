from django.contrib.auth.management import create_permissions

ROLES = {
    # Sees every enquiry, assigns owners and exports. Does not manage users.
    "Enquiry manager": ["view_enquiry", "change_enquiry", "view_all_enquiries", "export_enquiry", "view_note", "add_note", "view_routingrule", "add_routingrule", "change_routingrule", "delete_routingrule", "view_auditentry"],
    # Quote, survey and partner enquiries assigned to them.
    "Sales user": ["view_enquiry", "change_enquiry", "view_note", "add_note"],
    # Maintenance requests assigned to them.
    "Support user": ["view_enquiry", "change_enquiry", "view_note", "add_note"],
}


def create_roles(sender, **kwargs):
    """Adds each role once. Later changes that an administrator makes to a role are kept."""
    from django.contrib.auth.models import Group, Permission

    create_permissions(sender, verbosity=0)
    for name, codenames in ROLES.items():
        group, created = Group.objects.get_or_create(name=name)
        if created:
            group.permissions.set(Permission.objects.filter(content_type__app_label="enquiries", codename__in=codenames))
