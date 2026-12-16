<?php

namespace Database\Seeders;

use App\Models\Creator;
use App\Models\Merchant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class PendingApprovalSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local')) {
            throw new RuntimeException('Pending approval demo accounts can only be seeded locally.');
        }

        $merchantUser = User::firstOrCreate(
            ['email' => 'demo.merchant.pending@example.test'],
            [
                'name' => 'Demo Merchant Menunggu Approval',
                'phone' => '081200000001',
                'password' => Hash::make('password123'),
                'role' => 'merchant',
                'approval_status' => 'pending',
                'approved_at' => null,
                'email_verified_at' => now(),
            ],
        );

        Merchant::firstOrCreate(
            ['user_id' => $merchantUser->id],
            [
                'owner_name' => 'Demo Merchant Menunggu Approval',
                'email' => $merchantUser->email,
                'phone' => $merchantUser->phone,
                'brand_name' => 'Warung Demo Persetujuan',
                'category' => 'makanan_berat',
                'area' => 'Jakarta Selatan',
                'description' => 'Akun demo untuk menguji pemeriksaan dan persetujuan merchant.',
                'province' => 'DKI Jakarta',
                'city' => 'Jakarta Selatan',
                'district' => 'Kebayoran Baru',
                'address' => 'Jl. Demo Persetujuan No. 1',
                'postal_code' => '12190',
            ],
        );

        $creatorUser = User::firstOrCreate(
            ['email' => 'demo.creator.pending@example.test'],
            [
                'name' => 'Demo Creator Menunggu Approval',
                'phone' => '081200000002',
                'password' => Hash::make('password123'),
                'role' => 'creator',
                'approval_status' => 'pending',
                'approved_at' => null,
                'email_verified_at' => now(),
            ],
        );

        Creator::firstOrCreate(
            ['user_id' => $creatorUser->id],
            [
                'username_social' => 'demo_creator_pending',
                'base_dp_rate' => 100000,
                'portofolio_url' => 'https://example.com/demo-creator',
                'province' => 'DKI Jakarta',
                'city' => 'Jakarta Selatan',
                'district' => 'Kebayoran Baru',
                'address' => 'Jl. Demo Kreator No. 2',
            ],
        );
    }
}
