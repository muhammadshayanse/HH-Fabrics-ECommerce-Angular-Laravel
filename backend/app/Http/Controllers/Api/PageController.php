<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Page;

class PageController extends Controller
{
    public function show(string $slug)
    {
        $p = Page::query()->where('slug', $slug)->where('is_published', true)->firstOrFail();
        return [
            'slug' => $p->slug,
            'title' => $p->title,
            'body' => $p->body ?? '',
            'metaTitle' => $p->meta_title,
            'metaDescription' => $p->meta_description,
        ];
    }
}