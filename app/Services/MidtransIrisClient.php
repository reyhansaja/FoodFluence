<?php

namespace App\Services;

use App\Models\WithdrawalRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Klien Midtrans Iris Disbursement.
 * Tanpa kredensial, pengajuan tetap disimpan dan berstatus pending (tidak pernah ditandai sukses).
 */
class MidtransIrisClient
{
    public function isConfigured(): bool
    {
        return filled(config('foodfluence.midtrans.iris.api_key'));
    }

    /**
     * @return array{status: string, iris_reference_no?: string, message?: string}
     */
    public function createPayout(WithdrawalRequest $request): array
    {
        if (! $this->isConfigured()) {
            Log::info('Midtrans Iris belum dikonfigurasi; pencairan disimpan sebagai pending.', [
                'reference_no' => $request->reference_no,
            ]);

            return [
                'status' => 'dry_run',
                'message' => 'Kredensial Midtrans Iris belum diisi. Pengajuan tersimpan sebagai pending.',
            ];
        }

        $payload = [
            'payouts' => [[
                'beneficiary_name' => $request->account_holder,
                'beneficiary_account' => $request->destination_account,
                'beneficiary_bank' => $request->destination_code,
                'amount' => (string) (int) round((float) $request->amount),
                'notes' => 'FoodFluence payout '.$request->reference_no,
            ]],
        ];

        try {
            $response = Http::withBasicAuth((string) config('foodfluence.midtrans.iris.api_key'), '')
                ->acceptJson()
                ->asJson()
                ->withHeaders(['Idempotency-Key' => $request->reference_no])
                ->timeout(15)
                ->post(rtrim((string) config('foodfluence.midtrans.iris.base_url'), '/').'/payouts', $payload);
        } catch (\Throwable $e) {
            Log::error('Iris payout request error', ['reference' => $request->reference_no, 'error' => $e->getMessage()]);

            return ['status' => 'pending', 'message' => 'Penyedia pencairan tidak dapat dihubungi.'];
        }

        if ($response->failed()) {
            Log::warning('Iris payout failed response', [
                'reference' => $request->reference_no,
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return ['status' => 'pending', 'message' => 'Penyedia pencairan menolak permintaan; status belum pasti.'];
        }

        return [
            'status' => 'processing',
            'iris_reference_no' => (string) ($response->json('payouts.0.reference_no') ?? ''),
        ];
    }
}
