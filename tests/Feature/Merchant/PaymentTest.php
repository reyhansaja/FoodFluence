<?php

use App\Models\EscrowTransaction;
use App\Models\MerchantBankAccount;
use App\Models\PaymentTransaction;
use Illuminate\Support\Facades\Http;

const XENDIT_CALLBACK_TOKEN = 'test-callback-token';

function xenditConfig(): void
{
    config([
        'services.xendit.secret_key' => 'xnd_development_test',
        'services.xendit.callback_token' => XENDIT_CALLBACK_TOKEN,
        'services.xendit.base_url' => 'https://api.xendit.co',
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function invoiceCallback(string $externalId, string $paidAmount = '250000.00', array $overrides = []): array
{
    return [
        'id' => 'inv-123',
        'external_id' => $externalId,
        'status' => 'PAID',
        'paid_amount' => $paidAmount,
        'payment_method' => 'QRIS',
        'paid_at' => now()->toIso8601String(),
        ...$overrides,
    ];
}

it('creates a xendit invoice for a campaign awaiting payment', function () {
    xenditConfig();
    Http::fake([
        'api.xendit.co/v2/invoices' => Http::response([
            'id' => 'inv-abc',
            'external_id' => 'FF-1-ABC',
            'invoice_url' => 'https://checkout.xendit.co/web/inv-abc',
            'status' => 'PENDING',
        ]),
    ]);

    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'total_budget' => 250000]);

    $response = $this->actingAs($merchant->user)
        ->postJson("/merchant/campaigns/{$campaign->id}/checkout")
        ->assertOk()
        ->assertJsonPath('invoice_url', 'https://checkout.xendit.co/web/inv-abc');

    expect($response->json('external_id'))->toStartWith('FF-'.$campaign->id.'-');

    $transaction = PaymentTransaction::firstOrFail();
    expect($transaction->status)->toBe('pending')
        ->and($transaction->invoice_id)->toBe('inv-abc')
        ->and($transaction->invoice_url)->toBe('https://checkout.xendit.co/web/inv-abc')
        ->and((float) $transaction->amount)->toBe(250000.0);
});

it('reuses the existing invoice instead of creating a duplicate', function () {
    xenditConfig();
    Http::fake(['api.xendit.co/v2/invoices' => Http::response(['id' => 'inv-1', 'invoice_url' => 'https://checkout.xendit.co/web/inv-1'])]);

    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'total_budget' => 250000]);

    $this->actingAs($merchant->user)->postJson("/merchant/campaigns/{$campaign->id}/checkout")->assertOk();
    $this->actingAs($merchant->user)->postJson("/merchant/campaigns/{$campaign->id}/checkout")
        ->assertOk()
        ->assertJsonPath('invoice_url', 'https://checkout.xendit.co/web/inv-1');

    expect(PaymentTransaction::count())->toBe(1);
    Http::assertSentCount(1);
});

it('rejects checkout when the xendit secret key is missing', function () {
    config(['services.xendit.secret_key' => '']);

    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'total_budget' => 250000]);

    $this->actingAs($merchant->user)
        ->postJson("/merchant/campaigns/{$campaign->id}/checkout")
        ->assertStatus(422);

    expect(PaymentTransaction::firstOrFail()->status)->toBe('failed');
});

it('rejects callbacks with an invalid x-callback-token', function () {
    xenditConfig();

    $this->postJson('/webhooks/xendit/invoice', invoiceCallback('FF-1-ABC'), ['x-callback-token' => 'wrong'])
        ->assertUnauthorized();
});

it('settles the deposit through the invoice callback and records the ledger once', function () {
    xenditConfig();

    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'total_budget' => 250000]);

    $transaction = PaymentTransaction::create([
        'merchant_id' => $merchant->id,
        'campaign_id' => $campaign->id,
        'type' => 'deposit',
        'external_id' => 'FF-'.$campaign->id.'-WEBHOOK1',
        'amount' => 250000,
        'status' => 'pending',
    ]);

    $payload = invoiceCallback($transaction->external_id);
    $headers = ['x-callback-token' => XENDIT_CALLBACK_TOKEN];

    $this->postJson('/webhooks/xendit/invoice', $payload, $headers)->assertOk();
    $this->postJson('/webhooks/xendit/invoice', $payload, $headers)->assertOk();

    expect($transaction->refresh()->status)->toBe('paid')
        ->and($campaign->refresh()->status)->toBe('escrow_funded')
        ->and(EscrowTransaction::where('campaign_id', $campaign->id)->where('type', 'coupon_deposit')->count())->toBe(1);
});

it('rejects the callback when the paid amount does not match', function () {
    xenditConfig();

    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'total_budget' => 250000]);

    $transaction = PaymentTransaction::create([
        'merchant_id' => $merchant->id,
        'campaign_id' => $campaign->id,
        'type' => 'deposit',
        'external_id' => 'FF-'.$campaign->id.'-MISMATCH',
        'amount' => 250000,
        'status' => 'pending',
    ]);

    $this->postJson(
        '/webhooks/xendit/invoice',
        invoiceCallback($transaction->external_id, '1000.00'),
        ['x-callback-token' => XENDIT_CALLBACK_TOKEN],
    )->assertStatus(422);

    expect($transaction->refresh()->status)->toBe('pending');
});

it('creates a pending refund request for a completed campaign', function () {
    xenditConfig();

    $merchant = makeMerchant();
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

    $this->actingAs($merchant->user)->post('/merchant/finance/refunds', [
        'campaign_id' => $campaign->id,
        'bank_account_id' => $bank->id,
        'amount' => 100000,
        'current_password' => 'password123',
    ])->assertSessionHasNoErrors();

    expect(PaymentTransaction::where('type', 'refund')->firstOrFail()->status)->toBe('refund_pending');
    expect(EscrowTransaction::where('type', 'refund')->firstOrFail()->status)->toBe('pending');
});

it('sends a xendit payout for the refund and completes it on callback', function () {
    xenditConfig();
    Http::fake([
        'api.xendit.co/v2/payouts' => Http::response([
            'id' => 'payout-1',
            'reference_id' => 'REF-x',
            'status' => 'PENDING',
        ]),
    ]);

    $merchant = makeMerchant();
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

    $this->actingAs($merchant->user)->post('/merchant/finance/refunds', [
        'campaign_id' => $campaign->id,
        'bank_account_id' => $bank->id,
        'amount' => 100000,
        'current_password' => 'password123',
    ])->assertSessionHasNoErrors();

    Http::assertSent(fn ($request) => $request->url() === 'https://api.xendit.co/v2/payouts'
        && $request['channel_code'] === 'BCA'
        && $request['amount'] === 100000);

    $refund = PaymentTransaction::where('type', 'refund')->firstOrFail();
    expect($refund->gateway_ref)->toBe('payout-1');

    $this->postJson('/webhooks/xendit/payout', [
        'event' => 'payout.succeeded',
        'data' => ['id' => 'payout-1', 'reference_id' => $refund->external_id, 'status' => 'SUCCEEDED'],
    ], ['x-callback-token' => XENDIT_CALLBACK_TOKEN])->assertOk();

    expect($refund->refresh()->status)->toBe('completed');
    expect(EscrowTransaction::where('type', 'refund')->firstOrFail()->status)->toBe('completed');
});

it('rejects refunds above the remaining escrow balance', function () {
    xenditConfig();

    $merchant = makeMerchant();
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

    $this->actingAs($merchant->user)->post('/merchant/finance/refunds', [
        'campaign_id' => $campaign->id,
        'bank_account_id' => $bank->id,
        'amount' => 90000,
        'current_password' => 'password123',
    ])->assertSessionHasErrors('amount');
});
