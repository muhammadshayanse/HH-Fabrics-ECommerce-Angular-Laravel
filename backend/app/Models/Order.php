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

    /** Andaza: placed_at + din (Settings se). 'late' = muddat guzar gayi aur order abhi raste mein hai. */
    public function etaRange(): ?array
    {
        if (in_array($this->order_status, ['cancelled', 'delivered', 'completed', 'returned'], true)) return null;
        $start = ($this->placed_at ?? $this->created_at)?->copy()->startOfDay();
        if (! $start) return null;
        [$min, $max] = \App\Support\Shop::deliveryDays((string) $this->delivery_method);
        $from = $start->copy()->addDays($min);
        $to = $start->copy()->addDays($max);
        return ['from' => $from->toDateString(), 'to' => $to->toDateString(), 'late' => now()->startOfDay()->gt($to)];
    }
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