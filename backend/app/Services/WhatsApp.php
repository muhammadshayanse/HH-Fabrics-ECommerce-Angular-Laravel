<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

/** WhatsApp ka darwaza. Provider (Business API) chunne par yahin se asli bhejna judega. Abhi sirf log. */
class WhatsApp
{
    public static function send(?string $phone, string $text): void
    {
        if (! $phone || ! config('hh.whatsapp_enabled')) return;
        Log::info('[whatsapp: log only] to=' . $phone . ' text=' . $text);
    }
}