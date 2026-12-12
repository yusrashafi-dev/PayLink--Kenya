from django.urls import path
from .views import PaymentLinkListCreateView, PaymentLinkDetailView, PublicPaymentLinkView

urlpatterns = [
    path('', PaymentLinkListCreateView.as_view(), name='paymentlink-list'),
    path('<int:pk>/', PaymentLinkDetailView.as_view(), name='paymentlink-detail'),
    path('public/<slug:slug>/', PublicPaymentLinkView.as_view(), name='paymentlink-public'),
]