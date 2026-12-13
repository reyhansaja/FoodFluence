<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Token QR kini disimpan sebagai hash (permintaan PRD FR-08).
 * Kolom `token` lama dibuat nullable dan tidak lagi dipakai untuk nilai rahasia.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('coupons', function (Blueprint $table) {
            $table->string('token_hash', 64)->nullable()->unique();
            $table->string('public_code_hash', 64)->nullable()->unique();
            $table->string('claimed_fingerprint', 64)->nullable()->index();
        });

        Schema::table('coupons', function (Blueprint $table) {
            $table->string('token')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('coupons', function (Blueprint $table) {
            $table->dropUnique(['token_hash']);
            $table->dropUnique(['public_code_hash']);
            $table->dropIndex(['claimed_fingerprint']);
            $table->dropColumn(['token_hash', 'public_code_hash', 'claimed_fingerprint']);
        });
    }
};
