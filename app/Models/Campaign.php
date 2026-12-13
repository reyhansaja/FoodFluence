<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property CarbonImmutable|null $application_deadline
 * @property CarbonImmutable|null $content_deadline
 * @property CarbonImmutable|null $starts_at
 * @property CarbonImmutable|null $ends_at
 * @property CarbonImmutable|null $cancelled_at
 */
class Campaign extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'merchant_id',
        'creator_id',
        'slug',
        'menu_name',
        'description',
        'deliverable_note',
        'category',
        'product_photo',
        'menu_price',
        'hpp_cost',
        'discount_percent',
        'min_order_amount',
        'coupon_quota',
        'coupons_redeemed',
        'max_creators',
        'application_deadline',
        'content_deadline',
        'content_count',
        'starts_at',
        'ends_at',
        'base_dp_amount',
        'commission_per_scan',
        'platform_fee',
        'total_budget',
        'status',
        'cancelled_at',
        'ai_feasibility_status',
        'ai_break_even_coupons',
        'ai_projected_profit',
        'ai_suggestions',
    ];

    protected $casts = [
        'menu_price' => 'decimal:2',
        'hpp_cost' => 'decimal:2',
        'discount_percent' => 'decimal:2',
        'min_order_amount' => 'decimal:2',
        'base_dp_amount' => 'decimal:2',
        'commission_per_scan' => 'decimal:2',
        'platform_fee' => 'decimal:2',
        'total_budget' => 'decimal:2',
        'ai_projected_profit' => 'decimal:2',
        'ai_suggestions' => 'array',
        'application_deadline' => 'date',
        'content_deadline' => 'date',
        'starts_at' => 'date',
        'ends_at' => 'date',
        'cancelled_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public const STATUS_LABELS = [
        'draft' => 'DRAFT',
        'open_bidding' => 'PENDING_APPROVAL',
        'bid_accepted' => 'PENDING_PAYMENT',
        'escrow_funded' => 'ACTIVE',
        'dp_released' => 'ACTIVE',
        'coupon_redeemed' => 'ACTIVE',
        'completed' => 'COMPLETED',
    ];

    /** @return BelongsTo<Merchant, $this> */
    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    /** @return BelongsTo<Creator, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(Creator::class);
    }

    /** @return HasMany<Bid, $this> */
    public function bids(): HasMany
    {
        return $this->hasMany(Bid::class);
    }

    /** @return HasMany<Coupon, $this> */
    public function coupons(): HasMany
    {
        return $this->hasMany(Coupon::class);
    }

    /** @return HasMany<EscrowTransaction, $this> */
    public function escrowTransactions(): HasMany
    {
        return $this->hasMany(EscrowTransaction::class);
    }

    /** @return HasMany<CampaignPerformanceDaily, $this> */
    public function performanceDaily(): HasMany
    {
        return $this->hasMany(CampaignPerformanceDaily::class);
    }

    /** @return HasMany<MidtransTransaction, $this> */
    public function midtransTransactions(): HasMany
    {
        return $this->hasMany(MidtransTransaction::class);
    }

    /**
     * Kampanye masih boleh menerima pengajuan baru.
     */
    public function isOpenForApplications(): bool
    {
        if ($this->status !== 'open_bidding') {
            return false;
        }

        if ($this->application_deadline && $this->application_deadline->isPast()) {
            return false;
        }

        return $this->acceptedCreatorsCount() < $this->max_creators;
    }

    public function acceptedCreatorsCount(): int
    {
        return $this->bids()->where('status', 'accepted')->count();
    }

    /**
     * Status versi PRD merchant (DRAFT/PENDING_APPROVAL/.../CANCELLED).
     */
    public function getDisplayStatusAttribute(): string
    {
        if ($this->cancelled_at !== null) {
            return 'CANCELLED';
        }

        return array_key_exists($this->status, self::STATUS_LABELS)
            ? self::STATUS_LABELS[$this->status]
            : strtoupper((string) $this->status);
    }

    public function getIsEditableAttribute(): bool
    {
        return $this->status === 'draft' && $this->cancelled_at === null;
    }

    public function getProgressPercentAttribute(): float
    {
        if ($this->coupon_quota === 0) {
            return 0;
        }

        return round(($this->coupons_redeemed / $this->coupon_quota) * 100, 1);
    }

    public function getRemainingCouponsAttribute(): int
    {
        return $this->coupon_quota - $this->coupons_redeemed;
    }
}
