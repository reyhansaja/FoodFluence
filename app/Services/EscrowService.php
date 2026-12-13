<?php

namespace App\Services;

use App\Models\Campaign;
use App\Models\EscrowTransaction;
use App\Models\Merchant;
use App\Models\MerchantActivityLog;
use App\Models\MerchantBankAccount;
use App\Models\MidtransTransaction;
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
        return MidtransTransaction::query()
            ->where('campaign_id', $campaign->id)
            ->where('type', MidtransTransaction::TYPE_REFUND)
            ->whereIn('status', ['pending', 'refund_pending'])
            ->exists();
    }

    /**
     * Catat pembayaran deposit yang sudah settlement dari Midtrans.
     * Idempotent: transaksi yang sudah sukses tidak dicatat dua kali.
     */
    public function applyDepositPaid(MidtransTransaction $transaction): bool
    {
        return DB::transaction(function () use ($transaction): bool {
            /** @var MidtransTransaction $locked */
            $locked = MidtransTransaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === 'success') {
                return false;
            }

            $locked->update([
                'status' => 'success',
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
                'payment_gateway_ref' => $locked->order_id,
                'metadata' => [
                    'midtrans_transaction_id' => $locked->id,
                    'source' => 'midtrans_snap',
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
    public function createRefund(Merchant $merchant, Campaign $campaign, MerchantBankAccount $bankAccount, float $amount, array $gatewayResponse = []): MidtransTransaction
    {
        return DB::transaction(function () use ($merchant, $campaign, $bankAccount, $amount, $gatewayResponse): MidtransTransaction {
            $refund = MidtransTransaction::create([
                'merchant_id' => $merchant->id,
                'campaign_id' => $campaign->id,
                'type' => MidtransTransaction::TYPE_REFUND,
                'order_id' => 'REF-'.$campaign->id.'-'.strtoupper(bin2hex(random_bytes(6))),
                'amount' => $amount,
                'status' => 'refund_pending',
                'payment_method' => 'iris',
                'gateway_ref' => $gatewayResponse['reference_no'] ?? null,
                'raw_payload' => $gatewayResponse ?: null,
            ]);

            EscrowTransaction::create([
                'campaign_id' => $campaign->id,
                'merchant_id' => $merchant->id,
                'creator_id' => $campaign->creator_id,
                'type' => 'refund',
                'amount' => -$amount,
                'status' => 'pending',
                'payment_gateway_ref' => $refund->order_id,
                'metadata' => [
                    'midtrans_transaction_id' => $refund->id,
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

    public function applyRefundStatus(MidtransTransaction $transaction, string $status): void
    {
        DB::transaction(function () use ($transaction, $status): void {
            /** @var MidtransTransaction $locked */
            $locked = MidtransTransaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            $locked->update(['status' => $status]);

            EscrowTransaction::query()
                ->where('payment_gateway_ref', $locked->order_id)
                ->update(['status' => $status === 'refunded' ? 'completed' : 'failed']);

            MerchantActivityLog::record(
                $locked->merchant_id,
                'refund_'.$status,
                sprintf('Refund %s untuk transaksi %s.', $status, $locked->order_id),
                $locked->campaign_id,
            );
        });
    }
}
