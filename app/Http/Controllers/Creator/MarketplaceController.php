<?php

namespace App\Http\Controllers\Creator;

use App\Http\Controllers\Controller;
use App\Models\Bid;
use App\Models\Campaign;
use App\Models\Creator;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MarketplaceController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => 'nullable|string|max:100',
            'city' => 'nullable|string|max:100',
            'category' => 'nullable|string|max:100',
            'min_dp' => 'nullable|numeric|min:0',
            'max_dp' => 'nullable|numeric|min:0',
            'min_commission' => 'nullable|numeric|min:0',
            'sort' => 'nullable|in:latest,commission',
        ]);

        $creator = $this->creator($request);

        $campaigns = Campaign::query()
            ->with(['merchant:id,user_id,brand_name,category,area'])
            ->where('status', 'open_bidding')
            ->when($filters['q'] ?? null, function ($query, string $term) {
                $query->where(function ($q) use ($term) {
                    $q->where('menu_name', 'like', "%{$term}%")
                        ->orWhereHas('merchant', fn ($m) => $m->where('brand_name', 'like', "%{$term}%"));
                });
            })
            ->when($filters['city'] ?? null, fn ($q, $city) => $q->whereHas('merchant', fn ($m) => $m->where('area', 'like', "%{$city}%")))
            ->when($filters['category'] ?? null, fn ($q, $cat) => $q->whereHas('merchant', fn ($m) => $m->where('category', $cat)))
            ->when($filters['min_dp'] ?? null, fn ($q, $min) => $q->where('base_dp_amount', '>=', $min))
            ->when($filters['max_dp'] ?? null, fn ($q, $max) => $q->where('base_dp_amount', '<=', $max))
            ->when($filters['min_commission'] ?? null, fn ($q, $min) => $q->where('commission_per_scan', '>=', $min))
            ->withCount(['bids as applicants_count' => fn ($q) => $q->where('status', 'pending')->whereNull('withdrawn_at')])
            ->orderByDesc(($filters['sort'] ?? 'latest') === 'commission' ? 'commission_per_scan' : 'created_at')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Campaign $campaign) => [
                'id' => $campaign->id,
                'menu_name' => $campaign->menu_name,
                'description' => $campaign->description,
                'deliverable_note' => $campaign->deliverable_note,
                'brand_name' => $campaign->merchant->brand_name,
                'city' => $campaign->merchant->area,
                'category' => $campaign->merchant->category,
                'base_dp_amount' => (float) $campaign->base_dp_amount,
                'commission_per_scan' => (float) $campaign->commission_per_scan,
                'min_order_amount' => (float) $campaign->min_order_amount,
                'menu_price' => (float) $campaign->menu_price,
                'discount_percent' => (float) $campaign->discount_percent,
                'coupon_quota' => $campaign->coupon_quota,
                'applicants_count' => $campaign->applicants_count,
                'application_deadline' => $campaign->application_deadline?->toDateString(),
                'starts_at' => $campaign->starts_at?->toDateString(),
                'ends_at' => $campaign->ends_at?->toDateString(),
                'status' => $campaign->status,
            ]);

        return Inertia::render('creator/marketplace', [
            'campaigns' => $campaigns,
            'filters' => $filters,
            'applicationStatuses' => Bid::query()
                ->where('creator_id', $creator->id)
                ->get(['campaign_id', 'status', 'withdrawn_at'])
                ->mapWithKeys(fn (Bid $bid) => [$bid->campaign_id => $bid->display_status]),
        ]);
    }

    public function show(Request $request, Campaign $campaign): Response
    {
        abort_unless(in_array($campaign->status, ['open_bidding', 'bid_accepted'], true), 404);

        $campaign->load(['merchant:id,user_id,brand_name,category,area']);

        $myBid = Bid::query()
            ->where('campaign_id', $campaign->id)
            ->where('creator_id', $this->creator($request)->id)
            ->first();

        return Inertia::render('creator/campaign-detail', [
            'campaign' => [
                'id' => $campaign->id,
                'menu_name' => $campaign->menu_name,
                'description' => $campaign->description,
                'deliverable_note' => $campaign->deliverable_note,
                'brand_name' => $campaign->merchant->brand_name,
                'city' => $campaign->merchant->area,
                'category' => $campaign->merchant->category,
                'menu_price' => (float) $campaign->menu_price,
                'discount_percent' => (float) $campaign->discount_percent,
                'min_order_amount' => (float) $campaign->min_order_amount,
                'base_dp_amount' => (float) $campaign->base_dp_amount,
                'commission_per_scan' => (float) $campaign->commission_per_scan,
                'coupon_quota' => $campaign->coupon_quota,
                'application_deadline' => $campaign->application_deadline?->toDateString(),
                'content_deadline' => $campaign->content_deadline?->toDateString(),
                'starts_at' => $campaign->starts_at?->toDateString(),
                'ends_at' => $campaign->ends_at?->toDateString(),
                'status' => $campaign->status,
                'open_for_applications' => $campaign->isOpenForApplications(),
            ],
            'myApplication' => $myBid ? [
                'id' => $myBid->id,
                'status' => $myBid->display_status,
                'bid_base_dp' => (float) $myBid->bid_base_dp,
                'bid_commission_per_scan' => (float) $myBid->bid_commission_per_scan,
                'proposal' => $myBid->proposal,
            ] : null,
        ]);
    }

    private function creator(Request $request): Creator
    {
        $creator = $request->user()->creator;

        abort_unless($creator, 403, 'Profil kreator tidak ditemukan.');

        return $creator;
    }
}
