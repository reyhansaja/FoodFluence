<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\Bid;
use App\Models\Campaign;
use App\Models\MerchantActivityLog;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ApplicationController extends Controller
{
    public function index(Request $request): Response
    {
        $merchant = $this->merchant($request);

        $filters = $request->validate([
            'status' => ['nullable', 'in:pending,accepted,rejected,withdrawn'],
            'campaign_id' => ['nullable', 'integer'],
        ]);

        $paginator = Bid::query()
            ->whereHas('campaign', fn (Builder $q) => $q->where('merchant_id', $merchant->id))
            ->with(['campaign', 'creator.user'])
            ->when(! empty($filters['status']), fn (Builder $q) => $q->where('status', $filters['status']))
            ->when(! empty($filters['campaign_id']), fn (Builder $q) => $q->where('campaign_id', $filters['campaign_id']))
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('created_at')
            ->paginate(10)
            ->withQueryString();

        $paginator->through(fn (Bid $bid): array => [
            'id' => $bid->id,
            'campaign' => [
                'id' => $bid->campaign->id,
                'name' => $bid->campaign->menu_name,
            ],
            'creator' => [
                'id' => $bid->creator?->id,
                'name' => $bid->creator?->user->name ?? $bid->creator?->username_social,
                'username' => $bid->creator?->username_social,
                'city' => $bid->creator?->city,
                'portfolio_url' => $bid->portfolio_url ?: $bid->creator?->portofolio_url,
            ],
            'offered_dp' => (float) $bid->bid_base_dp,
            'offered_commission' => (float) $bid->bid_commission_per_scan,
            'pitch' => $bid->pitch_message ?? $bid->proposal,
            'fit_score' => $bid->ai_margin_fit_score,
            'bep_coupons' => $bid->ai_bep_coupons,
            'status' => strtoupper($bid->display_status),
            'reviewed_at' => $bid->reviewed_at?->toIso8601String(),
        ]);

        return Inertia::render('merchant/bids', [
            'applications' => $paginator,
            'filters' => [
                'status' => $filters['status'] ?? null,
                'campaign_id' => $filters['campaign_id'] ?? null,
            ],
            'campaigns' => $merchant->campaigns()->latest()->get(['id', 'menu_name'])->map(fn (Campaign $c): array => [
                'id' => $c->id,
                'name' => $c->menu_name,
            ])->all(),
        ]);
    }

    public function forCampaign(Request $request, Campaign $campaign): Response
    {
        $merchant = $this->merchant($request);
        abort_unless($campaign->merchant_id === $merchant->id, 404);

        $request->merge(['campaign_id' => $campaign->id]);

        return $this->index($request);
    }

    public function show(Request $request, Bid $application): Response
    {
        $merchant = $this->merchant($request);
        $this->ensureOwned($merchant->id, $application);

        $application->load(['campaign', 'creator.user']);

        $history = Bid::query()
            ->where('creator_id', $application->creator_id)
            ->whereKeyNot($application->id)
            ->whereHas('campaign', fn (Builder $q) => $q->where('merchant_id', $merchant->id))
            ->with('campaign')
            ->latest()
            ->limit(5)
            ->get();

        return Inertia::render('merchant/applications/show', [
            'application' => [
                'id' => $application->id,
                'status' => strtoupper($application->display_status),
                'pitch' => $application->pitch_message ?? $application->proposal,
                'offered_dp' => (float) $application->bid_base_dp,
                'offered_commission' => (float) $application->bid_commission_per_scan,
                'fit_score' => $application->ai_margin_fit_score,
                'bep_coupons' => $application->ai_bep_coupons,
                'reviewed_at' => $application->reviewed_at?->toIso8601String(),
                'campaign' => [
                    'id' => $application->campaign->id,
                    'name' => $application->campaign->menu_name,
                    'status' => $application->campaign->display_status,
                    'quota' => $application->campaign->coupon_quota,
                    'base_dp' => (float) $application->campaign->base_dp_amount,
                    'commission' => (float) $application->campaign->commission_per_scan,
                ],
                'creator' => [
                    'name' => $application->creator?->user->name ?? $application->creator?->username_social,
                    'username' => $application->creator?->username_social,
                    'city' => $application->creator?->city,
                    'portfolio_url' => $application->portfolio_url ?: $application->creator?->portofolio_url,
                    'base_dp_rate' => (float) $application->creator->base_dp_rate,
                ],
            ],
            'history' => $history->map(fn (Bid $bid): array => [
                'id' => $bid->id,
                'campaign' => $bid->campaign?->menu_name,
                'status' => strtoupper($bid->display_status),
                'offered_dp' => (float) $bid->bid_base_dp,
            ])->all(),
        ]);
    }

    public function approve(Request $request, Bid $application): RedirectResponse
    {
        $merchant = $this->merchant($request);
        $this->ensureOwned($merchant->id, $application);

        $accepted = DB::transaction(function () use ($application, $merchant): bool {
            /** @var Bid $locked */
            $locked = Bid::query()->whereKey($application->id)->lockForUpdate()->firstOrFail();

            if ($locked->display_status !== 'pending') {
                throw ValidationException::withMessages([
                    'status' => 'Pengajuan ini sudah diproses sebelumnya.',
                ]);
            }

            /** @var Campaign $campaign */
            $campaign = Campaign::query()->whereKey($locked->campaign_id)->lockForUpdate()->firstOrFail();

            if ($campaign->cancelled_at !== null) {
                throw ValidationException::withMessages(['status' => 'Kampanye sudah dibatalkan.']);
            }

            if ($campaign->status !== 'open_bidding' || $campaign->acceptedCreatorsCount() >= $campaign->max_creators) {
                return false;
            }

            $locked->update([
                'status' => 'accepted',
                'reviewed_at' => now(),
                'reviewed_by' => $merchant->user_id,
            ]);

            $campaign->update([
                'creator_id' => $locked->creator_id,
                'base_dp_amount' => $locked->bid_base_dp,
                'commission_per_scan' => $locked->bid_commission_per_scan,
                'status' => 'bid_accepted',
            ]);

            MerchantActivityLog::record(
                $merchant->id,
                'application_accepted',
                sprintf('Pengajuan influencer untuk kampanye "%s" disetujui.', $campaign->menu_name),
                $campaign->id,
            );

            return true;
        });

        if (! $accepted) {
            throw ValidationException::withMessages([
                'application' => 'Kampanye sudah tidak tersedia untuk menerima kreator baru.',
            ]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengajuan influencer disetujui. Lanjutkan ke pembayaran deposit.']);

        return back();
    }

    public function reject(Request $request, Bid $application): RedirectResponse
    {
        $merchant = $this->merchant($request);
        $this->ensureOwned($merchant->id, $application);

        if ($application->display_status !== 'pending') {
            throw ValidationException::withMessages([
                'status' => 'Pengajuan ini sudah diproses sebelumnya.',
            ]);
        }

        $application->update([
            'status' => 'rejected',
            'reviewed_at' => now(),
            'reviewed_by' => $merchant->user_id,
        ]);

        MerchantActivityLog::record(
            $merchant->id,
            'application_rejected',
            sprintf('Pengajuan influencer untuk kampanye "%s" ditolak.', $application->campaign->menu_name),
            $application->campaign_id,
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengajuan influencer ditolak.']);

        return back();
    }

    private function ensureOwned(int $merchantId, Bid $application): void
    {
        abort_unless($application->campaign?->merchant_id === $merchantId, 403, 'Pengajuan ini bukan milik merchant Anda.');
    }
}
