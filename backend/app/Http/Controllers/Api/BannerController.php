<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use Illuminate\Http\Request;

class BannerController extends Controller
{
    public function index(Request $r)
    {
        $q = Banner::query()->where('is_active', true)
            ->where(fn ($w) => $w->whereNull('starts_at')->orWhere('starts_at', '<=', now()))
            ->where(fn ($w) => $w->whereNull('ends_at')->orWhere('ends_at', '>=', now()));
        if ($r->filled('placement')) $q->where('placement', $r->query('placement'));

        return $q->orderBy('sort_order')->get()->map(fn ($b) => [
            'id' => $b->id,
            'title' => $b->title,
            'subtitle' => $b->subtitle ?? '',
            'image' => $b->image_path
                ? (str_starts_with($b->image_path, 'http') ? $b->image_path : asset('storage/' . ltrim($b->image_path, '/')))
                : '',
            'link' => $b->link_url ?? '',
            'cta' => $b->cta ?? '',
            'imageAlt' => $b->image_alt ?? '',
            'placement' => $b->placement,
        ])->values();
    }
}