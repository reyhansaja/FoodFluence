<?php

use App\Models\User;

it('shows merchant profile details from the approval queue', function () {
    $merchant = makeMerchant('Kopi Detail');
    $merchant->user->update([
        'approval_status' => 'pending',
        'phone' => '08123456789',
    ]);
    $merchant->update([
        'owner_name' => 'Pemilik Kopi Detail',
        'email' => 'merchant@example.com',
        'description' => 'Kedai kopi lokal',
        'province' => 'DKI Jakarta',
        'city' => 'Jakarta Selatan',
        'address' => 'Jl. Contoh No. 1',
    ]);

    $this->actingAs(User::factory()->create(['role' => 'admin']))
        ->get(route('admin.users.show', ['user' => $merchant->user_id, 'source' => 'approvals']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/users/show')
            ->where('backUrl', '/admin/approvals')
            ->where('user.approval_status', 'pending')
            ->where('user.phone', '08123456789')
            ->where('user.merchant.owner_name', 'Pemilik Kopi Detail')
            ->where('user.merchant.brand_name', 'Kopi Detail')
            ->where('user.merchant.address', 'Jl. Contoh No. 1'));
});

it('shows creator portfolio and rate details', function () {
    $creator = makeCreator('detail_creator');
    $creator->update([
        'base_dp_rate' => 250000,
        'portofolio_url' => 'https://example.com/portfolio',
        'province' => 'Jawa Barat',
        'address' => 'Jl. Kreator No. 2',
    ]);

    $this->actingAs(User::factory()->create(['role' => 'admin']))
        ->get(route('admin.users.show', ['user' => $creator->user_id]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/users/show')
            ->where('backUrl', '/admin/users')
            ->where('user.creator.username_social', 'detail_creator')
            ->where('user.creator.base_dp_rate', '250000.00')
            ->where('user.creator.portofolio_url', 'https://example.com/portfolio')
            ->where('user.creator.address', 'Jl. Kreator No. 2'));
});

it('redirects guests away from admin user details', function () {
    $this->get(route('admin.users.show', 1))
        ->assertRedirect(route('login'));
});

it('forbids non-admins from viewing user details', function () {
    $merchant = makeMerchant('Kopi Terbatas');

    $this->actingAs($merchant->user)
        ->get(route('admin.users.show', $merchant->user_id))
        ->assertForbidden();
});

it('allows an admin to approve a pending account from its detail page', function () {
    $merchant = makeMerchant('Kopi Disetujui');
    $merchant->user->update(['approval_status' => 'pending']);
    $admin = User::factory()->create(['role' => 'admin']);
    $detailUrl = route('admin.users.show', $merchant->user_id);

    $this->actingAs($admin)
        ->from($detailUrl)
        ->post(route('admin.users.approve', $merchant->user_id))
        ->assertRedirect($detailUrl);

    $this->assertDatabaseHas('users', [
        'id' => $merchant->user_id,
        'approval_status' => 'approved',
    ]);
});
