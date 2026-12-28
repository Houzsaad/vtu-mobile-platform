from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models


class ProviderSettings(models.Model):
    class Provider(models.TextChoices):
        SMEPLUG = "smeplug", "SMEPlug"
        DODODATA = "dododata", "DodoData"
        VTPASS = "vtpass", "VTPass" 

    data_provider = models.CharField(max_length=20, choices=Provider.choices)
    airtime_provider = models.CharField(max_length=20, choices=Provider.choices)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Provider settings"
        verbose_name_plural = "Provider settings"

    def __str__(self):
        return f"Data: {self.data_provider} / Airtime: {self.airtime_provider}"

    def save(self, *args, **kwargs):
        self.pk = 1  # only one row ever
        super().save(*args, **kwargs)

    def clean(self):
        from wallet.models import DataPlan
        if self.data_provider and not DataPlan.objects.filter(
            provider=self.data_provider, is_active=True
        ).exists():
            raise ValidationError(
                {"data_provider": "This provider has no active data plans. "
                "Activate some plans first."}
            )

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(
            pk=1,
            defaults={
                "data_provider": settings.VTU_PROVIDER,
                "airtime_provider": settings.VTU_PROVIDER,
            },
        )
        return obj
    
# Create your models here.
