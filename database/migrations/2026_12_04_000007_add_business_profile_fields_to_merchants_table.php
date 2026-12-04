<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('merchants', function (Blueprint $table) {
            $table->string('owner_name')->nullable()->after('user_id');
            $table->string('email')->nullable()->after('owner_name');
            $table->string('phone', 30)->nullable()->after('email');
            $table->text('description')->nullable()->after('area');
            $table->string('logo_path')->nullable()->after('description');
            $table->string('province')->nullable()->after('logo_path');
            $table->string('city')->nullable()->after('province');
            $table->string('district')->nullable()->after('city');
            $table->text('address')->nullable()->after('district');
            $table->string('postal_code', 10)->nullable()->after('address');
            $table->decimal('latitude', 10, 7)->nullable()->after('postal_code');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
        });
    }

    public function down(): void
    {
        Schema::table('merchants', function (Blueprint $table) {
            $table->dropColumn([
                'owner_name', 'email', 'phone', 'description', 'logo_path',
                'province', 'city', 'district', 'address', 'postal_code',
                'latitude', 'longitude',
            ]);
        });
    }
};
