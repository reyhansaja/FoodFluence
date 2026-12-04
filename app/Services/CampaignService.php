<?php

namespace App\Services;

use App\Models\Campaign;
use App\Models\Merchant;
use App\Models\MerchantActivityLog;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CampaignService
{
    /**
     * Hitung total escrow, BEP, proyeksi profit, dan ROI dari parameter kampanye.
     *
     * @param  array<string, mixed>  $data
     * @return array{net_revenue: float, profit_per_coupon: float, total_budget: float, bep_coupons: int|null, projected_profit: float, roi_percent: float, is_feasible: bool}
     */
    public function calculate(array $data): array
    {
        $menuPrice = (float) ($data['menu_price'] ?? 0);
        $hpp = (float) ($data['hpp_cost'] ?? 0);
        $discount = (float) ($data['discount_percent'] ?? 0);
        $quota = (int) ($data['coupon_quota'] ?? 0);
        $baseDp = (float) ($data['base_dp_amount'] ?? 0);
        $commission = (float) ($data['commission_per_scan'] ?? 0);
        $platformFee = (float) ($data['platform_fee'] ?? 0);

        $netRevenue = $menuPrice - ($menuPrice * $discount / 100);
        $profitPerCoupon = $netRevenue - $hpp;
        $totalBudget = $baseDp + ($quota * $commission) + $platformFee;
        $bep = $profitPerCoupon > 0 ? (int) ceil($totalBudget / $profitPerCoupon) : null;
        $projectedProfit = ($profitPerCoupon * $quota) - $totalBudget;
        $roi = $totalBudget > 0 ? round(($projectedProfit / $totalBudget) * 100, 2) : 0.0;

        return [
            'net_revenue' => round($netRevenue, 2),
            'profit_per_coupon' => round($profitPerCoupon, 2),
            'total_budget' => round($totalBudget, 2),
            'bep_coupons' => $bep,
            'projected_profit' => round($projectedProfit, 2),
            'roi_percent' => $roi,
            'is_feasible' => $profitPerCoupon > 0 && $bep !== null && $bep <= $quota,
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(Merchant $merchant, array $data, bool $publish): Campaign
    {
        $calc = $this->calculate($data);

        $campaign = DB::transaction(function () use ($merchant, $data, $publish, $calc): Campaign {
            $campaign = $merchant->campaigns()->create([
                ...$data,
                'slug' => $this->uniqueSlug((string) $data['menu_name']),
                'status' => $publish ? 'open_bidding' : 'draft',
                'total_budget' => $calc['total_budget'],
                'coupons_redeemed' => 0,
                'ai_feasibility_status' => $calc['is_feasible'] ? 'LAYAK' : 'RISIKO BONCOS',
                'ai_break_even_coupons' => $calc['bep_coupons'],
                'ai_projected_profit' => $calc['projected_profit'],
                'ai_suggestions' => [
                    'roi_percent' => $calc['roi_percent'],
                    'profit_per_coupon' => $calc['profit_per_coupon'],
                ],
            ]);

            MerchantActivityLog::record(
                $merchant->id,
                $publish ? 'campaign_published' : 'campaign_created',
                sprintf('Kampanye "%s" %s.', $campaign->menu_name, $publish ? 'dipublikasikan' : 'disimpan sebagai draft'),
                $campaign->id,
            );

            return $campaign;
        });

        return $campaign;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Campaign $campaign, array $data): Campaign
    {
        if (! $campaign->is_editable) {
            throw ValidationException::withMessages([
                'status' => 'Hanya kampanye berstatus DRAFT yang dapat diedit.',
            ]);
        }

        $calc = $this->calculate($data);

        DB::transaction(function () use ($campaign, $data, $calc): void {
            $campaign->update([
                ...$data,
                'total_budget' => $calc['total_budget'],
                'ai_feasibility_status' => $calc['is_feasible'] ? 'LAYAK' : 'RISIKO BONCOS',
                'ai_break_even_coupons' => $calc['bep_coupons'],
                'ai_projected_profit' => $calc['projected_profit'],
                'ai_suggestions' => [
                    'roi_percent' => $calc['roi_percent'],
                    'profit_per_coupon' => $calc['profit_per_coupon'],
                ],
            ]);

            MerchantActivityLog::record(
                $campaign->merchant_id,
                'campaign_updated',
                sprintf('Kampanye "%s" diperbarui.', $campaign->menu_name),
                $campaign->id,
            );
        });

        return $campaign->refresh();
    }

    public function cancel(Campaign $campaign): void
    {
        if ($campaign->cancelled_at !== null) {
            throw ValidationException::withMessages(['status' => 'Kampanye sudah dibatalkan.']);
        }

        if (in_array($campaign->status, ['escrow_funded', 'dp_released', 'coupon_redeemed', 'completed'], true)) {
            throw ValidationException::withMessages([
                'status' => 'Kampanye yang sudah didanai tidak dapat dibatalkan. Ajukan refund melalui menu keuangan.',
            ]);
        }

        DB::transaction(function () use ($campaign): void {
            $campaign->update(['cancelled_at' => now()]);

            $campaign->bids()->where('status', 'pending')->update([
                'status' => 'rejected',
                'reviewed_at' => now(),
            ]);

            MerchantActivityLog::record(
                $campaign->merchant_id,
                'campaign_cancelled',
                sprintf('Kampanye "%s" dibatalkan.', $campaign->menu_name),
                $campaign->id,
            );
        });
    }

    private function uniqueSlug(string $menuName): string
    {
        do {
            $slug = Str::slug($menuName).'-'.Str::lower(Str::random(6));
        } while (Campaign::where('slug', $slug)->exists());

        return $slug;
    }
}
