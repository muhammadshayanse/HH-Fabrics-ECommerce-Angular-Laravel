<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function __invoke(Request $r)
    {
        $term = trim((string) $r->query('q', ''));
        if ($term === '') {
            return ProductResource::collection(collect());
        }
        $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $term) . '%';

        $list = Product::query()->active()->withStorefront()
            ->where(fn ($w) => $w
                ->where('name', 'like', $like)
                ->orWhere('description', 'like', $like)
                ->orWhereHas('variants.color', fn ($c) => $c->where('name', 'like', $like))
                ->orWhereHas('variants', fn ($v) => $v->where('sku', 'like', $like)))
            ->orderBy('id')
            ->get();

        return ProductResource::collection($list);
    }
}