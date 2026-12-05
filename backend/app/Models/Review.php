<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $fillable = [
        'product_id', 'user_id', 'order_item_id', 'rating', 'title', 'body', 'status',
        'moderated_by', 'moderated_at',
    ];
    protected $casts = ['moderated_at' => 'datetime', 'rating' => 'integer'];

    public function product() { return $this->belongsTo(Product::class); }
    public function user() { return $this->belongsTo(User::class); }
    public function orderItem() { return $this->belongsTo(OrderItem::class); }
}