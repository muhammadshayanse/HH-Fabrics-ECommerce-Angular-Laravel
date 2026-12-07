<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('banners', function (Blueprint $t) {
            if (! Schema::hasColumn('banners', 'cta')) $t->string('cta', 60)->nullable()->after('subtitle');
            if (! Schema::hasColumn('banners', 'image_alt')) $t->string('image_alt', 160)->nullable()->after('image_path');
        });

        Schema::table('wholesale_inquiries', function (Blueprint $t) {
            if (! Schema::hasColumn('wholesale_inquiries', 'note')) $t->text('note')->nullable()->after('message');
        });

        foreach (['contact_messages', 'swatch_requests'] as $table) {
            Schema::table($table, function (Blueprint $t) use ($table) {
                if (! Schema::hasColumn($table, 'reply')) $t->text('reply')->nullable()->after('status');
                if (! Schema::hasColumn($table, 'replied_at')) $t->timestamp('replied_at')->nullable()->after('reply');
            });
        }
    }

    public function down(): void
    {
        foreach (['banners' => ['cta', 'image_alt'], 'wholesale_inquiries' => ['note'], 'contact_messages' => ['reply', 'replied_at'], 'swatch_requests' => ['reply', 'replied_at']] as $table => $cols) {
            foreach ($cols as $c) {
                if (Schema::hasColumn($table, $c)) Schema::table($table, fn (Blueprint $t) => $t->dropColumn($c));
            }
        }
    }
};