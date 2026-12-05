<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('method', 20);                     // cod | ibft | easypaisa | jazzcash
            $table->unsignedInteger('amount');
            $table->string('status', 24)->default('pending')->index();   // pending | awaiting_verification | verified | rejected | collected | refunded
            $table->string('reference', 120)->nullable();     // transaction ID / reference
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->string('notes', 255)->nullable();
            $table->timestamps();
            $table->index('order_id');
        });

        // Payment proof screenshots: private storage, public URL nahi.
        Schema::create('payment_proofs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_id')->constrained()->cascadeOnDelete();
            $table->string('path');
            $table->string('original_name', 160)->nullable();
            $table->string('mime', 100);
            $table->unsignedInteger('size_bytes');
            $table->timestamps();
        });

        Schema::create('shipments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('courier', 80)->nullable();
            $table->string('tracking_number', 80)->nullable()->index();
            $table->string('tracking_url', 255)->nullable();
            $table->string('status', 24)->default('pending')->index();
            $table->unsignedInteger('shipping_cost')->nullable();   // profit report ke liye
            $table->timestamp('shipped_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamps();
        });

        Schema::create('shipment_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shipment_id')->constrained()->cascadeOnDelete();
            $table->string('status', 24);
            $table->string('description', 255)->nullable();
            $table->timestamp('occurred_at');
            $table->timestamps();
            $table->index(['shipment_id', 'occurred_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shipment_events');
        Schema::dropIfExists('shipments');
        Schema::dropIfExists('payment_proofs');
        Schema::dropIfExists('payments');
    }
};