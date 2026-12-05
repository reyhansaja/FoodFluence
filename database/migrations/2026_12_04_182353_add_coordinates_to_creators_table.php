<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Approximate city-center coordinates used to backfill existing creators.
     *
     * @var array<string, array{float, float}>
     */
    private array $cityCoordinates = [
        'Jakarta' => [-6.2088, 106.8456],
        'Bandung' => [-6.9175, 107.6191],
        'Yogyakarta' => [-7.7956, 110.3695],
        'Surabaya' => [-7.2575, 112.7521],
        'Bali' => [-8.4095, 115.1889],
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('creators', function (Blueprint $table) {
            $table->decimal('latitude', 10, 7)->nullable()->after('city');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
        });

        foreach ($this->cityCoordinates as $city => [$latitude, $longitude]) {
            DB::table('creators')
                ->where('city', $city)
                ->whereNull('latitude')
                ->update(['latitude' => $latitude, 'longitude' => $longitude]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('creators', function (Blueprint $table) {
            $table->dropColumn(['latitude', 'longitude']);
        });
    }
};
