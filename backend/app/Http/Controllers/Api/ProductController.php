<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    // Filters: category, color, price_min, price_max, in_stock=1, sort=price_asc|price_desc|name
    public function index(Request $r)
    {
        $q = Product::query()->active()->withStorefront();

        if ($r->filled('category')) {
            $q->whereHas('category', fn ($c) => $c->where('slug', $r->query('category')));
        }
        if ($r->filled('color')) {
            $color = str_replace('-', ' ', strtolower((string) $r->query('color')));
            $q->whereHas('variants.color', fn ($c) => $c->whereRaw('LOWER(name) = ?', [$color]));
        }
        if ($r->filled('price_min')) $q->where('price_per_suit', '>=', (int) $r->query('price_min'));
        if ($r->filled('price_max')) $q->where('price_per_suit', '<=', (int) $r->query('price_max'));

        match ($r->query('sort')) {
            'price_asc' => $q->orderBy('price_per_suit'),
            'price_desc' => $q->orderByDesc('price_per_suit'),
            'name' => $q->orderBy('name'),
            default => $q->orderBy('id'),
        };

        $list = $q->get();
        if ($r->boolean('in_stock')) {
            $list = $list->filter(fn ($p) => $p->variants->contains(fn ($v) => $v->available() > 0))->values();
        }

        return ProductResource::collection($list);
    }

    public function show(string $slug)
    {
        $p = Product::query()->active()->withStorefront()->where('slug', $slug)->firstOrFail();
        return new ProductResource($p);
    }
}