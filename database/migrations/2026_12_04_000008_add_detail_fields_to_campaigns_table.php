<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Kolom detail kampanye khusus modul Merchant (PRD FR-M02).
 * `description`, `content_deadline`, `starts_at`, `ends_at` sudah ditambahkan
 * oleh migration marketplace (Ari), jadi tidak diduplikasi di sini.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('campaigns', function (Blueprint $table) {
            $table->string('category')->nullable()->after('menu_name');
            $table->string('product_photo')->nullable()->after('category');
            $table->unsignedInteger('content_count')->default(1)->after('content_deadline');
            $table->decimal('total_budget', 15, 2)->default(0)->after('content_count');
            $table->timestamp('cancelled_at')->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('campaigns', function (Blueprint $table) {
            $table->dropColumn([
                'category', 'product_photo', 'content_count', 'total_budget', 'cancelled_at',
            ]);
        });
    }
};
