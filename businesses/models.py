from django.conf import settings
from django.db import models


class Business(models.Model):
    SHORTCODE_TYPES = [
        ('paybill', 'Paybill'),
        ('till', 'Till Number'),
    ]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='businesses',
    )
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    shortcode = models.CharField(max_length=10)
    shortcode_type = models.CharField(max_length=10, choices=SHORTCODE_TYPES, default='paybill')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name