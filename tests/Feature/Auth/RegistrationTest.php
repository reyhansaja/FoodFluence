<?php

use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'phone' => '08123456789',
        'password' => 'password',
        'password_confirmation' => 'password',
        'role' => 'merchant',
        'brand_name' => 'Kopi Test',
        'category' => 'kopi',
        'area' => 'Jakarta',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('merchant.dashboard', absolute: false));

    $this->assertDatabaseHas('merchants', ['brand_name' => 'Kopi Test', 'area' => 'Jakarta']);
});

test('creator registration creates creator profile', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Creator Test',
        'email' => 'creator@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'role' => 'creator',
        'username_social' => '@creator_test',
        'city' => 'Bandung',
        'base_dp_rate' => 75000,
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('creator.dashboard', absolute: false));
    $this->assertDatabaseHas('creators', ['username_social' => 'creator_test', 'city' => 'Bandung']);
});
