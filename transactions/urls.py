from django.urls import path
from .views import InitiatePaymentView, MpesaCallbackView, TransactionStatusView, DashboardView

urlpatterns = [
    path('pay/', InitiatePaymentView.as_view(), name='pay'),
    path('callback/', MpesaCallbackView.as_view(), name='mpesa-callback'),
    path('status/<int:pk>/', TransactionStatusView.as_view(), name='transaction-status'),
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
]