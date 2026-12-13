<?php

use App\Models\User;
use Database\Seeders\CreatorSeeder;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    $this->actingAs(User::factory()->create(['role' => 'merchant']));
});

function aiMatchPayload(): array
{
    return [
        'users_id' => 1,
        'city' => 'Jakarta',
        'latitude' => -6.2088,
        'longitude' => 106.8456,
        'menu_price' => 25000,
        'hpp_cost' => 10000,
        'discount_percent' => 20,
        'coupon_quota' => 100,
        'menu_name' => 'Nasi Goreng',
    ];
}

test('rekomendasi dari webhook n8n dikembalikan apa adanya', function () {
    config(['services.ai.webhook_production' => 'https://n8n.test/webhook/ai-match']);
    $this->seed(CreatorSeeder::class);

    Http::fake([
        '*' => Http::response([[
            'final_output' => [
                'recommendations' => [
                    [
                        'id' => 1,
                        'name' => '@foodie_jkt',
                        'city' => 'Jakarta',
                        'base_dp' => 50000,
                        'badge' => 'Hemat',
                        'fit_score' => 85,
                        'estimated_bep' => 5,
                    ],
                ],
            ],
        ]], 200),
    ]);

    $this->postJson(route('merchant.ai.recommend'), aiMatchPayload())
        ->assertOk()
        ->assertJsonPath('status', 'success')
        ->assertJsonPath('profit_per_portion', 10000)
        ->assertJsonCount(1, 'recommendations')
        ->assertJsonPath('recommendations.0.name', '@foodie_jkt')
        ->assertJsonPath('recommendations.0.badge', 'Hemat')
        ->assertJsonPath('recommendations.0.portofolio_url', 'https://instagram.com/foodie_jkt')
        ->assertJsonPath('recommendations.0.distance_km', 0)
        ->assertJsonPath('recommendations.0.fit_score', 90)
        ->assertJsonPath('ai_recommendations.0', 'Margin aman untuk melakukan promosi');

    Http::assertSent(fn ($request) => $request['users_id'] === 1
        && $request['city'] === 'Jakarta'
        && (float) $request['latitude'] === -6.2088);
});

test('fallback lokal dipakai saat webhook n8n gagal', function () {
    config(['services.ai.webhook_production' => 'https://n8n.test/webhook/ai-match']);
    $this->seed(CreatorSeeder::class);

    Http::fake(['*' => Http::response('down', 500)]);

    $response = $this->postJson(route('merchant.ai.recommend'), aiMatchPayload());
    $response
        ->assertOk()
        ->assertJsonPath('status', 'success')
        ->assertJsonCount(6, 'recommendations')
        ->assertJsonPath('recommendations.0.name', 'foodie_jkt')
        ->assertJsonPath('recommendations.0.distance_km', 0)
        ->assertJsonPath('ai_recommendations.0', 'Margin aman untuk melakukan promosi');

    $distanceBali = collect($response->json('recommendations'))
        ->firstWhere('name', 'balifoodhunter')['distance_km'];

    expect($distanceBali)->toBeGreaterThan(500);
});

test('fallback lokal tetap dikembalikan saat webhook belum dikonfigurasi', function () {
    config(['services.ai.webhook_production' => null, 'services.ai.webhook_test' => null]);
    $this->seed(CreatorSeeder::class);

    Http::fake();

    $this->postJson(route('merchant.ai.recommend'), aiMatchPayload())
        ->assertOk()
        ->assertJsonPath('status', 'success')
        ->assertJsonCount(6, 'recommendations');

    Http::assertNothingSent();
});

test('input tidak valid ditolak dengan 422', function () {
    $this->postJson(route('merchant.ai.recommend'), [
        'menu_price' => 'bukan-angka',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['menu_price', 'hpp_cost', 'discount_percent', 'coupon_quota']);
});
