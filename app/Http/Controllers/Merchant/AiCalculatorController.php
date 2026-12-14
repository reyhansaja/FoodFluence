<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\Merchant;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AiCalculatorController extends Controller
{
    /**
     * Tampilkan halaman Kalkulator AI dengan data alamat merchant.
     */
    public function index(Request $request): Response
    {
        $merchant = $this->merchant($request);

        return Inertia::render('merchant/ai-calculator', [
            'merchantAddress' => [
                'city' => $merchant->city,
                'latitude' => (float) $merchant->latitude,
                'longitude' => (float) $merchant->longitude,
                'province' => $merchant->province,
                'district' => $merchant->district,
                'address' => $merchant->address,
            ],
        ]);
    }

    protected function merchant(Request $request): Merchant
    {
        return $request->user()->merchant;
    }
}
