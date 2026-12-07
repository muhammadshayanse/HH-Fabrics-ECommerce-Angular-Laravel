<?php

namespace App\Services;

use App\Models\ProductVariant;
use App\Models\StockReservation;
use App\Models\User;
use App\Models\VariantStock;
use Symfony\Component\HttpKernel\Exception\HttpException;

/** Checkout se pehle totals: sab kuch server ki apni qeemat aur rules se. Order nahi banata, stock nahi chhoota. */
class QuoteService
{
    public function __construct(private OrderService $orders, private CouponService $coupons) {}

    public function quote(array $lines, string $delivery, ?string $couponCode, ?User $user): array
    {
        $merged = [];
        foreach ($lines as $l) {
            $k = $l['variantId'] . '-' . $l['length'];
            $merged[$k] = [
                'variantId' => (int) $l['variantId'],
                'length' => $l['length'],
                'qty' => ($merged[$k]['qty'] ?? 0) + (int) $l['qty'],
            ];
        }
        $want = array_values($merged);
        $ids = collect($want)->pluck('variantId')->unique()->values();

        $variants = ProductVariant::with('product')->whereIn('id', $ids)->get()->keyBy('id');
        $stock = VariantStock::whereIn('variant_id', $ids)->selectRaw('variant_id, SUM(quantity_suits) as q')->groupBy('variant_id')->pluck('q', 'variant_id');
        $reserved = StockReservation::whereIn('variant_id', $ids)->where('status', 'active')->where('expires_at', '>', now())
            ->selectRaw('variant_id, SUM(quantity) as q')->groupBy('variant_id')->pluck('q', 'variant_id');

        $need = [];
        $out = [];
        $subtotal = 0;
        foreach ($want as $l) {
            $v = $variants->get($l['variantId']);
            $mult = $l['length'] === 'double' ? 2 : 1;
            $available = $v && $v->is_active && $v->product && $v->product->status === 'active';
            $unit = $available ? (int) $v->price * $mult : 0;
            $line = $unit * $l['qty'];
            if ($available) {
                $subtotal += $line;
                $need[$v->id] = ($need[$v->id] ?? 0) + $l['qty'] * $mult;
            }
            $out[] = [
                'variantId' => $l['variantId'], 'length' => $l['length'], 'qty' => $l['qty'],
                'unitPrice' => $unit, 'lineTotal' => $line, 'available' => (bool) $available,
            ];
        }

        // Stock ki jaanch (sirf batane ke liye; asli rok order place hote waqt lock ke saath hoti hai)
        foreach ($out as &$o) {
            if (! $o['available']) { $o['inStock'] = false; continue; }
            $left = max(0, (int) ($stock[$o['variantId']] ?? 0) - (int) ($reserved[$o['variantId']] ?? 0));
            $o['inStock'] = ($need[$o['variantId']] ?? 0) <= $left;
        }
        unset($o);

        $fee = $this->orders->deliveryFee($subtotal, $delivery);

        $coupon = ['code' => null, 'valid' => false, 'discount' => 0, 'message' => null];
        $discount = 0;
        if ($couponCode !== null && trim($couponCode) !== '') {
            try {
                [$c, $discount] = $this->coupons->quote($couponCode, $subtotal, $user);
                $coupon = ['code' => $c->code, 'valid' => true, 'discount' => (int) $discount, 'message' => 'Coupon applied.'];
            } catch (HttpException $e) {
                $discount = 0;
                $coupon = ['code' => $couponCode, 'valid' => false, 'discount' => 0, 'message' => $e->getMessage()];
            }
        }

        return [
            'lines' => $out,
            'subtotal' => $subtotal,
            'deliveryFee' => $fee,
            'discount' => (int) $discount,
            'total' => max(0, $subtotal - (int) $discount + $fee),
            'coupon' => $coupon,
            'canCheckout' => $subtotal > 0 && collect($out)->every(fn ($o) => $o['available'] && $o['inStock']),
        ];
    }
}