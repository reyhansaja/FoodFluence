<?php

namespace App\Services;

use App\Models\Campaign;
use App\Models\EscrowTransaction;
use App\Models\Merchant;
use App\Models\MerchantActivityLog;
use App\Models\MerchantBankAccount;
use App\Models\PaymentTransaction;
use Illuminate\Support\Facades\DB;

class EscrowService
{
    public function balance(Merchant $merchant): float
    {
        return round((float) EscrowTransaction::query()
            ->where('merchant_id', $merchant->id)
            ->where('status', 'completed')
            ->sum('amount'), 2);
    }

    public function campaignBalance(Campaign $campaign): float
    {
        return round((float) EscrowTransaction::query()
            ->where('campaign_id', $campaign->id)
            ->where('status', 'completed')
            ->sum('amount'), 2);
    }

    public function refundableAmount(Campaign $campaign): float
    {
        return max(0.0, $this->campaignBalance($campaign));
    }

    public function hasPendingRefund(Campaign $campaign): bool
    {
        return PaymentTransaction::query()
            ->where('campaign_id', $campaign->id)
            ->where('type', PaymentTransaction::TYPE_REFUND)
            ->whereIn('status', ['pending', 'refund_pending', 'processing'])
            ->exists();
    }

    /**
     * Catat deposit yang sudah dibayar lewat Xendit Invoice.
     * Idempotent: transaksi yang sudah paid tidak dicatat dua kali.
     */
    public function applyDepositPaid(PaymentTransaction $transaction): bool
    {
        return DB::transaction(function () use ($transaction): bool {
            /** @var PaymentTransaction $locked */
            $locked = PaymentTransaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === 'paid') {
                return false;
            }

            $locked->update([
                'status' => 'paid',
                'paid_at' => $locked->paid_at ?? now(),
            ]);

            $campaign = $locked->campaign;

            EscrowTransaction::create([
                'campaign_id' => $locked->campaign_id,
                'merchant_id' => $locked->merchant_id,
                'creator_id' => $campaign?->creator_id,
                'type' => 'coupon_deposit',
                'amount' => (float) $locked->amount,
                'status' => 'completed',
                'payment_gateway_ref' => $locked->external_id,
                'metadata' => [
                    'payment_transaction_id' => $locked->id,
                    'source' => 'xendit_invoice',
                ],
            ]);

            if ($campaign instanceof Campaign && in_array($campaign->status, ['bid_accepted', 'open_bidding', 'draft'], true)) {
                $campaign->update(['status' => 'escrow_funded']);
            }

            MerchantActivityLog::record(
                $locked->merchant_id,
                'deposit_paid',
                sprintf('Deposit kampanye %s berhasil dibayar (Rp%s).', $campaign->menu_name, number_format((float) $locked->amount, 0, ',', '.')),
                $locked->campaign_id,
            );

            return true;
        });
    }

    /**
     * @param  array<string, mixed>  $gatewayResponse
     */
    public function createRefund(Merchant $merchant, Campaign $campaign, MerchantBankAccount $bankAccount, float $amount, array $gatewayResponse = []): PaymentTransaction
    {
        return DB::transaction(function () use ($merchant, $campaign, $bankAccount, $amount, $gatewayResponse): PaymentTransaction {
            $refund = PaymentTransaction::create([
                'merchant_id' => $merchant->id,
                'campaign_id' => $campaign->id,
                'type' => PaymentTransaction::TYPE_REFUND,
                'external_id' => 'REF-'.$campaign->id.'-'.strtoupper(bin2hex(random_bytes(6))),
                'amount' => $amount,
                'status' => 'refund_pending',
                'payment_method' => 'xendit_payout',
                'gateway_ref' => $gatewayResponse['id'] ?? null,
                'raw_payload' => $gatewayResponse ?: null,
            ]);

            EscrowTransaction::create([
                'campaign_id' => $campaign->id,
                'merchant_id' => $merchant->id,
                'creator_id' => $campaign->creator_id,
                'type' => 'refund',
                'amount' => -$amount,
                'status' => 'pending',
                'payment_gateway_ref' => $refund->external_id,
                'metadata' => [
                    'payment_transaction_id' => $refund->id,
                    'bank_account_id' => $bankAccount->id,
                ],
            ]);

            MerchantActivityLog::record(
                $merchant->id,
                'refund_requested',
                sprintf('Refund Rp%s diajukan untuk kampanye "%s".', number_format($amount, 0, ',', '.'), $campaign->menu_name),
                $campaign->id,
            );

            return $refund;
        });
    }

    public function applyRefundStatus(PaymentTransaction $transaction, string $status): void
    {
        DB::transaction(function () use ($transaction, $status): void {
            /** @var PaymentTransaction $locked */
            $locked = PaymentTransaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            $locked->update(['status' => $status]);

            EscrowTransaction::query()
                ->where('payment_gateway_ref', $locked->external_id)
                ->update(['status' => in_array($status, ['refunded', 'completed'], true) ? 'completed' : 'failed']);

            MerchantActivityLog::record(
                $locked->merchant_id,
                'refund_'.$status,
                sprintf('Refund %s untuk transaksi %s.', $status, $locked->external_id),
                $locked->campaign_id,
            );
        });
    }
}
