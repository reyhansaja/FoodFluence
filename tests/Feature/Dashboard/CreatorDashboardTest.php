<?php

use App\Models\CreatorContentAnalytic;
use App\Services\WalletService;

it('menampilkan statistik dashboard kreator sesuai data ledger', function () {
    $merchant = makeMerchant('Kopi Dasbor');
    $creator = makeCreator('dashboard_creator');

    makeCampaign($merchant, [
        'status' => 'bid_accepted',
        'creator_id' => $creator->id,
        'coupons_redeemed' => 4,
        'coupon_quota' => 20,
    ]);

    app(WalletService::class)->credit($creator, 12000, 'commission', null, null, 'uji');

    $this->actingAs($creator->user)
        ->get('/creator/dashboard')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('creator/dashboard')
            ->where('stats.total_campaigns', 1)
            ->where('stats.active_campaigns', 1)
            ->where('stats.coupons_redeemed', 4)
            ->where('stats.conversion_rate', 0)
            ->where('stats.total_earnings', 12000)
            ->where('stats.available_balance', 12000));
});

it('menghindari pembagian nol pada conversion rate', function () {
    $creator = makeCreator('nodiv_creator');

    $this->actingAs($creator->user)
        ->get('/creator/analytics')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('summary.conversion_rate', 0));
});

it('mengizinkan kreator mengirim laporan performa hanya untuk kampanyenya', function () {
    $merchant = makeMerchant('Kopi Laporan');
    $creator = makeCreator('report_creator');
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'creator_id' => $creator->id]);
    $otherCampaign = makeCampaign(makeMerchant('Kopi Orang'), ['status' => 'bid_accepted']);

    $payload = [
        'campaign_id' => $campaign->id,
        'platform' => 'tiktok',
        'content_url' => 'https://tiktok.com/@report_creator/video/1',
        'views' => 15000,
        'likes' => 900,
        'comments' => 40,
        'shares' => 12,
    ];

    $this->actingAs($creator->user)->post('/creator/analytics', $payload)->assertRedirect();

    expect(CreatorContentAnalytic::where('campaign_id', $campaign->id)->where('verification_status', 'pending')->exists())->toBeTrue();

    $this->actingAs($creator->user)
        ->post('/creator/analytics', [...$payload, 'campaign_id' => $otherCampaign->id])
        ->assertForbidden();
});

it('menampilkan halaman verifikasi analitik UMKM', function () {
    $merchant = makeMerchant('Kopi Halaman');

    $this->actingAs($merchant->user)
        ->get('/merchant/analytics')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('merchant/analytics')->has('reports', 0));
});

it('mengizinkan UMKM memverifikasi laporan miliknya sendiri', function () {
    $merchant = makeMerchant('Kopi Verif');
    $creator = makeCreator('verify_creator');
    $campaign = makeCampaign($merchant, ['status' => 'bid_accepted', 'creator_id' => $creator->id]);

    $report = CreatorContentAnalytic::create([
        'campaign_id' => $campaign->id,
        'creator_id' => $creator->id,
        'platform' => 'tiktok',
        'content_url' => 'https://tiktok.com/@verify_creator/video/1',
        'views' => 1000,
        'likes' => 100,
        'comments' => 5,
        'shares' => 2,
        'reported_at' => now(),
    ]);

    $this->actingAs($merchant->user)
        ->post("/merchant/analytics/{$report->id}/verify", ['decision' => 'verified'])
        ->assertRedirect();

    expect($report->fresh()->verification_status)->toBe('verified')
        ->and($report->fresh()->verified_by)->toBe($merchant->user_id);

    $other = makeMerchant('Kopi Asing');
    $this->actingAs($other->user)
        ->post("/merchant/analytics/{$report->id}/verify", ['decision' => 'rejected'])
        ->assertForbidden();
});
