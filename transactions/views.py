from django.db.models import Sum
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status
from payments.models import PaymentLink
from .models import Transaction
from .serializers import TransactionSerializer
from .mpesa import stk_push, format_phone


class InitiatePaymentView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        slug = request.data.get('slug')
        phone = format_phone(request.data.get('phone', ''))

        if len(phone) != 12 or not phone.startswith('254'):
            return Response({'error': 'Enter a valid phone number, e.g. 0712345678.'},
                            status=status.HTTP_400_BAD_REQUEST)
        try:
            link = PaymentLink.objects.get(slug=slug, status='active')
        except PaymentLink.DoesNotExist:
            return Response({'error': 'Payment link not found.'},
                            status=status.HTTP_404_NOT_FOUND)

        try:
            result = stk_push(phone, link.amount, link.slug, link.title)
        except Exception:
            return Response({'error': 'Could not reach M-PESA. Try again.'},
                            status=status.HTTP_502_BAD_GATEWAY)

        if result.get('ResponseCode') != '0':
            return Response({'error': result.get('errorMessage', 'M-PESA rejected the request.')},
                            status=status.HTTP_400_BAD_REQUEST)

        transaction = Transaction.objects.create(
            payment_link=link,
            phone_number=phone,
            amount=link.amount,
            merchant_request_id=result.get('MerchantRequestID', ''),
            checkout_request_id=result.get('CheckoutRequestID', ''),
        )
        return Response({'message': 'Check your phone and enter your M-PESA PIN.',
                         'transaction_id': transaction.id},
                        status=status.HTTP_201_CREATED)


class MpesaCallbackView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        callback = request.data.get('Body', {}).get('stkCallback', {})
        checkout_id = callback.get('CheckoutRequestID')

        try:
            transaction = Transaction.objects.get(checkout_request_id=checkout_id)
        except Transaction.DoesNotExist:
            return Response({'ResultCode': 0, 'ResultDesc': 'Accepted'})

        transaction.result_description = callback.get('ResultDesc', '')[:255]
        if callback.get('ResultCode') == 0:
            transaction.status = 'completed'
            items = callback.get('CallbackMetadata', {}).get('Item', [])
            for item in items:
                if item.get('Name') == 'MpesaReceiptNumber':
                    transaction.mpesa_receipt_number = item.get('Value', '')
        else:
            transaction.status = 'failed'
        transaction.save()
        return Response({'ResultCode': 0, 'ResultDesc': 'Accepted'})


class TransactionStatusView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            transaction = Transaction.objects.get(pk=pk)
        except Transaction.DoesNotExist:
            return Response({'error': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'status': transaction.status,
                         'receipt': transaction.mpesa_receipt_number,
                         'message': transaction.result_description})


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        transactions = Transaction.objects.filter(
            payment_link__business__owner=request.user
        )
        total = transactions.filter(status='completed').aggregate(total=Sum('amount'))['total'] or 0
        recent = transactions.order_by('-created_at')[:20]
        return Response({
            'total_collected': total,
            'completed': transactions.filter(status='completed').count(),
            'pending': transactions.filter(status='pending').count(),
            'failed': transactions.filter(status='failed').count(),
            'recent_transactions': TransactionSerializer(recent, many=True).data,
        })
