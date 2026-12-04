<?php

namespace Database\Seeders;

use App\Models\Campaign;
use App\Models\Merchant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CampaignSeeder extends Seeder
{
    public function run(): void
    {
        $campaigns = [
            [
                'brand_name' => 'Kopi Kenangan - Sudirman',
                'menu_name' => 'Es Kopi Susu Aren',
                'description' => 'Promosi menu andalan Es Kopi Susu Aren untuk audiens pekerja kantoran di area Sudirman.',
                'deliverable_note' => '1 Video Reel / TikTok',
                'menu_price' => 22000,
                'hpp_cost' => 8000,
                'discount_percent' => 15,
                'min_order_amount' => 30000,
                'coupon_quota' => 100,
                'base_dp_amount' => 100000,
                'commission_per_scan' => 3000,
            ],
            [
                'brand_name' => 'Warung Sate Pak Budi',
                'menu_name' => 'Sate Ayam Madura Bumbu Kacang',
                'description' => 'Ajak warga Bandung mencoba sate ayam khas Madura dengan bumbu kacang resep keluarga.',
                'deliverable_note' => '1 TikTok Video',
                'menu_price' => 25000,
                'hpp_cost' => 11000,
                'discount_percent' => 10,
                'min_order_amount' => 25000,
                'coupon_quota' => 80,
                'base_dp_amount' => 80000,
                'commission_per_scan' => 2500,
            ],
            [
                'brand_name' => 'Dessert Lab',
                'menu_name' => 'Tiramisu Cup & Matcha Latte',
                'description' => 'Kampanye paket dessert untuk mahasiswa sekitar Malioboro.',
                'deliverable_note' => '1 Video Reel + 2 Story IG',
                'menu_price' => 35000,
                'hpp_cost' => 14000,
                'discount_percent' => 20,
                'min_order_amount' => 50000,
                'coupon_quota' => 120,
                'base_dp_amount' => 150000,
                'commission_per_scan' => 4000,
            ],
            [
                'brand_name' => 'Snack Corner',
                'menu_name' => 'Keripik Tempe Crispy Gurih',
                'description' => 'Camilan rumahan renyah untuk menemani waktu kerja.',
                'deliverable_note' => '1 TikTok Video Review',
                'menu_price' => 15000,
                'hpp_cost' => 6000,
                'discount_percent' => 10,
                'min_order_amount' => 20000,
                'coupon_quota' => 60,
                'base_dp_amount' => 50000,
                'commission_per_scan' => 1500,
            ],
        ];

        foreach ($campaigns as $data) {
            $merchant = Merchant::where('brand_name', $data['brand_name'])->first();

            if (! $merchant) {
                continue;
            }

            Campaign::firstOrCreate(
                ['slug' => Str::slug($data['menu_name'])],
                [
                    'merchant_id' => $merchant->id,
                    'menu_name' => $data['menu_name'],
                    'description' => $data['description'],
                    'deliverable_note' => $data['deliverable_note'],
                    'menu_price' => $data['menu_price'],
                    'hpp_cost' => $data['hpp_cost'],
                    'discount_percent' => $data['discount_percent'],
                    'min_order_amount' => $data['min_order_amount'],
                    'coupon_quota' => $data['coupon_quota'],
                    'max_creators' => 1,
                    'base_dp_amount' => $data['base_dp_amount'],
                    'commission_per_scan' => $data['commission_per_scan'],
                    'platform_fee' => 0,
                    'status' => 'open_bidding',
                    'application_deadline' => now()->addDays(14)->toDateString(),
                    'content_deadline' => now()->addDays(21)->toDateString(),
                    'starts_at' => now()->toDateString(),
                    'ends_at' => now()->addDays(30)->toDateString(),
                ],
            );
        }
    }
}
