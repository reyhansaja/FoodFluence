<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class RegionController extends Controller
{
    private string $baseUrl = 'https://www.emsifa.com/indonesia-area-data/api';

    public function provinces(): JsonResponse
    {
        $data = Cache::remember('regions_provinces', 86400, function () {
            try {
                $response = Http::timeout(5)->get("{$this->baseUrl}/provinces.json");
                if ($response->successful()) {
                    return $response->json();
                }
            } catch (\Exception $e) {
                // Fallback
            }

            return [
                ['id' => '31', 'name' => 'DKI JAKARTA'],
                ['id' => '32', 'name' => 'JAWA BARAT'],
                ['id' => '33', 'name' => 'JAWA TENGAH'],
                ['id' => '34', 'name' => 'DI YOGYAKARTA'],
                ['id' => '35', 'name' => 'JAWA TIMUR'],
                ['id' => '51', 'name' => 'BALI'],
            ];
        });

        return response()->json($data);
    }

    public function regencies(string $provinceId): JsonResponse
    {
        $data = Cache::remember("regions_regencies_{$provinceId}", 86400, function () use ($provinceId) {
            try {
                $response = Http::timeout(5)->get("{$this->baseUrl}/regencies/{$provinceId}.json");
                if ($response->successful()) {
                    return $response->json();
                }
            } catch (\Exception $e) {
                // Fallback
            }

            return [
                ['id' => '3171', 'province_id' => '31', 'name' => 'KOTA JAKARTA SELATAN'],
                ['id' => '3173', 'province_id' => '31', 'name' => 'KOTA JAKARTA PUSAT'],
                ['id' => '3273', 'province_id' => '32', 'name' => 'KOTA BANDUNG'],
                ['id' => '3471', 'province_id' => '34', 'name' => 'KOTA YOGYAKARTA'],
                ['id' => '3578', 'province_id' => '35', 'name' => 'KOTA SURABAYA'],
            ];
        });

        return response()->json($data);
    }

    public function districts(string $regencyId): JsonResponse
    {
        $data = Cache::remember("regions_districts_{$regencyId}", 86400, function () use ($regencyId) {
            try {
                $response = Http::timeout(5)->get("{$this->baseUrl}/districts/{$regencyId}.json");
                if ($response->successful()) {
                    return $response->json();
                }
            } catch (\Exception $e) {
                // Fallback
            }

            return [
                ['id' => '3171010', 'regency_id' => '3171', 'name' => 'KEBAYORAN BARU'],
                ['id' => '3171020', 'regency_id' => '3171', 'name' => 'KEBAYORAN LAMA'],
                ['id' => '3273010', 'regency_id' => '3273', 'name' => 'COBLONG'],
                ['id' => '3471010', 'regency_id' => '3471', 'name' => 'DANUREJAN'],
            ];
        });

        return response()->json($data);
    }

    public function villages(string $districtId): JsonResponse
    {
        $data = Cache::remember("regions_villages_{$districtId}", 86400, function () use ($districtId) {
            try {
                $response = Http::timeout(5)->get("{$this->baseUrl}/villages/{$districtId}.json");
                if ($response->successful()) {
                    return $response->json();
                }
            } catch (\Exception $e) {
                // Fallback
            }

            return [
                ['id' => '3171010001', 'district_id' => '3171010', 'name' => 'SENAYAN'],
                ['id' => '3171010002', 'district_id' => '3171010', 'name' => 'GUNUNG'],
                ['id' => '3273010001', 'district_id' => '3273010', 'name' => 'DAGO'],
            ];
        });

        return response()->json($data);
    }
}
