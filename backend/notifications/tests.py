from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from notifications.models import PushSubscription

URL = "/api/notifications/subscribe/"
SUB = {"endpoint": "https://example.com/push/1", "keys": {"p256dh": "a", "auth": "b"}}


class SubscribeTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="pushuser", email="push@example.com", password="Passw0rd!x"
        )

    def test_requires_login(self):
        response = self.client.post(URL, SUB, format="json")
        self.assertIn(response.status_code, (401, 403))
        self.assertEqual(PushSubscription.objects.count(), 0)

    def test_saves_subscription_for_the_user(self):
        self.client.force_authenticate(self.user)
        response = self.client.post(URL, SUB, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(PushSubscription.objects.filter(user=self.user).count(), 1)

    def test_same_phone_twice_is_one_row(self):
        self.client.force_authenticate(self.user)
        self.client.post(URL, SUB, format="json")
        self.client.post(URL, SUB, format="json")
        self.assertEqual(PushSubscription.objects.count(), 1)
        
# Create your tests here.
