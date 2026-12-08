<?php

namespace App\Services;

use App\Models\Order;
use App\Models\User;
use App\Support\Audit;
use App\Support\Phone;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Guest orders (user_id khali) ko customer se jodta hai, lekin SIRF verified email ya verified phone par.
 * Bina verification ke phone par claim khatarnak hai (koi bhi doosre ke number se register karke address dekh sakta hai).
 */
class GuestOrderClaim
{
    /** Jode gaye orders ki ginti. Kabhi exception bahar nahi jati (login/verify kabhi nahi rukta). */
    public static function forUser(User $u): int
    {
        try {
            return self::run($u);
        } catch (\Throwable $e) {
            Log::warning('Guest order claim skipped: ' . $e->getMessage());
            return 0;
        }
    }

    private static function run(User $u): int
    {
        if (! $u->is_active || ! $u->hasRole('customer')) return 0;

        $byEmail = $u->email_verified_at && $u->email;
        $byPhone = $u->getAttribute('phone_verified_at') && $u->phone;   // column abhi nahi: verification aane par chalega
        if (! $byEmail && ! $byPhone) return 0;

        $email = $byEmail ? mb_strtolower((string) $u->email) : null;
        $phone = $byPhone ? Phone::normalize((string) $u->phone) : null;

        return DB::transaction(function () use ($u, $email, $phone) {
            $orders = Order::whereNull('user_id')
                ->where(function ($w) use ($email, $phone) {
                    if ($email) $w->orWhereRaw('LOWER(customer_email) = ?', [$email]);
                    if ($phone) $w->orWhere('customer_phone', $phone);
                })
                ->lockForUpdate()
                ->get(['id', 'order_number']);
            if ($orders->isEmpty()) return 0;

            // Query-builder update: order observers (status emails/notifications) nahi chalte.
            Order::whereIn('id', $orders->pluck('id'))->whereNull('user_id')->update(['user_id' => $u->id]);

            Audit::log($u, 'order.claimed', 'user', $u->id, null, [
                'orders' => $orders->pluck('order_number')->all(),
                'via' => array_values(array_filter([$email ? 'verified email' : null, $phone ? 'verified phone' : null])),
            ]);

            return $orders->count();
        });
    }
}