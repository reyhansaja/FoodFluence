<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\RefundRequest;
use App\Models\Campaign;
use App\Models\EscrowTransaction;
use App\Models\MerchantBankAccount;
use App\Models\PaymentTransaction;
use App\Services\EscrowService;
use App\Services\XenditService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Throwable;

class FinanceController extends Controller
{
    public function __construct(
        private readonly EscrowService $escrow,
        private readonly XenditService $xendit,
    ) {}

    public function index(Request $request): Response
    {
        $merchant = $this->merchant($request);

        $filters = $request->validate([
            'status' => ['nullable', 'string', 'max:30'],
            'type' => ['nullable', 'in:deposit,refund,adjustment'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
        ]);

        $transactions = PaymentTransaction::query()
            ->where('merchant_id', $merchant->id)
            ->with('campaign')
            ->when(! empty($filters['status']), fn (Builder $q) => $q->where('status', strtolower((string) $filters['status'])))
            ->when(! empty($filters['type']), fn (Builder $q) => $q->where('type', $filters['type']))
            ->when(! empty($filters['starts_at']), fn (Builder $q) => $q->whereDate('created_at', '>=', $filters['starts_at']))
            ->when(! empty($filters['ends_at']), fn (Builder $q) => $q->whereDate('created_at', '<=', $filters['ends_at']))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $transactions->through(fn (PaymentTransaction $trx): array => [
            'id' => $trx->id,
            'external_id' => $trx->external_id,
            'type' => strtoupper($trx->type),
            'campaign' => $trx->campaign?->menu_name,
            'amount' => (float) $trx->amount,
            'status' => strtoupper($trx->status),
            'payment_method' => $trx->payment_method,
            'invoice_url' => $trx->invoice_url,
            'created_at' => $trx->created_at?->toIso8601String(),
        ]);

        $ledgerTotals = EscrowTransaction::query()
            ->where('merchant_id', $merchant->id)
            ->where('status', 'completed')
            ->selectRaw("coalesce(sum(case when type = 'coupon_deposit' then amount else 0 end), 0) as deposits")
            ->selectRaw("coalesce(sum(case when type in ('dp_release','commission_release') then abs(amount) else 0 end), 0) as used")
            ->selectRaw("coalesce(sum(case when type = 'refund' then abs(amount) else 0 end), 0) as refunded")
            ->first();

        return Inertia::render('merchant/finance', [
            'summary' => [
                'total_deposit' => (float) ($ledgerTotals->deposits ?? 0),
                'escrow_balance' => $this->escrow->balance($merchant),
                'total_used' => (float) ($ledgerTotals->used ?? 0),
                'total_refund' => (float) ($ledgerTotals->refunded ?? 0),
                'pending_payment' => (float) PaymentTransaction::query()
                    ->where('merchant_id', $merchant->id)
                    ->where('type', PaymentTransaction::TYPE_DEPOSIT)
                    ->where('status', 'pending')
                    ->sum('amount'),
            ],
            'transactions' => $transactions,
            'ledger' => EscrowTransaction::query()
                ->where('merchant_id', $merchant->id)
                ->with('campaign')
                ->latest()
                ->limit(20)
                ->get()
                ->map(fn (EscrowTransaction $entry): array => [
                    'id' => $entry->id,
                    'campaign' => $entry->campaign?->menu_name,
                    'type' => strtoupper($entry->type),
                    'amount' => (float) $entry->amount,
                    'status' => strtoupper($entry->status),
                    'reference' => $entry->payment_gateway_ref,
                    'created_at' => $entry->created_at?->toIso8601String(),
                ])->all(),
            'pendingCampaigns' => $merchant->campaigns()
                ->where('status', 'bid_accepted')
                ->whereNull('cancelled_at')
                ->get()
                ->map(fn (Campaign $campaign): array => [
                    'id' => $campaign->id,
                    'name' => $campaign->menu_name,
                    'amount' => (float) $campaign->total_budget,
                ])->all(),
            'refundableCampaigns' => $merchant->campaigns()
                ->get()
                ->filter(fn (Campaign $campaign): bool => $this->escrow->refundableAmount($campaign) > 0
                    && ($campaign->status === 'completed'
                        || $campaign->cancelled_at !== null
                        || ($campaign->ends_at !== null && $campaign->ends_at->isPast())))
                ->map(fn (Campaign $campaign): array => [
                    'id' => $campaign->id,
                    'name' => $campaign->menu_name,
                    'refundable' => $this->escrow->refundableAmount($campaign),
                ])->values()->all(),
            'bankAccounts' => $merchant->bankAccounts()->get()->map(fn (MerchantBankAccount $account): array => [
                'id' => $account->id,
                'bank_name' => $account->bank_name,
                'bank_code' => $account->bank_code,
                'account_holder_name' => $account->account_holder_name,
                'masked_account_number' => $account->masked_account_number,
                'is_verified' => $account->is_verified,
                'is_primary' => $account->is_primary,
            ])->all(),
            'filters' => [
                'status' => $filters['status'] ?? null,
                'type' => $filters['type'] ?? null,
                'starts_at' => $filters['starts_at'] ?? null,
                'ends_at' => $filters['ends_at'] ?? null,
            ],
            'xenditConfigured' => $this->xendit->isConfigured(),
        ]);
    }

    public function checkoutPage(Request $request, Campaign $campaign): Response
    {
        $merchant = $this->merchant($request);
        abort_unless($campaign->merchant_id === $merchant->id, 404);

        $campaign->load('creator.user');

        return Inertia::render('merchant/escrow-checkout', [
            'campaign' => [
                'id' => $campaign->id,
                'menu_name' => $campaign->menu_name,
                'status' => $campaign->display_status,
                'is_funded' => $campaign->status === 'escrow_funded',
                'creator' => $campaign->creator === null ? null : [
                    'name' => $campaign->creator->user->name ?? $campaign->creator->username_social,
                    'username' => $campaign->creator->username_social,
                ],
                'base_dp' => (float) $campaign->base_dp_amount,
                'commission' => (float) $campaign->commission_per_scan,
                'quota' => $campaign->coupon_quota,
                'platform_fee' => (float) $campaign->platform_fee,
                'total_budget' => (float) $campaign->total_budget,
                'content_count' => $campaign->content_count,
                'content_deadline' => $campaign->content_deadline?->toDateString(),
                'starts_at' => $campaign->starts_at?->toDateString(),
                'ends_at' => $campaign->ends_at?->toDateString(),
                'mou_number' => 'MOU-'.str_pad((string) $campaign->id, 5, '0', STR_PAD_LEFT),
            ],
            'merchant' => [
                'brand_name' => $merchant->brand_name,
            ],
            'xenditConfigured' => $this->xendit->isConfigured(),
        ]);
    }

    public function checkout(Request $request, Campaign $campaign): JsonResponse
    {
        $merchant = $this->merchant($request);
        abort_unless($campaign->merchant_id === $merchant->id, 404);

        if ($campaign->cancelled_at !== null) {
            return response()->json(['message' => 'Kampanye sudah dibatalkan.'], 422);
        }

        if (! in_array($campaign->status, ['bid_accepted', 'open_bidding'], true)) {
            return response()->json(['message' => 'Kampanye tidak berada pada tahap pembayaran deposit.'], 422);
        }

        $existing = PaymentTransaction::query()
            ->where('campaign_id', $campaign->id)
            ->where('type', PaymentTransaction::TYPE_DEPOSIT)
            ->whereIn('status', ['pending', 'paid'])
            ->latest()
            ->first();

        if ($existing !== null && $existing->status === 'paid') {
            return response()->json(['message' => 'Deposit kampanye sudah dibayar.'], 422);
        }

        $amount = (float) $campaign->total_budget;

        if ($amount <= 0) {
            return response()->json(['message' => 'Total anggaran kampanye tidak valid.'], 422);
        }

        $transaction = $existing ?? PaymentTransaction::create([
            'merchant_id' => $merchant->id,
            'campaign_id' => $campaign->id,
            'type' => PaymentTransaction::TYPE_DEPOSIT,
            'external_id' => 'FF-'.$campaign->id.'-'.strtoupper(Str::random(10)),
            'amount' => $amount,
            'status' => 'pending',
        ]);

        // Invoice lama masih berlaku: pakai ulang supaya tidak membuat tagihan ganda.
        if ($existing !== null && filled($existing->invoice_url)) {
            return response()->json([
                'external_id' => $transaction->external_id,
                'invoice_url' => $existing->invoice_url,
            ]);
        }

        try {
            $invoice = $this->xendit->createInvoice($transaction);
        } catch (Throwable $exception) {
            $transaction->update(['status' => 'failed']);
            Log::error('Xendit invoice gagal dibuat', [
                'external_id' => $transaction->external_id,
                'message' => $exception->getMessage(),
            ]);

            return response()->json([
                'message' => $exception instanceof RuntimeException
                    ? $exception->getMessage()
                    : 'Gagal membuat invoice Xendit.',
            ], 422);
        }

        $transaction->update([
            'invoice_id' => $invoice['invoice_id'],
            'invoice_url' => $invoice['invoice_url'],
        ]);

        return response()->json([
            'external_id' => $transaction->external_id,
            'invoice_url' => $invoice['invoice_url'],
        ]);
    }

    public function paymentStatus(Request $request, Campaign $campaign): JsonResponse
    {
        $merchant = $this->merchant($request);
        abort_unless($campaign->merchant_id === $merchant->id, 404);

        $transaction = PaymentTransaction::query()
            ->where('campaign_id', $campaign->id)
            ->where('type', PaymentTransaction::TYPE_DEPOSIT)
            ->latest()
            ->first();

        return response()->json([
            'status' => $transaction === null ? 'none' : $transaction->status,
            'external_id' => $transaction === null ? null : $transaction->external_id,
            'campaign_status' => $campaign->refresh()->display_status,
        ]);
    }

    public function refund(RefundRequest $request): RedirectResponse
    {
        $merchant = $this->merchant($request);
        $data = $request->validated();

        $campaign = Campaign::query()->whereKey($data['campaign_id'])->firstOrFail();
        abort_unless($campaign->merchant_id === $merchant->id, 404);

        /** @var MerchantBankAccount|null $bankAccount */
        $bankAccount = $merchant->bankAccounts()->find($data['bank_account_id']);

        if ($bankAccount === null) {
            return back()->withErrors(['bank_account_id' => 'Rekening bank tidak ditemukan.']);
        }

        if (! $bankAccount->is_verified) {
            return back()->withErrors(['bank_account_id' => 'Rekening bank belum terverifikasi.']);
        }

        if ($this->escrow->hasPendingRefund($campaign)) {
            return back()->withErrors(['campaign_id' => 'Masih ada permintaan refund yang berjalan untuk kampanye ini.']);
        }

        if ($campaign->cancelled_at === null
            && $campaign->status !== 'completed'
            && ! ($campaign->ends_at !== null && $campaign->ends_at->isPast())) {
            return back()->withErrors(['campaign_id' => 'Refund hanya dapat diajukan setelah kampanye selesai, kedaluwarsa, atau dibatalkan.']);
        }

        $refundable = $this->escrow->refundableAmount($campaign);
        $amount = (float) $data['amount'];

        if ($amount > $refundable) {
            return back()->withErrors(['amount' => 'Nominal refund melebihi saldo escrow kampanye (Rp'.number_format($refundable, 0, ',', '.').').']);
        }

        $refund = $this->escrow->createRefund($merchant, $campaign, $bankAccount, $amount);

        $message = 'Permintaan refund dicatat. ';

        if ($this->xendit->isConfigured()) {
            try {
                $payout = $this->xendit->createPayout(
                    $refund->external_id,
                    $this->xendit->channelCode('bank', (string) $bankAccount->bank_code),
                    (string) $bankAccount->account_holder_name,
                    (string) $bankAccount->account_number,
                    $amount,
                    'Refund escrow kampanye '.$campaign->menu_name,
                );

                $refund->update([
                    'gateway_ref' => $payout['id'] !== '' ? $payout['id'] : $refund->external_id,
                    'raw_payload' => $payout,
                ]);

                $message .= 'Payout Xendit sedang diproses.';
            } catch (Throwable $exception) {
                Log::error('Xendit payout refund gagal', [
                    'refund_id' => $refund->id,
                    'message' => $exception->getMessage(),
                ]);
                $message .= 'Payout menunggu konfigurasi/koneksi Xendit.';
            }
        } else {
            $message .= 'Xendit belum dikonfigurasi, refund berstatus menunggu.';
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);

        return back();
    }
}
