<?php

namespace App\Http\Resources;

use App\Models\Order;
use App\Models\User;

class AdminOrderResource
{
    private static function latestShipment(Order $o)
    {
        return $o->relationLoaded('shipments') ? $o->shipments->sortByDesc('id')->first() : null;
    }

    /** List ke liye chhota shape. Status/payment backend ke asli values mein (frontend adapter baad mein). */
    public static function summary(Order $o): array
    {
        $s = self::latestShipment($o);
        return [
            'orderNo' => $o->order_number,
            'createdAt' => ($o->placed_at ?? $o->created_at)?->toIso8601String(),
            'customer' => $o->customer_name,
            'phone' => $o->customer_phone,
            'city' => $o->city,
            'method' => $o->payment_method,
            'delivery' => $o->delivery_method,
            'status' => $o->order_status,
            'paymentStatus' => $o->payment_status,
            'total' => (int) $o->total,
            'courier' => $s?->courier,
            'tracking' => $s?->tracking_number,
        ];
    }

    /** Order detail: items, payments (proofs ke saath), shipment, history. */
    public static function detail(Order $o): array
    {
        $s = self::latestShipment($o);
        $names = User::whereIn('id', $o->histories->pluck('changed_by')->filter()->unique())->pluck('name', 'id');

        return self::summary($o) + [
            'email' => $o->customer_email,
            'address' => $o->address_line,
            'postalCode' => $o->postal_code,
            'notes' => $o->customer_notes,
            'subtotal' => (int) $o->subtotal,
            'deliveryFee' => (int) $o->delivery_fee,
            'discount' => (int) $o->discount_total,
            'couponCode' => $o->coupon_code,
            'deliveredAt' => $o->delivered_at?->toIso8601String(),
            'cancelledAt' => $o->cancelled_at?->toIso8601String(),
            'cancelReason' => $o->cancel_reason,
            'refundDue' => $o->order_status === 'cancelled' && $o->payment_method !== 'cod' && $o->payment_status === 'paid',
            'items' => $o->items->map(fn ($i) => [
                'name' => $i->product_name, 'slug' => $i->product_slug, 'sku' => $i->sku,
                'color' => $i->color_name, 'length' => $i->length, 'qty' => (int) $i->quantity,
                'price' => (int) $i->unit_price, 'lineTotal' => (int) $i->line_total,
            ])->values(),
            'payments' => $o->payments->map(fn ($p) => [
                'id' => $p->id, 'method' => $p->method, 'amount' => (int) $p->amount, 'status' => $p->status,
                'reference' => $p->reference, 'notes' => $p->notes,
                'verifiedAt' => $p->verified_at?->toIso8601String(),
                'proofs' => $p->proofs->map(fn ($x) => ['id' => $x->id, 'name' => $x->original_name, 'size' => (int) $x->size_bytes])->values(),
            ])->values(),
            'shipment' => $s ? [
                'courier' => $s->courier, 'trackingNumber' => $s->tracking_number, 'trackingUrl' => $s->tracking_url,
                'status' => $s->status, 'shippingCost' => $s->shipping_cost,
                'shippedAt' => $s->shipped_at?->toIso8601String(), 'deliveredAt' => $s->delivered_at?->toIso8601String(),
            ] : null,
            'histories' => $o->histories->sortBy('id')->map(fn ($h) => [
                'kind' => $h->kind, 'from' => $h->from_status, 'to' => $h->to_status, 'note' => $h->note,
                'by' => $names[$h->changed_by] ?? null, 'at' => $h->created_at?->toIso8601String(),
            ])->values(),
        ];
    }
}