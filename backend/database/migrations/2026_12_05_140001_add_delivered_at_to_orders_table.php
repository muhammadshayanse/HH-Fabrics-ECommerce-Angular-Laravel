<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->timestamp('delivered_at')->nullable()->after('cancel_reason');
        });

        // Purane delivered orders: history se date lo, na mile to updated_at.
        DB::statement("UPDATE orders SET delivered_at = COALESCE((SELECT MAX(h.created_at) FROM order_status_histories h WHERE h.order_id = orders.id AND h.to_status = 'delivered'), orders.updated_at) WHERE order_status IN ('delivered','completed','returned') AND delivered_at IS NULL");
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn('delivered_at');
        });
    }
};