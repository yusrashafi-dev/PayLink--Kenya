from rest_framework import serializers
from .models import Business


class BusinessSerializer(serializers.ModelSerializer):
    class Meta:
        model = Business
        fields = ['id', 'name', 'description', 'shortcode', 'shortcode_type', 'created_at']
        read_only_fields = ['id', 'created_at']