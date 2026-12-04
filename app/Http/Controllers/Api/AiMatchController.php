<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Creator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AiMatchController extends Controller
{
    /**
     * Rekomendasi matchmaking berbasis heuristik margin (tanpa dependensi eksternal).
     */
    public function recommend(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'menu_price' => 'required|numeric|min:1',
            'hpp_cost' => 'required|numeric|min:0',
            'discount_percent' => 'required|numeric|between:0,100',
            'coupon_quota' => 'required|integer|min:1|max:10000',
            'commission_per_scan' => 'nullable|numeric|min:0',
            'category' => 'nullable|string|max:100',
            'city' => 'nullable|string|max:100',
            'menu_name' => 'nullable|string|max:150',
        ]);

        $menuPrice = (float) $validated['menu_price'];
        $hpp = (float) $validated['hpp_cost'];
        $discount = (float) $validated['discount_percent'];
        $quota = (int) $validated['coupon_quota'];
        $commission = (float) ($validated['commission_per_scan'] ?? 2500);

        $profitPerPortion = ($menuPrice - ($menuPrice * $discount / 100)) - $hpp;

        $creators = Creator::query()
            ->when($validated['city'] ?? null, fn ($q, $city) => $q->where('city', $city))
            ->get();

        $recommendations = $creators->map(function (Creator $c) use ($profitPerPortion, $quota, $commission) {
            $totalCost = (float) $c->base_dp_rate + ($commission * $quota);
            $potentialProfit = ($profitPerPortion * $quota) - $totalCost;
            $fitScore = $totalCost > 0
                ? min(99, max(40, (int) round(85 + (($potentialProfit / $totalCost) * 10))))
                : 60;

            return [
                'id' => $c->id,
                'name' => $c->username_social,
                'city' => $c->city,
                'base_dp' => (float) $c->base_dp_rate,
                'portofolio_url' => $c->portofolio_url,
                'fit_score' => $fitScore,
                'badge' => $c->base_dp_rate <= 75000 ? 'Hemat' : ($c->base_dp_rate >= 150000 ? 'Premium' : 'Sesuai Pasar'),
                'estimated_bep' => $profitPerPortion > 0 ? (int) ceil($c->base_dp_rate / $profitPerPortion) : null,
            ];
        })->sortByDesc('fit_score')->values();

        return response()->json([
            'status' => 'success',
            'profit_per_portions' => $profitPerPortion,
            'profit_per_portion' => $profitPerPortion,
            'recommendations' => $recommendations,
            'ai_recommendations' => $profitPerPortion > 0
                ? ['Margin aman untuk melakukan promosi', 'Dapat mempertimbangkan kuota kupon']
                : ['Margin terlalu tipis, sesuaikan diskon atau HPP'],
        ]);
    }
}
