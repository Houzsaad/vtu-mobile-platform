from django.contrib import admin
from .models import ProviderSettings


@admin.register(ProviderSettings)
class ProviderSettingsAdmin(admin.ModelAdmin):
    list_display = ("data_provider", "airtime_provider", "updated_at")

    def has_add_permission(self, request):
        return not ProviderSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False
    
# Register your models here.
