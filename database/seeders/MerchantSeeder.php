<?php

namespace Database\Seeders;

use App\Models\Merchant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class MerchantSeeder extends Seeder
{
    public function run(): void
    {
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
    }
}
