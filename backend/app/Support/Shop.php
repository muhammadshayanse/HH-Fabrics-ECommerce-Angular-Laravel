<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

/** Admin Settings (settings table) se shop ke qaide. Row na ho to purani config chalti hai. */
class Shop
{
    private static function raw(string $key): ?string
    {
        $v = DB::table('settings')->where('key', $key)->value('value');
        return $v === null ? null : (string) $v;
    }

    public static function int(string $key, int $default): int
    {
        $v = self::raw($key);
        return ($v === null || trim($v) === '' || ! is_numeric($v)) ? $default : (int) $v;
    }

    public static function bool(string $key, bool $default = false): bool
    {
        $v = self::raw($key);
        if ($v === null || trim($v) === '') return $default;
        return filter_var($v, FILTER_VALIDATE_BOOLEAN);
    }

    public static function freeAbove(): int
    {
        return self::int('delivery.free_above', (int) config('shop.free_delivery_above'));
    }

    public static function standardFee(int|float $subtotal): int
    {
        if ($subtotal >= self::freeAbove()) return 0;
        return self::int('delivery.standard_fee', (int) config('shop.fees.standard'));
    }

    public static function expressFee(int|float $subtotal): int
    {
        if (self::bool('delivery.free_applies_to_express', false) && $subtotal >= self::freeAbove()) return 0;
        return self::int('delivery.express_fee', (int) config('shop.fees.express'));
    }

    /** "3-5" ya "3" jaisi setting ko [min, max] din mein badalta hai. Ghalat value par purane defaults. */
    public static function deliveryDays(string $method): array
    {
        $express = $method === 'express';
        $default = $express ? [1, 2] : [3, 5];
        $v = self::raw($express ? 'delivery.express_days' : 'delivery.standard_days');
        if ($v !== null && preg_match('/^\s*(\d{1,2})(?:\s*(?:-|\x{2013}|to)\s*(\d{1,2}))?\s*$/u', $v, $m)) {
            $a = (int) $m[1];
            $b = (isset($m[2]) && $m[2] !== '') ? (int) $m[2] : $a;
            if ($a >= 1 && $b >= $a && $b <= 60) return [$a, $b];
        }
        return $default;
    }
    public static function returnWindow(): int
    {
        return max(1, self::int('returns.window_days', (int) config('shop.return_window_days', 7)));
    }
}