<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Creator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiMatchController extends Controller
{
    /**
     * Fixed platform commission per coupon redemption in Rupiah.
     */
    private const COMMISSION = 2500;

    /**
     * Weight of the margin/behaviour score and the proximity score when combined.
     */
    private const MARGIN_WEIGHT = 0.7;

    private const PROXIMITY_WEIGHT = 0.3;

    public function recommend(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'users_id' => 'nullable|numeric',
            'menu_price' => 'required|numeric',
            'hpp_cost' => 'required|numeric',
            'discount_percent' => 'required|numeric',
            'coupon_quota' => 'required|integer',
            'category' => 'nullable|string',
            'city' => 'nullable|string',
            'menu_name' => 'nullable|string',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
        ]);

        $menuPrice = (float) $validated['menu_price'];
        $hpp = (float) $validated['hpp_cost'];
        $discount = (float) $validated['discount_percent'];
        $quota = (int) $validated['coupon_quota'];
        $latitude = isset($validated['latitude']) ? (float) $validated['latitude'] : null;
        $longitude = isset($validated['longitude']) ? (float) $validated['longitude'] : null;

        $netRevenue = $menuPrice - ($menuPrice * ($discount / 100));
        $profitPerPortion = $netRevenue - $hpp;

        $recommendations = [];
        $aiRecommendations = [];

        $webhookUrl = config('services.ai.webhook_production') ?: config('services.ai.webhook_test');

        if ($webhookUrl) {
            try {
                $response = Http::timeout(10)->post($webhookUrl, [
                    'users_id' => $validated['users_id'] ?? $request->user()?->id,
                    'profit_per_portion' => $profitPerPortion,
                    'coupon_quota' => $quota,
                    'menu_name' => $validated['menu_name'] ?? null,
                    'menu_price' => $menuPrice,
                    'hpp_const' => $hpp,
                    'commission' => self::COMMISSION,
                    'discount_percent' => $discount,
                    'city' => $validated['city'] ?? null,
                    'category' => $validated['category'] ?? null,
                    'latitude' => $latitude,
                    'longitude' => $longitude,
                ]);

                if ($response->successful()) {
                    $payload = $response->json();
                    Log::info('n8n response: ', is_array($payload) ? $payload : []);

                    ['recommendations' => $recommendations, 'ai_recommendations' => $aiRecommendations] = $this->parseWebhookResponse($payload);
                }
            } catch (\Exception $e) {
                Log::error('n8n ai match error: '.$e->getMessage());
            }
        }

        if (empty($recommendations)) {
            $recommendations = $this->fallbackRecommendations($profitPerPortion, $quota);
        }

        $recommendations = $this->enrichRecommendations($recommendations, $latitude, $longitude);

        if (empty($aiRecommendations)) {
            $aiRecommendations = $profitPerPortion > 0
                ? ['Margin aman untuk melakukan promosi', 'Dapat mempertimbangkan kuota kupon']
                : ['Margin terlalu tipis, sesuaikan diskon atau HPP'];
        }

        return response()->json([
            'status' => 'success',
            'profit_per_portion' => $profitPerPortion,
            'recommendations' => $recommendations,
            'ai_recommendations' => $aiRecommendations,
        ]);
    }

    /**
     * Extract recommendations from the n8n webhook payload.
     *
     * n8n replies with a list of items where the result sits under
     * final_output, e.g. [{ "final_output": { "recommendations": [...] } }].
     *
     * @return array{recommendations: array<int, array<string, mixed>>, ai_recommendations: array<int, string>}
     */
    private function parseWebhookResponse(mixed $payload): array
    {
        $empty = ['recommendations' => [], 'ai_recommendations' => []];

        if (! is_array($payload)) {
            return $empty;
        }

        $output = $payload[0] ?? $payload;
        $output = is_array($output) ? ($output['final_output'] ?? $output) : $output;

        if (! is_array($output)) {
            return $empty;
        }

        $recommendations = $output['recommendations'] ?? [];
        $aiRecommendations = $output['ai_recommendations'] ?? $output['ai_results'] ?? [];

        return [
            'recommendations' => is_array($recommendations) ? array_values($recommendations) : [],
            'ai_recommendations' => is_array($aiRecommendations) ? array_values($aiRecommendations) : [$aiRecommendations],
        ];
    }

    /**
     * Complete the creator data with our own records, merge in the distance-based
     * proximity score and sort by the final fit score.
     *
     * @param  array<int, array<string, mixed>>  $recommendations
     * @return array<int, array<string, mixed>>
     */
    private function enrichRecommendations(array $recommendations, ?float $latitude, ?float $longitude): array
    {
        $creators = Creator::whereIn('id', array_column($recommendations, 'id'))
            ->get(['id', 'portofolio_url', 'latitude', 'longitude'])
            ->keyBy('id');

        $enriched = array_map(function (array $creator) use ($creators, $latitude, $longitude) {
            $record = $creators->get($creator['id']);

            if (empty($creator['portofolio_url']) && $record?->portofolio_url) {
                $creator['portofolio_url'] = $record->portofolio_url;
            }

            $distance = $this->distanceTo($record, $latitude, $longitude);
            $creator['distance_km'] = $distance;

            $base = isset($creator['fit_score']) ? (float) $creator['fit_score'] : null;
            $proximity = $distance === null ? null : $this->proximityScore($distance);

            if ($proximity !== null) {
                $creator['fit_score'] = $this->combineScore($base, $proximity);
            }

            return $creator;
        }, $recommendations);

        usort($enriched, fn (array $a, array $b): int => ($b['fit_score'] ?? 0) <=> ($a['fit_score'] ?? 0));

        return $enriched;
    }

    private function distanceTo(?Creator $creator, ?float $latitude, ?float $longitude): ?float
    {
        if ($creator?->latitude === null || $creator->longitude === null || $latitude === null || $longitude === null) {
            return null;
        }

        return round($this->haversineKm($latitude, $longitude, (float) $creator->latitude, (float) $creator->longitude), 1);
    }

    private function haversineKm(float $fromLat, float $fromLng, float $toLat, float $toLng): float
    {
        $earthRadius = 6371;

        $latDelta = deg2rad($toLat - $fromLat);
        $lngDelta = deg2rad($toLng - $fromLng);

        $a = sin($latDelta / 2) ** 2
            + cos(deg2rad($fromLat)) * cos(deg2rad($toLat)) * sin($lngDelta / 2) ** 2;

        return $earthRadius * 2 * atan2(sqrt($a), sqrt(1 - $a));
    }

    /**
     * Map a distance in kilometers to a 0-100 proximity score.
     */
    private function proximityScore(float $distanceKm): int
    {
        return match (true) {
            $distanceKm <= 10 => 100,
            $distanceKm <= 25 => 90,
            $distanceKm <= 50 => 80,
            $distanceKm <= 100 => 70,
            $distanceKm <= 200 => 60,
            default => 50,
        };
    }

    /**
     * Combine the margin/behaviour score with the proximity score.
     */
    private function combineScore(?float $base, int $proximity): int
    {
        if ($base === null) {
            return $proximity;
        }

        return (int) max(0, min(100, round($base * self::MARGIN_WEIGHT + $proximity * self::PROXIMITY_WEIGHT)));
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function fallbackRecommendations(float $profitPerPortion, int $quota): array
    {
        return Creator::all()->map(function (Creator $creator) use ($profitPerPortion, $quota) {
            $totalCost = $creator->base_dp_rate + (self::COMMISSION * $quota);
            $potentialProfit = ($profitPerPortion * $quota) - $totalCost;
            $fitScore = min(99, max(60, round(85 + (($potentialProfit / max(1, $totalCost)) * 10))));

            return [
                'id' => $creator->id,
                'name' => $creator->username_social,
                'city' => $creator->city,
                'base_dp' => $creator->base_dp_rate,
                'portofolio_url' => $creator->portofolio_url,
                'fit_score' => $fitScore,
                'badge' => $creator->base_dp_rate <= 75000 ? 'Hemat' : ($creator->base_dp_rate >= 150000 ? 'Premium' : 'Sesuai Pasar'),
                'estimated_bep' => ceil($creator->base_dp_rate / max(1, $profitPerPortion)),
            ];
        })->all();
    }
}
