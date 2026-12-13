<?php

namespace App\Services;

use App\Models\Campaign;
use App\Models\Coupon;
use App\Models\CouponRedemption;
use App\Models\EscrowTransaction;
use App\Models\Merchant;
use App\Models\MerchantActivityLog;
use App\Models\MidtransTransaction;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    public function __construct(private readonly EscrowService $escrow) {}

    /**
     * @param  array{starts_at?: string|null, ends_at?: string|null, campaign_id?: int|string|null, status?: string|null}  $filters
     * @return array<string, mixed>
     */
    public function build(Merchant $merchant, array $filters): array
    {
        $campaigns = $this->campaignQuery($merchant, $filters)->get();
        /** @var list<int> $campaignIds */
        $campaignIds = array_values(array_map(fn ($id): int => (int) $id, $campaigns->pluck('id')->all()));

        $start = ! empty($filters['starts_at']) ? Carbon::parse((string) $filters['starts_at'])->startOfDay() : null;
        $end = ! empty($filters['ends_at']) ? Carbon::parse((string) $filters['ends_at'])->endOfDay() : null;

        $redemptionQuery = CouponRedemption::query()
            ->whereIn('coupon_id', Coupon::query()->whereIn('campaign_id', $campaignIds)->select('id'))
            ->when($start, fn (Builder $q) => $q->where('created_at', '>=', $start))
            ->when($end, fn (Builder $q) => $q->where('created_at', '<=', $end));

        $totalSales = (float) (clone $redemptionQuery)->sum('total_transaction_amount');
        $totalRedeemed = (clone $redemptionQuery)->count();

        $claimedQuery = Coupon::query()
            ->whereIn('campaign_id', $campaignIds)
            ->whereIn('status', ['claimed', 'redeemed'])
            ->when($start, fn (Builder $q) => $q->where('claimed_at', '>=', $start))
            ->when($end, fn (Builder $q) => $q->where('claimed_at', '<=', $end));
        $totalClaimed = (clone $claimedQuery)->count();

        $ledger = EscrowTransaction::query()
            ->whereIn('campaign_id', $campaignIds)
            ->where('status', 'completed')
            ->when($start, fn (Builder $q) => $q->where('created_at', '>=', $start))
            ->when($end, fn (Builder $q) => $q->where('created_at', '<=', $end));

        $totalSpend = (float) (clone $ledger)->where('type', 'coupon_deposit')->sum('amount');
        $totalRefund = abs((float) (clone $ledger)->where('type', 'refund')->sum('amount'));
        $commissions = abs((float) (clone $ledger)->whereIn('type', ['commission_release', 'dp_release'])->sum('amount'));

        $grossProfit = 0.0;
        foreach ($campaigns as $campaign) {
            $profitPerCoupon = ((float) $campaign->menu_price * (1 - (float) $campaign->discount_percent / 100)) - (float) $campaign->hpp_cost;
            $grossProfit += $profitPerCoupon * $campaign->coupons_redeemed;
        }

        $profit = $grossProfit - $totalSpend + $totalRefund;
        $roi = $totalSpend > 0 ? round(($profit / $totalSpend) * 100, 2) : 0.0;

        return [
            'stats' => [
                'total_sales' => round($totalSales, 2),
                'total_campaigns' => $campaigns->count(),
                'active_campaigns' => $campaigns->whereIn('status', ['escrow_funded', 'dp_released', 'coupon_redeemed'])->whereNull('cancelled_at')->count(),
                'coupons_redeemed' => $totalRedeemed,
                'total_spend' => round($totalSpend, 2),
                'total_refund' => round($totalRefund, 2),
                'total_commission' => round($commissions, 2),
                'total_profit' => round($profit, 2),
                'roi_percent' => $roi,
                'escrow_balance' => $this->escrow->balance($merchant),
                'pending_payment' => round((float) MidtransTransaction::query()
                    ->where('merchant_id', $merchant->id)
                    ->where('type', MidtransTransaction::TYPE_DEPOSIT)
                    ->where('status', 'pending')
                    ->sum('amount'), 2),
            ],
            'series' => $this->salesSeries($campaignIds, $start, $end),
            'coupon_analytics' => [
                'claimed' => $totalClaimed,
                'redeemed' => $totalRedeemed,
            ],
            'campaign_performance' => $this->campaignPerformance($campaigns),
            'activities' => MerchantActivityLog::query()
                ->where('merchant_id', $merchant->id)
                ->latest()
                ->limit(10)
                ->get()
                ->map(fn (MerchantActivityLog $log): array => [
                    'id' => $log->id,
                    'type' => $log->activity_type,
                    'description' => $log->description,
                    'at' => $log->created_at?->toIso8601String(),
                ])
                ->all(),
            'campaigns' => $campaigns->map(fn (Campaign $campaign): array => [
                'id' => $campaign->id,
                'name' => $campaign->menu_name,
                'status' => $campaign->display_status,
            ])->all(),
            'filters' => [
                'starts_at' => $filters['starts_at'] ?? null,
                'ends_at' => $filters['ends_at'] ?? null,
                'campaign_id' => $filters['campaign_id'] ?? null,
                'status' => $filters['status'] ?? null,
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Builder<Campaign>
     */
    private function campaignQuery(Merchant $merchant, array $filters): Builder
    {
        return $merchant->campaigns()->getQuery()
            ->when(! empty($filters['campaign_id']), fn (Builder $q) => $q->whereKey($filters['campaign_id']))
            ->when(! empty($filters['status']), fn (Builder $q) => $this->applyStatusFilter($q, (string) $filters['status']));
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
     * @return list<array{date: string, sales: float, redeemed: int}>
     */
    private function salesSeries(array $campaignIds, ?Carbon $start, ?Carbon $end): array
    {
        $from = $start ?? now()->subDays(29)->startOfDay();
        $to = $end ?? now()->endOfDay();

        /** @var array<string, array{sales: float, redeemed: int}> $rows */
        $rows = [];
        $aggregate = CouponRedemption::query()
            ->whereIn('coupon_id', Coupon::query()->whereIn('campaign_id', $campaignIds)->select('id'))
            ->whereBetween('created_at', [$from, $to])
            ->select(DB::raw('date(created_at) as report_date'), DB::raw('sum(total_transaction_amount) as sales'), DB::raw('count(*) as redeemed'))
            ->groupBy('report_date')
            ->get();

        foreach ($aggregate as $row) {
            $date = (string) $row->getAttribute('report_date');
            $rows[$date] = [
                'sales' => (float) $row->getAttribute('sales'),
                'redeemed' => (int) $row->getAttribute('redeemed'),
            ];
        }

        $series = [];
        for ($cursor = $from->copy(); $cursor->lte($to); $cursor = $cursor->addDay()) {
            $key = $cursor->toDateString();
            $series[] = [
                'date' => $key,
                'sales' => round($rows[$key]['sales'] ?? 0, 2),
                'redeemed' => $rows[$key]['redeemed'] ?? 0,
            ];
        }

        return $series;
    }

    /**
     * @param  Collection<int, Campaign>  $campaigns
     * @return array<int, array<string, mixed>>
     */
    private function campaignPerformance(Collection $campaigns): array
    {
        $spendByCampaign = EscrowTransaction::query()
            ->whereIn('campaign_id', $campaigns->pluck('id')->all())
            ->where('type', 'coupon_deposit')
            ->where('status', 'completed')
            ->groupBy('campaign_id')
            ->select(DB::raw('campaign_id'), DB::raw('sum(amount) as total'))
            ->pluck('total', 'campaign_id');

        $salesByCampaign = CouponRedemption::query()
            ->join('coupons', 'coupons.id', '=', 'coupon_redemptions.coupon_id')
            ->whereIn('coupons.campaign_id', $campaigns->pluck('id')->all())
            ->groupBy('coupons.campaign_id')
            ->select('coupons.campaign_id', DB::raw('sum(coupon_redemptions.total_transaction_amount) as total'))
            ->pluck('total', 'coupons.campaign_id');

        return $campaigns->map(function (Campaign $campaign) use ($spendByCampaign, $salesByCampaign): array {
            $profitPerCoupon = ((float) $campaign->menu_price * (1 - (float) $campaign->discount_percent / 100)) - (float) $campaign->hpp_cost;
            $sales = (float) ($salesByCampaign[$campaign->id] ?? 0);
            $spend = (float) ($spendByCampaign[$campaign->id] ?? 0);
            $profit = ($profitPerCoupon * $campaign->coupons_redeemed) - $spend;

            return [
                'id' => $campaign->id,
                'name' => $campaign->menu_name,
                'status' => $campaign->display_status,
                'redeemed' => $campaign->coupons_redeemed,
                'quota' => $campaign->coupon_quota,
                'sales' => round($sales, 2),
                'spend' => round($spend, 2),
                'profit' => round($profit, 2),
                'roi_percent' => $spend > 0 ? round(($profit / $spend) * 100, 2) : 0.0,
            ];
        })->values()->all();
    }
}
