from axes.signals import user_locked_out
from django.contrib.auth.signals import user_logged_in
from django.dispatch import receiver

from .audit import record


@receiver(user_logged_in)
def signed_in(sender, user, **kwargs):
    record(user, "signed in", user)


@receiver(user_locked_out)
def locked_out(sender, username, **kwargs):
    record("system", "sign-in locked", username or "unknown")
