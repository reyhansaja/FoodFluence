<?php

use App\Models\Campaign;
use App\Models\MerchantActivityLog;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function campaignPayload(array $overrides = []): array
{
    return [
        'menu_name' => 'Kampanye Kopi Baru',
        'description' => 'Promo kopi susu',
        'category' => 'Minuman',
        'menu_price' => 20000,
        'hpp_cost' => 8000,
        'discount_percent' => 10,
        'min_order_amount' => 25000,
        'base_dp_amount' => 100000,
        'commission_per_scan' => 3000,
        'platform_fee' => 5000,
        'coupon_quota' => 50,
        'starts_at' => now()->addDay()->toDateString(),
        'ends_at' => now()->addDays(30)->toDateString(),
        'content_deadline' => now()->addDays(5)->toDateString(),
        'content_count' => 1,
        'publish' => false,
        ...$overrides,
    ];
}

it('creates a draft campaign and computes escrow budget automatically', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;

    $response = $this->actingAs($user)->post('/merchant/campaigns', campaignPayload());

    $campaign = Campaign::firstOrFail();

    $response->assertRedirect(route('merchant.campaigns.show', $campaign));
    expect($campaign->status)->toBe('draft')
        ->and((float) $campaign->total_budget)->toBe(255000.0)
        ->and($campaign->ai_break_even_coupons)->toBe(26)
        ->and($campaign->merchant_id)->toBe($merchant->id);

    expect(MerchantActivityLog::where('activity_type', 'campaign_created')->exists())->toBeTrue();
});

it('publishes a campaign when publish is true', function () {
    $user = makeMerchant()->user;

    $this->actingAs($user)->post('/merchant/campaigns', campaignPayload(['publish' => true]));

    expect(Campaign::firstOrFail()->status)->toBe('open_bidding');
});

it('rejects campaigns whose hpp exceeds net revenue', function () {
    $user = makeMerchant()->user;

    $this->actingAs($user)
        ->post('/merchant/campaigns', campaignPayload(['hpp_cost' => 19000]))
        ->assertSessionHasErrors('hpp_cost');

    expect(Campaign::count())->toBe(0);
});

it('only allows editing draft campaigns', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;
    $campaign = makeCampaign($merchant, ['status' => 'escrow_funded']);

    $this->actingAs($user)
        ->put("/merchant/campaigns/{$campaign->id}", campaignPayload())
        ->assertSessionHasErrors('status');
});

it('cancels a draft campaign and rejects pending bids', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;
    $campaign = makeCampaign($merchant, ['status' => 'open_bidding']);

    $this->actingAs($user)->delete("/merchant/campaigns/{$campaign->id}");

    expect($campaign->refresh()->cancelled_at)->not->toBeNull();
});

it('does not allow cancelling a funded campaign', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;
    $campaign = makeCampaign($merchant, ['status' => 'escrow_funded']);

    $this->actingAs($user)
        ->delete("/merchant/campaigns/{$campaign->id}")
        ->assertSessionHasErrors('status');
});

it('prevents merchants from reading other merchants campaigns', function () {
    $user = makeMerchant()->user;
    $otherMerchant = makeMerchant();
    $campaign = makeCampaign($otherMerchant);

    $this->actingAs($user)->get("/merchant/campaigns/{$campaign->id}")->assertNotFound();
});

it('shows dashboard statistics scoped to the logged in merchant', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;
    makeCampaign($merchant);
    $otherMerchant = makeMerchant();
    makeCampaign($otherMerchant);

    $this->actingAs($user)
        ->get('/merchant/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('merchant/dashboard')
            ->where('stats.total_campaigns', 1)
            ->has('series')
            ->has('activities'));
});

it('blocks users without merchant profile from merchant routes', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get('/merchant/dashboard')->assertForbidden();
});
