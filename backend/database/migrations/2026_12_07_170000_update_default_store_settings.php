<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Sirf purani default values badlo. Agar admin ne khud badli ho to haath nahi lagate.
        DB::table('settings')->where('key', 'store.email')->where('value', 'care@hhfabrics.pk')
            ->update(['value' => 'hhfabrics.com@gmail.com', 'updated_at' => now()]);
        DB::table('settings')->where('key', 'store.hours')->where('value', 'Mon-Sat, 10:00 AM - 8:00 PM')
            ->update(['value' => 'Mon-Sat, 12:00 PM - 9:00 PM', 'updated_at' => now()]);
    }

    public function down(): void
    {
        // Purani values wapas nahi daalte (admin ki tabdeeli mitne ka khatra).
    }
};