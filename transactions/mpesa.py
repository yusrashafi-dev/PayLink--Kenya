import base64
import requests
from datetime import datetime
from decouple import config

BASE_URL = 'https://sandbox.safaricom.co.ke'


def get_access_token():
    response = requests.get(
        f'{BASE_URL}/oauth/v1/generate?grant_type=client_credentials',
        auth=(config('MPESA_CONSUMER_KEY'), config('MPESA_CONSUMER_SECRET')),
        timeout=30,
    )
    response.raise_for_status()
    return response.json()['access_token']


def format_phone(phone):
    phone = phone.strip().replace('+', '').replace(' ', '')
    if phone.startswith('0'):
        phone = '254' + phone[1:]
    elif phone.startswith(('7', '1')):
        phone = '254' + phone
    return phone


def stk_push(phone, amount, reference, description):
    shortcode = config('MPESA_SHORTCODE')
    passkey = config('MPESA_PASSKEY')
    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    password = base64.b64encode(f'{shortcode}{passkey}{timestamp}'.encode()).decode()

    payload = {
        'BusinessShortCode': shortcode,
        'Password': password,
        'Timestamp': timestamp,
        'TransactionType': 'CustomerPayBillOnline',
        'Amount': int(amount),
        'PartyA': phone,
        'PartyB': shortcode,
        'PhoneNumber': phone,
        'CallBackURL': config('MPESA_CALLBACK_URL') + '/api/transactions/callback/',
        'AccountReference': reference[:12],
        'TransactionDesc': description[:13],
    }
    response = requests.post(
        f'{BASE_URL}/mpesa/stkpush/v1/processrequest',
        json=payload,
        headers={'Authorization': f'Bearer {get_access_token()}'},
        timeout=30,
    )
    return response.json()