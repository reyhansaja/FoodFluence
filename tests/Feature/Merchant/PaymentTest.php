<?php

use App\Models\EscrowTransaction;
use App\Models\MerchantBankAccount;
use App\Models\MidtransTransaction;
use Illuminate\Support\Facades\Http;

function midtransConfig(): void
{
    config([
        'services.midtrans.server_key' => 'SB-Mid-server-test',
        'services.midtrans.client_key' => 'SB-Mid-client-test',
        'services.midtrans.snap_base_url' => 'https://app.sandbox.midtrans.com',
        'services.midtrans.iris_api_key' => '',
    ]);
}

function signedNotification(string $orderId, string $grossAmount, string $status = 'settlement'): array
{
    return [
        'order_id' => $orderId,
        'status_code' => '200',
        'gross_amount' => $grossAmount,
        'transaction_status' => $status,
        'fraud_status' => 'accept',
        'payment_type' => 'qris',
        'signature_key' => hash('sha512', $orderId.'200'.$grossAmount.'SB-Mid-server-test'),
    ];
}

it('creates a midtrans snap transaction for a campaign awaiting payment', function () {
    midtransConfig();
    Http::fake([
        'app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
            'token' => 'snap-token-123',
            'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-token-123',
        ]),
    ]);

    $merchant = makeMerchant();
    $user = $merchant->user;
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'total_budget' => 250000]);

    $response = $this->actingAs($user)
        ->postJson("/merchant/campaigns/{$campaign->id}/checkout")
        ->assertOk()
        ->assertJsonPath('snap_token', 'snap-token-123');

    expect($response->json('order_id'))->toStartWith('FF-'.$campaign->id.'-');

    $transaction = MidtransTransaction::firstOrFail();
    expect($transaction->status)->toBe('pending')
        ->and($transaction->snap_token)->toBe('snap-token-123')
        ->and((float) $transaction->amount)->toBe(250000.0);
});

it('rejects checkout when midtrans server key is missing', function () {
    config(['services.midtrans.server_key' => '']);

    $merchant = makeMerchant();
    $user = $merchant->user;
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'total_budget' => 250000]);

    $this->actingAs($user)
        ->postJson("/merchant/campaigns/{$campaign->id}/checkout")
        ->assertStatus(422);

    expect(MidtransTransaction::firstOrFail()->status)->toBe('failed');
});

it('rejects webhook notifications with invalid signature', function () {
    midtransConfig();

    $this->postJson('/webhooks/midtrans/notification', [
        'order_id' => 'FF-1-ABC',
        'status_code' => '200',
        'gross_amount' => '250000.00',
        'transaction_status' => 'settlement',
        'signature_key' => 'invalid',
    ])->assertForbidden();
});

it('settles deposit through webhook and records ledger idempotently', function () {
    midtransConfig();

    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'total_budget' => 250000]);

    $transaction = MidtransTransaction::create([
        'merchant_id' => $merchant->id,
        'campaign_id' => $campaign->id,
        'type' => 'deposit',
        'order_id' => 'FF-'.$campaign->id.'-WEBHOOK1',
        'amount' => 250000,
        'status' => 'pending',
    ]);

    $payload = signedNotification($transaction->order_id, '250000.00');

    $this->postJson('/webhooks/midtrans/notification', $payload)->assertOk();
    $this->postJson('/webhooks/midtrans/notification', $payload)->assertOk();

    expect($transaction->refresh()->status)->toBe('success')
        ->and($campaign->refresh()->status)->toBe('escrow_funded')
        ->and(EscrowTransaction::where('campaign_id', $campaign->id)->where('type', 'coupon_deposit')->count())->toBe(1);
});

it('rejects webhook when amount does not match the internal transaction', function () {
    midtransConfig();

    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'total_budget' => 250000]);

    $transaction = MidtransTransaction::create([
        'merchant_id' => $merchant->id,
        'campaign_id' => $campaign->id,
        'type' => 'deposit',
        'order_id' => 'FF-'.$campaign->id.'-MISMATCH',
        'amount' => 250000,
        'status' => 'pending',
    ]);

    $this->postJson('/webhooks/midtrans/notification', signedNotification($transaction->order_id, '1000.00'))
        ->assertStatus(422);

    expect($transaction->refresh()->status)->toBe('pending');
});

it('creates a pending refund request for a completed campaign', function () {
    midtransConfig();

    $merchant = makeMerchant();
    $user = $merchant->user;
    $campaign = makeCampaign($merchant, ['status' => 'completed']);

    EscrowTransaction::create([
        'campaign_id' => $campaign->id,
        'merchant_id' => $merchant->id,
        'type' => 'coupon_deposit',
        'amount' => 150000,
        'status' => 'completed',
    ]);

    $bank = MerchantBankAccount::create([
        'merchant_id' => $merchant->id,
        'bank_code' => 'bca',
        'bank_name' => 'BCA',
        'account_number' => '1234567890',
        'account_holder_name' => 'PT Test',
        'is_verified' => true,
    ]);

    $this->actingAs($user)->post('/merchant/finance/refunds', [
        'campaign_id' => $campaign->id,
        'bank_account_id' => $bank->id,
        'amount' => 100000,
        'current_password' => 'password123',
    ])->assertSessionHasNoErrors();

    expect(MidtransTransaction::where('type', 'refund')->firstOrFail()->status)->toBe('refund_pending');
    expect(EscrowTransaction::where('type', 'refund')->firstOrFail()->status)->toBe('pending');
});

it('rejects refunds above the remaining escrow balance', function () {
    midtransConfig();

    $merchant = makeMerchant();
    $user = $merchant->user;
    $campaign = makeCampaign($merchant, ['status' => 'completed']);

    EscrowTransaction::create([
        'campaign_id' => $campaign->id,
        'merchant_id' => $merchant->id,
        'type' => 'coupon_deposit',
        'amount' => 50000,
        'status' => 'completed',
    ]);

    $bank = MerchantBankAccount::create([
        'merchant_id' => $merchant->id,
        'bank_code' => 'bca',
        'bank_name' => 'BCA',
        'account_number' => '1234567890',
        'account_holder_name' => 'PT Test',
        'is_verified' => true,
    ]);

    $this->actingAs($user)->post('/merchant/finance/refunds', [
        'campaign_id' => $campaign->id,
        'bank_account_id' => $bank->id,
        'amount' => 90000,
        'current_password' => 'password123',
    ])->assertSessionHasErrors('amount');
});
