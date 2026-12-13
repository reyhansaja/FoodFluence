<?php

namespace App\Http\Controllers\Webhooks;

use App\Http\Controllers\Controller;
use App\Models\WithdrawalRequest;
use App\Services\WalletService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MidtransIrisWebhookController extends Controller
{
    public function __invoke(Request $request, WalletService $wallet): JsonResponse
    {
        $token = (string) config('foodfluence.midtrans.iris.callback_token');

        abort_if($token === '', 503, 'Callback token Midtrans Iris belum dikonfigurasi.');

        $expected = 'Basic '.base64_encode($token.':');

        abort_unless(hash_equals($expected, (string) $request->header('Authorization')), 401);

        $payload = $request->validate([
            'reference_no' => 'required|string|max:40',
            'status' => 'required|in:completed,failed',
            'failure_reason' => 'nullable|string|max:255',
        ]);

        DB::transaction(function () use ($payload, $wallet) {
            $withdrawal = WithdrawalRequest::query()
                ->where('reference_no', $payload['reference_no'])
                ->lockForUpdate()
                ->firstOrFail();

            // Idempotent: status final tidak diproses ulang.
            if (in_array($withdrawal->status, [WithdrawalRequest::SUCCESS, WithdrawalRequest::FAILED, WithdrawalRequest::CANCELLED], true)) {
                return;
            }

            if ($payload['status'] === 'completed') {
                $withdrawal->update([
                    'status' => WithdrawalRequest::SUCCESS,
                    'processed_at' => now(),
                ]);

                return;
            }

            $withdrawal->update([
                'status' => WithdrawalRequest::FAILED,
                'failure_reason' => $payload['failure_reason'] ?? 'Pencairan gagal di penyedia pembayaran.',
                'processed_at' => now(),
            ]);

            $wallet->reverseWithdrawal($withdrawal);
        });

        return response()->json(['status' => 'ok']);
    }
}
