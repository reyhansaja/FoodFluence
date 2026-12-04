<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * FR-09 (cashier/redemption) + fondasi ledger saldo kreator (FR-10).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('coupon_redemptions', function (Blueprint $table) {
            $table->foreignId('campaign_id')->nullable()->after('id')->constrained()->nullOnDelete();
            $table->decimal('discount_amount', 12, 2)->default(0);
            $table->decimal('commission_amount', 12, 2)->default(0);
            $table->unique(['campaign_id', 'receipt_number']);
        });

        Schema::create('coupon_redemption_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coupon_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('cashier_id')->constrained()->cascadeOnDelete();
            $table->string('attempt_status', 20);
            $table->text('failure_reason')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('wallet_ledgers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('creator_id')->constrained()->cascadeOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type', 40);
            $table->decimal('amount', 12, 2);
            $table->decimal('balance_after', 12, 2);
            $table->string('reference_type')->nullable();
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->string('description')->nullable();
            $table->timestamps();

            $table->index(['creator_id', 'created_at']);
            $table->index(['reference_type', 'reference_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wallet_ledgers');
        Schema::dropIfExists('coupon_redemption_attempts');

        Schema::table('coupon_redemptions', function (Blueprint $table) {
            $table->dropUnique(['campaign_id', 'receipt_number']);
            $table->dropConstrainedForeignId('campaign_id');
            $table->dropColumn(['discount_amount', 'commission_amount']);
        });
    }
};
