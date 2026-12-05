<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StockReservation extends Model
{
    protected $fillable = ['variant_id', 'warehouse_id', 'quantity', 'token', 'status', 'order_id', 'expires_at'];
    protected $casts = ['expires_at' => 'datetime'];

    public function variant() { return $this->belongsTo(ProductVariant::class, 'variant_id'); }
}