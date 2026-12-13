import json
import logging

from django.conf import settings
from pywebpush import WebPushException, webpush

from .models import PushSubscription

logger = logging.getLogger(__name__)

def send_push(user, title, body, url="/dashboard"):
    """Send a notification to every device this user subscribed. Returns how many were sent."""
    if not (settings.VAPID_PRIVATE_KEY and settings.VAPID_CLAIM_EMAIL):
        return 0

    payload = json.dumps({"title": title, "body": body, "url": url})
    sent = 0
    for sub in PushSubscription.objects.filter(user=user):
        try:
            webpush(
                subscription_info={
                    "endpoint": sub.endpoint,
                    "keys": {"p256dh": sub.p256dh, "auth": sub.auth},
                },
                data=payload,
                vapid_private_key=settings.VAPID_PRIVATE_KEY,
                vapid_claims={"sub": settings.VAPID_CLAIM_EMAIL},
                ttl=3600,
                timeout=10,
            )
            sent += 1
        except WebPushException as exc:
            status = getattr(exc.response, "status_code", None)
            if status in (404, 410):
                sub.delete()          # the phone unsubscribed or the app was removed
            else:
                logger.warning("Push failed for subscription %s: %s", sub.pk, exc)
        except Exception:
            logger.exception("Unexpected push error for subscription %s", sub.pk)
    return sent
 