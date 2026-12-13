<?php

use App\Models\Bid;

it('approves an application and sets campaign to pending payment', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;
    $campaign = makeCampaign($merchant, ['status' => 'open_bidding']);
    $creator = makeCreator();
    $other = makeCreator('Kreator Lain');

    $application = Bid::create([
        'campaign_id' => $campaign->id,
        'creator_id' => $creator->id,
        'bid_base_dp' => 90000,
        'bid_commission_per_scan' => 3000,
        'status' => 'pending',
    ]);

    $otherApplication = Bid::create([
        'campaign_id' => $campaign->id,
        'creator_id' => $other->id,
        'bid_base_dp' => 95000,
        'bid_commission_per_scan' => 3000,
        'status' => 'pending',
    ]);

    $this->actingAs($user)
        ->post("/merchant/applications/{$application->id}/approve")
        ->assertRedirect();

    expect($application->refresh()->status)->toBe('accepted')
        ->and($application->reviewed_at)->not->toBeNull()
        ->and($otherApplication->refresh()->status)->toBe('pending')
        ->and($campaign->refresh()->status)->toBe('bid_accepted')
        ->and($campaign->creator_id)->toBe($creator->id);
});

it('does not approve the same application twice', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;
    $campaign = makeCampaign($merchant, ['status' => 'open_bidding']);
    $creator = makeCreator();

    $application = Bid::create([
        'campaign_id' => $campaign->id,
        'creator_id' => $creator->id,
        'bid_base_dp' => 90000,
        'bid_commission_per_scan' => 3000,
        'status' => 'accepted',
        'reviewed_at' => now(),
    ]);

    $this->actingAs($user)
        ->post("/merchant/applications/{$application->id}/approve")
        ->assertSessionHasErrors('status');
});

it('rejects an application', function () {
    $merchant = makeMerchant();
    $user = $merchant->user;
    $campaign = makeCampaign($merchant, ['status' => 'open_bidding']);
    $creator = makeCreator();

    $application = Bid::create([
        'campaign_id' => $campaign->id,
        'creator_id' => $creator->id,
        'bid_base_dp' => 90000,
        'bid_commission_per_scan' => 3000,
        'status' => 'pending',
    ]);

    $this->actingAs($user)->post("/merchant/applications/{$application->id}/reject");

    expect($application->refresh()->status)->toBe('rejected');
});

it('prevents merchants from approving applications on other merchants campaigns', function () {
    $user = makeMerchant()->user;
    $otherMerchant = makeMerchant();
    $campaign = makeCampaign($otherMerchant, ['status' => 'open_bidding']);
    $creator = makeCreator();

    $application = Bid::create([
        'campaign_id' => $campaign->id,
        'creator_id' => $creator->id,
        'bid_base_dp' => 90000,
        'bid_commission_per_scan' => 3000,
        'status' => 'pending',
    ]);

    $this->actingAs($user)->post("/merchant/applications/{$application->id}/approve")->assertForbidden();
});
