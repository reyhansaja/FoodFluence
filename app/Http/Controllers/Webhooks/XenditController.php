<?php

namespace App\Http\Controllers\Webhooks;

use App\Http\Controllers\Controller;
use App\Models\PaymentTransaction;
use App\Models\WithdrawalRequest;
use App\Services\EscrowService;
use App\Services\WalletService;
use App\Services\XenditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class XenditController extends Controller
{
    public function __construct(
        private readonly XenditService $xendit,
        private readonly EscrowService $escrow,
        private readonly WalletService $wallet,
    ) {}

    /**
     * Callback invoice (deposit kampanye).
     * Bentuk payload: objek invoice langsung, atau event `invoice.paid`/`invoice.expired`.
     */
    public function invoice(Request $request): JsonResponse
    {
        $this->guard($request);

        /** @var array<string, mixed> $payload */
        $payload = $request->all();
        $data = $this->unwrap($payload);

        $externalId = (string) ($data['external_id'] ?? '');
        abort_if($externalId === '', 422, 'external_id tidak ditemukan pada callback.');

        $status = $this->normalizeInvoiceStatus($data, $payload);

        $transaction = PaymentTransaction::query()
            ->where('external_id', $externalId)
            ->first();

        if (! $transaction instanceof PaymentTransaction) {
            Log::warning('Callback invoice untuk external_id tak dikenal', [
                'external_id' => $externalId,
            ]);

            return response()->json(['status' => 'ignored']);
        }

        if ($status === 'PAID') {
            $paidAmount = (float) ($data['paid_amount'] ?? $data['amount'] ?? 0);

            if ($paidAmount > 0 && abs($paidAmount - (float) $transaction->amount) > 0.01) {
                Log::warning('Nominal callback Xendit tidak cocok', [
                    'external_id' => $externalId,
                    'expected' => (float) $transaction->amount,
                    'received' => $paidAmount,
                ]);

                abort(422, 'Nominal pembayaran tidak sesuai.');
            }

            $transaction->update([
                'invoice_id' => (string) ($data['id'] ?? $transaction->invoice_id),
                'payment_method' => $data['payment_method'] ?? $transaction->payment_method,
                'paid_at' => $data['paid_at'] ?? now(),
                'raw_payload' => $data,
            ]);

            // applyDepositPaid yang menandai status `paid` sekaligus menulis ledger (idempotent).
            $this->escrow->applyDepositPaid($transaction);

            return response()->json(['status' => 'ok']);
        }

        // EXPIRED / FAILED / PENDING: catat status apa adanya, idempotent.
        if ($transaction->status !== 'paid') {
            $transaction->update([
                'status' => strtolower($status),
                'raw_payload' => $data,
            ]);
        }

        return response()->json(['status' => 'ok']);
    }

    /**
     * Callback payout: refund merchant maupun pencairan saldo kreator.
     */
    public function payout(Request $request): JsonResponse
    {
        $this->guard($request);

        /** @var array<string, mixed> $payload */
        $payload = $request->all();
        $data = $this->unwrap($payload);

        $reference = (string) (
            $data['reference_id']
            ?? $data['external_id']
            ?? $data['reference_no']
            ?? ''
        );

        abort_if($reference === '', 422, 'reference_id tidak ditemukan pada callback.');

        $status = $this->normalizePayoutStatus($data, $payload);

        if ($status === 'COMPLETED') {
            $this->completePayout($reference, $data);

            return response()->json(['status' => 'ok']);
        }

        if ($status === 'FAILED') {
            $this->failPayout($reference, $data);

            return response()->json(['status' => 'ok']);
        }

        return response()->json(['status' => 'ignored']);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function completePayout(string $reference, array $data): void
    {
        $refund = PaymentTransaction::query()
            ->where('external_id', $reference)
            ->where('type', PaymentTransaction::TYPE_REFUND)
            ->first();

        if ($refund instanceof PaymentTransaction) {
            $refund->update([
                'status' => 'completed',
                'gateway_ref' => (string) ($data['id'] ?? $refund->gateway_ref),
                'raw_payload' => $data,
            ]);

            $this->escrow->applyRefundStatus($refund, 'completed');

            return;
        }

        DB::transaction(function () use ($reference): void {
            $withdrawal = WithdrawalRequest::query()
                ->where('reference_no', $reference)
                ->lockForUpdate()
                ->first();

            if (! $withdrawal instanceof WithdrawalRequest) {
                Log::warning('Callback payout untuk referensi tak dikenal', ['reference' => $reference]);

                return;
            }

            if (in_array($withdrawal->status, [WithdrawalRequest::SUCCESS, WithdrawalRequest::FAILED, WithdrawalRequest::CANCELLED], true)) {
                return;
            }

            $withdrawal->update([
                'status' => WithdrawalRequest::SUCCESS,
                'processed_at' => now(),
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function failPayout(string $reference, array $data): void
    {
        $reason = (string) ($data['failure_reason'] ?? 'Pencairan gagal di penyedia pembayaran.');

        $refund = PaymentTransaction::query()
            ->where('external_id', $reference)
            ->where('type', PaymentTransaction::TYPE_REFUND)
            ->first();

        if ($refund instanceof PaymentTransaction) {
            $refund->update([
                'status' => 'failed',
                'raw_payload' => $data,
            ]);

            $this->escrow->applyRefundStatus($refund, 'failed');

            return;
        }

        DB::transaction(function () use ($reference, $reason): void {
            $withdrawal = WithdrawalRequest::query()
                ->where('reference_no', $reference)
                ->lockForUpdate()
                ->first();

            if (! $withdrawal instanceof WithdrawalRequest) {
                Log::warning('Callback payout gagal untuk referensi tak dikenal', ['reference' => $reference]);

                return;
            }

            if (in_array($withdrawal->status, [WithdrawalRequest::SUCCESS, WithdrawalRequest::FAILED, WithdrawalRequest::CANCELLED], true)) {
                return;
            }

            $withdrawal->update([
                'status' => WithdrawalRequest::FAILED,
                'failure_reason' => $reason,
                'processed_at' => now(),
            ]);

            $this->wallet->reverseWithdrawal($withdrawal);
        });
    }

    private function guard(Request $request): void
    {
        abort_if(
            (string) config('services.xendit.callback_token') === '',
            503,
            'Callback token Xendit belum dikonfigurasi.'
        );

        abort_unless(
            $this->xendit->verifyCallback($request->header('x-callback-token')),
            401,
            'Invalid callback token'
        );
    }

    /**
     * Event gaya baru membungkus objek di `data`; webhook invoice lama mengirim objek langsung.
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    private function unwrap(array $payload): array
    {
        $data = $payload['data'] ?? null;

        /** @var array<string, mixed> */
        return is_array($data) ? $data : $payload;
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  array<string, mixed>  $payload
     */
    private function normalizeInvoiceStatus(array $data, array $payload): string
    {
        $event = strtolower((string) ($payload['event'] ?? ''));
        $status = strtoupper((string) ($data['status'] ?? ''));

        if ($status === '') {
            $status = str_contains($event, 'paid') ? 'PAID'
                : (str_contains($event, 'expired') ? 'EXPIRED' : 'PENDING');
        }

        return match ($status) {
            'SETTLED', 'PAID', 'SUCCEEDED' => 'PAID',
            'EXPIRED' => 'EXPIRED',
            'FAILED' => 'FAILED',
            default => 'PENDING',
        };
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  array<string, mixed>  $payload
     */
    private function normalizePayoutStatus(array $data, array $payload): string
    {
        $event = strtolower((string) ($payload['event'] ?? ''));
        $status = strtoupper((string) ($data['status'] ?? ''));

        if ($status === '') {
            $status = str_contains($event, 'failed') ? 'FAILED'
                : (str_contains($event, 'succeeded') ? 'COMPLETED' : 'PENDING');
        }

        return match ($status) {
            'SUCCEEDED', 'COMPLETED', 'SUCCESS' => 'COMPLETED',
            'FAILED', 'REJECTED', 'CANCELLED' => 'FAILED',
            default => 'PENDING',
        };
    }
}
