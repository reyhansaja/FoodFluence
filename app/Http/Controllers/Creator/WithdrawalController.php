<?php

namespace App\Http\Controllers\Creator;

use App\Http\Controllers\Controller;
use App\Models\Creator;
use App\Models\WalletLedger;
use App\Models\WithdrawalRequest;
use App\Services\MidtransIrisClient;
use App\Services\WalletService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class WithdrawalController extends Controller
{
    public function __construct(
        private readonly WalletService $wallet,
        private readonly MidtransIrisClient $iris,
    ) {}

    public function index(Request $request): Response
    {
        $creator = $this->creator($request);

        $requests = WithdrawalRequest::query()
            ->where('creator_id', $creator->id)
            ->orderByDesc('created_at')
            ->limit(50)
            ->get()
            ->map(fn (WithdrawalRequest $withdrawal) => [
                'id' => $withdrawal->id,
                'reference_no' => $withdrawal->reference_no,
                'amount' => (float) $withdrawal->amount,
                'destination_type' => $withdrawal->destination_type,
                'destination_code' => $withdrawal->destination_code,
                'destination_account' => $withdrawal->maskedAccount(),
                'account_holder' => $withdrawal->account_holder,
                'status' => $withdrawal->status,
                'failure_reason' => $withdrawal->failure_reason,
                'created_at' => $withdrawal->created_at?->toIso8601String(),
                'processed_at' => $withdrawal->processed_at?->toIso8601String(),
            ]);

        $totalWithdrawn = (float) WithdrawalRequest::where('creator_id', $creator->id)
            ->where('status', WithdrawalRequest::SUCCESS)
            ->sum('amount');

        $pending = (float) WithdrawalRequest::where('creator_id', $creator->id)
            ->whereIn('status', [WithdrawalRequest::PENDING, WithdrawalRequest::PROCESSING])
            ->sum('amount');

        $totalEarnings = (float) WalletLedger::where('creator_id', $creator->id)->where('amount', '>', 0)->sum('amount');

        return Inertia::render('creator/withdrawals', [
            'wallet' => [
                'available_balance' => (float) $creator->wallet_balance,
                'pending_withdrawal' => $pending,
                'total_withdrawn' => $totalWithdrawn,
                'total_earnings' => $totalEarnings,
            ],
            'limits' => [
                'min' => (int) config('foodfluence.withdrawal.min_amount'),
                'max' => (int) config('foodfluence.withdrawal.max_amount'),
            ],
            'irisConfigured' => $this->iris->isConfigured(),
            'withdrawals' => $requests,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $creator = $this->creator($request);

        $validated = $request->validate([
            'amount' => 'required|numeric|min:'.(int) config('foodfluence.withdrawal.min_amount').'|max:'.(int) config('foodfluence.withdrawal.max_amount'),
            'destination_type' => 'required|in:bank,gopay,ovo,dana',
            'destination_code' => 'required|string|max:40',
            'destination_account' => 'required|string|max:100',
            'account_holder' => 'required|string|max:150',
        ]);

        $withdrawal = DB::transaction(function () use ($creator, $validated) {
            $withdrawal = WithdrawalRequest::create([
                ...$validated,
                'creator_id' => $creator->id,
                'reference_no' => 'WD-'.strtoupper(Str::ulid()->toBase32()),
                'status' => WithdrawalRequest::PENDING,
            ]);

            $this->wallet->reserveForWithdrawal($creator, $withdrawal);

            return $withdrawal;
        });

        $result = $this->iris->createPayout($withdrawal);

        if ($result['status'] === 'processing') {
            $withdrawal->update([
                'status' => WithdrawalRequest::PROCESSING,
                'iris_reference_no' => $result['iris_reference_no'] ?? null,
                'processed_at' => now(),
            ]);
        }

        $message = $result['status'] === 'dry_run'
            ? 'Pengajuan pencairan tercatat. Kredensial Midtrans Iris belum diisi, status tetap pending.'
            : 'Pengajuan pencairan sedang diproses.';

        return back()->with('success', $message);
    }

    private function creator(Request $request): Creator
    {
        $creator = $request->user()->creator;

        abort_unless($creator, 403, 'Profil kreator tidak ditemukan.');

        return $creator;
    }
}
