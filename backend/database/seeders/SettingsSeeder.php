<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        // [key, value, type, group]
        $rows = [
            ['store.name', 'HH Fabrics', 'string', 'store'],
            ['store.tagline', 'Unstitched Suiting', 'string', 'store'],
            ['store.phone', '+92 307 2920092', 'string', 'store'],
            ['store.whatsapp', '923072920092', 'string', 'store'],
            ['store.email', 'hhfabrics.com@gmail.com', 'string', 'store'],
            ['store.address', 'Ghousia Market, Shop No. 4, Chagla Street, Kharadar, Karachi', 'string', 'store'],
            ['store.hours', 'Mon-Sat, 12:00 PM - 9:00 PM', 'string', 'store'],

            ['delivery.free_above', '6000', 'int', 'delivery'],
            ['delivery.standard_fee', '250', 'int', 'delivery'],
            ['delivery.express_fee', '450', 'int', 'delivery'],
            ['delivery.free_applies_to_express', '0', 'bool', 'delivery'],
            ['delivery.standard_days', '3-5', 'string', 'delivery'],
            ['delivery.express_days', '1-2', 'string', 'delivery'],

            ['stock.reservation_minutes', '15', 'int', 'stock'],
            ['stock.low_threshold', '5', 'int', 'stock'],
            ['returns.window_days', '7', 'int', 'returns'],

            ['payments.enabled', '["cod","ibft","easypaisa","jazzcash"]', 'json', 'payments'],
            ['payments.ibft_details', '', 'string', 'payments'],
            ['payments.easypaisa_details', '', 'string', 'payments'],
            ['payments.jazzcash_details', '', 'string', 'payments'],
        ];

        foreach ($rows as [$key, $value, $type, $group]) {
            DB::table('settings')->updateOrInsert(
                ['key' => $key],
                ['value' => $value, 'type' => $type, 'group' => $group, 'created_at' => $now, 'updated_at' => $now]
            );
        }
    }
}