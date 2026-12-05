<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        DB::table('warehouses')->updateOrInsert(
            ['code' => 'KHI-MAIN'],
            ['name' => 'Karachi Main', 'city' => 'Karachi',
             'address' => 'Ghousia Market, Shop No. 4, Chagla Street, Kharadar, Karachi',
             'is_active' => true, 'created_at' => $now, 'updated_at' => $now]
        );
        $warehouseId = DB::table('warehouses')->where('code', 'KHI-MAIN')->value('id');

        foreach ([['Wash and Wear', 'wash-and-wear', 1], ['Cotton', 'cotton', 2], ['Boski', 'boski', 3], ['Winter', 'winter', 4]] as [$name, $slug, $sort]) {
            DB::table('categories')->updateOrInsert(
                ['slug' => $slug],
                ['name' => $name, 'is_active' => true, 'sort_order' => $sort, 'created_at' => $now, 'updated_at' => $now]
            );
        }
        $cat = fn (string $slug) => DB::table('categories')->where('slug', $slug)->value('id');

        foreach ([['wash-and-wear', 'Latha', 'latha'], ['wash-and-wear', 'Textured', 'textured'], ['winter', 'Karandi', 'karandi']] as [$catSlug, $name, $slug]) {
            DB::table('subcategories')->updateOrInsert(
                ['category_id' => $cat($catSlug), 'slug' => $slug],
                ['name' => $name, 'is_active' => true, 'created_at' => $now, 'updated_at' => $now]
            );
        }
        $sub = fn (string $slug) => DB::table('subcategories')->where('slug', $slug)->value('id');

        $colors = [
            'Black' => '#1C1C1E', 'Maroon' => '#5A2A3A', 'Navy' => '#1F2D4A',
            'Mustard' => '#B9803A', 'Brown' => '#5A3A2E', 'Teal' => '#2B6E8A',
            'Olive' => '#5A5F3A', 'Taupe' => '#9A8F78', 'Grey' => '#6B6D70',
        ];
        foreach ($colors as $name => $hex) {
            DB::table('colors')->updateOrInsert(
                ['name' => $name],
                ['hex' => $hex, 'created_at' => $now, 'updated_at' => $now]
            );
        }

        $products = [
            ['slug' => 'bristol-textured', 'name' => 'Bristol Textured', 'cat' => 'wash-and-wear', 'sub' => 'textured',
             'description' => 'Textured slub weave with a soft hand feel. Wash and wear.',
             'variants' => [['BR-BLK-45', 'Black', 28], ['BR-MRN-45', 'Maroon', 12], ['BR-NVY-45', 'Navy', 22], ['BR-MST-45', 'Mustard', 3]]],
            ['slug' => 'fantasy-latha', 'name' => 'Fantasy Latha', 'cat' => 'wash-and-wear', 'sub' => 'latha',
             'description' => 'Smooth latha finish for everyday wear.',
             'variants' => [['FL-BLK-45', 'Black', 15], ['FL-NVY-45', 'Navy', 9], ['FL-GRY-45', 'Grey', 20]]],
            ['slug' => 'four-season', 'name' => 'Four Season', 'cat' => 'wash-and-wear', 'sub' => null,
             'description' => 'A year-round weave that stays comfortable in every season.',
             'variants' => [['FS-NVY-45', 'Navy', 18], ['FS-OLV-45', 'Olive', 0], ['FS-TPE-45', 'Taupe', 6]]],
        ];

        foreach ($products as $p) {
            DB::table('products')->updateOrInsert(
                ['slug' => $p['slug']],
                ['category_id' => $cat($p['cat']),
                 'subcategory_id' => $p['sub'] ? $sub($p['sub']) : null,
                 'name' => $p['name'], 'brand' => 'HH fabrics', 'description' => $p['description'],
                 'composition' => 'To be confirmed', 'season' => 'All season', 'width' => 'To be confirmed',
                 'price_per_suit' => 4850, 'status' => 'active', 'created_at' => $now, 'updated_at' => $now]
            );
            $productId = DB::table('products')->where('slug', $p['slug'])->value('id');

            foreach ($p['variants'] as [$sku, $colorName, $qty]) {
                $colorId = DB::table('colors')->where('name', $colorName)->value('id');
                DB::table('product_variants')->updateOrInsert(
                    ['sku' => $sku],
                    ['product_id' => $productId, 'color_id' => $colorId, 'price' => 4850,
                     'is_active' => true, 'created_at' => $now, 'updated_at' => $now]
                );
                $variantId = DB::table('product_variants')->where('sku', $sku)->value('id');

                $has = DB::table('variant_stocks')->where('variant_id', $variantId)->where('warehouse_id', $warehouseId)->exists();
                if (!$has) {
                    DB::table('variant_stocks')->insert([
                        'variant_id' => $variantId, 'warehouse_id' => $warehouseId,
                        'quantity_suits' => $qty, 'low_stock_threshold' => 5,
                        'created_at' => $now, 'updated_at' => $now,
                    ]);
                    DB::table('stock_movements')->insert([
                        'variant_id' => $variantId, 'warehouse_id' => $warehouseId,
                        'type' => 'receipt', 'quantity_change' => $qty, 'quantity_after' => $qty,
                        'reason' => 'Opening stock (seed)', 'created_at' => $now, 'updated_at' => $now,
                    ]);
                }
            }
        }
    }
}