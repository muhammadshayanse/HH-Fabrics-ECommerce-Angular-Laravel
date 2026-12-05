<?php

namespace App\Support;

class Phone
{
    /** +92 300 1234567, 0092..., 92300... sab ko 03001234567 bana deta hai. */
    public static function normalize(string $p): string
    {
        $d = preg_replace('/\D+/', '', $p) ?? '';
        if (str_starts_with($d, '0092')) $d = '0' . substr($d, 4);
        elseif (str_starts_with($d, '92') && strlen($d) === 12) $d = '0' . substr($d, 2);
        return $d;
    }
}