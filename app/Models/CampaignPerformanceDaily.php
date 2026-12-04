<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property CarbonImmutable|null $report_date
 */
class CampaignPerformanceDaily extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $table = 'campaign_performance_daily';

    protected $fillable = [
        'campaign_id',
        'report_date',
        'total_claimed',
        'total_redeemed',
        'total_sales',
        'total_commission',
    ];

    protected $casts = [
        'report_date' => 'date',
        'total_sales' => 'decimal:2',
        'total_commission' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /** @return BelongsTo<Campaign, $this> */
    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }
}
