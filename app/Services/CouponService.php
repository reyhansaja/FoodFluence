<?php

namespace App\Services;

use App\Models\Campaign;
use App\Models\Coupon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CouponService
{
    /**
     * Status kampanye yang boleh menerbitkan kupon.
     */
    public const CLAIMABLE_STATUSES = ['bid_accepted', 'escrow_funded', 'dp_released', 'coupon_redeemed'];

    /**
     * Klaim kupon: cek kuota + status kampanye secara atomik, lalu terbitkan token.
     *
     * @return array{coupon: Coupon, token: string}
     */
    public function claim(Campaign $campaign, string $fingerprint): array
    {
        return DB::transaction(function () use ($campaign, $fingerprint) {
            $locked = Campaign::query()->whereKey($campaign->getKey())->lockForUpdate()->firstOrFail();

            if (! in_array($locked->status, self::CLAIMABLE_STATUSES, true)) {
                throw ValidationException::withMessages([
                    'campaign' => 'Kampanye ini belum aktif atau sudah berakhir.',
                ]);
            }

            if ($locked->coupons()->count() >= $locked->coupon_quota) {
                throw ValidationException::withMessages([
                    'campaign' => 'Kuota kupon kampanye ini sudah habis.',
                ]);
            }

            $alreadyClaimed = $locked->coupons()
                ->where('claimed_fingerprint', $fingerprint)
                ->where('status', 'claimed')
                ->where('expires_at', '>', now())
                ->exists();

            if ($alreadyClaimed) {
                throw ValidationException::withMessages([
                    'campaign' => 'Perangkat ini sudah memiliki kupon aktif untuk kampanye ini.',
                ]);
            }

            for ($attempt = 0; $attempt < 5; $attempt++) {
                $token = $this->newToken();

                $tokenHash = hash('sha256', $token);
                $codeHash = hash('sha256', $this->displayCode($token));

                if (Coupon::where('token_hash', $tokenHash)->exists() || Coupon::where('public_code_hash', $codeHash)->exists()) {
                    continue;
                }

                $coupon = $locked->coupons()->create([
                    'slug' => $locked->slug,
                    'token_hash' => $tokenHash,
                    'public_code_hash' => $codeHash,
                    'claimed_fingerprint' => $fingerprint,
                    'status' => 'claimed',
                    'claimed_at' => now(),
                    'expires_at' => now()->addMinutes((int) config('foodfluence.coupon.ttl_minutes')),
                ]);

                return ['coupon' => $coupon, 'token' => $token];
            }

            throw ValidationException::withMessages([
                'campaign' => 'Gagal membuat kode kupon unik, silakan coba lagi.',
            ]);
        });
    }

    /**
     * Kode manual diturunkan dari token (HMAC + APP_KEY), jadi tidak ada plaintext di database.
     */
    public function displayCode(string $token): string
    {
        $digest = hash_hmac('sha256', $token, (string) config('app.key'));
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $code = '';

        for ($i = 0; $i < 6; $i++) {
            $code .= $alphabet[ord($digest[$i]) % 32];
        }

        return 'FFC-'.$code;
    }

    public function findByToken(string $token): ?Coupon
    {
        $coupon = Coupon::byToken($token)->first();

        if ($coupon && $coupon->is_expired) {
            $coupon->update(['status' => 'expired']);
        }

        return $coupon;
    }

    public function findByCode(string $code): ?Coupon
    {
        return Coupon::where('public_code_hash', hash('sha256', strtoupper(trim($code))))->first();
    }

    public function fingerprint(string $ip, ?string $userAgent): string
    {
        return hash('sha256', $ip.'|'.($userAgent ?? 'unknown'));
    }

    private function newToken(): string
    {
        return rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
    }
}
