<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_number', 'user_id', 'customer_name', 'customer_phone', 'customer_email', 'city', 'address_line',
        'postal_code', 'customer_notes', 'subtotal', 'delivery_fee', 'discount_total', 'total', 'coupon_id',
        'coupon_code', 'delivery_method', 'payment_method', 'order_status', 'payment_status', 'placed_at',
        'cancelled_at', 'cancel_reason', 'delivered_at',
    ];
    protected $casts = ['placed_at' => 'datetime', 'cancelled_at' => 'datetime', 'delivered_at' => 'datetime'];

    public function user() { return $this->belongsTo(User::class); }
    public function items() { return $this->hasMany(OrderItem::class); }
    public function payments() { return $this->hasMany(Payment::class); }
    public function shipments() { return $this->hasMany(Shipment::class); }
    public function histories() { return $this->hasMany(OrderStatusHistory::class); }
    public function returnRequests() { return $this->hasMany(ReturnRequest::class); }

    /** Frontend ke 4 steps: placed, confirmed, shipped, delivered (ya cancelled). */
    public function frontendStatus(): string
    {
        return match ($this->order_status) {
            'confirmed', 'processing', 'packed' => 'confirmed',
            'shipped', 'out_for_delivery' => 'shipped',
            'delivered', 'completed', 'returned' => 'delivered',
            'cancelled' => 'cancelled',
            default => 'placed',
        };
    }
}