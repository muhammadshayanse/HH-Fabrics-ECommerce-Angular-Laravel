<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProductVariant extends Model
{
    use SoftDeletes;

    protected $fillable = ['product_id', 'color_id', 'sku', 'price', 'is_active'];
    protected $casts = ['price' => 'integer', 'is_active' => 'boolean'];

    public function product() { return $this->belongsTo(Product::class); }
    public function color() { return $this->belongsTo(Color::class); }
    public function images() { return $this->hasMany(ProductImage::class, 'variant_id')->orderBy('sort_order'); }
    public function stocks() { return $this->hasMany(VariantStock::class, 'variant_id'); }
    public function reservations() { return $this->hasMany(StockReservation::class, 'variant_id'); }

    /** Bechne ke liye available suits (stock minus active reservations). */
    public function available(): int
    {
        return max(0, (int) ($this->stocks_sum_quantity_suits ?? 0) - (int) ($this->reserved_suits ?? 0));
    }
}