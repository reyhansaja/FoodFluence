<?php

use App\Models\Campaign;
use App\Models\Creator;
use App\Models\Merchant;
use App\Models\User;

/**
 * Pembuat data uji bersama (dipakai beberapa feature test).
 */
function makeUserWithProfile(string $role, string $email): User
{
    return User::create([
        'name' => ucfirst($role).' '.$email,
        'email' => $email,
        'password' => 'password123',
        'role' => $role,
        'email_verified_at' => now(),
    ]);
}

function makeMerchant(string $brand = 'Kopi Test', string $area = 'Jakarta'): Merchant
{
    $user = makeUserWithProfile('merchant', str()->slug($brand).'-'.str()->random(6).'@example.com');

    return Merchant::create([
        'user_id' => $user->id,
        'brand_name' => $brand,
        'category' => 'kopi',
        'area' => $area,
    ]);
}

function makeCreator(string $username = 'kreator_test'): Creator
{
    $user = makeUserWithProfile('creator', $username.'-'.str()->random(6).'@example.com');

    return Creator::create([
        'user_id' => $user->id,
        'username_social' => $username,
        'base_dp_rate' => 100000,
        'portofolio_url' => 'https://tiktok.com/@'.$username,
        'city' => 'Jakarta',
    ]);
}

function makeCampaign(Merchant $merchant, array $overrides = []): Campaign
{
    return Campaign::create([
        'merchant_id' => $merchant->id,
        'slug' => 'campaign-'.str()->random(8),
        'menu_name' => 'Es Kopi Susu',
        'menu_price' => 22000,
        'hpp_cost' => 8000,
        'discount_percent' => 15,
        'min_order_amount' => 30000,
        'coupon_quota' => 100,
        'base_dp_amount' => 100000,
        'commission_per_scan' => 3000,
        'max_creators' => 1,
        'status' => 'open_bidding',
        ...$overrides,
    ]);
}
