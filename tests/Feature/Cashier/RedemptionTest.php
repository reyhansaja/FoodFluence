<?php

use App\Models\Cashier;
use App\Models\Coupon;
use App\Models\CouponRedemption;
use App\Models\Merchant;
use App\Models\WalletLedger;
use App\Services\CouponService;

function cashierFor(Merchant $merchant, string $outlet = 'OUT-01'): Cashier
{
    return Cashier::create([
        'merchant_id' => $merchant->id,
        'outlet_code' => $outlet,
        'pin_code' => '123456',
        'name' => 'Kasir Uji',
    ]);
}

function activeCampaignWithCoupon(): array
{
    $merchant = makeMerchant('Kopi Kasir');
    $creator = makeCreator('kasir_creator');
    $campaign = makeCampaign($merchant, [
        'status' => 'bid_accepted',
        'creator_id' => $creator->id,
        'commission_per_scan' => 3000,
        'min_order_amount' => 30000,
        'coupon_quota' => 10,
    ]);

    $service = app(CouponService::class);
    $result = $service->claim($campaign, 'fingerprint-uji');

    return [$campaign, $merchant, $creator, $result['token'], $result['coupon']];
}

it('login kasir memakai kode gerai dan PIN', function () {
    $merchant = makeMerchant('Kopi Login');
    cashierFor($merchant, 'KK-01');

    $this->post('/cashier/login', ['outlet_code' => 'KK-01', 'pin' => '999999'])
        ->assertSessionHasErrors('pin');

    $this->post('/cashier/login', ['outlet_code' => 'KK-01', 'pin' => '123456'])
        ->assertRedirect('/cashier/scanner');
});

it('menolak akses scanner tanpa sesi kasir', function () {
    $this->get('/cashier/scanner')->assertRedirect('/cashier/login');
    $this->postJson('/cashier/coupons/validate', ['token' => 'abc'])->assertUnauthorized();
});

it('menampilkan pratinjau kupon valid untuk kasir gerai yang benar', function () {
    [$campaign, $merchant, , $token] = activeCampaignWithCoupon();
    $cashier = cashierFor($merchant);

    $response = $this->withSession(['cashier_id' => $cashier->id])
        ->postJson('/cashier/coupons/validate', ['token' => $token]);

    $response->assertOk()
        ->assertJsonPath('status', 'valid')
        ->assertJsonPath('coupon.menu_name', $campaign->menu_name)
        ->assertJsonPath('coupon.discount_amount', 3300);
});

it('menolak kupon milik gerai lain', function () {
    [, , , $token] = activeCampaignWithCoupon();
    $otherCashier = cashierFor(makeMerchant('Gerai Lain'), 'OUT-02');

    $this->withSession(['cashier_id' => $otherCashier->id])
        ->postJson('/cashier/coupons/validate', ['token' => $token])
        ->assertStatus(422)
        ->assertJsonValidationErrors('coupon');
});

it('menolak kupon kedaluwarsa', function () {
    [, $merchant, , $token, $coupon] = activeCampaignWithCoupon();
    $coupon->update(['expires_at' => now()->subMinute()]);
    $cashier = cashierFor($merchant);

    $this->withSession(['cashier_id' => $cashier->id])
        ->postJson('/cashier/coupons/validate', ['token' => $token])
        ->assertStatus(422)
        ->assertJsonValidationErrors('coupon');
});

it('memproses redemption dan mengkredit komisi kreator', function () {
    [$campaign, $merchant, $creator, $token, $coupon] = activeCampaignWithCoupon();
    $cashier = cashierFor($merchant);

    $response = $this->withSession(['cashier_id' => $cashier->id])
        ->postJson('/cashier/coupons/redeem', [
            'token' => $token,
            'receipt_number' => 'STR-001',
            'total_amount' => 45000,
        ]);

    $response->assertOk()->assertJsonPath('status', 'redeemed');

    expect($coupon->fresh()->status)->toBe('redeemed')
        ->and($campaign->fresh()->coupons_redeemed)->toBe(1)
        ->and(CouponRedemption::count())->toBe(1)
        ->and((float) $creator->fresh()->wallet_balance)->toBe(3000.0)
        ->and(WalletLedger::where('type', 'commission')->count())->toBe(1);

    $ledger = WalletLedger::first();
    expect((float) $ledger->balance_after)->toBe(3000.0)
        ->and($ledger->reference_type)->toBe(CouponRedemption::class);
});

it('menolak redemption ganda dan struk duplikat', function () {
    [$campaign, $merchant, , $token] = activeCampaignWithCoupon();
    $cashier = cashierFor($merchant);
    $session = ['cashier_id' => $cashier->id];

    $this->withSession($session)->postJson('/cashier/coupons/redeem', [
        'token' => $token, 'receipt_number' => 'STR-100', 'total_amount' => 50000,
    ])->assertOk();

    // kupon yang sama dipakai lagi
    $this->withSession($session)->postJson('/cashier/coupons/redeem', [
        'token' => $token, 'receipt_number' => 'STR-101', 'total_amount' => 50000,
    ])->assertStatus(422);

    // struk sama pada kampanye sama dengan kupon lain
    $service = app(CouponService::class);
    $second = $service->claim($campaign, 'fingerprint-lain');

    $this->withSession($session)->postJson('/cashier/coupons/redeem', [
        'token' => $second['token'], 'receipt_number' => 'STR-100', 'total_amount' => 50000,
    ])->assertStatus(422)->assertJsonValidationErrors('receipt_number');

    expect(CouponRedemption::count())->toBe(1)
        ->and((float) $campaign->fresh()->coupons_redeemed)->toBe(1.0);
});

it('menolak nominal belanja di bawah minimum transaksi', function () {
    [$campaign, $merchant, , $token] = activeCampaignWithCoupon();
    $campaign->update(['min_order_amount' => 30000]);
    $cashier = cashierFor($merchant);

    $this->withSession(['cashier_id' => $cashier->id])
        ->postJson('/cashier/coupons/redeem', [
            'token' => $token, 'receipt_number' => 'STR-200', 'total_amount' => 15000,
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('total_amount');

    expect(Coupon::first()->status)->toBe('claimed');
});

it('memvalidasi kode manual dengan aturan backend yang sama', function () {
    [, $merchant, , $token, $coupon] = activeCampaignWithCoupon();
    $cashier = cashierFor($merchant);
    $code = app(CouponService::class)->displayCode($token);

    $this->withSession(['cashier_id' => $cashier->id])
        ->postJson('/cashier/coupons/validate-manual', ['code' => $code])
        ->assertOk()
        ->assertJsonPath('coupon.status', 'claimed');

    $this->withSession(['cashier_id' => $cashier->id])
        ->postJson('/cashier/coupons/validate-manual', ['code' => 'FFC-ZZZZZZ'])
        ->assertStatus(422);
});
