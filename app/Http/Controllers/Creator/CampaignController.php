<?php

namespace App\Http\Controllers\Creator;

use App\Http\Controllers\Controller;
use App\Models\Campaign;
use App\Models\Creator;
use App\Services\CouponService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CampaignController extends Controller
{
    /**
     * Halaman kampanye kolaborasi kreator + tautan kupon unik yang bisa dibagikan.
     */
    public function index(Request $request): Response
    {
        /** @var Creator|null $creator */
        $creator = $request->user()?->creator;

        abort_unless($creator instanceof Creator, 403, 'Profil kreator tidak ditemukan.');

        $campaigns = Campaign::query()
            ->where('creator_id', $creator->id)
            ->whereHas('bids', fn (Builder $q) => $q->where('creator_id', $creator->id)->where('status', 'accepted'))
            ->orderByDesc('created_at')
            ->get(['id', 'slug', 'menu_name', 'status', 'coupon_quota', 'coupons_redeemed', 'starts_at', 'ends_at']);

        $active = $campaigns->firstWhere(fn (Campaign $campaign): bool => in_array($campaign->status, CouponService::CLAIMABLE_STATUSES, true));

        return Inertia::render('creator/campaigns', [
            'couponSlug' => $active?->slug,
            'campaigns' => $campaigns->map(fn (Campaign $campaign): array => [
                'id' => $campaign->id,
                'slug' => $campaign->slug,
                'menu_name' => $campaign->menu_name,
                'status' => $campaign->status,
                'claimable' => in_array($campaign->status, CouponService::CLAIMABLE_STATUSES, true),
                'quota' => $campaign->coupon_quota,
                'redeemed' => $campaign->coupons_redeemed,
            ])->all(),
        ]);
    }
}
