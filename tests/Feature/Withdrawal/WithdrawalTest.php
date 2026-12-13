<?php

use App\Models\Creator;
use App\Models\WalletLedger;
use App\Models\WithdrawalRequest;
use App\Services\WalletService;

function fundedCreator(float $amount = 100000): Creator
{
    $creator = makeCreator('wd_'.str()->random(5));

    app(WalletService::class)->credit($creator, $amount, 'commission', null, null, 'saldo awal uji');

    return $creator;
}

function withdrawalPayload(array $overrides = []): array
{
    return [
        'amount' => 60000,
        'destination_type' => 'bank',
        'destination_code' => 'BCA',
        'destination_account' => '1234567890',
        'account_holder' => 'Andi Kuliner',
        ...$overrides,
    ];
}

it('menampilkan ringkasan dompet kreator', function () {
    $creator = fundedCreator(80000);

    $this->actingAs($creator->user)
        ->get('/creator/withdrawals')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('creator/withdrawals')
            ->where('wallet.available_balance', 80000)
            ->where('wallet.pending_withdrawal', 0)
            ->where('xenditConfigured', false));
});

it('menolak pencairan di atas saldo tersedia', function () {
    $creator = fundedCreator(75000);

    $this->actingAs($creator->user)
        ->post('/creator/payouts', withdrawalPayload(['amount' => 200000]))
        ->assertSessionHasErrors('amount');

    expect(WithdrawalRequest::count())->toBe(0)
        ->and((float) $creator->fresh()->wallet_balance)->toBe(75000.0);
});

it('menahan saldo saat pengajuan pencairan dibuat', function () {
    $creator = fundedCreator(100000);

    $this->actingAs($creator->user)
        ->post('/creator/payouts', withdrawalPayload(['amount' => 60000]))
        ->assertRedirect();

    $withdrawal = WithdrawalRequest::firstOrFail();

    expect($withdrawal->status)->toBe('pending')
        ->and($withdrawal->reference_no)->toStartWith('WD-')
        ->and((float) $creator->fresh()->wallet_balance)->toBe(40000.0)
        ->and(WalletLedger::where('type', 'withdrawal_reserve')->first()->amount)->toBe('-60000.00');
});

it('mengembalikan saldo sekali saja saat pencairan gagal', function () {
    config(['services.xendit.callback_token' => 'rahasia-callback']);
    $creator = fundedCreator(100000);

    $this->actingAs($creator->user)->post('/creator/payouts', withdrawalPayload(['amount' => 60000]));
    $withdrawal = WithdrawalRequest::firstOrFail();

    $headers = ['x-callback-token' => 'rahasia-callback'];

    $this->postJson('/webhooks/xendit/payout', [
        'event' => 'payout.failed',
        'data' => [
            'reference_id' => $withdrawal->reference_no,
            'status' => 'FAILED',
            'failure_reason' => 'Rekening tidak valid',
        ],
    ], $headers)->assertOk();

    expect($withdrawal->fresh()->status)->toBe('failed')
        ->and((float) $creator->fresh()->wallet_balance)->toBe(100000.0);

    // callback gagal dikirim ulang: tidak boleh menambah saldo dua kali
    $this->postJson('/webhooks/xendit/payout', [
        'event' => 'payout.failed',
        'data' => ['reference_id' => $withdrawal->reference_no, 'status' => 'FAILED'],
    ], $headers)->assertOk();

    expect((float) $creator->fresh()->wallet_balance)->toBe(100000.0)
        ->and(WalletLedger::where('type', 'withdrawal_reversal')->count())->toBe(1);
});

it('menandai pencairan sukses tanpa mengubah saldo lagi', function () {
    config(['services.xendit.callback_token' => 'rahasia-callback']);
    $creator = fundedCreator(100000);

    $this->actingAs($creator->user)->post('/creator/payouts', withdrawalPayload(['amount' => 60000]));
    $withdrawal = WithdrawalRequest::firstOrFail();

    $this->postJson('/webhooks/xendit/payout', [
        'event' => 'payout.succeeded',
        'data' => ['reference_id' => $withdrawal->reference_no, 'status' => 'SUCCEEDED'],
    ], ['x-callback-token' => 'rahasia-callback'])->assertOk();

    expect($withdrawal->fresh()->status)->toBe('success')
        ->and((float) $creator->fresh()->wallet_balance)->toBe(40000.0);
});

it('menolak callback dengan token salah', function () {
    config(['services.xendit.callback_token' => 'rahasia-callback']);
    $creator = fundedCreator(100000);

    $this->actingAs($creator->user)->post('/creator/payouts', withdrawalPayload());
    $withdrawal = WithdrawalRequest::firstOrFail();

    $this->postJson('/webhooks/xendit/payout', [
        'event' => 'payout.succeeded',
        'data' => ['reference_id' => $withdrawal->reference_no, 'status' => 'SUCCEEDED'],
    ], ['x-callback-token' => 'token-palsu'])->assertUnauthorized();

    expect($withdrawal->fresh()->status)->toBe('pending');
});
