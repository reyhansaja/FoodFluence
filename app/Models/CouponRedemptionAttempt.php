<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Catatan audit percobaan validasi kupon (FR-09).
 */
class CouponRedemptionAttempt extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'coupon_id',
        'cashier_id',
        'attempt_status',
        'failure_reason',
    ];

    public function coupon(): BelongsTo
    {
        return $this->belongsTo(Coupon::class);
    }

    public function cashier(): BelongsTo
    {
        return $this->belongsTo(Cashier::class);
    }
}
