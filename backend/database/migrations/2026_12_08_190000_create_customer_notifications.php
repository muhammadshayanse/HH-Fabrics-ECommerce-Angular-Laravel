<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Website ke bell icon ki notifications (order, payment, return, contact ka jawab)
        Schema::create('customer_notifications', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->string('phone', 20)->nullable();            // guest ke liye (ref + phone dono match hon)
            $t->string('type', 20)->default('order');       // order | payment | return | message
            $t->string('title', 160);
            $t->text('body');
            $t->string('link', 255)->nullable();            // frontend ka path
            $t->string('ref', 40)->nullable();              // order number ya MSG-XXXXXX
            $t->text('meta')->nullable();                   // json
            $t->timestamp('read_at')->nullable();
            $t->timestamp('created_at')->useCurrent();
            $t->index(['user_id', 'read_at']);
            $t->index(['ref', 'phone']);
        });

        Schema::table('contact_messages', function (Blueprint $t) {
            if (! Schema::hasColumn('contact_messages', 'reference')) $t->string('reference', 12)->nullable()->unique()->after('id');
            if (! Schema::hasColumn('contact_messages', 'user_id')) $t->foreignId('user_id')->nullable()->after('reference')->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('customer_notifications');
        Schema::table('contact_messages', function (Blueprint $t) {
            if (Schema::hasColumn('contact_messages', 'user_id')) $t->dropConstrainedForeignId('user_id');
            if (Schema::hasColumn('contact_messages', 'reference')) { $t->dropUnique(['reference']); $t->dropColumn('reference'); }
        });
    }
};