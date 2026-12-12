from rest_framework import serializers
from .models import Transaction


class TransactionSerializer(serializers.ModelSerializer):
    link_title = serializers.CharField(source='payment_link.title', read_only=True)

    class Meta:
        model = Transaction
        fields = ['id', 'link_title', 'phone_number', 'amount', 'status',
                  'mpesa_receipt_number', 'result_description', 'created_at']