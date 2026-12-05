<?php

namespace App\Services;

use App\Models\Coupon;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CouponService
{
    /**
     * Coupon check karo aur discount (Rs.) nikalo. Galat ho to 422.
     * $lock = true: order place karte waqt coupon row lock hoti hai taake limit cross na ho.
     * @return array{0: Coupon, 1: int}
     */
    public function quote(string $code, int $subtotal, ?User $user, bool $lock = false): array
    {
        $q = Coupon::where('code', strtoupper(trim($code)));
        if ($lock) $q->lockForUpdate();
        $c = $q->first();

        if (! $c || ! $c->is_active) $this->fail('This coupon code is not valid.');
        if ($c->starts_at && $c->starts_at->isFuture()) $this->fail('This coupon is not active yet.');
        if ($c->expires_at && $c->expires_at->isPast()) $this->fail('This coupon has expired.');
        if ($subtotal < (int) $c->min_subtotal) {
            $this->fail('This coupon needs an order of at least Rs. ' . number_format($c->min_subtotal) . '.');
        }

        if ((int) $c->usage_limit > 0 && DB::table('coupon_usages')->where('coupon_id', $c->id)->count() >= $c->usage_limit) {
            $this->fail('This coupon has been fully used.');
        }
        if ((int) $c->per_user_limit > 0) {
            if (! $user) $this->fail('Please sign in to use this coupon.');
            $mine = DB::table('coupon_usages')->where('coupon_id', $c->id)->where('user_id', $user->id)->count();
            if ($mine >= $c->per_user_limit) $this->fail('You have already used this coupon.');
        }

        $discount = $c->type === 'percent' ? intdiv($subtotal * (int) $c->value, 100) : (int) $c->value;
        if ($c->type === 'percent' && (int) $c->max_discount > 0) $discount = min($discount, (int) $c->max_discount);
        $discount = max(0, min($discount, $subtotal));

        return [$c, $discount];
    }

    private function fail(string $message): never
    {
        abort(422, $message);
    }
}