<?php

use App\Models\Bid;

it('menolak tamu dan merchant dari marketplace kreator', function () {
    $this->get('/creator/marketplace')->assertRedirect('/login');

    $merchantUser = makeMerchant()->user;
    $this->actingAs($merchantUser)->get('/creator/marketplace')->assertForbidden();
});

it('hanya menampilkan kampanye terbuka dan bisa difilter kota', function () {
    $jakarta = makeMerchant('Jakarta Kopi', 'Jakarta');
    $bandung = makeMerchant('Bandung Kopi', 'Bandung');

    makeCampaign($jakarta, ['menu_name' => 'Kopi Jakarta']);
    makeCampaign($bandung, ['menu_name' => 'Kopi Bandung']);
    makeCampaign($jakarta, ['menu_name' => 'Kopi Draft', 'status' => 'draft']);

    $creator = makeCreator('filter_creator');

    $this->actingAs($creator->user)
        ->get('/creator/marketplace?city=Bandung')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('creator/marketplace')
            ->has('campaigns.data', 1)
            ->where('campaigns.data.0.menu_name', 'Kopi Bandung'));
});

it('mengizinkan kreator mengajukan diri satu kali per kampanye', function () {
    $campaign = makeCampaign(makeMerchant());
    $creator = makeCreator('apply_creator');

    $payload = [
        'proposal' => 'Saya punya audiens kuliner lokal di Jakarta dengan engagement stabil.',
        'bid_base_dp' => 90000,
        'bid_commission_per_scan' => 2800,
    ];

    $this->actingAs($creator->user)
        ->post("/creator/marketplace/{$campaign->id}/apply", $payload)
        ->assertRedirect('/creator/applications');

    expect(Bid::where('campaign_id', $campaign->id)->where('creator_id', $creator->id)->count())->toBe(1);

    $this->actingAs($creator->user)
        ->post("/creator/marketplace/{$campaign->id}/apply", $payload)
        ->assertSessionHasErrors('proposal');

    expect(Bid::where('campaign_id', $campaign->id)->where('creator_id', $creator->id)->count())->toBe(1);
});

it('menolak pengajuan setelah tenggat aplikasi lewat', function () {
    $campaign = makeCampaign(makeMerchant(), ['application_deadline' => now()->subDay()->toDateString()]);
    $creator = makeCreator('late_creator');

    $this->actingAs($creator->user)
        ->post("/creator/marketplace/{$campaign->id}/apply", [
            'proposal' => 'Saya tetap ingin mencoba meski tenggat sudah lewat ya.',
            'bid_base_dp' => 90000,
            'bid_commission_per_scan' => 2800,
        ])
        ->assertSessionHasErrors('proposal');

    expect(Bid::count())->toBe(0);
});

it('mengizinkan kreator membatalkan pengajuan pending', function () {
    $campaign = makeCampaign(makeMerchant());
    $creator = makeCreator('withdraw_creator');

    $bid = Bid::create([
        'campaign_id' => $campaign->id,
        'creator_id' => $creator->id,
        'bid_base_dp' => 90000,
        'bid_commission_per_scan' => 2800,
        'proposal' => 'Proposal percobaan untuk pembatalan pengajuan.',
        'status' => 'pending',
    ]);

    $this->actingAs($creator->user)
        ->post("/creator/applications/{$bid->id}/withdraw")
        ->assertRedirect();

    expect($bid->fresh()->display_status)->toBe('withdrawn');
});

it('mengizinkan merchant menerima pengajuan dan menetapkan kreator ke kampanye', function () {
    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant);
    $creator = makeCreator('accepted_creator');

    $bid = Bid::create([
        'campaign_id' => $campaign->id,
        'creator_id' => $creator->id,
        'bid_base_dp' => 90000,
        'bid_commission_per_scan' => 2800,
        'proposal' => 'Proposal yang layak untuk diterima merchant.',
        'status' => 'pending',
    ]);

    $this->actingAs($merchant->user)
        ->post("/merchant/applications/{$bid->id}/accept")
        ->assertRedirect();

    $campaign->refresh();

    expect($bid->fresh()->status)->toBe('accepted')
        ->and($campaign->creator_id)->toBe($creator->id)
        ->and($campaign->status)->toBe('bid_accepted')
        ->and((float) $campaign->base_dp_amount)->toBe(90000.0);
});

it('menolak merchant memproses pengajuan milik merchant lain', function () {
    $owner = makeMerchant('Owner Asli');
    $other = makeMerchant('Merchant Lain');
    $campaign = makeCampaign($owner);
    $creator = makeCreator('outsider_creator');

    $bid = Bid::create([
        'campaign_id' => $campaign->id,
        'creator_id' => $creator->id,
        'bid_base_dp' => 90000,
        'bid_commission_per_scan' => 2800,
        'proposal' => 'Proposal yang tidak boleh diproses merchant lain.',
        'status' => 'pending',
    ]);

    $this->actingAs($other->user)
        ->post("/merchant/applications/{$bid->id}/accept")
        ->assertForbidden();

    expect($bid->fresh()->status)->toBe('pending');
});

it('menolak penerimaan kedua saat kapasitas kampanye penuh', function () {
    $merchant = makeMerchant();
    $campaign = makeCampaign($merchant, ['max_creators' => 1]);

    $first = makeCreator('first_creator');
    $second = makeCreator('second_creator');

    $bidA = Bid::create([
        'campaign_id' => $campaign->id, 'creator_id' => $first->id,
        'bid_base_dp' => 90000, 'bid_commission_per_scan' => 2800,
        'proposal' => 'Proposal pertama untuk kampanye ini.', 'status' => 'pending',
    ]);
    $bidB = Bid::create([
        'campaign_id' => $campaign->id, 'creator_id' => $second->id,
        'bid_base_dp' => 95000, 'bid_commission_per_scan' => 3000,
        'proposal' => 'Proposal kedua untuk kampanye ini.', 'status' => 'pending',
    ]);

    $this->actingAs($merchant->user)->post("/merchant/applications/{$bidA->id}/accept")->assertRedirect();

    $this->actingAs($merchant->user)
        ->post("/merchant/applications/{$bidB->id}/accept")
        ->assertSessionHasErrors('application');

    expect($bidB->fresh()->status)->toBe('pending');
});
