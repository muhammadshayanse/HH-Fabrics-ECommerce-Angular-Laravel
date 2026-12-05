<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
    protected $fillable = ['order_id', 'variant_id', 'product_name', 'product_slug', 'sku', 'color_name', 'color_hex', 'length', 'quantity', 'unit_price', 'line_total', 'image_path'];
}
