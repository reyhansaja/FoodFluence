<?php

namespace App\Services;

use App\Models\PaymentTransaction;
use App\Models\WithdrawalRequest;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

/**
 * Klien Xendit: Invoice (money-in) dan Payouts (money-out).
 *
 * Autentikasi memakai HTTP Basic dengan secret key sebagai username dan
 * password kosong, lalu di-base64. Callback diverifikasi lewat header
 * `x-callback-token` yang dicocokkan dengan token dari dashboard.
 */
class XenditService
{
    public function isConfigured(): bool
    {
        return (string) config('services.xendit.secret_key') !== '';
    }

    /**
     * Buat invoice untuk deposit kampanye.
     *
     * @return array{invoice_id: string, invoice_url: string}
     */
    public function createInvoice(PaymentTransaction $transaction): array
    {
        $this->ensureConfigured();

        $campaign = $transaction->campaign;
        $merchant = $transaction->merchant;

        /** @var Response $response */
        $response = $this->client()
            ->post($this->url('/v2/invoices'), [
                'external_id' => $transaction->external_id,
                'amount' => (int) round((float) $transaction->amount),
                'currency' => 'IDR',
                'description' => 'Deposit kampanye '.($campaign->menu_name ?? 'FoodFluence'),
                'invoice_duration' => (int) config('services.xendit.invoice_duration_seconds'),
                'payer_email' => $merchant->email ?? $merchant->user?->email,
                'customer' => array_filter([
                    'given_names' => $merchant->owner_name ?? $merchant->brand_name,
                    'email' => $merchant->email ?? $merchant->user?->email,
                    'mobile_number' => $merchant->phone,
                ]),
                'items' => [[
                    'name' => mb_substr('Deposit '.($campaign->menu_name ?? 'Kampanye'), 0, 50),
                    'quantity' => 1,
                    'price' => (int) round((float) $transaction->amount),
                ]],
                'success_redirect_url' => route('merchant.finance.index'),
                'failure_redirect_url' => route('merchant.campaigns.show', $transaction->campaign_id),
            ])
            ->throw();

        /** @var array<string, mixed> $body */
        $body = $response->json();

        $invoiceId = (string) ($body['id'] ?? '');
        $invoiceUrl = (string) ($body['invoice_url'] ?? '');

        if ($invoiceId === '' || $invoiceUrl === '') {
            throw new RuntimeException('Xendit tidak mengembalikan invoice id / invoice url.');
        }

        return ['invoice_id' => $invoiceId, 'invoice_url' => $invoiceUrl];
    }

    /**
     * Verifikasi header `x-callback-token` dari Xendit.
     */
    public function verifyCallback(?string $token): bool
    {
        $expected = (string) config('services.xendit.callback_token');

        if ($expected === '' || $token === null || $token === '') {
            return false;
        }

        return hash_equals($expected, $token);
    }

    /**
     * Kirim payout ke rekening/e-wallet tujuan.
     *
     * @return array{id: string, status: string, reference_id: string}
     */
    public function createPayout(
        string $referenceId,
        string $channelCode,
        string $accountHolder,
        string $accountNumber,
        float $amount,
        string $description,
    ): array {
        $this->ensureConfigured();

        /** @var Response $response */
        $response = $this->client()
            ->withHeaders(['idempotency-key' => $referenceId])
            ->post($this->url('/v2/payouts'), [
                'reference_id' => $referenceId,
                'channel_code' => $channelCode,
                'channel_properties' => [
                    'account_holder_name' => $accountHolder,
                    'account_number' => $accountNumber,
                ],
                'amount' => (int) round($amount),
                'currency' => 'IDR',
                'description' => mb_substr($description, 0, 120),
                'type' => 'DIRECT_DISBURSEMENT',
            ])
            ->throw();

        /** @var array<string, mixed> $body */
        $body = $response->json();

        return [
            'id' => (string) ($body['id'] ?? ''),
            'status' => strtoupper((string) ($body['status'] ?? 'PENDING')),
            'reference_id' => (string) ($body['reference_id'] ?? $referenceId),
        ];
    }

    /**
     * Payout untuk pengajuan pencairan kreator.
     *
     * @return array{status: string, reference?: string, message?: string}
     */
    public function payoutWithdrawal(WithdrawalRequest $request): array
    {
        if (! $this->isConfigured()) {
            Log::info('Xendit belum dikonfigurasi; pencairan disimpan sebagai pending.', [
                'reference_no' => $request->reference_no,
            ]);

            return [
                'status' => 'dry_run',
                'message' => 'Kredensial Xendit belum diisi. Pengajuan tersimpan sebagai pending.',
            ];
        }

        try {
            $payout = $this->createPayout(
                $request->reference_no,
                $this->channelCode($request->destination_type, $request->destination_code),
                $request->account_holder,
                $request->destination_account,
                (float) $request->amount,
                'Pencairan saldo kreator FoodFluence',
            );
        } catch (\Throwable $exception) {
            Log::error('Xendit payout gagal', [
                'reference' => $request->reference_no,
                'error' => $exception->getMessage(),
            ]);

            return ['status' => 'pending', 'message' => 'Penyedia pencairan menolak/gagal dihubungi; status belum pasti.'];
        }

        return ['status' => 'processing', 'reference' => $payout['id']];
    }

    /**
     * Terjemahkan kode bank internal ke channel_code Xendit.
     * Bank: BCA, BNI, MANDIRI, BRI, PERMATA, ...
     * E-wallet: ID_OVO, ID_DANA, ID_GOPAY, ID_SHOPEEPAY
     */
    public function channelCode(string $destinationType, string $code): string
    {
        $code = strtoupper(trim($code));

        return match (strtolower($destinationType)) {
            'ovo' => 'ID_OVO',
            'dana' => 'ID_DANA',
            'gopay' => 'ID_GOPAY',
            'shopeepay' => 'ID_SHOPEEPAY',
            default => $code,
        };
    }

    private function client(): PendingRequest
    {
        return Http::withBasicAuth((string) config('services.xendit.secret_key'), '')
            ->acceptJson()
            ->asJson()
            ->timeout(20);
    }

    private function url(string $path): string
    {
        return rtrim((string) config('services.xendit.base_url'), '/').$path;
    }

    private function ensureConfigured(): void
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('XENDIT_SECRET_KEY belum dikonfigurasi pada server.');
        }
    }
}
