<?php

namespace Database\Seeders;

use App\Models\Bid;
use App\Models\Campaign;
use App\Models\CampaignPerformanceDaily;
use App\Models\Cashier;
use App\Models\Coupon;
use App\Models\CouponRedemption;
use App\Models\Creator;
use App\Models\EscrowTransaction;
use App\Models\Merchant;
use App\Models\MerchantActivityLog;
use App\Models\MerchantBankAccount;
use App\Models\PaymentTransaction;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class MerchantSeeder extends Seeder
{
    public function run(): void
    {
        if (Creator::query()->doesntExist()) {
            $this->call(CreatorSeeder::class);
        }

        $merchants = [
            ['name' => 'Owner Kopi Kenangan', 'email' => 'merchant@example.com', 'brand_name' => 'Kopi Kenangan - Sudirman', 'category' => 'kopi', 'area' => 'Jakarta'],
            ['name' => 'Pak Budi', 'email' => 'budi@example.com', 'brand_name' => 'Warung Sate Pak Budi', 'category' => 'makanan_berat', 'area' => 'Bandung'],
            ['name' => 'Dessert Lab', 'email' => 'dessert@example.com', 'brand_name' => 'Dessert Lab', 'category' => 'dessert', 'area' => 'Yogyakarta'],
            ['name' => 'Snack Corner', 'email' => 'snack@example.com', 'brand_name' => 'Snack Corner', 'category' => 'makanan_ringan', 'area' => 'Jakarta'],
        ];

        foreach ($merchants as $data) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => Hash::make('password123'),
                    'role' => 'merchant',
                    'approval_status' => 'approved',
                    'approved_at' => now(),
                    'email_verified_at' => now(),
                ],
            );

            Merchant::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'brand_name' => $data['brand_name'],
                    'category' => $data['category'],
                    'area' => $data['area'],
                ],
            );
        }

        $this->seedDemoMerchant();
    }

    /**
     * Data demo lengkap (kampanye, kupon, ledger, performa) untuk merchant utama.
     */
    private function seedDemoMerchant(): void
    {
        $user = User::where('email', 'merchant@example.com')->first();

        if ($user === null) {
            return;
        }

        $merchant = Merchant::firstOrCreate(
            ['user_id' => $user->id],
            [
                'brand_name' => 'Kopi Kenangan - Sudirman',
                'category' => 'kopi',
                'area' => 'Jakarta',
            ],
        );

        $merchant->update([
            'owner_name' => 'Owner Kopi Kenangan',
            'email' => 'merchant@example.com',
            'phone' => '081234567890',
            'description' => 'Kedai kopi susu gula aren dengan bahan lokal.',
            'province' => 'DKI Jakarta',
            'city' => 'Jakarta Selatan',
            'district' => 'Kebayoran Baru',
            'address' => 'Jl. Jend. Sudirman Kav. 21',
            'postal_code' => '12190',
            'latitude' => -6.225,
            'longitude' => 106.799,
        ]);

        MerchantBankAccount::updateOrCreate(
            ['merchant_id' => $merchant->id, 'account_number' => '8291028471'],
            [
                'bank_code' => 'bca',
                'bank_name' => 'BCA',
                'account_holder_name' => 'PT Kopi Kenangan',
                'is_verified' => true,
                'is_primary' => true,
            ],
        );

        Cashier::updateOrCreate(
            ['merchant_id' => $merchant->id, 'outlet_code' => 'KK-SDR-01'],
            ['pin_code' => '123456', 'name' => 'Kasir Sudirman'],
        );

        $creators = Creator::query()->limit(3)->get();

        if ($creators->isEmpty()) {
            return;
        }

        $active = $this->campaign($merchant, $creators[0]->id, [
            'slug' => 'promo-es-kopi-susu-aren',
            'menu_name' => 'Promo Spesial Es Kopi Susu Gula Aren',
            'description' => 'Promo kupon diskon 15% untuk menu andalan.',
            'category' => 'Minuman',
            'menu_price' => 22000,
            'hpp_cost' => 9000,
            'discount_percent' => 15,
            'min_order_amount' => 30000,
            'coupon_quota' => 50,
            'coupons_redeemed' => 34,
            'base_dp_amount' => 100000,
            'commission_per_scan' => 3000,
            'platform_fee' => 12500,
            'total_budget' => 262500,
            'status' => 'escrow_funded',
            'starts_at' => now()->subDays(20)->toDateString(),
            'ends_at' => now()->addDays(10)->toDateString(),
            'content_deadline' => now()->subDays(15)->toDateString(),
            'content_count' => 1,
            'ai_break_even_coupons' => 26,
            'ai_projected_profit' => 160000,
            'ai_feasibility_status' => 'LAYAK',
            'ai_suggestions' => ['roi_percent' => 60.95, 'profit_per_coupon' => 9700],
        ]);

        $pending = $this->campaign($merchant, $creators[1]->id, [
            'slug' => 'sensasi-avocado-coffee-creamy',
            'menu_name' => 'Sensasi Avocado Coffee Creamy',
            'category' => 'Minuman',
            'menu_price' => 25000,
            'hpp_cost' => 10000,
            'discount_percent' => 10,
            'min_order_amount' => 30000,
            'coupon_quota' => 40,
            'coupons_redeemed' => 0,
            'base_dp_amount' => 90000,
            'commission_per_scan' => 3000,
            'platform_fee' => 0,
            'total_budget' => 210000,
            'status' => 'bid_accepted',
            'starts_at' => now()->addDay()->toDateString(),
            'ends_at' => now()->addDays(30)->toDateString(),
            'content_deadline' => now()->addDays(5)->toDateString(),
            'content_count' => 1,
            'ai_break_even_coupons' => 24,
            'ai_projected_profit' => 180000,
            'ai_feasibility_status' => 'LAYAK',
            'ai_suggestions' => ['roi_percent' => 85.71, 'profit_per_coupon' => 12500],
        ]);

        $bidding = $this->campaign($merchant, null, [
            'slug' => 'paket-sarapan-roti-bakar',
            'menu_name' => 'Paket Sarapan Roti Bakar Coklat Keju',
            'category' => 'Makanan',
            'menu_price' => 18000,
            'hpp_cost' => 7000,
            'discount_percent' => 10,
            'min_order_amount' => 25000,
            'coupon_quota' => 35,
            'coupons_redeemed' => 0,
            'base_dp_amount' => 80000,
            'commission_per_scan' => 2500,
            'platform_fee' => 0,
            'total_budget' => 167500,
            'status' => 'open_bidding',
            'starts_at' => now()->addDays(2)->toDateString(),
            'ends_at' => now()->addDays(28)->toDateString(),
            'content_deadline' => now()->addDays(7)->toDateString(),
            'content_count' => 1,
            'ai_break_even_coupons' => 19,
            'ai_projected_profit' => 120000,
            'ai_feasibility_status' => 'LAYAK',
            'ai_suggestions' => ['roi_percent' => 71.64, 'profit_per_coupon' => 9200],
        ]);

        $this->campaign($merchant, null, [
            'slug' => 'draft-menu-baru-musim-panas',
            'menu_name' => 'Draft Menu Baru Musim Panas',
            'menu_price' => 20000,
            'hpp_cost' => 8000,
            'discount_percent' => 15,
            'min_order_amount' => 25000,
            'coupon_quota' => 25,
            'coupons_redeemed' => 0,
            'base_dp_amount' => 75000,
            'commission_per_scan' => 2500,
            'platform_fee' => 0,
            'total_budget' => 137500,
            'status' => 'draft',
            'starts_at' => now()->addDays(3)->toDateString(),
            'ends_at' => now()->addDays(20)->toDateString(),
            'content_deadline' => now()->addDays(8)->toDateString(),
            'content_count' => 1,
        ]);

        $completed = $this->campaign($merchant, $creators[2]->id, [
            'slug' => 'promo-croissant-coklat',
            'menu_name' => 'Promo Croissant Coklat',
            'category' => 'Bakery',
            'menu_price' => 20000,
            'hpp_cost' => 8000,
            'discount_percent' => 10,
            'min_order_amount' => 25000,
            'coupon_quota' => 20,
            'coupons_redeemed' => 20,
            'base_dp_amount' => 60000,
            'commission_per_scan' => 2500,
            'platform_fee' => 0,
            'total_budget' => 110000,
            'status' => 'completed',
            'starts_at' => now()->subDays(40)->toDateString(),
            'ends_at' => now()->subDays(5)->toDateString(),
            'content_deadline' => now()->subDays(35)->toDateString(),
            'content_count' => 1,
            'ai_break_even_coupons' => 10,
            'ai_projected_profit' => 100000,
            'ai_feasibility_status' => 'LAYAK',
            'ai_suggestions' => ['roi_percent' => 90.91, 'profit_per_coupon' => 10000],
        ]);

        $this->seedApplications($merchant, $active, $pending, $bidding, $creators);
        $this->seedCoupons($merchant, $active);
        $this->seedFinance($merchant, $active, $completed);
        $this->seedPerformance($active, $completed);
        $this->seedActivities($merchant, $active, $pending, $bidding, $completed);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function campaign(Merchant $merchant, ?int $creatorId, array $attributes): Campaign
    {
        return Campaign::updateOrCreate(
            ['slug' => $attributes['slug']],
            [
                ...$attributes,
                'merchant_id' => $merchant->id,
                'creator_id' => $creatorId,
            ],
        );
    }

    /**
     * @param  Collection<int, Creator>  $creators
     */
    private function seedApplications(Merchant $merchant, Campaign $active, Campaign $pending, Campaign $bidding, $creators): void
    {
        $accepted = $active->creator_id !== null ? $creators->firstWhere('id', $active->creator_id) : null;
        $pendingCreator = $pending->creator_id !== null ? $creators->firstWhere('id', $pending->creator_id) : null;

        if ($accepted !== null) {
            Bid::updateOrCreate(
                ['campaign_id' => $active->id, 'creator_id' => $accepted->id],
                [
                    'bid_base_dp' => $active->base_dp_amount,
                    'bid_commission_per_scan' => $active->commission_per_scan,
                    'pitch_message' => 'Saya punya audiens lokal yang cocok untuk kedai Anda!',
                    'ai_margin_fit_score' => 96,
                    'ai_bep_coupons' => 26,
                    'status' => 'accepted',
                    'reviewed_at' => now()->subDays(20),
                ],
            );
        }

        if ($pendingCreator !== null) {
            Bid::updateOrCreate(
                ['campaign_id' => $pending->id, 'creator_id' => $pendingCreator->id],
                [
                    'bid_base_dp' => $pending->base_dp_amount,
                    'bid_commission_per_scan' => $pending->commission_per_scan,
                    'pitch_message' => 'Specialis review makanan, engagement tinggi!',
                    'ai_margin_fit_score' => 82,
                    'ai_bep_coupons' => 24,
                    'status' => 'accepted',
                    'reviewed_at' => now()->subDay(),
                ],
            );
        }

        foreach ($creators as $index => $creator) {
            Bid::updateOrCreate(
                ['campaign_id' => $bidding->id, 'creator_id' => $creator->id],
                [
                    'bid_base_dp' => 80000 + ($index * 15000),
                    'bid_commission_per_scan' => 2500 + ($index * 500),
                    'pitch_message' => 'Konten kuliner lokal dengan konversi kasir terukur.',
                    'ai_margin_fit_score' => 90 - ($index * 7),
                    'ai_bep_coupons' => 19 + $index,
                    'status' => 'pending',
                ],
            );
        }

        MerchantActivityLog::record($merchant->id, 'application_received', 'Influencer mengajukan bid untuk kampanye "'.$bidding->menu_name.'".', $bidding->id);
    }

    private function seedCoupons(Merchant $merchant, Campaign $campaign): void
    {
        if ($campaign->coupons()->exists()) {
            return;
        }

        $cashier = Cashier::query()->where('merchant_id', $merchant->id)->first();

        for ($i = 1; $i <= $campaign->coupon_quota; $i++) {
            $isRedeemed = $i <= $campaign->coupons_redeemed;
            $isClaimed = $i > $campaign->coupons_redeemed && $i <= $campaign->coupons_redeemed + 10;
            $claimedAt = now()->subDays(20)->addMinutes($i * 37);

            $coupon = Coupon::create([
                'campaign_id' => $campaign->id,
                'token_hash' => hash('sha256', Str::random(32)),
                'slug' => $campaign->slug,
                'status' => $isRedeemed ? 'redeemed' : ($isClaimed ? 'claimed' : 'available'),
                'claimed_at' => $isRedeemed || $isClaimed ? $claimedAt : null,
                'redeemed_at' => $isRedeemed ? $claimedAt->copy()->addMinutes(45) : null,
                'expires_at' => now()->addDays(10),
            ]);

            if ($isRedeemed && $cashier !== null) {
                CouponRedemption::create([
                    'campaign_id' => $campaign->id,
                    'coupon_id' => $coupon->id,
                    'cashier_id' => $cashier->id,
                    'receipt_number' => 'INV-'.str_pad((string) $i, 5, '0', STR_PAD_LEFT),
                    'total_transaction_amount' => 45000 + ($i % 5) * 7500,
                    'discount_amount' => (float) $campaign->menu_price * (float) $campaign->discount_percent / 100,
                    'commission_amount' => (float) $campaign->commission_per_scan,
                    'created_at' => $claimedAt->copy()->addMinutes(45),
                    'updated_at' => $claimedAt->copy()->addMinutes(45),
                ]);
            }
        }
    }

    private function seedFinance(Merchant $merchant, Campaign $active, Campaign $completed): void
    {
        if (PaymentTransaction::query()->where('campaign_id', $active->id)->exists()) {
            return;
        }

        $activeDeposit = PaymentTransaction::create([
            'merchant_id' => $merchant->id,
            'campaign_id' => $active->id,
            'type' => 'deposit',
            'external_id' => 'FF-'.$active->id.'-SEED001',
            'invoice_id' => 'inv-seed-'.$active->id,
            'invoice_url' => 'https://checkout.xendit.co/web/inv-seed-'.$active->id,
            'amount' => $active->total_budget,
            'status' => 'paid',
            'payment_method' => 'qris',
            'paid_at' => now()->subDays(20),
        ]);

        EscrowTransaction::create([
            'campaign_id' => $active->id,
            'merchant_id' => $merchant->id,
            'creator_id' => $active->creator_id,
            'type' => 'coupon_deposit',
            'amount' => (float) $active->total_budget,
            'status' => 'completed',
            'payment_gateway_ref' => $activeDeposit->external_id,
            'metadata' => ['source' => 'xendit_invoice', 'seed' => true],
            'created_at' => now()->subDays(20),
            'updated_at' => now()->subDays(20),
        ]);

        EscrowTransaction::create([
            'campaign_id' => $active->id,
            'merchant_id' => $merchant->id,
            'creator_id' => $active->creator_id,
            'type' => 'dp_release',
            'amount' => -(float) $active->base_dp_amount,
            'status' => 'completed',
            'payment_gateway_ref' => 'XND-DP-'.$active->id,
            'created_at' => now()->subDays(18),
            'updated_at' => now()->subDays(18),
        ]);

        EscrowTransaction::create([
            'campaign_id' => $active->id,
            'merchant_id' => $merchant->id,
            'creator_id' => $active->creator_id,
            'type' => 'commission_release',
            'amount' => -((float) $active->commission_per_scan * $active->coupons_redeemed),
            'status' => 'completed',
            'payment_gateway_ref' => 'XND-COMM-'.$active->id,
            'created_at' => now()->subDays(5),
            'updated_at' => now()->subDays(5),
        ]);

        $completedDeposit = PaymentTransaction::create([
            'merchant_id' => $merchant->id,
            'campaign_id' => $completed->id,
            'type' => 'deposit',
            'external_id' => 'FF-'.$completed->id.'-SEED002',
            'invoice_id' => 'inv-seed-'.$completed->id,
            'invoice_url' => 'https://checkout.xendit.co/web/inv-seed-'.$completed->id,
            'amount' => $completed->total_budget,
            'status' => 'paid',
            'payment_method' => 'bca_va',
            'paid_at' => now()->subDays(40),
        ]);

        EscrowTransaction::create([
            'campaign_id' => $completed->id,
            'merchant_id' => $merchant->id,
            'creator_id' => $completed->creator_id,
            'type' => 'coupon_deposit',
            'amount' => (float) $completed->total_budget,
            'status' => 'completed',
            'payment_gateway_ref' => $completedDeposit->external_id,
            'metadata' => ['source' => 'xendit_invoice', 'seed' => true],
            'created_at' => now()->subDays(40),
            'updated_at' => now()->subDays(40),
        ]);

        MerchantActivityLog::record($merchant->id, 'deposit_paid', 'Deposit kampanye "'.$active->menu_name.'" berhasil dibayar.', $active->id);
    }

    private function seedPerformance(Campaign $active, Campaign $completed): void
    {
        if ($active->performanceDaily()->exists()) {
            return;
        }

        for ($day = 20; $day >= 1; $day--) {
            $date = now()->subDays($day);
            $redeemed = min($active->coupons_redeemed, max(0, 34 - $day));

            if ($redeemed === 0) {
                continue;
            }

            CampaignPerformanceDaily::updateOrCreate(
                ['campaign_id' => $active->id, 'report_date' => $date->toDateString()],
                [
                    'total_claimed' => $redeemed + 2,
                    'total_redeemed' => $redeemed,
                    'total_sales' => $redeemed * 60000,
                    'total_commission' => $redeemed * (float) $active->commission_per_scan,
                ],
            );
        }

        for ($day = 40; $day >= 6; $day -= 3) {
            $date = now()->subDays($day);
            CampaignPerformanceDaily::updateOrCreate(
                ['campaign_id' => $completed->id, 'report_date' => $date->toDateString()],
                [
                    'total_claimed' => 3,
                    'total_redeemed' => 2,
                    'total_sales' => 110000,
                    'total_commission' => 5000,
                ],
            );
        }
    }

    private function seedActivities(Merchant $merchant, Campaign $active, Campaign $pending, Campaign $bidding, Campaign $completed): void
    {
        if ($merchant->activityLogs()->count() > 1) {
            return;
        }

        MerchantActivityLog::record($merchant->id, 'campaign_activated', 'Kampanye "'.$active->menu_name.'" berhasil diaktifkan.', $active->id);
        MerchantActivityLog::record($merchant->id, 'application_accepted', 'Pengajuan influencer untuk "'.$pending->menu_name.'" disetujui.', $pending->id);
        MerchantActivityLog::record($merchant->id, 'coupon_redeemed', 'Kupon kampanye "'.$active->menu_name.'" digunakan di kasir.', $active->id);
        MerchantActivityLog::record($merchant->id, 'campaign_completed', 'Kampanye "'.$completed->menu_name.'" telah selesai.', $completed->id);
        MerchantActivityLog::record($merchant->id, 'campaign_published', 'Kampanye "'.$bidding->menu_name.'" dibuka untuk pengajuan influencer.', $bidding->id);
    }
}
