<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Order number (HH-2026-0001) concurrency-safe banane ke liye: har saal ka last number, row-lock ke saath.
        Schema::create('order_sequences', function (Blueprint $table) {
            $table->unsignedSmallInteger('year')->primary();
            $table->unsignedInteger('last_number')->default(0);
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 20)->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();   // guest ho sakta hai

            // Customer + delivery address: order ke waqt ka snapshot
            $table->string('customer_name', 120);
            $table->string('customer_phone', 20)->index();
            $table->string('customer_email', 160)->nullable();
            $table->string('city', 80);
            $table->string('address_line', 255);
            $table->string('postal_code', 12)->nullable();
            $table->text('customer_notes')->nullable();

            // Paisa integer rupees mein
            $table->unsignedInteger('subtotal');
            $table->unsignedInteger('delivery_fee')->default(0);
            $table->unsignedInteger('discount_total')->default(0);
            $table->unsignedInteger('total');
            $table->foreignId('coupon_id')->nullable()->constrained()->nullOnDelete();
            $table->string('coupon_code', 40)->nullable();

            $table->string('delivery_method', 10)->default('standard');   // standard | express
            $table->string('payment_method', 20);                          // cod | ibft | easypaisa | jazzcash

            // order_status aur payment_status alag alag (plan Section 5)
            $table->string('order_status', 20)->default('pending')->index();
            $table->string('payment_status', 24)->default('unpaid')->index();

            $table->timestamp('placed_at')->nullable()->index();
            $table->timestamp('cancelled_at')->nullable();
            $table->string('cancel_reason', 255)->nullable();
            $table->timestamps();
        });

        // Order items ka snapshot: product edit hone par purane orders nahi badlte.
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('variant_id')->nullable()->constrained('product_variants')->nullOnDelete();
            $table->string('product_name', 160);
            $table->string('product_slug', 180);
            $table->string('sku', 64);
            $table->string('color_name', 60);
            $table->string('color_hex', 7);
            $table->string('length', 8)->default('suit');
            $table->unsignedSmallInteger('quantity');
            $table->unsignedInteger('unit_price');
            $table->unsignedInteger('line_total');
            $table->string('image_path')->nullable();
            $table->timestamps();
            $table->index('variant_id');
        });

        Schema::create('order_status_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('from_status', 24)->nullable();
            $table->string('to_status', 24);
            $table->string('kind', 10)->default('order');     // order | payment
            $table->string('note', 255)->nullable();
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['order_id', 'created_at']);
        });

        Schema::create('coupon_usages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coupon_id')->constrained()->restrictOnDelete();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedInteger('discount_amount');
            $table->timestamps();
            $table->unique('order_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coupon_usages');
        Schema::dropIfExists('order_status_histories');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('order_sequences');
    }
};