<?php

namespace App\Http\Controllers\Webhooks;

use App\Http\Controllers\Controller;
use App\Models\MidtransTransaction;
use App\Services\EscrowService;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MidtransController extends Controller
{
    public function notification(Request $request, MidtransService $midtrans, EscrowService $escrow): JsonResponse
    {
        /** @var array<string, mixed> $payload */
        $payload = $request->all();

        if (! $midtrans->verifyNotification($payload)) {
            Log::warning('Midtrans notification signature tidak valid', ['order_id' => $payload['order_id'] ?? null]);

            return response()->json(['message' => 'Invalid signature'], 403);
        }

        $transaction = MidtransTransaction::query()
            ->where('order_id', (string) ($payload['order_id'] ?? ''))
            ->first();

        if ($transaction === null) {
            return response()->json(['message' => 'Transaction not found'], 404);
        }

        if (! $this->amountMatches($transaction, (string) ($payload['gross_amount'] ?? ''))) {
            Log::warning('Midtrans notification nominal tidak cocok', [
                'order_id' => $transaction->order_id,
                'expected' => (float) $transaction->amount,
                'received' => $payload['gross_amount'] ?? null,
            ]);

            return response()->json(['message' => 'Amount mismatch'], 422);
        }

        $transaction->update([
            'payment_method' => isset($payload['payment_type']) ? (string) $payload['payment_type'] : $transaction->payment_method,
            'raw_payload' => $payload,
        ]);

        $transactionStatus = strtolower((string) ($payload['transaction_status'] ?? ''));
        $fraudStatus = strtolower((string) ($payload['fraud_status'] ?? 'accept'));

        if ($transaction->type === MidtransTransaction::TYPE_DEPOSIT) {
            if (in_array($transactionStatus, ['settlement', 'capture'], true) && $fraudStatus === 'accept') {
                $escrow->applyDepositPaid($transaction);

                return response()->json(['message' => 'OK']);
            }

            $mapped = match ($transactionStatus) {
                'deny' => 'failed',
                'expire' => 'expired',
                'cancel' => 'cancelled',
                'failure' => 'failed',
                default => 'pending',
            };

            $transaction->update(['status' => $mapped]);

            return response()->json(['message' => 'OK']);
        }

        if ($transaction->type === MidtransTransaction::TYPE_REFUND) {
            $mapped = match ($transactionStatus) {
                'settlement', 'capture', 'refund', 'completed' => 'refunded',
                'deny', 'failure' => 'failed',
                'expire' => 'expired',
                'cancel' => 'cancelled',
                default => 'refund_pending',
            };

            $escrow->applyRefundStatus($transaction, $mapped);

            return response()->json(['message' => 'OK']);
        }

        return response()->json(['message' => 'Ignored']);
    }

    public function iris(Request $request, MidtransService $midtrans, EscrowService $escrow): JsonResponse
    {
        $callbackKey = (string) $request->header('X-Callback-Key', '');

        if (! $midtrans->verifyIrisCallback($callbackKey)) {
            return response()->json(['message' => 'Invalid callback key'], 403);
        }

        /** @var array<string, mixed> $payload */
        $payload = $request->all();
        $reference = (string) ($payload['reference_no'] ?? $payload['reference_number'] ?? '');

        $transaction = MidtransTransaction::query()
            ->where('type', MidtransTransaction::TYPE_REFUND)
            ->where(fn ($query) => $query->where('gateway_ref', $reference)->orWhere('order_id', $reference))
            ->first();

        if ($transaction === null) {
            return response()->json(['message' => 'Transaction not found'], 404);
        }

        $status = strtolower((string) ($payload['status'] ?? ''));
        $mapped = match ($status) {
            'completed', 'success', 'succeeded' => 'refunded',
            'failed', 'rejected' => 'failed',
            'cancelled', 'canceled' => 'cancelled',
            default => 'refund_pending',
        };

        $escrow->applyRefundStatus($transaction, $mapped);

        return response()->json(['message' => 'OK']);
    }

    private function amountMatches(MidtransTransaction $transaction, string $grossAmount): bool
    {
        if ($grossAmount === '') {
            return false;
        }

        return abs((float) $transaction->amount - (float) $grossAmount) < 0.01;
    }
}
