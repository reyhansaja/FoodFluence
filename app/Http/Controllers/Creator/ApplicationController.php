<?php

namespace App\Http\Controllers\Creator;

use App\Http\Controllers\Controller;
use App\Models\Bid;
use App\Models\Campaign;
use App\Models\Creator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApplicationController extends Controller
{
    public function index(Request $request): Response
    {
        $creator = $this->creator($request);

        $applications = Bid::query()
            ->with(['campaign:id,merchant_id,menu_name,status,base_dp_amount,commission_per_scan', 'campaign.merchant:id,brand_name,area'])
            ->where('creator_id', $creator->id)
            ->orderByDesc('created_at')
            ->paginate(15)
            ->through(fn (Bid $bid) => [
                'id' => $bid->id,
                'campaign_id' => $bid->campaign_id,
                'campaign_name' => $bid->campaign->menu_name,
                'brand_name' => $bid->campaign->merchant->brand_name,
                'city' => $bid->campaign->merchant->area,
                'proposed_dp' => (float) $bid->bid_base_dp,
                'proposed_commission' => (float) $bid->bid_commission_per_scan,
                'status' => $bid->display_status,
                'created_at' => $bid->created_at?->toIso8601String(),
            ]);

        return Inertia::render('creator/applications', [
            'applications' => $applications,
        ]);
    }

    public function store(Request $request, Campaign $campaign): RedirectResponse
    {
        $creator = $this->creator($request);

        $validated = $request->validate([
            'proposal' => 'required|string|min:20|max:2000',
            'bid_base_dp' => 'required|numeric|min:0',
            'bid_commission_per_scan' => 'required|numeric|min:0',
            'portfolio_url' => 'nullable|url|max:255',
            'estimated_delivery' => 'nullable|date|after:today',
            'pitch_message' => 'nullable|string|max:255',
        ]);

        $duplicate = Bid::query()
            ->where('campaign_id', $campaign->id)
            ->where('creator_id', $creator->id)
            ->active()
            ->exists();

        if ($duplicate) {
            return back()->withErrors(['proposal' => 'Anda sudah memiliki pengajuan aktif pada kampanye ini.']);
        }

        if (! $campaign->isOpenForApplications()) {
            return back()->withErrors(['proposal' => 'Kampanye ini sudah tidak menerima pengajuan.']);
        }

        Bid::create([
            ...$validated,
            'campaign_id' => $campaign->id,
            'creator_id' => $creator->id,
            'status' => 'pending',
        ]);

        return redirect()->route('creator.applications.index')
            ->with('success', 'Pengajuan berhasil dikirim. Menunggu keputusan UMKM.');
    }

    public function withdraw(Request $request, Bid $bid): RedirectResponse
    {
        $creator = $this->creator($request);

        abort_unless($bid->creator_id === $creator->id, 403);

        if ($bid->display_status !== 'pending') {
            return back()->withErrors(['proposal' => 'Hanya pengajuan berstatus pending yang dapat dibatalkan.']);
        }

        $bid->update(['withdrawn_at' => now()]);

        return back()->with('success', 'Pengajuan dibatalkan.');
    }

    private function creator(Request $request): Creator
    {
        $creator = $request->user()->creator;

        abort_unless($creator, 403, 'Profil kreator tidak ditemukan.');

        return $creator;
    }
}
