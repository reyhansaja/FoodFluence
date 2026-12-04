<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request, DashboardService $dashboard): Response
    {
        $merchant = $this->merchant($request);

        $filters = $request->validate([
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'campaign_id' => ['nullable', 'integer'],
            'status' => ['nullable', 'string', 'max:30'],
        ]);

        return Inertia::render('merchant/dashboard', [
            'merchant' => [
                'brand_name' => $merchant->brand_name,
                'category' => $merchant->category,
                'area' => $merchant->area,
            ],
            ...$dashboard->build($merchant, $filters),
        ]);
    }

    public function statistics(Request $request, DashboardService $dashboard): JsonResponse
    {
        $merchant = $this->merchant($request);

        $filters = $request->validate([
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'campaign_id' => ['nullable', 'integer'],
            'status' => ['nullable', 'string', 'max:30'],
        ]);

        return response()->json($dashboard->build($merchant, $filters));
    }
}
