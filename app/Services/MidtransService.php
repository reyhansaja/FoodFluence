<?php

namespace App\Services;

use App\Models\MerchantBankAccount;
use App\Models\MidtransTransaction;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class MidtransService
{
    /**
     * Buat transaksi Snap dan kembalikan token + redirect URL.
     *
     * @return array{token: string, redirect_url: string|null}
     */
    public function createSnapTransaction(MidtransTransaction $transaction): array
    {
        $serverKey = (string) config('services.midtrans.server_key');

        if ($serverKey === '') {
            throw new RuntimeException('MIDTRANS_SERVER_KEY belum dikonfigurasi pada server.');
        }

        $campaign = $transaction->campaign;
        $merchant = $transaction->merchant;

        /** @var Response $response */
        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->timeout(15)
            ->post(rtrim((string) config('services.midtrans.snap_base_url'), '/').'/snap/v1/transactions', [
                'transaction_details' => [
                    'order_id' => $transaction->order_id,
                    'gross_amount' => (int) round((float) $transaction->amount),
                ],
                'item_details' => [[
                    'id' => 'CAMPAIGN-'.$transaction->campaign_id,
                    'price' => (int) round((float) $transaction->amount),
                    'quantity' => 1,
                    'name' => mb_substr('Deposit '.$campaign->menu_name, 0, 50),
                ]],
                'customer_details' => [
                    'first_name' => $merchant->owner_name ?? $merchant->brand_name,
                    'email' => $merchant->email ?? $merchant->user?->email,
                    'phone' => $merchant->phone,
                ],
                'callbacks' => [
                    'finish' => route('merchant.finance.index'),
                ],
            ])
            ->throw();

        /** @var array<string, mixed> $body */
        $body = $response->json();

        $token = (string) ($body['token'] ?? '');
        if ($token === '') {
            throw new RuntimeException('Midtrans tidak mengembalikan snap token.');
        }

        return [
            'token' => $token,
            'redirect_url' => isset($body['redirect_url']) ? (string) $body['redirect_url'] : null,
        ];
    }

    /**
     * Verifikasi signature notification Midtrans.
     *
     * @param  array<string, mixed>  $payload
     */
    public function verifyNotification(array $payload): bool
    {
        $serverKey = (string) config('services.midtrans.server_key');
        $signature = (string) ($payload['signature_key'] ?? '');

        if ($serverKey === '' || $signature === '') {
            return false;
        }

        $expected = hash('sha512',
            (string) ($payload['order_id'] ?? '').
            (string) ($payload['status_code'] ?? '').
            (string) ($payload['gross_amount'] ?? '').
            $serverKey
        );

        return hash_equals($expected, $signature);
    }

    /**
     * @return array<string, mixed>
     */
    public function disburse(MidtransTransaction $transaction, MerchantBankAccount $bankAccount): array
    {
        $apiKey = (string) config('services.midtrans.iris_api_key');

        if ($apiKey === '') {
            throw new RuntimeException('MIDTRANS_IRIS_API_KEY belum dikonfigurasi pada server.');
        }

        /** @var Response $response */
        $response = Http::withHeaders([
            'Authorization' => 'Basic '.base64_encode($apiKey.':'),
            'Content-Type' => 'application/json',
        ])
            ->acceptJson()
            ->timeout(20)
            ->post(rtrim((string) config('services.midtrans.iris_base_url'), '/').'/payouts', [
                'payouts' => [[
                    'beneficiary_name' => $bankAccount->account_holder_name,
                    'beneficiary_account' => $bankAccount->account_number,
                    'beneficiary_bank' => $bankAccount->bank_code,
                    'amount' => (string) (int) round((float) $transaction->amount),
                    'notes' => 'Refund kampanye #'.$transaction->campaign_id,
                    'reference_no' => $transaction->order_id,
                ]],
            ])
            ->throw();

        /** @var array<string, mixed> $body */
        $body = $response->json();

        return $body;
    }

    public function verifyIrisCallback(string $callbackKey): bool
    {
        $apiKey = (string) config('services.midtrans.iris_api_key');

        return $apiKey !== '' && hash_equals($apiKey, $callbackKey);
    }
}
