from django.contrib import admin
from django.urls import path, include

admin.site.site_header = 'PayLink Kenya · built by Yusra Shafi'
admin.site.site_title = 'PayLink Kenya Admin'

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
      path('api/businesses/', include('businesses.urls')), 
    path('api/payments/', include('payments.urls')),
        path('api/transactions/', include('transactions.urls')),
]
