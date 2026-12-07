<?php

namespace App\Support;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

class RateLimits
{
    public static function register(): void
    {
        // Ek account par guess rokne ke liye email + IP, aur shared IP (mobile data) ko na rokne ke liye IP ki alag, bari limit.
        RateLimiter::for('login', fn (Request $r) => [
            Limit::perMinute(5)->by('login|' . self::key($r, 'email') . '|' . $r->ip()),
            Limit::perMinute(30)->by('login-ip|' . $r->ip()),
        ]);

        RateLimiter::for('admin-login', fn (Request $r) => [
            Limit::perMinute(5)->by('admin-login|' . self::key($r, 'email') . '|' . $r->ip()),
            Limit::perMinute(20)->by('admin-login-ip|' . $r->ip()),
        ]);

        // Kisi ka inbox spam na ho: har email par 10 minute mein 3 mails.
        RateLimiter::for('forgot', fn (Request $r) => [
            Limit::perMinutes(10, 3)->by('forgot|' . self::key($r, 'email')),
            Limit::perMinute(5)->by('forgot-ip|' . $r->ip()),
        ]);

        // Guest tracking: order number guess karna mushkil banane ke liye.
        RateLimiter::for('tracking', fn (Request $r) => [
            Limit::perMinute(10)->by('track-ip|' . $r->ip()),
            Limit::perMinutes(10, 5)->by('track|' . self::key($r, 'order_no') . '|' . $r->ip()),
        ]);
    }

    private static function key(Request $r, string $field): string
    {
        return md5(mb_strtolower(trim((string) $r->input($field))));
    }
}