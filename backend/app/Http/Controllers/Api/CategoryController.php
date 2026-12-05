<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;

class CategoryController extends Controller
{
    public function index()
    {
        $list = Category::query()
            ->where('is_active', true)
            ->withCount(['products as product_count' => fn ($q) => $q->where('status', 'active')])
            ->orderBy('sort_order')
            ->get();

        return CategoryResource::collection($list);
    }
}