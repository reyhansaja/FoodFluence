<?php

namespace App\Http\Controllers\Cashier;

use App\Http\Controllers\Controller;
use App\Models\Cashier;
use App\Models\CouponRedemption;
use App\Services\RedemptionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RedemptionController extends Controller
{
    public function __construct(private readonly RedemptionService $redemptions) {}

    public function scanner(Request $request): Response
    {
        /** @var Cashier $cashier */
        $cashier = $request->attributes->get('cashier');
        $cashier->loadMissing('merchant');

        $today = CouponRedemption::query()
            ->with(['coupon:id,status', 'campaign:id,menu_name,merchant_id', 'campaign.creator:id,username_social'])
            ->where('cashier_id', $cashier->id)
            ->whereDate('created_at', today())
            ->orderByDesc('created_at')
            ->limit(30)
            ->get()
            ->map(fn (CouponRedemption $redemption) => [
                'id' => $redemption->id,
                'receipt_number' => $redemption->receipt_number,
                'campaign_name' => $redemption->campaign?->menu_name,
                'creator_name' => $redemption->campaign?->creator?->username_social,
                'total_transaction_amount' => (float) $redemption->total_transaction_amount,
                'discount_amount' => (float) $redemption->discount_amount,
                'commission_amount' => (float) $redemption->commission_amount,
                'created_at' => $redemption->created_at?->toIso8601String(),
            ]);

        return Inertia::render('cashier/scanner', [
            'cashier' => [
                'name' => $cashier->name,
                'outlet_code' => $cashier->outlet_code,
                'merchant' => $cashier->merchant?->brand_name,
            ],
            'history' => $today,
            'todayTotal' => (float) $today->sum('total_transaction_amount'),
        ]);
    }

    public function validateToken(Request $request): JsonResponse
    {
        $validated = $request->validate(['token' => 'required|string|max:255']);

        /** @var Cashier $cashier */
        $cashier = $request->attributes->get('cashier');

        return response()->json([
            'status' => 'valid',
            'coupon' => $this->redemptions->preview($cashier, $validated['token']),
        ]);
    }

    public function validateManual(Request $request): JsonResponse
    {
        $validated = $request->validate(['code' => 'required|string|max:20']);

        /** @var Cashier $cashier */
        $cashier = $request->attributes->get('cashier');

        return response()->json([
            'status' => 'valid',
            'coupon' => $this->redemptions->preview($cashier, $validated['code'], asCode: true),
        ]);
    }

    public function redeem(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => 'nullable|string|max:255',
            'code' => 'nullable|string|max:20',
            'receipt_number' => 'required|string|max:100',
            'total_amount' => 'required|numeric|min:0',
        ]);

        $asCode = empty($validated['token']);

        /** @var Cashier $cashier */
        $cashier = $request->attributes->get('cashier');

        $redemption = $this->redemptions->redeem(
            $cashier,
            $asCode ? $validated['code'] : $validated['token'],
            $validated['receipt_number'],
            (float) $validated['total_amount'],
            $asCode,
        );

        return response()->json([
            'status' => 'redeemed',
            'redemption' => [
                'id' => $redemption->id,
                'receipt_number' => $redemption->receipt_number,
                'menu_name' => $redemption->campaign->menu_name,
                'discount_amount' => (float) $redemption->discount_amount,
                'commission_amount' => (float) $redemption->commission_amount,
            ],
        ]);
    }

    public function history(Request $request): JsonResponse
    {
        /** @var Cashier $cashier */
        $cashier = $request->attributes->get('cashier');

        return response()->json([
            'history' => CouponRedemption::query()
                ->with('campaign:id,menu_name')
                ->where('cashier_id', $cashier->id)
                ->whereDate('created_at', today())
                ->orderByDesc('created_at')
                ->get(),
        ]);
    }
}
