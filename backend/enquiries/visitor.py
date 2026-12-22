from ipaddress import ip_address

from django.conf import settings


def address(request):
    """The visitor's address. Each trusted proxy adds one entry to the right of X-Forwarded-For, so entries further left may be forged."""
    direct = request.META.get("REMOTE_ADDR", "")
    if not settings.TRUSTED_PROXIES:
        return direct
    entries = [item.strip() for item in request.META.get("HTTP_X_FORWARDED_FOR", "").split(",")]
    try:
        return str(ip_address(entries[-settings.TRUSTED_PROXIES]))
    except (IndexError, ValueError):
        return direct
