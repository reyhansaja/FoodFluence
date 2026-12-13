<?php

use App\Models\Bid;
use App\Models\Campaign;
use App\Models\User;
use Database\Seeders\MerchantSeeder;

it('renders every merchant page with seeded data', function () {
    $this->seed(MerchantSeeder::class);

    $user = User::where('email', 'merchant@example.com')->firstOrFail();
    $draft = Campaign::where('status', 'draft')->firstOrFail();
    $bid = Bid::where('status', 'pending')->firstOrFail();

    $urls = [
        '/merchant/dashboard',
        '/merchant/dashboard?status=ACTIVE&campaign_id='.$draft->id,
        '/merchant/campaigns',
        '/merchant/campaigns?status=DRAFT',
        '/merchant/campaigns/create',
        '/merchant/campaigns/'.$draft->id,
        '/merchant/campaigns/'.$draft->id.'/edit',
        '/merchant/campaigns/'.$bid->campaign_id.'/applications',
        '/merchant/applications',
        '/merchant/applications?status=pending',
        '/merchant/applications/'.$bid->id,
        '/merchant/finance',
        '/merchant/settings',
        '/merchant/ai-calculator',
    ];

    foreach ($urls as $url) {
        $this->actingAs($user)->get($url)->assertOk();
    }

    $checkoutCampaign = Campaign::where('status', 'bid_accepted')->firstOrFail();
    $this->actingAs($user)->get('/merchant/campaigns/'.$checkoutCampaign->id.'/checkout')->assertOk();

    $this->actingAs($user)
        ->getJson('/merchant/dashboard/statistics')
        ->assertOk()
        ->assertJsonStructure(['stats', 'series', 'coupon_analytics', 'campaign_performance', 'activities']);
});
