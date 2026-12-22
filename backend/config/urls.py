from django.contrib import admin
from django.urls import path

from enquiries.views import create_enquiry, health

admin.site.site_header = "Haelsoft Security"
admin.site.site_title = "Haelsoft Security admin"
admin.site.index_title = "Enquiries and settings"
admin.site.site_url = None

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/enquiries", create_enquiry),
    path("health", health),
]
