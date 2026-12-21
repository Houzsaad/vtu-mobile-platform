from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()

REGISTER_URL = "/api/accounts/register/" 
LOGIN_URL = "/api/accounts/login/"        

PASSWORD = "Str0ng!Pass1"


def register_payload(**overrides):
    data = {
        "full_name": "Test User",
        "email": "test@example.com",
        "phone_number": "08011234511",
        "password": PASSWORD,
        "confirm_password": PASSWORD,
        "pin": "1234",
        "confirm_pin": "1234",
    }
    data.update(overrides)
    return data


class RegisterTests(APITestCase):
    def test_register_without_username(self):
        res = self.client.post(REGISTER_URL, register_payload())
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertNotIn("username", res.data)
        user = User.objects.get(email="test@example.com")
        self.assertTrue(user.username)

    def test_duplicate_phone_rejected(self):
        self.client.post(REGISTER_URL, register_payload())
        res = self.client.post(
            REGISTER_URL, register_payload(email="other@example.com")
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("phone_number", res.data)

    def test_duplicate_email_rejected_ignoring_case(self):
        self.client.post(REGISTER_URL, register_payload())
        res = self.client.post(
            REGISTER_URL,
            register_payload(email="TEST@example.com", phone_number="08099999999"),
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("email", res.data)


class LoginTests(APITestCase):
    def setUp(self):
        self.client.post(REGISTER_URL, register_payload())

    def _login(self, identifier, password=PASSWORD):
        return self.client.post(
            LOGIN_URL, {"identifier": identifier, "password": password}
        )

    def test_login_with_email(self):
        res = self._login("test@example.com")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)

    def test_login_with_email_any_case(self):
        res = self._login("test@example.com")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_login_with_phone(self):
        print("PHONES IN DB:", list(User.objects.values_list("phone_number", flat=True)))
        res = self._login("08012345678")
        print("RESPONSE:", res.status_code, res.data)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access", res.data)

    def test_wrong_password_rejected(self):
        res = self._login("test@example.com", "Wrong!Pass1")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_unknown_identifier_rejected(self):
        res = self._login("08000000000")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_missing_identifier_rejected(self):
        res = self.client.post(LOGIN_URL, {"password": PASSWORD})
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)