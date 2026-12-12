from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import PaymentLink
from .serializers import PaymentLinkSerializer, PublicPaymentLinkSerializer


class PaymentLinkListCreateView(generics.ListCreateAPIView):
    serializer_class = PaymentLinkSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return PaymentLink.objects.filter(business__owner=self.request.user)


class PaymentLinkDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PaymentLinkSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return PaymentLink.objects.filter(business__owner=self.request.user)


class PublicPaymentLinkView(generics.RetrieveAPIView):
    serializer_class = PublicPaymentLinkSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'

    def get_queryset(self):
        return PaymentLink.objects.filter(status='active')