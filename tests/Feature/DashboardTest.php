<?php

use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('merchant is redirected to the merchant dashboard', function () {
    $user = User::factory()->create(['role' => 'merchant']);
    $this->actingAs($user);

    $this->get(route('dashboard'))->assertRedirect(route('merchant.dashboard'));
});

test('creator is redirected to the creator dashboard', function () {
    $user = User::factory()->create(['role' => 'creator']);
    $this->actingAs($user);

    $this->get(route('dashboard'))->assertRedirect(route('creator.dashboard'));
});
