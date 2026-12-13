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
];
