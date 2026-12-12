from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import PushSubscription


class SubscribeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        sub = request.data
        keys = sub.get("keys") or {}
        endpoint = sub.get("endpoint")
        p256dh = keys.get("p256dh")
        auth = keys.get("auth")
        if not (endpoint and p256dh and auth):
            return Response({"detail": "Invalid subscription."}, status=400)

        # The same phone logging in as another user moves the subscription to that user
        PushSubscription.objects.update_or_create(
            endpoint=endpoint,
            defaults={"user": request.user, "p256dh": p256dh, "auth": auth},
        )
        return Response({"status": "subscribed"}, status=201)


class UnsubscribeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        PushSubscription.objects.filter(
            user=request.user, endpoint=request.data.get("endpoint", "")
        ).delete()
        return Response({"status": "unsubscribed"})

# Create your views here.
