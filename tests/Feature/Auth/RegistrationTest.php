<?php

use App\Models\Merchant;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

/**
 * Bangun file gambar 1x1 PNG tanpa butuh ekstensi GD.
 */
function fakeImageUpload(string $name): UploadedFile
{
    $png = base64_decode(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    );

    return UploadedFile::fake()->createWithContent($name, $png);
}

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

test('merchant can register with up to three photos', function () {
    Storage::fake('public');

    $response = $this->post(route('register.store'), [
        'name' => 'Photo Merchant',
        'email' => 'photo-merchant@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'role' => 'merchant',
        'brand_name' => 'Kafe Foto',
        'category' => 'kopi',
        'area' => 'Jakarta',
        'photos' => [
            fakeImageUpload('depan.png'),
            fakeImageUpload('dalam.png'),
        ],
    ]);

    $this->assertAuthenticated();

    $merchant = Merchant::firstOrFail();
    expect($merchant->photos)->toHaveCount(2);
    Storage::disk('public')->assertExists($merchant->photos[0]);
});

test('registration rejects more than three photos', function () {
    Storage::fake('public');

    $response = $this->post(route('register.store'), [
        'name' => 'Too Many Photos',
        'email' => 'too-many@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'role' => 'creator',
        'username_social' => 'toomany',
        'city' => 'Bandung',
        'photos' => [
            fakeImageUpload('1.png'),
            fakeImageUpload('2.png'),
            fakeImageUpload('3.png'),
            fakeImageUpload('4.png'),
        ],
    ]);

    $response->assertSessionHasErrors('photos');
    $this->assertGuest();
});
