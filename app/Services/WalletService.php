<?php

namespace App\Services;

use App\Models\Campaign;
use App\Models\CouponRedemption;
use App\Models\Creator;
use App\Models\WalletLedger;
use App\Models\WithdrawalRequest;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\ValidationException;

class WalletService
{
    /**
     * Catat mutasi kredit ke ledger sekaligus memperbarui cache saldo kreator.
     * Saldo utama tetap bersumber dari ledger; kolom creators.wallet_balance hanya materialisasi.
     */
    public function credit(
        Creator $creator,
        float $amount,
        string $type,
        ?Campaign $campaign = null,
        ?Model $reference = null,
        ?string $description = null,
    ): WalletLedger {
        $locked = Creator::query()->whereKey($creator->getKey())->lockForUpdate()->firstOrFail();
        $balanceAfter = (float) $locked->wallet_balance + $amount;

        $locked->update(['wallet_balance' => $balanceAfter]);

        return WalletLedger::create([
            'creator_id' => $locked->id,
            'campaign_id' => $campaign?->id,
            'type' => $type,
            'amount' => $amount,
            'balance_after' => $balanceAfter,
            'reference_type' => $reference ? $reference::class : null,
            'reference_id' => $reference?->getKey(),
            'description' => $description,
        ]);
    }

    /**
     * Ledger komisi dari satu redemption kupon.
     */
    public function creditCommission(Creator $creator, Campaign $campaign, CouponRedemption $redemption): WalletLedger
    {
        return $this->credit(
            $creator,
            (float) $redemption->commission_amount,
            'commission',
            $campaign,
            $redemption,
            "Komisi kupon {$campaign->menu_name}",
        );
    }

    /**
     * Kunci saldo untuk pengajuan pencairan (available -> pending).
     */
    public function reserveForWithdrawal(Creator $creator, WithdrawalRequest $request): WalletLedger
    {
        $amount = (float) $request->amount;
        $available = (float) Creator::query()->whereKey($creator->getKey())->lockForUpdate()->firstOrFail()->wallet_balance;

        if ($amount > $available) {
            throw ValidationException::withMessages([
                'amount' => 'Nominal penarikan melebihi saldo tersedia.',
            ]);
        }

        return $this->credit(
            $creator,
            -$amount,
            'withdrawal_reserve',
            null,
            $request,
            "Penahanan saldo untuk pencairan {$request->reference_no}",
        );
    }

    /**
     * Kembalikan saldo setelah pencairan dipastikan gagal (entri pembalik, histori tidak dihapus).
     */
    public function reverseWithdrawal(WithdrawalRequest $request): WalletLedger
    {
        return $this->credit(
            $request->creator,
            (float) $request->amount,
            'withdrawal_reversal',
            null,
            $request,
            "Pengembalian saldo pencairan gagal {$request->reference_no}",
        );
    }
}
