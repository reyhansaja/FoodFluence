<?php

namespace App\Services;

use App\Models\Campaign;
use App\Models\Cashier;
use App\Models\Coupon;
use App\Models\CouponRedemption;
use App\Models\CouponRedemptionAttempt;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RedemptionService
{
    public function __construct(
        private readonly CouponService $coupons,
        private readonly WalletService $wallet,
    ) {}

    /**
     * Pratinjau kupon sebelum kasir memasukkan nomor struk.
     *
     * @return array<string, mixed>
     */
    public function preview(Cashier $cashier, string $value, bool $asCode = false): array
    {
        $coupon = $this->resolve($value, $asCode);

        if (! $coupon) {
            $this->logAttempt($cashier, null, 'failed', 'Kupon tidak ditemukan');

            throw ValidationException::withMessages(['coupon' => 'Kupon tidak ditemukan.']);
        }

        $this->guard($cashier, $coupon, logAttempts: true);

        return $this->payload($coupon);
    }

    /**
     * Validasi + redemption atomik. Idempoten terhadap double submit:
     * kupon dikunci dan harus berstatus claimed.
     */
    public function redeem(Cashier $cashier, string $value, string $receiptNumber, float $amount, bool $asCode = false): CouponRedemption
    {
        return DB::transaction(function () use ($cashier, $value, $receiptNumber, $amount, $asCode) {
            $coupon = $asCode
                ? $this->coupons->findByCode($value)
                : $this->coupons->findByToken($value);

            if (! $coupon) {
                $this->logAttempt($cashier, null, 'failed', 'Kupon tidak ditemukan');

                throw ValidationException::withMessages(['coupon' => 'Kupon tidak ditemukan.']);
            }

            $coupon = Coupon::query()->whereKey($coupon->getKey())->lockForUpdate()->firstOrFail();
            $campaign = Campaign::query()->whereKey($coupon->campaign_id)->lockForUpdate()->firstOrFail();

            $this->guard($cashier, $coupon, $campaign, logAttempts: true);

            if ($amount < (float) $campaign->min_order_amount) {
                $this->logAttempt($cashier, $coupon, 'failed', 'Nominal di bawah minimum transaksi');

                throw ValidationException::withMessages([
                    'total_amount' => 'Nominal belanja belum memenuhi minimum transaksi Rp '.number_format((float) $campaign->min_order_amount, 0, ',', '.').'.',
                ]);
            }

            if (CouponRedemption::where('campaign_id', $campaign->id)->where('receipt_number', $receiptNumber)->exists()) {
                $this->logAttempt($cashier, $coupon, 'failed', 'Nomor struk sudah dipakai');

                throw ValidationException::withMessages([
                    'receipt_number' => 'Nomor struk ini sudah pernah dipakai pada kampanye yang sama.',
                ]);
            }

            $discount = round((float) $campaign->menu_price * (float) $campaign->discount_percent / 100, 2);
            $commission = (float) $campaign->commission_per_scan;

            $redemption = CouponRedemption::create([
                'campaign_id' => $campaign->id,
                'coupon_id' => $coupon->id,
                'cashier_id' => $cashier->id,
                'receipt_number' => $receiptNumber,
                'total_transaction_amount' => $amount,
                'discount_amount' => $discount,
                'commission_amount' => $commission,
            ]);

            $coupon->update(['status' => 'redeemed', 'redeemed_at' => now()]);
            $campaign->update(['coupons_redeemed' => $campaign->coupons_redeemed + 1]);

            if ($campaign->creator_id) {
                $campaign->loadMissing('creator');

                if ($campaign->creator) {
                    $this->wallet->creditCommission($campaign->creator, $campaign, $redemption);
                }
            }

            $this->logAttempt($cashier, $coupon, 'success');

            return $redemption->load(['coupon', 'campaign', 'campaign.creator']);
        });
    }

    private function resolve(string $value, bool $asCode): ?Coupon
    {
        $coupon = $asCode ? $this->coupons->findByCode($value) : $this->coupons->findByToken($value);

        if ($coupon) {
            $coupon->load(['campaign.merchant', 'campaign.creator']);
        }

        return $coupon;
    }

    /**
     * Aturan validasi yang sama untuk QR maupun kode manual.
     */
    private function guard(Cashier $cashier, Coupon $coupon, ?Campaign $campaign = null, bool $logAttempts = false): void
    {
        $campaign ??= $coupon->campaign;

        $fail = function (string $reason, string $field = 'coupon') use ($cashier, $coupon, $logAttempts) {
            if ($logAttempts) {
                $this->logAttempt($cashier, $coupon, 'failed', $reason);
            }

            throw ValidationException::withMessages([$field => $reason]);
        };

        if ($coupon->campaign->merchant_id !== $cashier->merchant_id) {
            $fail('Kupon ini bukan milik gerai Anda.');
        }

        if ($coupon->status === 'redeemed') {
            $fail('Kupon sudah pernah digunakan.');
        }

        if ($coupon->status === 'expired' || $coupon->expires_at?->isPast()) {
            $fail('Kupon sudah kedaluwarsa.');
        }

        if ($coupon->status !== 'claimed') {
            $fail('Status kupon tidak dapat divalidasi.');
        }

        if (! in_array($campaign->status, CouponService::CLAIMABLE_STATUSES, true)) {
            $fail('Kampanye sudah tidak aktif.');
        }

        if ($campaign->coupons_redeemed >= $campaign->coupon_quota) {
            $fail('Kuota redemption kampanye sudah habis.');
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Coupon $coupon): array
    {
        $campaign = $coupon->campaign;

        return [
            'token' => null,
            'campaign_id' => $campaign->id,
            'menu_name' => $campaign->menu_name,
            'brand_name' => $campaign->merchant->brand_name,
            'creator_name' => $campaign->creator?->username_social,
            'menu_price' => (float) $campaign->menu_price,
            'discount_percent' => (float) $campaign->discount_percent,
            'discount_amount' => round((float) $campaign->menu_price * (float) $campaign->discount_percent / 100, 2),
            'min_order_amount' => (float) $campaign->min_order_amount,
            'commission_amount' => (float) $campaign->commission_per_scan,
            'status' => $coupon->status,
            'expires_at' => $coupon->expires_at?->toIso8601String(),
        ];
    }

    private function logAttempt(Cashier $cashier, ?Coupon $coupon, string $status, ?string $reason = null): void
    {
        CouponRedemptionAttempt::create([
            'coupon_id' => $coupon?->id,
            'cashier_id' => $cashier->id,
            'attempt_status' => $status,
            'failure_reason' => $reason,
        ]);
    }
}
