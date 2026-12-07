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

    public static function returnWindow(): int
    {
        return max(1, self::int('returns.window_days', (int) config('shop.return_window_days', 7)));
    }
}