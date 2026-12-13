<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\CampaignRequest;
use App\Models\Campaign;
use App\Models\CouponRedemption;
use App\Models\EscrowTransaction;
use App\Models\PaymentTransaction;
use App\Services\CampaignService;
use App\Services\CouponService;
use App\Services\EscrowService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CampaignController extends Controller
{
    public function __construct(
        private readonly CampaignService $campaigns,
        private readonly EscrowService $escrow,
    ) {}

    public function index(Request $request): Response
    {
        $merchant = $this->merchant($request);

        $filters = $request->validate([
            'status' => ['nullable', 'string', 'max:30'],
            'search' => ['nullable', 'string', 'max:100'],
        ]);

        $query = $merchant->campaigns()
            ->with(['creator.user'])
            ->when(! empty($filters['search']), fn (Builder $q) => $q->where('menu_name', 'like', '%'.$filters['search'].'%'))
            ->when(! empty($filters['status']), fn (Builder $q) => $this->applyStatusFilter($q, (string) $filters['status']))
            ->latest();

        $paginator = $query->paginate(8)->withQueryString();
        /** @var list<int> $campaignIds */
        $campaignIds = array_values(array_map(fn ($id): int => (int) $id, $paginator->pluck('id')->all()));
        $sales = $this->salesByCampaign($campaignIds);

        $paginator->through(fn (Campaign $campaign): array => [
            'id' => $campaign->id,
            'menu_name' => $campaign->menu_name,
            'slug' => $campaign->slug,
            'claimable' => in_array($campaign->status, CouponService::CLAIMABLE_STATUSES, true),
            'category' => $campaign->category,
            'status' => $campaign->display_status,
            'raw_status' => $campaign->status,
            'cancelled' => $campaign->cancelled_at !== null,
            'editable' => $campaign->is_editable,
            'quota' => $campaign->coupon_quota,
            'redeemed' => $campaign->coupons_redeemed,
            'progress' => $campaign->progress_percent,
            'total_budget' => (float) $campaign->total_budget,
            'base_dp' => (float) $campaign->base_dp_amount,
            'commission' => (float) $campaign->commission_per_scan,
            'sales' => $sales[$campaign->id] ?? 0.0,
            'starts_at' => $campaign->starts_at?->toDateString(),
            'ends_at' => $campaign->ends_at?->toDateString(),
            'creator' => $campaign->creator === null ? null : [
                'id' => $campaign->creator->id,
                'name' => $campaign->creator->user->name ?? $campaign->creator->username_social,
                'username' => $campaign->creator->username_social,
            ],
        ]);

        return Inertia::render('merchant/campaigns', [
            'campaigns' => $paginator,
            'filters' => [
                'status' => $filters['status'] ?? null,
                'search' => $filters['search'] ?? null,
            ],
            'counts' => [
                'all' => $merchant->campaigns()->count(),
                'draft' => $merchant->campaigns()->where('status', 'draft')->whereNull('cancelled_at')->count(),
                'bidding' => $merchant->campaigns()->where('status', 'open_bidding')->whereNull('cancelled_at')->count(),
                'running' => $merchant->campaigns()->whereIn('status', ['escrow_funded', 'dp_released', 'coupon_redeemed'])->whereNull('cancelled_at')->count(),
                'completed' => $merchant->campaigns()->where('status', 'completed')->whereNull('cancelled_at')->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('merchant/campaigns/create', [
            'defaults' => [
                'starts_at' => now()->addDay()->toDateString(),
                'ends_at' => now()->addDays(30)->toDateString(),
                'content_deadline' => now()->addDays(5)->toDateString(),
                'content_count' => 1,
                'platform_fee' => 0,
                'coupon_quota' => 50,
                'discount_percent' => 10,
            ],
        ]);
    }

    public function store(CampaignRequest $request): RedirectResponse
    {
        $merchant = $this->merchant($request);
        $data = $request->validated();

        $campaign = $this->campaigns->create($merchant, $data, (bool) ($data['publish'] ?? false));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kampanye berhasil disimpan.']);

        return to_route('merchant.campaigns.show', $campaign);
    }

    public function show(Request $request, Campaign $campaign): Response
    {
        $merchant = $this->merchant($request);
        abort_unless($campaign->merchant_id === $merchant->id, 404);

        $campaign->load(['creator.user', 'bids.creator.user', 'performanceDaily' => fn ($q) => $q->latest('report_date')->limit(14)]);

        $sales = (float) CouponRedemption::query()
            ->whereIn('coupon_id', $campaign->coupons()->select('id'))
            ->sum('total_transaction_amount');

        return Inertia::render('merchant/campaigns/show', [
            'campaign' => [
                'id' => $campaign->id,
                'menu_name' => $campaign->menu_name,
                'description' => $campaign->description,
                'category' => $campaign->category,
                'product_photo' => $campaign->product_photo,
                'slug' => $campaign->slug,
                'status' => $campaign->display_status,
                'raw_status' => $campaign->status,
                'editable' => $campaign->is_editable,
                'cancelled' => $campaign->cancelled_at !== null,
                'menu_price' => (float) $campaign->menu_price,
                'hpp_cost' => (float) $campaign->hpp_cost,
                'discount_percent' => (float) $campaign->discount_percent,
                'min_order_amount' => (float) $campaign->min_order_amount,
                'base_dp' => (float) $campaign->base_dp_amount,
                'commission' => (float) $campaign->commission_per_scan,
                'platform_fee' => (float) $campaign->platform_fee,
                'total_budget' => (float) $campaign->total_budget,
                'quota' => $campaign->coupon_quota,
                'redeemed' => $campaign->coupons_redeemed,
                'progress' => $campaign->progress_percent,
                'starts_at' => $campaign->starts_at?->toDateString(),
                'ends_at' => $campaign->ends_at?->toDateString(),
                'content_deadline' => $campaign->content_deadline?->toDateString(),
                'content_count' => $campaign->content_count,
                'bep_coupons' => $campaign->ai_break_even_coupons,
                'projected_profit' => (float) ($campaign->ai_projected_profit ?? 0),
                'feasibility' => $campaign->ai_feasibility_status,
                'creator' => $campaign->creator === null ? null : [
                    'name' => $campaign->creator->user->name ?? $campaign->creator->username_social,
                    'username' => $campaign->creator->username_social,
                    'portfolio_url' => $campaign->creator->portofolio_url,
                ],
            ],
            'applications' => $campaign->bids->map(fn ($bid): array => [
                'id' => $bid->id,
                'name' => $bid->creator?->user->name ?? $bid->creator?->username_social,
                'username' => $bid->creator?->username_social,
                'status' => strtoupper($bid->status),
                'offered_dp' => (float) $bid->bid_base_dp,
                'offered_commission' => (float) $bid->bid_commission_per_scan,
            ])->all(),
            'performance' => $campaign->performanceDaily->map(fn ($row): array => [
                'date' => $row->report_date?->toDateString(),
                'claimed' => $row->total_claimed,
                'redeemed' => $row->total_redeemed,
                'sales' => (float) $row->total_sales,
            ])->all(),
            'transactions' => $campaign->paymentTransactions()->latest()->limit(10)->get()->map(fn (PaymentTransaction $trx): array => [
                'id' => $trx->id,
                'external_id' => $trx->external_id,
                'type' => strtoupper($trx->type),
                'amount' => (float) $trx->amount,
                'status' => strtoupper($trx->status),
                'created_at' => $trx->created_at?->toIso8601String(),
            ])->all(),
            'ledger' => EscrowTransaction::query()
                ->where('campaign_id', $campaign->id)
                ->latest()
                ->limit(10)
                ->get()
                ->map(fn (EscrowTransaction $entry): array => [
                    'id' => $entry->id,
                    'type' => strtoupper($entry->type),
                    'amount' => (float) $entry->amount,
                    'status' => strtoupper($entry->status),
                    'at' => $entry->created_at?->toIso8601String(),
                ])->all(),
            'sales' => $sales,
            'escrow_balance' => $this->escrow->campaignBalance($campaign),
            'mou' => [
                'number' => 'MOU-'.str_pad((string) $campaign->id, 5, '0', STR_PAD_LEFT),
                'merchant' => $merchant->brand_name,
                'creator' => $campaign->creator?->username_social,
                'content_count' => $campaign->content_count,
                'deadline' => $campaign->content_deadline?->toDateString(),
            ],
        ]);
    }

    public function edit(Request $request, Campaign $campaign): Response|RedirectResponse
    {
        $merchant = $this->merchant($request);
        abort_unless($campaign->merchant_id === $merchant->id, 404);

        if (! $campaign->is_editable) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Hanya kampanye DRAFT yang dapat diedit.']);

            return to_route('merchant.campaigns.show', $campaign);
        }

        return Inertia::render('merchant/campaigns/edit', [
            'campaign' => [
                'id' => $campaign->id,
                'menu_name' => $campaign->menu_name,
                'description' => $campaign->description,
                'category' => $campaign->category,
                'product_photo' => $campaign->product_photo,
                'menu_price' => (float) $campaign->menu_price,
                'hpp_cost' => (float) $campaign->hpp_cost,
                'discount_percent' => (float) $campaign->discount_percent,
                'min_order_amount' => (float) $campaign->min_order_amount,
                'base_dp_amount' => (float) $campaign->base_dp_amount,
                'commission_per_scan' => (float) $campaign->commission_per_scan,
                'platform_fee' => (float) $campaign->platform_fee,
                'coupon_quota' => $campaign->coupon_quota,
                'starts_at' => $campaign->starts_at?->toDateString(),
                'ends_at' => $campaign->ends_at?->toDateString(),
                'content_deadline' => $campaign->content_deadline?->toDateString(),
                'content_count' => $campaign->content_count,
            ],
        ]);
    }

    public function update(CampaignRequest $request, Campaign $campaign): RedirectResponse
    {
        $merchant = $this->merchant($request);
        abort_unless($campaign->merchant_id === $merchant->id, 404);

        $this->campaigns->update($campaign, $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kampanye diperbarui.']);

        return to_route('merchant.campaigns.show', $campaign);
    }

    public function destroy(Request $request, Campaign $campaign): RedirectResponse
    {
        $merchant = $this->merchant($request);
        abort_unless($campaign->merchant_id === $merchant->id, 404);

        $this->campaigns->cancel($campaign);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kampanye dibatalkan.']);

        return to_route('merchant.campaigns.index');
    }

    /**
     * @param  Builder<Campaign>  $query
     * @return Builder<Campaign>
     */
    private function applyStatusFilter(Builder $query, string $status): Builder
    {
        return match (strtoupper($status)) {
            'DRAFT' => $query->where('status', 'draft')->whereNull('cancelled_at'),
            'PENDING_APPROVAL' => $query->where('status', 'open_bidding')->whereNull('cancelled_at'),
            'PENDING_PAYMENT' => $query->where('status', 'bid_accepted')->whereNull('cancelled_at'),
            'ACTIVE' => $query->whereIn('status', ['escrow_funded', 'dp_released', 'coupon_redeemed'])->whereNull('cancelled_at'),
            'COMPLETED' => $query->where('status', 'completed')->whereNull('cancelled_at'),
            'CANCELLED' => $query->whereNotNull('cancelled_at'),
            default => $query->where('status', strtolower($status)),
        };
    }

    /**
     * @param  list<int>  $campaignIds
     * @return array<int, float>
     */
    private function salesByCampaign(array $campaignIds): array
    {
        if ($campaignIds === []) {
            return [];
        }

        return CouponRedemption::query()
            ->join('coupons', 'coupons.id', '=', 'coupon_redemptions.coupon_id')
            ->whereIn('coupons.campaign_id', $campaignIds)
            ->groupBy('coupons.campaign_id')
            ->select('coupons.campaign_id', DB::raw('sum(coupon_redemptions.total_transaction_amount) as total'))
            ->pluck('total', 'coupons.campaign_id')
            ->map(fn ($total): float => (float) $total)
            ->all();
    }
}
