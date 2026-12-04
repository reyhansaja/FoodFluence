<?php

use App\Models\Campaign;
use App\Models\Coupon;
use App\Services\CouponService;

function claimableCampaign(array $overrides = []): Campaign
{
    return makeCampaign(makeMerchant('Kopi Klaim'), ['status' => 'bid_accepted', ...$overrides]);
}

it('menerbitkan kupon dengan token tersimpan sebagai hash', function () {
    $campaign = claimableCampaign();

    $response = $this->post("/c/{$campaign->slug}/claim");

    $coupon = Coupon::firstOrFail();
    $token = str((string) $response->headers->get('Location'))->afterLast('/coupon/')->value();

    $response->assertRedirect(route('coupon.show', $token));

    expect(strlen($coupon->token_hash))->toBe(64)
        ->and($coupon->getRawOriginal('token'))->toBeNull()
        ->and(Coupon::byToken($token)->exists())->toBeTrue()
        ->and($coupon->status)->toBe('claimed')
        ->and($coupon->expires_at->diffInMinutes(now()->addMinutes(119)))->toBeLessThan(2);
});

it('menolak klaim saat kampanye belum aktif atau kuota habis', function () {
    $notActive = claimableCampaign(['status' => 'open_bidding']);
    $this->post("/c/{$notActive->slug}/claim")->assertSessionHasErrors('campaign');

    $full = claimableCampaign(['coupon_quota' => 1]);
    $this->post("/c/{$full->slug}/claim")->assertRedirect();

    // klaim kedua: kuota habis / fingerprint sudah punya kupon aktif
    $this->post("/c/{$full->slug}/claim")->assertSessionHasErrors('campaign');

    expect(Coupon::count())->toBe(1);
});

it('menolak klaim ganda dari perangkat yang sama', function () {
    $campaign = claimableCampaign();

    $this->post("/c/{$campaign->slug}/claim")->assertRedirect();
    $this->post("/c/{$campaign->slug}/claim")->assertSessionHasErrors('campaign');

    expect(Coupon::count())->toBe(1);
});

it('menampilkan halaman kupon dan QR svg', function () {
    $campaign = claimableCampaign();
    $response = $this->post("/c/{$campaign->slug}/claim");
    $token = str((string) $response->headers->get('Location'))->afterLast('/coupon/')->value();

    $this->get("/coupon/{$token}")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coupon/claim')
            ->where('coupon.code', fn ($code) => str_starts_with($code, 'FFC-'))
            ->where('coupon.status', 'claimed'));

    $qr = $this->get("/coupon/{$token}/qr.svg");
    $qr->assertOk();
    expect($qr->headers->get('Content-Type'))->toContain('image/svg+xml');
    expect($qr->getContent())->toContain('<svg');
});

it('menandai kupon kedaluwarsa saat dibuka setelah masa aktif', function () {
    $campaign = claimableCampaign();
    $service = app(CouponService::class);

    $result = $service->claim($campaign, $service->fingerprint('127.0.0.1', 'phpunit'));
    $result['coupon']->update(['expires_at' => now()->subMinute()]);

    $service->findByToken($result['token']);

    expect($result['coupon']->fresh()->status)->toBe('expired');
});

it('menolak token yang tidak dikenal', function () {
    $this->get('/coupon/token-palsu-123')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('invalidToken', true));
});
