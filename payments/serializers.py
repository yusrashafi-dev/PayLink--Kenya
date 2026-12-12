from rest_framework import serializers
from .models import PaymentLink


class PaymentLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentLink
        fields = ['id', 'business', 'title', 'description', 'amount', 'slug', 'status', 'created_at']
        read_only_fields = ['id', 'slug', 'created_at']

    def validate_business(self, business):
        request = self.context['request']
        if business.owner != request.user:
            raise serializers.ValidationError("You can only create links for your own businesses.")
        return business

    def validate_amount(self, value):
        if value < 1:
            raise serializers.ValidationError("Amount must be at least 1.")
        return value


class PublicPaymentLinkSerializer(serializers.ModelSerializer):
    business_name = serializers.CharField(source='business.name', read_only=True)

    class Meta:
        model = PaymentLink
        fields = ['title', 'description', 'amount', 'slug', 'business_name']