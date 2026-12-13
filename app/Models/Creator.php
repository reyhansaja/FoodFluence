<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Creator extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'username_social',
        'base_dp_rate',
        'portofolio_url',
        'photos',
        'province',
        'city',
        'district',
        'village',
        'address',
        'postal_code',
        'latitude',
        'longitude',
        'wallet_balance',
        'pending_escrow_balance',
    ];

    protected $casts = [
        'photos' => 'array',
        'base_dp_rate' => 'decimal:2',
        'latitude' => 'decimal:7',
        'longitude' => 'decimal:7',
        'wallet_balance' => 'decimal:2',
        'pending_escrow_balance' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Username selalu disimpan tanpa '@' agar tampilan '@username' konsisten.
     */
    protected function usernameSocial(): Attribute
    {
        return Attribute::set(fn (string $value) => ltrim(trim($value), '@'));
    }

    /** @return HasMany<Campaign, $this> */
    public function campaigns(): HasMany
    {
        return $this->hasMany(Campaign::class);
    }

    /** @return HasMany<Bid, $this> */
    public function bids(): HasMany
    {
        return $this->hasMany(Bid::class);
    }
}
