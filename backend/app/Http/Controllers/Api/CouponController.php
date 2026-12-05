<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\CouponService;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;

class CouponController extends Controller
{
    public function __construct(private CouponService $coupons, private OrderService $orders) {}

    /** Cart page par "Apply": sirf preview. Asli discount order place hote waqt dobara nikalta hai. */
    public function check(Request $r)
    {
        $d = $r->validate([
            'code' => 'required|string|max:40',
            'lines' => 'required|array|min:1|max:30',
            'lines.*.variantId' => 'required|integer|exists:product_variants,id',
            'lines.*.length' => 'required|in:suit,double',
            'lines.*.qty' => 'required|integer|min:1|max:50',
        ]);

        $subtotal = $this->orders->subtotalFor($d['lines']);
        try {
            [$c, $discount] = $this->coupons->quote($d['code'], $subtotal, $r->user('sanctum'));
        } catch (HttpException $e) {
            return ['valid' => false, 'message' => $e->getMessage()];
        }

        return ['valid' => true, 'code' => $c->code, 'discount' => $discount, 'subtotal' => $subtotal, 'message' => 'Coupon applied.'];
    }
}