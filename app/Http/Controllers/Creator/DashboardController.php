<?php

namespace App\Http\Controllers\Creator;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\Creator;
use App\Models\CreatorContentAnalytic;
use App\Models\WalletLedger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    private const ACTIVE_STATUSES = ['bid_accepted', 'escrow_funded', 'dp_released', 'coupon_redeemed'];

    public function index(Request $request): Response
    {
        $creator = $this->creator($request);
        $campaigns = $creator->campaigns()->with('merchant:id,brand_name,area')->get();
        $campaignIds = $campaigns->pluck('id');

        $claimed = Coupon::whereIn('campaign_id', $campaignIds)->count();
        $redeemed = (int) $campaigns->sum('coupons_redeemed');
        $earnings = (float) WalletLedger::where('creator_id', $creator->id)->where('amount', '>', 0)->sum('amount');

        $jobs = $campaigns->map(function ($campaign) use ($creator) {
            $campaignEarnings = (float) WalletLedger::where('creator_id', $creator->id)
                ->where('campaign_id', $campaign->id)
                ->where('amount', '>', 0)
                ->sum('amount');

            return [
                'id' => $campaign->id,
                'menu_name' => $campaign->menu_name,
                'brand_name' => $campaign->merchant?->brand_name,
                'city' => $campaign->merchant?->area,
                'status' => $campaign->status,
                'coupons_redeemed' => (int) $campaign->coupons_redeemed,
                'coupon_quota' => (int) $campaign->coupon_quota,
                'earnings' => $campaignEarnings,
                'starts_at' => $campaign->starts_at?->toDateString(),
            ];
        })->sortByDesc('earnings')->values();

        return Inertia::render('creator/dashboard', [
            'creator' => [
                'username' => $creator->username_social,
                'city' => $creator->city,
                'base_dp_rate' => (float) $creator->base_dp_rate,
            ],
            'stats' => [
                'total_campaigns' => $campaigns->count(),
                'active_campaigns' => $campaigns->whereIn('status', self::ACTIVE_STATUSES)->count(),
                'completed_campaigns' => $campaigns->where('status', 'completed')->count(),
                'total_views' => (int) CreatorContentAnalytic::where('creator_id', $creator->id)->sum('views'),
                'coupons_claimed' => $claimed,
                'coupons_redeemed' => $redeemed,
                'conversion_rate' => $claimed > 0 ? round($redeemed / $claimed * 100, 1) : 0.0,
                'total_earnings' => $earnings,
                'available_balance' => (float) $creator->wallet_balance,
            ],
            'jobs' => $jobs,
            'monthlyEarnings' => $this->monthlyEarnings($creator),
        ]);
    }

    public function analytics(Request $request): Response
    {
        $creator = $this->creator($request);

        $campaigns = $creator->campaigns()->with('merchant:id,brand_name')->get();
        $campaignIds = $campaigns->pluck('id');

        $reports = CreatorContentAnalytic::query()
            ->with('campaign:id,menu_name')
            ->where('creator_id', $creator->id)
            ->orderByDesc('reported_at')
            ->limit(50)
            ->get()
            ->map(fn (CreatorContentAnalytic $report) => [
                'id' => $report->id,
                'campaign_id' => $report->campaign_id,
                'campaign_name' => $report->campaign?->menu_name,
                'platform' => $report->platform,
                'content_url' => $report->content_url,
                'views' => (int) $report->views,
                'likes' => (int) $report->likes,
                'comments' => (int) $report->comments,
                'shares' => (int) $report->shares,
                'verification_status' => $report->verification_status,
                'reported_at' => $report->reported_at?->toIso8601String(),
            ]);

        $claimed = Coupon::whereIn('campaign_id', $campaignIds)->count();
        $redeemed = (int) $campaigns->sum('coupons_redeemed');

        return Inertia::render('creator/analytics', [
            'campaigns' => $campaigns->map(fn ($campaign) => [
                'id' => $campaign->id,
                'menu_name' => $campaign->menu_name,
                'brand_name' => $campaign->merchant?->brand_name,
                'status' => $campaign->status,
                'coupons_redeemed' => (int) $campaign->coupons_redeemed,
                'coupon_quota' => (int) $campaign->coupon_quota,
            ]),
            'reports' => $reports,
            'summary' => [
                'views' => (int) CreatorContentAnalytic::where('creator_id', $creator->id)->sum('views'),
                'likes' => (int) CreatorContentAnalytic::where('creator_id', $creator->id)->sum('likes'),
                'comments' => (int) CreatorContentAnalytic::where('creator_id', $creator->id)->sum('comments'),
                'shares' => (int) CreatorContentAnalytic::where('creator_id', $creator->id)->sum('shares'),
                'coupons_claimed' => $claimed,
                'coupons_redeemed' => $redeemed,
                'conversion_rate' => $claimed > 0 ? round($redeemed / $claimed * 100, 1) : 0.0,
            ],
            'monthlyEarnings' => $this->monthlyEarnings($creator),
        ]);
    }

    public function storeReport(Request $request): RedirectResponse
    {
        $creator = $this->creator($request);

        $validated = $request->validate([
            'campaign_id' => 'required|integer|exists:campaigns,id',
            'platform' => 'required|in:tiktok,instagram,youtube,lainnya',
            'content_url' => 'required|url|max:2000',
            'views' => 'required|integer|min:0',
            'likes' => 'required|integer|min:0',
            'comments' => 'required|integer|min:0',
            'shares' => 'required|integer|min:0',
        ]);

        $ownsCampaign = $creator->campaigns()->whereKey($validated['campaign_id'])->exists();

        abort_unless($ownsCampaign, 403, 'Kampanye ini bukan milik Anda.');

        CreatorContentAnalytic::create([
            ...$validated,
            'creator_id' => $creator->id,
            'verification_status' => 'pending',
            'reported_at' => now(),
        ]);

        return back()->with('success', 'Laporan performa dikirim dan menunggu verifikasi UMKM.');
    }

    /**
     * @return array<int, array{month: string, amount: float}>
     */
    private function monthlyEarnings(Creator $creator): array
    {
        return WalletLedger::query()
            ->where('creator_id', $creator->id)
            ->where('amount', '>', 0)
            ->get(['amount', 'created_at'])
            ->groupBy(fn (WalletLedger $ledger) => $ledger->created_at?->format('Y-m') ?? '-')
            ->map(fn ($rows, $month) => ['month' => $month, 'amount' => (float) $rows->sum('amount')])
            ->sortBy('month')
            ->values()
            ->all();
    }

    private function creator(Request $request): Creator
    {
        $creator = $request->user()->creator;

        abort_unless($creator, 403, 'Profil kreator tidak ditemukan.');

        return $creator;
    }
}
