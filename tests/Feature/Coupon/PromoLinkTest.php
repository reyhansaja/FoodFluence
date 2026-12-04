<?php

use Inertia\Testing\AssertableInertia as Assert;

it('renders the promo page for a claimable campaign', function () {
    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant, ['status' => 'escrow_funded']);

    $this->get("/c/{$campaign->slug}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('coupon/claim')
            ->where('campaign.slug', $campaign->slug)
            ->where('campaign.menu_name', $campaign->menu_name)
            ->missing('inactiveMessage'));
});

it('shows a friendly notice instead of 404 for an inactive campaign link', function (string $status) {
    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant, ['status' => $status]);

    $this->get("/c/{$campaign->slug}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('coupon/claim')
            ->where('campaign', null)
            ->where('invalidToken', false)
            ->where('inactiveMessage', fn (string $message): bool => str_contains($message, $campaign->menu_name)));
})->with(['draft', 'open_bidding', 'completed']);

it('returns 404 for a slug that does not exist', function () {
    $this->get('/c/tidak-ada-kampanye-ini')->assertNotFound();
});

it('gives the creator page a real coupon slug instead of a hardcoded one', function () {
    $merchant = makeMerchant();
    $creator = makeCreator('creator_link');
    $campaign = makeCampaign($merchant, [
        'status' => 'escrow_funded',
        'creator_id' => $creator->id,
    ]);

    $campaign->bids()->create([
        'creator_id' => $creator->id,
        'bid_base_dp' => 100000,
        'bid_commission_per_scan' => 3000,
        'status' => 'accepted',
        'reviewed_at' => now(),
    ]);

    $this->actingAs($creator->user)
        ->get('/creator/campaigns')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('creator/campaigns')
            ->where('couponSlug', $campaign->slug)
            ->where('campaigns.0.claimable', true));
});
