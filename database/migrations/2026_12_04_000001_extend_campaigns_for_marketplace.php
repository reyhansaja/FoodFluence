<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Melengkapi campaigns untuk kebutuhan Creator Marketplace (FR-06).
 * Hanya menambah kolom baru; data lama tidak diubah.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('campaigns', function (Blueprint $table) {
            $table->text('description')->nullable();
            $table->string('deliverable_note')->nullable();
            $table->unsignedSmallInteger('max_creators')->default(1);
            $table->date('application_deadline')->nullable();
            $table->date('content_deadline')->nullable();
            $table->date('starts_at')->nullable();
            $table->date('ends_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('campaigns', function (Blueprint $table) {
            $table->dropColumn([
                'description',
                'deliverable_note',
                'max_creators',
                'application_deadline',
                'content_deadline',
                'starts_at',
                'ends_at',
            ]);
        });
    }
};
