<?php

namespace Database\Seeders;

use App\Models\Cashier;
use App\Models\Merchant;
use Illuminate\Database\Seeder;

class CashierSeeder extends Seeder
{
    public function run(): void
    {
        $merchant = Merchant::where('brand_name', 'Kopi Kenangan - Sudirman')->first();

        if (! $merchant) {
            return;
        }

        Cashier::firstOrCreate(
            ['outlet_code' => 'KK-SDR-01'],
            [
                'merchant_id' => $merchant->id,
                'name' => 'Kasir Sudirman',
                'pin_code' => '123456',
            ],
        );
    }
}
