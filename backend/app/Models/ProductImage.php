<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductImage extends Model
{
    protected $fillable = ['variant_id', 'path', 'alt', 'sort_order'];

    public function variant() { return $this->belongsTo(ProductVariant::class, 'variant_id'); }

    public function getUrlAttribute(): string
    {
        return str_starts_with($this->path, 'http') ? $this->path : asset('storage/' . ltrim($this->path, '/'));
    }
}