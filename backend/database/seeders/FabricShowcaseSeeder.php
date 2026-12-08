<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Showcase fabrics (sample data): har category mein products, har rang ki tasveer aur stock.
 * Data: database/seeders/data/fabric-showcase.json. Dobara chalane se duplicate nahi banta.
 * Asli photos admin panel se upload karke badal di jati hain.
 */
class FabricShowcaseSeeder extends Seeder
{
    private const CODES = [
        'Black' => 'BLK', 'Maroon' => 'MRN', 'Navy' => 'NVY', 'Mustard' => 'MST', 'Brown' => 'BRN',
        'Teal' => 'TEL', 'Olive' => 'OLV', 'Taupe' => 'TPE', 'Grey' => 'GRY', 'Cream' => 'CRM',
        'Charcoal' => 'CHR', 'Camel' => 'CML',
    ];

    public function run(): void
    {
        $data = json_decode(file_get_contents(database_path('seeders/data/fabric-showcase.json')), true);
        $now = now();

        $warehouseId = DB::table('warehouses')->where('code', 'KHI-MAIN')->value('id');
        if (! $warehouseId) {
            $this->command?->error('Warehouse KHI-MAIN nahi mila. Pehle: php artisan db:seed --class=CatalogSeeder');
            return;
        }

        foreach ($data['colors'] as $name => $hex) {
            DB::table('colors')->updateOrInsert(['name' => $name], ['hex' => $hex, 'created_at' => $now, 'updated_at' => $now]);
        }

        $count = 0;
        foreach ($data['products'] as $p) {
            $catId = DB::table('categories')->where('slug', $p['category'])->value('id');
            if (! $catId) {
                $this->command?->warn("Category nahi mili: {$p['category']} (product {$p['slug']} chhor diya)");
                continue;
            }
            $subId = ! empty($p['subcategory'])
                ? DB::table('subcategories')->where('slug', $p['subcategory'])->value('id')
                : null;

            DB::table('products')->updateOrInsert(['slug' => $p['slug']], [
                'category_id' => $catId, 'subcategory_id' => $subId,
                'name' => $p['name'], 'brand' => 'HH fabrics', 'description' => $p['description'],
                'composition' => 'To be confirmed', 'season' => $p['season'], 'width' => 'To be confirmed',
                'price_per_suit' => $p['price'], 'status' => 'active', 'created_at' => $now, 'updated_at' => $now,
            ]);
            $productId = DB::table('products')->where('slug', $p['slug'])->value('id');

            foreach ($p['variants'] as [$colorName, $qty]) {
                $colorId = DB::table('colors')->where('name', $colorName)->value('id');
                $sku = $p['prefix'] . '-' . (self::CODES[$colorName] ?? strtoupper(substr($colorName, 0, 3))) . '-45';

                DB::table('product_variants')->updateOrInsert(['sku' => $sku], [
                    'product_id' => $productId, 'color_id' => $colorId, 'price' => $p['price'],
                    'is_active' => true, 'created_at' => $now, 'updated_at' => $now,
                ]);
                $variantId = DB::table('product_variants')->where('sku', $sku)->value('id');

                $has = DB::table('variant_stocks')->where('variant_id', $variantId)->where('warehouse_id', $warehouseId)->exists();
                if (! $has) {
                    DB::table('variant_stocks')->insert([
                        'variant_id' => $variantId, 'warehouse_id' => $warehouseId,
                        'quantity_suits' => $qty, 'low_stock_threshold' => 5,
                        'created_at' => $now, 'updated_at' => $now,
                    ]);
                    DB::table('stock_movements')->insert([
                        'variant_id' => $variantId, 'warehouse_id' => $warehouseId,
                        'type' => 'receipt', 'quantity_change' => $qty, 'quantity_after' => $qty,
                        'reason' => 'Opening stock (showcase seed)', 'created_at' => $now, 'updated_at' => $now,
                    ]);
                }

                $images = [['products/' . $p['slug'] . '-' . strtolower($colorName) . '.jpg', $p['name'] . ' in ' . $colorName, 0]];
                if (! empty($p['scene'])) {
                    $images[] = ['products/scene-' . $p['scene'] . '.jpg', $p['name'] . ' fabric rolls', 1];
                }
                foreach ($images as [$path, $alt, $sort]) {
                    DB::table('product_images')->updateOrInsert(
                        ['variant_id' => $variantId, 'sort_order' => $sort],
                        ['path' => $path, 'alt' => $alt, 'created_at' => $now, 'updated_at' => $now]
                    );
                }
            }
            $count++;
        }

        $this->command?->info("Showcase products ready: {$count}");
    }
}