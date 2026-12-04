<?php

return [
    'coupon' => [
        // Masa aktif QR setelah klaim (menit), default sesuai PRD utama.
        'ttl_minutes' => (int) env('COUPON_QR_TTL_MINUTES', 120),
    ],

    'withdrawal' => [
        'min_amount' => (int) env('WITHDRAWAL_MIN_AMOUNT', 50000),
        'max_amount' => (int) env('WITHDRAWAL_MAX_AMOUNT', 5000000),
    ],

    'midtrans' => [
        'iris' => [
            'api_key' => env('MIDTRANS_IRIS_API_KEY'),
            'merchant_key' => env('MIDTRANS_IRIS_MERCHANT_KEY'),
            'base_url' => env('MIDTRANS_IRIS_BASE_URL', 'https://app.sandbox.midtrans.com/iris/api/v1'),
            'callback_token' => env('MIDTRANS_IRIS_CALLBACK_TOKEN'),
        ],
    ],
];
