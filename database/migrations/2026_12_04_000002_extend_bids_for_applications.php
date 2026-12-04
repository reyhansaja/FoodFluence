<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * bids dipakai ulang sebagai tabel pengajuan Creator (pengganti campaign_applications)
 * agar tidak membuat tabel duplikat. Status ditambah 'withdrawn'.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bids', function (Blueprint $table) {
            $table->text('proposal')->nullable();
            $table->string('portfolio_url')->nullable();
            $table->date('estimated_delivery')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('withdrawn_at')->nullable();
            $table->index(['campaign_id', 'creator_id'], 'idx_bids_campaign_creator');
        });
    }

    public function down(): void
    {
        Schema::table('bids', function (Blueprint $table) {
            $table->dropForeign(['reviewed_by']);
            $table->dropIndex('idx_bids_campaign_creator');
            $table->dropColumn([
                'proposal',
                'portfolio_url',
                'estimated_delivery',
                'reviewed_at',
                'reviewed_by',
                'withdrawn_at',
            ]);
        });
    }
};
