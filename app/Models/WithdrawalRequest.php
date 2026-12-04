<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WithdrawalRequest extends Model
{
    use HasFactory;

    public const PENDING = 'pending';

    public const PROCESSING = 'processing';

    public const SUCCESS = 'success';

    public const FAILED = 'failed';

    public const CANCELLED = 'cancelled';

    protected $fillable = [
        'creator_id',
        'reference_no',
        'iris_reference_no',
        'amount',
        'destination_type',
        'destination_code',
        'destination_account',
        'account_holder',
        'status',
        'failure_reason',
        'processed_at',
    ];

    protected $hidden = ['destination_account'];

    protected $casts = [
        'amount' => 'decimal:2',
        'destination_account' => 'encrypted',
        'processed_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(Creator::class);
    }

    public function maskedAccount(): string
    {
        $account = (string) $this->destination_account;

        return strlen($account) <= 4 ? $account : str_repeat('•', strlen($account) - 4).substr($account, -4);
    }
}
