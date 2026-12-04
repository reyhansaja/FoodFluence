<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('campaign_performance_daily', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campaign_id')->constrained()->cascadeOnDelete();
            $table->date('report_date');
            $table->unsignedInteger('total_claimed')->default(0);
            $table->unsignedInteger('total_redeemed')->default(0);
            $table->decimal('total_sales', 15, 2)->default(0);
            $table->decimal('total_commission', 15, 2)->default(0);
            $table->timestamps();

            $table->unique(['campaign_id', 'report_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('campaign_performance_daily');
    }
};
