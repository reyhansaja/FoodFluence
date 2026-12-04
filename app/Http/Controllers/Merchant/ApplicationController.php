<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\Bid;
use App\Models\Campaign;
use App\Models\Merchant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ApplicationController extends Controller
{
    public function index(Request $request): Response
    {
        $merchant = $this->merchant($request);

        $campaignId = $request->integer('campaign') ?: null;

        $applications = Bid::query()
            ->with([
                'campaign:id,merchant_id,menu_name,status,max_creators,base_dp_amount,commission_per_scan',
                'creator:id,user_id,username_social,portofolio_url,city,base_dp_rate',
                'creator.user:id,name',
            ])
            ->whereHas('campaign', fn ($q) => $q->where('merchant_id', $merchant->id))
            ->when($campaignId, fn ($q, $id) => $q->where('campaign_id', $id))
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('created_at')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Bid $bid) => [
                'id' => $bid->id,
                'campaign_id' => $bid->campaign_id,
                'campaign_name' => $bid->campaign->menu_name,
                'campaign_status' => $bid->campaign->status,
                'creator_name' => $bid->creator->user->name ?? $bid->creator->username_social,
                'creator_username' => $bid->creator->username_social,
                'creator_city' => $bid->creator->city,
                'portfolio_url' => $bid->portfolio_url ?: $bid->creator->portofolio_url,
                'pitch' => $bid->pitch_message,
                'proposal' => $bid->proposal,
                'proposed_dp' => (float) $bid->bid_base_dp,
                'proposed_commission' => (float) $bid->bid_commission_per_scan,
                'creator_base_dp' => (float) $bid->creator->base_dp_rate,
                'estimated_delivery' => $bid->estimated_delivery?->toDateString(),
                'status' => $bid->display_status,
                'applied_at' => $bid->created_at?->toIso8601String(),
            ]);

        return Inertia::render('merchant/bids', [
            'applications' => $applications,
            'campaigns' => Campaign::query()
                ->where('merchant_id', $merchant->id)
                ->orderByDesc('created_at')
                ->get(['id', 'menu_name', 'status']),
            'activeCampaign' => $campaignId,
        ]);
    }

    public function accept(Request $request, Bid $bid): RedirectResponse
    {
        $merchant = $this->merchant($request);

        abort_unless($bid->campaign->merchant_id === $merchant->id, 403);

        if ($bid->display_status !== 'pending') {
            return back()->withErrors(['application' => 'Pengajuan ini tidak lagi berstatus pending.']);
        }

        $result = DB::transaction(function () use ($bid) {
            $campaign = Campaign::whereKey($bid->campaign_id)->lockForUpdate()->first();

            if ($campaign->status !== 'open_bidding' || $campaign->acceptedCreatorsCount() >= $campaign->max_creators) {
                return false;
            }

            $bid->update([
                'status' => 'accepted',
                'reviewed_at' => now(),
                'reviewed_by' => request()->user()->id,
            ]);

            $campaign->update([
                'creator_id' => $bid->creator_id,
                'base_dp_amount' => $bid->bid_base_dp,
                'commission_per_scan' => $bid->bid_commission_per_scan,
                'status' => 'bid_accepted',
            ]);

            return true;
        });

        if (! $result) {
            return back()->withErrors(['application' => 'Kampanye sudah tidak tersedia untuk menerima kreator baru.']);
        }

        return back()->with('success', 'Pengajuan diterima. Lanjutkan ke MOU & pendanaan escrow.');
    }

    public function reject(Request $request, Bid $bid): RedirectResponse
    {
        $merchant = $this->merchant($request);

        abort_unless($bid->campaign->merchant_id === $merchant->id, 403);

        if ($bid->display_status !== 'pending') {
            return back()->withErrors(['application' => 'Pengajuan ini tidak lagi berstatus pending.']);
        }

        $bid->update([
            'status' => 'rejected',
            'reviewed_at' => now(),
            'reviewed_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Pengajuan ditolak.');
    }

    private function merchant(Request $request): Merchant
    {
        $merchant = $request->user()->merchant;

        abort_unless($merchant, 403, 'Profil gerai tidak ditemukan.');

        return $merchant;
    }
}
