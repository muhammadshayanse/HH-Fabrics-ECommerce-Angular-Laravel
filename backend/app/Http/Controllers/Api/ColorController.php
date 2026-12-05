<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Color;
use Illuminate\Support\Str;

class ColorController extends Controller
{
    public function index()
    {
        return Color::query()->orderBy('id')->get()->map(fn ($c) => [
            'id' => $c->id,
            'name' => $c->name,
            'slug' => Str::slug($c->name),
            'hex' => $c->hex,
        ])->values();
    }
}