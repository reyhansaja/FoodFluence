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
        Schema::table('creators', function (Blueprint $table) {
            $table->string('province')->nullable()->after('portofolio_url');
            $table->string('district')->nullable()->after('city');
            $table->text('address')->nullable()->after('district');
            $table->string('postal_code', 10)->nullable()->after('address');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('creators', function (Blueprint $table) {
            $table->dropColumn(['province', 'district', 'address', 'postal_code']);
        });
    }
};
