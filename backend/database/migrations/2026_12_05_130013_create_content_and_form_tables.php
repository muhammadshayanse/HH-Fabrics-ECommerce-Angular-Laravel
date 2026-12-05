<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('banners', function (Blueprint $table) {
            $table->id();
            $table->string('title', 160);
            $table->string('subtitle', 255)->nullable();
            $table->string('image_path')->nullable();
            $table->string('link_url', 255)->nullable();
            $table->string('placement', 30)->default('home_hero');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->timestamps();
        });

        // Policy aur content pages (shipping, returns, privacy, terms, FAQ...)
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 120)->unique();
            $table->string('title', 160);
            $table->longText('body')->nullable();
            $table->boolean('is_published')->default(false);
            $table->string('meta_title', 160)->nullable();
            $table->string('meta_description', 255)->nullable();
            $table->timestamps();
        });

        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('email', 160)->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('subject', 160)->nullable();
            $table->text('message');
            $table->string('status', 12)->default('new')->index();   // new | in_progress | resolved
            $table->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });

        Schema::create('wholesale_inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('business_name', 160);
            $table->string('contact_name', 120);
            $table->string('phone', 20);
            $table->string('email', 160)->nullable();
            $table->string('city', 80);
            $table->unsignedInteger('expected_monthly_suits')->nullable();
            $table->text('message')->nullable();
            $table->string('status', 12)->default('new')->index();
            $table->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('swatch_requests', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('phone', 20);
            $table->string('city', 80);
            $table->string('address_line', 255);
            $table->text('requested_items')->nullable();   // fabric / colours ki list
            $table->string('status', 12)->default('new')->index();   // new | sent | closed
            $table->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('newsletter_subscribers', function (Blueprint $table) {
            $table->id();
            $table->string('contact', 160)->unique();     // email ya WhatsApp number
            $table->string('contact_type', 10)->default('email');
            $table->boolean('is_active')->default(true);
            $table->timestamp('subscribed_at')->nullable();
            $table->timestamps();
        });

        // "Stock wapas aaye to batana"
        Schema::create('stock_notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('variant_id')->constrained('product_variants')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('contact', 160);
            $table->timestamp('notified_at')->nullable();
            $table->timestamps();
            $table->unique(['variant_id', 'contact']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_notifications');
        Schema::dropIfExists('newsletter_subscribers');
        Schema::dropIfExists('swatch_requests');
        Schema::dropIfExists('wholesale_inquiries');
        Schema::dropIfExists('contact_messages');
        Schema::dropIfExists('pages');
        Schema::dropIfExists('banners');
    }
};