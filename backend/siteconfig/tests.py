from django.core.exceptions import ValidationError
from django.test import TestCase

from siteconfig.models import ProviderSettings


class ProviderSettingsTests(TestCase):
    def test_load_creates_one_row_from_env_default(self):
        with self.settings(VTU_PROVIDER="vtpass"):
            obj = ProviderSettings.load()
        self.assertEqual(obj.data_provider, "vtpass")
        self.assertEqual(obj.airtime_provider, "vtpass")
        self.assertEqual(ProviderSettings.objects.count(), 1)

    def test_only_one_row_ever(self):
        ProviderSettings(data_provider="vtpass", airtime_provider="vtpass").save()
        ProviderSettings(data_provider="smeplug", airtime_provider="smeplug").save()
        self.assertEqual(ProviderSettings.objects.count(), 1)

    def test_cannot_pick_data_provider_without_active_plans(self):
        s = ProviderSettings(data_provider="dododata", airtime_provider="dododata")
        with self.assertRaises(ValidationError):
            s.full_clean()
            
# Create your tests here.
