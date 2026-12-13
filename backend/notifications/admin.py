from django.contrib import admin, messages

from .models import PushSubscription
from .services import send_push


@admin.register(PushSubscription)
class PushSubscriptionAdmin(admin.ModelAdmin):
    list_display = ("user", "device", "created_at")
    search_fields = ("user__username", "user__email")
    list_filter = ("created_at",)
    # Show only what is safe to see. The encryption keys stay hidden.
    fields = ("user", "endpoint", "created_at")
    readonly_fields = ("user", "endpoint", "created_at")
    actions = ["send_test"]

    def device(self, obj):
        return obj.endpoint[:50] + "..."

    def has_add_permission(self, request):
        return False

    @admin.action(description="Send a test notification to the selected users")
    def send_test(self, request, queryset):
        users = {sub.user for sub in queryset.select_related("user")}
        sent = sum(send_push(u, "Test notification", "This is a test from the admin.") for u in users)
        self.message_user(request, f"Sent to {sent} device(s).", messages.SUCCESS)
        
# Register your models here.
