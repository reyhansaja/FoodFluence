<?php

use App\Models\MerchantBankAccount;
use Inertia\Testing\AssertableInertia as Assert;

it('updates merchant business profile and address', function () {
    $user = makeMerchant()->user;

    $this->actingAs($user)->put('/merchant/settings/profile', [
        'owner_name' => 'Budi Baru',
        'brand_name' => 'Kopi Baru',
        'email' => 'baru@example.com',
        'phone' => '0811111111',
        'category' => 'Minuman',
        'area' => 'Surabaya',
        'description' => 'Deskripsi baru',
    ])->assertSessionHasNoErrors();

    $this->actingAs($user)->put('/merchant/settings/address', [
        'province' => 'Jawa Timur',
        'city' => 'Surabaya',
        'district' => 'Gubeng',
        'address' => 'Jl. Baru 1',
        'postal_code' => '60281',
        'latitude' => -7.25,
        'longitude' => 112.75,
    ])->assertSessionHasNoErrors();

    $merchant = $user->merchant->refresh();
    expect($merchant->brand_name)->toBe('Kopi Baru')
        ->and($merchant->city)->toBe('Surabaya');
});

it('requires password confirmation to add a bank account and masks the number', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;

    $this->actingAs($user)->post('/merchant/settings/bank-accounts', [
        'bank_code' => 'bca',
        'bank_name' => 'BCA',
        'account_number' => '1234567890',
        'account_holder_name' => 'PT Test',
        'current_password' => 'wrong-password',
    ])->assertSessionHasErrors('current_password');

    expect($merchant->bankAccounts()->count())->toBe(0);

    $this->actingAs($user)->post('/merchant/settings/bank-accounts', [
        'bank_code' => 'bca',
        'bank_name' => 'BCA',
        'account_number' => '1234567890',
        'account_holder_name' => 'PT Test',
        'is_primary' => true,
        'current_password' => 'password123',
    ])->assertSessionHasNoErrors();

    $account = MerchantBankAccount::firstOrFail();
    expect($account->masked_account_number)->toBe('******7890')
        ->and($account->is_verified)->toBeFalse()
        ->and($account->is_primary)->toBeTrue();
});

it('resets bank verification when the account number changes', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;

    $account = MerchantBankAccount::create([
        'merchant_id' => $merchant->id,
        'bank_code' => 'bca',
        'bank_name' => 'BCA',
        'account_number' => '1234567890',
        'account_holder_name' => 'PT Test',
        'is_verified' => true,
    ]);

    $this->actingAs($user)->put("/merchant/settings/bank-accounts/{$account->id}", [
        'bank_code' => 'bca',
        'bank_name' => 'BCA',
        'account_number' => '9999999999',
        'account_holder_name' => 'PT Test',
        'current_password' => 'password123',
    ])->assertSessionHasNoErrors();

    expect($account->refresh()->is_verified)->toBeFalse()
        ->and($account->masked_account_number)->toBe('******9999');
});

it('renders settings page with masked bank account data', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;

    MerchantBankAccount::create([
        'merchant_id' => $merchant->id,
        'bank_code' => 'bca',
        'bank_name' => 'BCA',
        'account_number' => '1234567890',
        'account_holder_name' => 'PT Test',
    ]);

    $this->actingAs($user)
        ->get('/merchant/settings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('merchant/settings')
            ->where('bankAccounts.0.masked_account_number', '******7890')
            ->missing('bankAccounts.0.account_number'));
});
