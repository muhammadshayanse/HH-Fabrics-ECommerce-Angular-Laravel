<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Support\Phone;
use Illuminate\Http\Request;

class TrackingController extends Controller
{
    // Order number + phone dono lazmi, aur sirf limited info wapas jati hai.
    public function __invoke(Request $r)
    {
        $d = $r->validate(['order_no' => 'required|string|max:30', 'phone' => 'required|string|max:20']);
        $o = Order::with(['items', 'shipments'])
            ->where('order_number', strtoupper(trim($d['order_no'])))
            ->where('customer_phone', Phone::normalize($d['phone']))
            ->first();

        if (! $o) {
            return response()->json(['message' => 'We could not find an order with these details.'], 404);
        }
        $s = $o->shipments->sortByDesc('id')->first();

        return [
            'orderNo' => $o->order_number,
            'status' => $o->frontendStatus(),
            'createdAt' => ($o->placed_at ?? $o->created_at)?->toIso8601String(),
            'city' => $o->city,
            'total' => $o->total,
            'items' => $o->items->map(fn ($i) => ['name' => $i->product_name, 'color' => $i->color_name, 'qty' => $i->quantity, 'length' => $i->length])->values(),
            'shipment' => $s ? ['courier' => $s->courier, 'trackingNumber' => $s->tracking_number, 'trackingUrl' => $s->tracking_url, 'status' => $s->status] : null,
        ];
    }
}