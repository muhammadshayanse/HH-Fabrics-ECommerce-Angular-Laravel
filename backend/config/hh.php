<?php

return [
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:4200'),
    // WhatsApp provider chunne tak false rakhein. True par bhi abhi sirf log mein likhta hai.
    'whatsapp_enabled' => (bool) env('WHATSAPP_ENABLED', false),
    'customer_token_days' => (int) env('CUSTOMER_TOKEN_DAYS', 30),
    'admin_token_hours' => (int) env('ADMIN_TOKEN_HOURS', 12),
    // Email verification link kitni der chalti hai (minutes). Default 24 ghante.
    'verify_email_minutes' => (int) env('VERIFY_EMAIL_MINUTES', 1440),
];