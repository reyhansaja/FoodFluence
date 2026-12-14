<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Api\AiMatchController;
use App\Http\Controllers\Cashier\AuthController as CashierAuthController;
use App\Http\Controllers\Cashier\RedemptionController as CashierRedemptionController;
use App\Http\Controllers\Coupon\CouponController;
use App\Http\Controllers\Creator\ApplicationController as CreatorApplicationController;
use App\Http\Controllers\Creator\CampaignController as CreatorCampaignController;
use App\Http\Controllers\Creator\DashboardController as CreatorDashboardController;
use App\Http\Controllers\Creator\MarketplaceController;
use App\Http\Controllers\Creator\WithdrawalController;
use App\Http\Controllers\Merchant\AiCalculatorController;
use App\Http\Controllers\Merchant\AnalyticsController as MerchantAnalyticsController;
use App\Http\Controllers\Merchant\ApplicationController as MerchantApplicationController;
use App\Http\Controllers\Merchant\CampaignController as MerchantCampaignController;
use App\Http\Controllers\Merchant\DashboardController as MerchantDashboardController;
use App\Http\Controllers\Merchant\FinanceController as MerchantFinanceController;
use App\Http\Controllers\Merchant\SettingsController as MerchantSettingsController;
use App\Http\Controllers\Webhooks\XenditController as XenditWebhookController;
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

// Webhook Xendit (tanpa auth user; diverifikasi lewat header x-callback-token).
Route::post('/webhooks/xendit/invoice', [XenditWebhookController::class, 'invoice'])
    ->middleware('throttle:120,1')
    ->name('webhooks.xendit.invoice');
Route::post('/webhooks/xendit/payout', [XenditWebhookController::class, 'payout'])
    ->middleware('throttle:120,1')
    ->name('webhooks.xendit.payout');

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
    // Dashboard & statistik
    Route::get('/merchant/dashboard', [MerchantDashboardController::class, 'index'])->name('merchant.dashboard');
    Route::get('/merchant/dashboard/statistics', [MerchantDashboardController::class, 'statistics'])
        ->name('merchant.dashboard.statistics');

    // Kalkulator AI (heuristik lokal + endpoint rekomendasi)
    Route::get('/merchant/ai-calculator', [AiCalculatorController::class, 'index'])->name('merchant.ai-calculator');
    Route::post('/merchant/ai/recommend', [AiMatchController::class, 'recommend'])->name('merchant.ai.recommend');

    // Campaign management. Rute statis didahulukan agar tidak tertelan {campaign}.
    Route::get('/merchant/campaigns', [MerchantCampaignController::class, 'index'])->name('merchant.campaigns');
    Route::get('/merchant/campaigns/create', [MerchantCampaignController::class, 'create'])->name('merchant.campaigns.create');
    Route::get('/merchant/campaigns/bids', [MerchantApplicationController::class, 'index'])->name('merchant.bids');
    Route::post('/merchant/campaigns', [MerchantCampaignController::class, 'store'])->name('merchant.campaigns.store');
    Route::get('/merchant/campaigns/{campaign}/edit', [MerchantCampaignController::class, 'edit'])->name('merchant.campaigns.edit');
    Route::get('/merchant/campaigns/{campaign}/applications', [MerchantApplicationController::class, 'forCampaign'])
        ->name('merchant.campaigns.applications');
    Route::get('/merchant/campaigns/{campaign}/checkout', [MerchantFinanceController::class, 'checkoutPage'])
        ->name('merchant.campaigns.checkout');
    Route::post('/merchant/campaigns/{campaign}/checkout', [MerchantFinanceController::class, 'checkout'])
        ->name('merchant.campaigns.checkout.store');
    Route::get('/merchant/campaigns/{campaign}/payment-status', [MerchantFinanceController::class, 'paymentStatus'])
        ->name('merchant.campaigns.payment-status');
    Route::get('/merchant/campaigns/{campaign}', [MerchantCampaignController::class, 'show'])->name('merchant.campaigns.show');
    Route::put('/merchant/campaigns/{campaign}', [MerchantCampaignController::class, 'update'])->name('merchant.campaigns.update');
    Route::delete('/merchant/campaigns/{campaign}', [MerchantCampaignController::class, 'destroy'])->name('merchant.campaigns.destroy');

    // Bid management
    Route::get('/merchant/applications', [MerchantApplicationController::class, 'index'])->name('merchant.applications.index');
    Route::get('/merchant/applications/{application}', [MerchantApplicationController::class, 'show'])->name('merchant.applications.show');
    Route::post('/merchant/applications/{application}/approve', [MerchantApplicationController::class, 'approve'])
        ->name('merchant.applications.approve');
    Route::post('/merchant/applications/{application}/accept', [MerchantApplicationController::class, 'approve'])
        ->name('merchant.applications.accept');
    Route::post('/merchant/applications/{application}/reject', [MerchantApplicationController::class, 'reject'])
        ->name('merchant.applications.reject');

    // Escrow & keuangan
    Route::get('/merchant/finance', [MerchantFinanceController::class, 'index'])->name('merchant.finance.index');
    Route::get('/merchant/finance/transactions', [MerchantFinanceController::class, 'index'])->name('merchant.finance.transactions');
    Route::post('/merchant/finance/refunds', [MerchantFinanceController::class, 'refund'])->name('merchant.finance.refunds');

    // Merchant settings
    Route::get('/merchant/settings', [MerchantSettingsController::class, 'edit'])->name('merchant.settings');
    Route::put('/merchant/settings/profile', [MerchantSettingsController::class, 'updateProfile'])->name('merchant.settings.profile');
    Route::put('/merchant/settings/address', [MerchantSettingsController::class, 'updateAddress'])->name('merchant.settings.address');
    Route::post('/merchant/settings/bank-accounts', [MerchantSettingsController::class, 'storeBankAccount'])
        ->name('merchant.settings.bank-accounts.store');
    Route::put('/merchant/settings/bank-accounts/{bankAccount}', [MerchantSettingsController::class, 'updateBankAccount'])
        ->name('merchant.settings.bank-accounts.update');

    // Analitik konten kreator
    Route::get('/merchant/analytics', [MerchantAnalyticsController::class, 'index'])->name('merchant.analytics');
    Route::post('/merchant/analytics/{report}/verify', [MerchantAnalyticsController::class, 'verify'])
        ->name('merchant.analytics.verify');

    // Alias lama -> halaman keuangan
    Route::redirect('/merchant/escrow-history', '/merchant/finance');
    Route::redirect('/merchant/escrow-checkout', '/merchant/finance');
});

Route::middleware(['auth', 'role:creator'])->group(function () {
    Route::get('/creator/campaigns', [CreatorCampaignController::class, 'index'])->name('creator.campaigns');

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

Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'index'])->name('dashboard');
    Route::get('/users', [AdminController::class, 'users'])->name('users');
    Route::get('/users/{user}', [AdminController::class, 'show'])->name('users.show');
    Route::get('/approvals', [AdminController::class, 'approvals'])->name('approvals');
    Route::get('/reports', [AdminController::class, 'reports'])->name('reports');
    Route::get('/settings', [AdminController::class, 'settings'])->name('settings');
    Route::post('/users/{user}/approve', [AdminController::class, 'approve'])->name('users.approve');
    Route::post('/users/{user}/reject', [AdminController::class, 'reject'])->name('users.reject');
});

Route::middleware(['auth'])->get('/dashboard', function (Request $request) {
    return redirect()->route(match ($request->user()->role) {
        'admin' => 'admin.dashboard',
        'creator' => 'creator.dashboard',
        'merchant' => 'merchant.dashboard',
        default => 'home',
    });
})->name('dashboard');

require __DIR__.'/settings.php';

use App\Http\Controllers\Api\RegionController;

Route::middleware(['auth'])->group(function () {
    Route::get('/api/regions/provinces', [RegionController::class, 'provinces'])->name('api.regions.provinces');
    Route::get('/api/regions/regencies/{provinceId}', [RegionController::class, 'regencies'])->name('api.regions.regencies');
    Route::get('/api/regions/districts/{regencyId}', [RegionController::class, 'districts'])->name('api.regions.districts');
    Route::get('/api/regions/villages/{districtId}', [RegionController::class, 'villages'])->name('api.regions.villages');
});
