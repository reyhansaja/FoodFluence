<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\CreatorContentAnalytic;
use App\Models\Merchant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsController extends Controller
{
    public function index(Request $request): Response
    {
        $merchant = $this->merchant($request);

        $reports = CreatorContentAnalytic::query()
            ->with(['campaign:id,merchant_id,menu_name', 'creator:id,username_social'])
            ->whereHas('campaign', fn ($q) => $q->where('merchant_id', $merchant->id))
            ->orderByRaw("CASE WHEN verification_status = 'pending' THEN 0 ELSE 1 END")
            ->latest('reported_at')
            ->get()
            ->map(fn (CreatorContentAnalytic $report) => [
                'id' => $report->id,
                'campaign_name' => $report->campaign?->menu_name,
                'creator_name' => $report->creator?->username_social,
                'platform' => $report->platform,
                'content_url' => $report->content_url,
                'views' => (int) $report->views,
                'likes' => (int) $report->likes,
                'comments' => (int) $report->comments,
                'shares' => (int) $report->shares,
                'verification_status' => $report->verification_status,
                'reported_at' => $report->reported_at?->toIso8601String(),
            ]);

        return Inertia::render('merchant/analytics', ['reports' => $reports]);
    }

    public function verify(Request $request, CreatorContentAnalytic $report): RedirectResponse
    {
        $merchant = $this->merchant($request);

        abort_unless($report->campaign?->merchant_id === $merchant->id, 403);

        $validated = $request->validate(['decision' => 'required|in:verified,rejected']);

        $report->update([
            'verification_status' => $validated['decision'],
            'verified_at' => now(),
            'verified_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Status verifikasi laporan diperbarui.');
    }

    private function merchant(Request $request): Merchant
    {
        $merchant = $request->user()->merchant;

        abort_unless($merchant, 403, 'Profil gerai tidak ditemukan.');

        return $merchant;
    }
}
