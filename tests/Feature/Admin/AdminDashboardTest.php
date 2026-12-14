<?php

use App\Models\User;

it('filters admin summary users by name or email', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    User::factory()->create([
        'name' => 'Owner Kopi Kenangan',
        'email' => 'kopi@example.com',
        'role' => 'merchant',
    ]);
    User::factory()->create([
        'name' => 'Pak Budi',
        'email' => 'budi@example.com',
        'role' => 'merchant',
    ]);

    $this->actingAs($admin)
        ->get('/admin?search=kopi')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/dashboard')
            ->where('filters.search', 'kopi')
            ->has('users.data', 1)
            ->where('users.data.0.name', 'Owner Kopi Kenangan'));
});
