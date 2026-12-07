<?php

return [
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:4200'),
    // WhatsApp provider chunne tak false rakhein. True par bhi abhi sirf log mein likhta hai.
    'whatsapp_enabled' => (bool) env('WHATSAPP_ENABLED', false),
];