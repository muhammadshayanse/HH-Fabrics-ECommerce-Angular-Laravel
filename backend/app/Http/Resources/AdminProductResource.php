<?php

namespace App\Http\Resources;

use App\Models\Product;

class AdminProductResource
{
    public static function relations(): array
    {
        return ['variants' => fn ($v) => $v->with(['color', 'images'])->withSum('stocks as stock_total', 'quantity_suits')->orderBy('id')];
    }

    public static function fresh(int $id): array
    {
        return self::shape(Product::with(self::relations())->findOrFail($id));
    }

    /** Admin form ki shape. stock sirf padhne ke liye (badalna inventory slice mein). */
    public static function shape(Product $p): array
    {
        return [
            'id' => $p->id,
            'slug' => $p->slug,
            'name' => $p->name,
            'categoryId' => $p->category_id,
            'subcategoryId' => $p->subcategory_id,
            'description' => $p->description ?? '',
            'composition' => $p->composition,
            'season' => $p->season,
            'width' => $p->width,
            'price' => (int) $p->price_per_suit,
            'status' => $p->status,
            'variants' => $p->variants->map(fn ($v) => [
                'id' => $v->id,
                'sku' => $v->sku,
                'colorId' => $v->color_id,
                'color' => $v->color?->name,
                'hex' => $v->color?->hex,
                'price' => (int) $v->price,
                'active' => (bool) $v->is_active,
                'stock' => (int) ($v->stock_total ?? 0),
                'images' => $v->images->map(fn ($i) => ['id' => $i->id, 'url' => $i->url, 'alt' => $i->alt])->values(),
            ])->values(),
        ];
    }
}