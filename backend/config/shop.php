<?php

return [
    'free_delivery_above' => (int) env('SHOP_FREE_DELIVERY_ABOVE', 6000),
    'fees' => [
        'standard' => (int) env('SHOP_FEE_STANDARD', 250),
        'express' => (int) env('SHOP_FEE_EXPRESS', 450),
    ],
];