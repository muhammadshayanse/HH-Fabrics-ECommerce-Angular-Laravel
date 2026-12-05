<?php

namespace App\Services;

use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\StockReservation;
use App\Models\User;
use App\Models\VariantStock;
use Illuminate\Support\Facades\DB;

class OrderService
{
    public function __construct(private CouponService $coupons) {}

    public function deliveryFee(int $subtotal, string $method): int
    {
        if ($subtotal <= 0) return 0;
        if ($method === 'express') return config('shop.fees.express');
        return $subtotal >= config('shop.free_delivery_above') ? 0 : config('shop.fees.standard');
    }

    /** Cart lines ka subtotal, server ki apni qeemat se (client ki nahi). */
    public function subtotalFor(array $lines): int
    {
        $ids = collect($lines)->pluck('variantId')->unique()->values();
        $variants = ProductVariant::whereIn('id', $ids)->get()->keyBy('id');
        $sum = 0;
        foreach ($lines as $l) {
            $v = $variants->get((int) $l['variantId']);
            if (! $v) continue;
            $sum += (int) $v->price * ($l['length'] === 'double' ? 2 : 1) * (int) $l['qty'];
        }
        return $sum;
    }

    /** $d = validated checkout data (fullName, phone, city, address, payment, delivery, lines, couponCode...). */
    public function place(array $d, ?User $user): Order
    {
        // Same variant + length wali lines ek kar do
        $merged = [];
        foreach ($d['lines'] as $l) {
            $k = $l['variantId'] . '-' . $l['length'];
            $merged[$k] = [
                'variantId' => (int) $l['variantId'],
                'length' => $l['length'],
                'qty' => ($merged[$k]['qty'] ?? 0) + (int) $l['qty'],
            ];
        }
        $want = array_values($merged);

        return DB::transaction(function () use ($want, $d, $user) {
            $ids = collect($want)->pluck('variantId')->unique()->sort()->values();

            $variants = ProductVariant::with(['product', 'color', 'images'])->whereIn('id', $ids)->get()->keyBy('id');
            // Stock rows ko ek hi tarteeb mein lock karte hain (deadlock se bachne ke liye)
            $stocks = VariantStock::whereIn('variant_id', $ids)->orderBy('variant_id')->orderBy('id')->lockForUpdate()->get()->groupBy('variant_id');
            $reserved = StockReservation::whereIn('variant_id', $ids)->where('status', 'active')->where('expires_at', '>', now())
                ->selectRaw('variant_id, SUM(quantity) as q')->groupBy('variant_id')->pluck('q', 'variant_id');

            $subtotal = 0;
            $need = [];
            $items = [];
            foreach ($want as $l) {
                $v = $variants->get($l['variantId']);
                if (! $v || ! $v->is_active || ! $v->product || $v->product->status !== 'active') {
                    abort(422, 'One of the items in your cart is no longer available.');
                }
                $mult = $l['length'] === 'double' ? 2 : 1;
                $unit = $v->price * $mult;
                $line = $unit * $l['qty'];
                $subtotal += $line;
                $need[$v->id] = ($need[$v->id] ?? 0) + $l['qty'] * $mult;
                $items[] = [
                    'variant_id' => $v->id, 'product_name' => $v->product->name, 'product_slug' => $v->product->slug,
                    'sku' => $v->sku, 'color_name' => $v->color->name, 'color_hex' => $v->color->hex,
                    'length' => $l['length'], 'quantity' => $l['qty'], 'unit_price' => $unit, 'line_total' => $line,
                    'image_path' => $v->images->first()?->path,
                ];
            }

            foreach ($need as $vid => $suits) {
                $avail = (int) $stocks->get($vid, collect())->sum('quantity_suits') - (int) ($reserved[$vid] ?? 0);
                if ($suits > max(0, $avail)) {
                    $v = $variants[$vid];
                    abort(409, 'Only ' . max(0, $avail) . ' suit(s) of ' . $v->product->name . ' in ' . $v->color->name . ' are left.');
                }
            }

            // Delivery fee coupon se pehle wale subtotal par (owner se confirm karna hai)
            $fee = $this->deliveryFee($subtotal, $d['delivery']);

            $coupon = null;
            $discount = 0;
            if (! empty($d['couponCode'])) {
                [$coupon, $discount] = $this->coupons->quote($d['couponCode'], $subtotal, $user, lock: true);
            }

            $number = $this->nextNumber();

            $order = Order::create([
                'order_number' => $number, 'user_id' => $user?->id,
                'customer_name' => $d['fullName'], 'customer_phone' => $d['phone'], 'customer_email' => $d['email'] ?? null,
                'city' => $d['city'], 'address_line' => $d['address'], 'postal_code' => $d['postalCode'] ?? null,
                'customer_notes' => $d['notes'] ?? null,
                'subtotal' => $subtotal, 'delivery_fee' => $fee, 'discount_total' => $discount,
                'total' => $subtotal - $discount + $fee,
                'coupon_id' => $coupon?->id, 'coupon_code' => $coupon?->code,
                'delivery_method' => $d['delivery'], 'payment_method' => $d['payment'],
                'order_status' => 'pending', 'payment_status' => 'unpaid', 'placed_at' => now(),
            ]);

            foreach ($items as $i) $order->items()->create($i);

            if ($coupon) {
                DB::table('coupon_usages')->insert([
                    'coupon_id' => $coupon->id, 'order_id' => $order->id, 'user_id' => $user?->id,
                    'discount_amount' => $discount, 'created_at' => now(), 'updated_at' => now(),
                ]);
            }

            $order->payments()->create(['method' => $d['payment'], 'amount' => $order->total, 'status' => 'pending']);
            DB::table('order_status_histories')->insert([
                'order_id' => $order->id, 'from_status' => null, 'to_status' => 'pending', 'kind' => 'order',
                'note' => 'Order placed', 'changed_by' => $user?->id, 'created_at' => now(), 'updated_at' => now(),
            ]);

            // Stock kaato (jis warehouse mein zyada ho wahan se pehle) aur ledger likho
            foreach ($need as $vid => $suits) {
                $left = $suits;
                foreach ($stocks->get($vid, collect())->sortByDesc('quantity_suits') as $row) {
                    if ($left <= 0) break;
                    $take = min($left, (int) $row->quantity_suits);
                    if ($take <= 0) continue;
                    $row->quantity_suits -= $take;
                    $row->save();
                    DB::table('stock_movements')->insert([
                        'variant_id' => $vid, 'warehouse_id' => $row->warehouse_id, 'type' => 'sale',
                        'quantity_change' => -$take, 'quantity_after' => $row->quantity_suits,
                        'reason' => 'Order ' . $number, 'reference_type' => 'order', 'reference_id' => $order->id,
                        'user_id' => $user?->id, 'created_at' => now(), 'updated_at' => now(),
                    ]);
                    $left -= $take;
                }
            }

            return $order->load('items');
        });
    }

    public function cancel(Order $order, ?string $reason, ?User $by): Order
    {
        return DB::transaction(function () use ($order, $reason, $by) {
            $o = Order::whereKey($order->id)->lockForUpdate()->first();
            if (! in_array($o->order_status, ['pending', 'confirmed', 'packed'], true)) {
                abort(422, 'This order can no longer be cancelled.');
            }

            $moves = DB::table('stock_movements')->where('reference_type', 'order')->where('reference_id', $o->id)->where('type', 'sale')->get();
            foreach ($moves as $m) {
                $row = VariantStock::where('variant_id', $m->variant_id)->where('warehouse_id', $m->warehouse_id)->lockForUpdate()->first();
                if (! $row) continue;
                $row->quantity_suits += abs($m->quantity_change);
                $row->save();
                DB::table('stock_movements')->insert([
                    'variant_id' => $m->variant_id, 'warehouse_id' => $m->warehouse_id, 'type' => 'return',
                    'quantity_change' => abs($m->quantity_change), 'quantity_after' => $row->quantity_suits,
                    'reason' => 'Cancelled ' . $o->order_number, 'reference_type' => 'order', 'reference_id' => $o->id,
                    'user_id' => $by?->id, 'created_at' => now(), 'updated_at' => now(),
                ]);
            }

            // Cancel hone par coupon dobara use ke liye free
            DB::table('coupon_usages')->where('order_id', $o->id)->delete();

            $from = $o->order_status;
            $o->update(['order_status' => 'cancelled', 'cancelled_at' => now(), 'cancel_reason' => $reason]);
            DB::table('order_status_histories')->insert([
                'order_id' => $o->id, 'from_status' => $from, 'to_status' => 'cancelled', 'kind' => 'order',
                'note' => $reason, 'changed_by' => $by?->id, 'created_at' => now(), 'updated_at' => now(),
            ]);

            return $o->load('items');
        });
    }

    /** HH-2026-0001: row-lock ke saath, taake do orders ko ek number na mile. */
    private function nextNumber(): string
    {
        $year = (int) now()->format('Y');
        DB::table('order_sequences')->insertOrIgnore(['year' => $year, 'last_number' => 0]);
        $seq = DB::table('order_sequences')->where('year', $year)->lockForUpdate()->first();
        $n = $seq->last_number + 1;
        DB::table('order_sequences')->where('year', $year)->update(['last_number' => $n]);
        return sprintf('HH-%d-%04d', $year, $n);
    }
}