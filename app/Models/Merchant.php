<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Merchant extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'owner_name',
        'email',
        'phone',
        'brand_name',
        'category',
        'area',
        'description',
        'logo_path',
        'photos',
        'province',
        'city',
        'district',
        'village',
        'address',
        'postal_code',
        'latitude',
        'longitude',
    ];

    protected $casts = [
        'photos' => 'array',
        'latitude' => 'decimal:7',
        'longitude' => 'decimal:7',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return HasMany<Campaign, $this> */
    public function campaigns(): HasMany
    {
        return $this->hasMany(Campaign::class);
    }

    /** @return HasMany<Cashier, $this> */
    public function cashiers(): HasMany
    {
        return $this->hasMany(Cashier::class);
    }

    /** @return HasMany<MerchantBankAccount, $this> */
    public function bankAccounts(): HasMany
    {
        return $this->hasMany(MerchantBankAccount::class);
    }

    /** @return HasMany<MerchantActivityLog, $this> */
    public function activityLogs(): HasMany
    {
        return $this->hasMany(MerchantActivityLog::class);
    }

    /** @return HasMany<MidtransTransaction, $this> */
    public function midtransTransactions(): HasMany
    {
        return $this->hasMany(MidtransTransaction::class);
    }
}
