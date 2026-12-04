<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MerchantActivityLog extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'merchant_id',
        'activity_type',
        'description',
        'reference_id',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /** @return BelongsTo<Merchant, $this> */
    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public static function record(int $merchantId, string $activityType, string $description, ?int $referenceId = null): self
    {
        return self::create([
            'merchant_id' => $merchantId,
            'activity_type' => $activityType,
            'description' => $description,
            'reference_id' => $referenceId,
        ]);
    }
}
