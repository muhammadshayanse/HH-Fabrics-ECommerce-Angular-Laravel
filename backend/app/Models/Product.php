<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'category_id', 'subcategory_id', 'name', 'slug', 'brand', 'description',
        'composition', 'season', 'width', 'price_per_suit', 'status',
    ];
    protected $casts = ['price_per_suit' => 'integer'];

    public function category() { return $this->belongsTo(Category::class); }
    public function subcategory() { return $this->belongsTo(Subcategory::class); }
    public function variants() { return $this->hasMany(ProductVariant::class); }

    public function scopeActive($q) { return $q->where('status', 'active'); }

    /** Storefront ke liye: category, rang, photos aur available stock ek hi baar mein. */
    public function scopeWithStorefront($q)
    {
        return $q->with(['category', 'variants' => function ($v) {
            $v->where('is_active', true)
              ->with(['color', 'images'])
              ->withSum('stocks as stocks_sum_quantity_suits', 'quantity_suits')
              ->withSum(['reservations as reserved_suits' => fn ($r) => $r->where('status', 'active')->where('expires_at', '>', now())], 'quantity')
              ->orderBy('id');
        }]);
    }
}