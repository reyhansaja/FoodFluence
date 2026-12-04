<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Bid = pengajuan Creator ke sebuah Campaign (FR-06).
 * 'withdrawn' disimpan lewat kolom withdrawn_at agar enum lama tidak perlu diubah.
 */
class Bid extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'campaign_id',
        'creator_id',
        'bid_base_dp',
        'bid_commission_per_scan',
        'pitch_message',
        'proposal',
        'portfolio_url',
        'estimated_delivery',
        'ai_margin_fit_score',
        'ai_bep_coupons',
        'status',
        'reviewed_at',
        'reviewed_by',
        'withdrawn_at',
    ];

    protected $casts = [
        'bid_base_dp' => 'decimal:2',
        'bid_commission_per_scan' => 'decimal:2',
        'estimated_delivery' => 'date',
        'reviewed_at' => 'datetime',
        'withdrawn_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /** @return BelongsTo<Campaign, $this> */
    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }

    /** @return BelongsTo<Creator, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(Creator::class);
    }

    /** @return BelongsTo<User, $this> */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    /**
     * Status tampilan: withdrawn menang atas status tersimpan.
     */
    public function getDisplayStatusAttribute(): string
    {
        return $this->withdrawn_at ? 'withdrawn' : $this->status;
    }

    public function getIsPendingAttribute(): bool
    {
        return $this->status === 'pending' && $this->withdrawn_at === null;
    }

    /**
     * @param  Builder<Bid>  $query
     * @return Builder<Bid>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->whereNull('withdrawn_at')->whereIn('status', ['pending', 'accepted']);
    }
}
