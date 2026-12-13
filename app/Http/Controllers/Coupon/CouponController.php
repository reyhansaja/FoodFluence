<?php

namespace App\Http\Controllers\Coupon;

use App\Http\Controllers\Controller;
use App\Models\Campaign;
use App\Models\Coupon;
use App\Services\CouponService;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class CouponController extends Controller
{
    public function __construct(private readonly CouponService $coupons) {}

    public function index(Request $request): Response
    {
        $fingerprint = $this->coupons->fingerprint($request->ip(), $request->userAgent());

        $campaigns = Campaign::query()
            ->with(['merchant:id,brand_name,area,category'])
            ->whereIn('status', CouponService::CLAIMABLE_STATUSES)
            ->whereColumn('coupons_redeemed', '<', 'coupon_quota')
            ->orderByDesc('created_at')
            ->paginate(9)
            ->through(fn (Campaign $campaign) => $this->campaignPayload($campaign));

        return Inertia::render('coupon/index', [
            'campaigns' => $campaigns,
            'activeCouponCount' => Coupon::where('claimed_fingerprint', $fingerprint)
                ->where('status', 'claimed')
                ->where('expires_at', '>', now())
                ->count(),
        ]);
    }

    public function showPromo(Campaign $campaign): Response
    {
        if (! in_array($campaign->status, CouponService::CLAIMABLE_STATUSES, true)) {
            return Inertia::render('coupon/claim', [
                'campaign' => null,
                'coupon' => null,
                'invalidToken' => false,
                'inactiveMessage' => sprintf(
                    'Kampanye "%s" belum aktif atau sudah berakhir, sehingga kupon belum bisa diklaim.',
                    $campaign->menu_name,
                ),
            ]);
        }

        $campaign->load(['merchant:id,brand_name,area,category']);

        return Inertia::render('coupon/claim', [
            'campaign' => $this->campaignPayload($campaign),
            'coupon' => null,
        ]);
    }

    public function claim(Request $request, Campaign $campaign): RedirectResponse
    {
        $result = $this->coupons->claim(
            $campaign,
            $this->coupons->fingerprint($request->ip(), $request->userAgent()),
        );

        return redirect()
            ->route('coupon.show', $result['token'])
            ->with('success', 'Kupon berhasil diklaim.');
    }

    public function show(string $token): Response
    {
        $coupon = $this->coupons->findByToken($token);

        if (! $coupon) {
            return Inertia::render('coupon/claim', [
                'campaign' => null,
                'coupon' => null,
                'invalidToken' => true,
            ]);
        }

        $coupon->load(['campaign.merchant:id,brand_name,area,category']);

        return Inertia::render('coupon/claim', [
            'campaign' => $this->campaignPayload($coupon->campaign),
            'coupon' => [
                'token' => $token,
                'code' => $this->coupons->displayCode($token),
                'status' => $coupon->status,
                'expires_at' => $coupon->expires_at?->toIso8601String(),
                'redeemed_at' => $coupon->redeemed_at?->toIso8601String(),
            ],
        ]);
    }

    public function qr(string $token): HttpResponse
    {
        abort_unless($this->coupons->findByToken($token), 404);

        $writer = new Writer(new ImageRenderer(new RendererStyle(360, 2), new SvgImageBackEnd));

        return response($writer->writeString($token), 200, [
            'Content-Type' => 'image/svg+xml',
            'Cache-Control' => 'no-store, no-cache, must-revalidate',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function campaignPayload(Campaign $campaign): array
    {
        return [
            'id' => $campaign->id,
            'slug' => $campaign->slug,
            'menu_name' => $campaign->menu_name,
            'brand_name' => $campaign->merchant?->brand_name,
            'city' => $campaign->merchant?->area,
            'category' => $campaign->merchant?->category,
            'menu_price' => (float) $campaign->menu_price,
            'discount_percent' => (float) $campaign->discount_percent,
            'min_order_amount' => (float) $campaign->min_order_amount,
            'coupon_quota' => $campaign->coupon_quota,
            'coupons_redeemed' => $campaign->coupons_redeemed,
            'ends_at' => $campaign->ends_at?->toDateString(),
            'status' => $campaign->status,
        ];
    }
}
