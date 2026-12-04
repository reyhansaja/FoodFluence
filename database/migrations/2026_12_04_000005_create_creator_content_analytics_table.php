<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * FR-07: laporan performa konten yang dilaporkan kreator dan diverifikasi UMKM.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('creator_content_analytics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campaign_id')->constrained()->cascadeOnDelete();
            $table->foreignId('creator_id')->constrained()->cascadeOnDelete();
            $table->string('platform', 40);
            $table->text('content_url');
            $table->unsignedBigInteger('views')->default(0);
            $table->unsignedBigInteger('likes')->default(0);
            $table->unsignedBigInteger('comments')->default(0);
            $table->unsignedBigInteger('shares')->default(0);
            $table->string('verification_status', 20)->default('pending');
            $table->timestamp('reported_at')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['creator_id', 'campaign_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('creator_content_analytics');
    }
};
