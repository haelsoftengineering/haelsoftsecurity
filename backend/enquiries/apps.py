from django.apps import AppConfig
from django.db.models.signals import post_migrate


class EnquiriesConfig(AppConfig):
    name = "enquiries"

    def ready(self):
        from . import roles, signals  # noqa: F401

        post_migrate.connect(roles.create_roles, sender=self)
