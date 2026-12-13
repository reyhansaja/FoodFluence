<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('merchants', function (Blueprint $table) {
            $table->json('photos')->nullable()->after('logo_path');
        });

        Schema::table('creators', function (Blueprint $table) {
            $table->json('photos')->nullable()->after('portofolio_url');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('merchants', function (Blueprint $table) {
            $table->dropColumn('photos');
        });

        Schema::table('creators', function (Blueprint $table) {
            $table->dropColumn('photos');
        });
    }
};
