<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'deliveredAt' => $this->delivered_at?->toIso8601String(),
            'returnRequest' => $this->whenLoaded('returnRequests', fn () => ReturnRequestResource::summary($this->returnRequests)),
            'orderNo' => $this->order_number,
            'userId' => $this->user_id,
            'createdAt' => ($this->placed_at ?? $this->created_at)?->toIso8601String(),
            'status' => $this->frontendStatus(),
            'rawStatus' => $this->order_status,
            'eta' => $this->etaRange(),
            'shipment' => $this->whenLoaded('shipments', function () {
                $s = $this->shipments->sortByDesc('id')->first();
                return $s ? ['courier' => $s->courier, 'trackingNumber' => $s->tracking_number, 'trackingUrl' => $s->tracking_url] : null;
            }),
            'paymentStatus' => $this->payment_status,
            'customerName' => $this->customer_name,
            'phone' => $this->customer_phone,
            'email' => $this->customer_email,
            'city' => $this->city,
            'address' => $this->address_line,
            'postalCode' => $this->postal_code,
            'notes' => $this->customer_notes,
            'payment' => $this->payment_method,
            'delivery' => $this->delivery_method,
            'lines' => $this->items->map(fn ($i) => [
                'variantId' => $i->variant_id,
                'productSlug' => $i->product_slug,
                'name' => $i->product_name,
                'color' => $i->color_name,
                'image' => $i->image_path
                    ? (str_starts_with($i->image_path, 'http') ? $i->image_path : asset('storage/' . ltrim($i->image_path, '/')))
                    : '',
                'price' => $i->unit_price,
                'qty' => $i->quantity,
                'length' => $i->length,
            ])->values(),
            'subtotal' => $this->subtotal,
            'deliveryFee' => $this->delivery_fee,
            'discount' => $this->discount_total,
            'total' => $this->total,
        ];
    }
}