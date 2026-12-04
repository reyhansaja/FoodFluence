<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Coupon pelanggan. `token_hash` menyimpan SHA-256 token QR (bukan plaintext).
 * Kode manual tidak disimpan; diturunkan dari token (lihat CouponService::displayCode).
 */
class Coupon extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'campaign_id',
        'token_hash',
        'public_code_hash',
        'claimed_fingerprint',
        'slug',
        'status',
        'claimed_at',
        'redeemed_at',
        'expires_at',
    ];

    protected $hidden = [
        'token_hash',
        'public_code_hash',
        'claimed_fingerprint',
    ];

    protected $casts = [
        'claimed_at' => 'datetime',
        'redeemed_at' => 'datetime',
        'expires_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /** @return BelongsTo<Campaign, $this> */
    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }

    /** @return HasMany<CouponRedemption, $this> */
    public function redemptions(): HasMany
    {
        return $this->hasMany(CouponRedemption::class);
    }

    public function getIsExpiredAttribute(): bool
    {
        return $this->status === 'claimed' && $this->expires_at?->isPast() === true;
    }

    /**
     * @param  Builder<Coupon>  $query
     * @return Builder<Coupon>
     */
    public function scopeByToken(Builder $query, string $token): Builder
    {
        return $query->where('token_hash', hash('sha256', $token));
    }

    /**
     * @param  Builder<Coupon>  $query
     * @return Builder<Coupon>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->whereIn('status', ['claimed', 'redeemed']);
    }
}
