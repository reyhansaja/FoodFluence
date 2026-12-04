<?php

use App\Http\Controllers\Api\AiMatchController;
use App\Http\Controllers\Cashier\AuthController as CashierAuthController;
use App\Http\Controllers\Cashier\RedemptionController as CashierRedemptionController;
use App\Http\Controllers\Coupon\CouponController;
use App\Http\Controllers\Creator\ApplicationController as CreatorApplicationController;
use App\Http\Controllers\Creator\DashboardController as CreatorDashboardController;
use App\Http\Controllers\Creator\MarketplaceController;
use App\Http\Controllers\Creator\WithdrawalController;
use App\Http\Controllers\Merchant\AnalyticsController as MerchantAnalyticsController;
use App\Http\Controllers\Merchant\ApplicationController as MerchantApplicationController;
use App\Http\Controllers\Webhooks\MidtransIrisWebhookController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

// Halaman publik pelanggan
Route::get('/coupons', [CouponController::class, 'index'])->name('coupons.index');
Route::get('/c/{campaign:slug}', [CouponController::class, 'showPromo'])->name('coupon.promo');
Route::post('/c/{campaign:slug}/claim', [CouponController::class, 'claim'])
    ->middleware('throttle:10,1')
    ->name('coupon.claim');
Route::get('/coupon/{token}', [CouponController::class, 'show'])->name('coupon.show');
Route::get('/coupon/{token}/qr.svg', [CouponController::class, 'qr'])->name('coupon.qr');

// Callback disbursement (tanpa auth user; diverifikasi lewat token callback Midtrans).
Route::post('/webhooks/midtrans/iris', MidtransIrisWebhookController::class)
    ->middleware('throttle:120,1')
    ->name('webhooks.midtrans.iris');

// Kasir (login memakai kode gerai + PIN, bukan akun user)
Route::get('/cashier/login', [CashierAuthController::class, 'show'])->name('cashier.login');
Route::post('/cashier/login', [CashierAuthController::class, 'login'])
    ->middleware('throttle:10,1')
    ->name('cashier.login.store');

Route::middleware('cashier')->group(function () {
    Route::get('/cashier/scanner', [CashierRedemptionController::class, 'scanner'])->name('cashier.scanner');
    Route::get('/cashier/history', [CashierRedemptionController::class, 'history'])->name('cashier.history');
    Route::post('/cashier/coupons/validate', [CashierRedemptionController::class, 'validateToken'])
        ->middleware('throttle:60,1')
        ->name('cashier.coupons.validate');
    Route::post('/cashier/coupons/validate-manual', [CashierRedemptionController::class, 'validateManual'])
        ->middleware('throttle:60,1')
        ->name('cashier.coupons.validate-manual');
    Route::post('/cashier/coupons/redeem', [CashierRedemptionController::class, 'redeem'])
        ->middleware('throttle:60,1')
        ->name('cashier.coupons.redeem');
    Route::post('/cashier/logout', [CashierAuthController::class, 'logout'])->name('cashier.logout');
});

Route::middleware(['auth', 'role:merchant'])->group(function () {
    Route::inertia('/merchant/dashboard', 'merchant/dashboard')->name('merchant.dashboard');
    Route::inertia('/merchant/ai-calculator', 'merchant/ai-calculator')->name('merchant.ai-calculator');
    Route::inertia('/merchant/campaigns', 'merchant/campaigns')->name('merchant.campaigns');
    Route::inertia('/merchant/escrow-history', 'merchant/escrow-history')->name('merchant.escrow-history');
    Route::inertia('/merchant/settings', 'merchant/settings')->name('merchant.settings');
    Route::inertia('/merchant/escrow-checkout', 'merchant/escrow-checkout')->name('merchant.escrow-checkout');

    Route::get('/merchant/campaigns/bids', [MerchantApplicationController::class, 'index'])->name('merchant.bids');
    Route::get('/merchant/campaigns/{campaign}/applications', [MerchantApplicationController::class, 'index'])->name('merchant.applications.index');
    Route::post('/merchant/applications/{bid}/accept', [MerchantApplicationController::class, 'accept'])->name('merchant.applications.accept');
    Route::post('/merchant/applications/{bid}/reject', [MerchantApplicationController::class, 'reject'])->name('merchant.applications.reject');

    Route::post('/merchant/ai/recommend', [AiMatchController::class, 'recommend'])->name('merchant.ai.recommend');

    Route::get('/merchant/analytics', [MerchantAnalyticsController::class, 'index'])->name('merchant.analytics');
    Route::post('/merchant/analytics/{report}/verify', [MerchantAnalyticsController::class, 'verify'])->name('merchant.analytics.verify');
});

Route::middleware(['auth', 'role:creator'])->group(function () {
    Route::inertia('/creator/campaigns', 'creator/campaigns')->name('creator.campaigns');

    Route::get('/creator/dashboard', [CreatorDashboardController::class, 'index'])->name('creator.dashboard');
    Route::get('/creator/analytics', [CreatorDashboardController::class, 'analytics'])->name('creator.analytics');
    Route::post('/creator/analytics', [CreatorDashboardController::class, 'storeReport'])->name('creator.analytics.store');
    Route::get('/creator/withdrawals', [WithdrawalController::class, 'index'])->name('creator.withdrawals');
    Route::post('/creator/payouts', [WithdrawalController::class, 'store'])->name('creator.payouts.store');

    Route::get('/creator/marketplace', [MarketplaceController::class, 'index'])->name('creator.marketplace');
    Route::get('/creator/marketplace/{campaign}', [MarketplaceController::class, 'show'])->name('creator.marketplace.show');
    Route::post('/creator/marketplace/{campaign}/apply', [CreatorApplicationController::class, 'store'])->name('creator.marketplace.apply');
    Route::get('/creator/applications', [CreatorApplicationController::class, 'index'])->name('creator.applications.index');
    Route::post('/creator/applications/{bid}/withdraw', [CreatorApplicationController::class, 'withdraw'])->name('creator.applications.withdraw');
});

Route::middleware(['auth'])->get('/dashboard', function (Request $request) {
    return redirect()->route(match ($request->user()->role) {
        'creator' => 'creator.dashboard',
        'merchant' => 'merchant.dashboard',
        default => 'home',
    });
})->name('dashboard');

require __DIR__.'/settings.php';
