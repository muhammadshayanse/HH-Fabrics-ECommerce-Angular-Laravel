<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\QuoteService;
use Illuminate\Http\Request;

class CheckoutQuoteController extends Controller
{
    public function __construct(private QuoteService $quotes) {}

    public function __invoke(Request $r)
    {
        $d = $r->validate([
            'delivery' => 'required|in:standard,express',
            'couponCode' => 'nullable|string|max:40',
            'lines' => 'required|array|min:1|max:30',
            'lines.*.variantId' => 'required|integer|exists:product_variants,id',
            'lines.*.length' => 'required|in:suit,double',
            'lines.*.qty' => 'required|integer|min:1|max:50',
        ]);

        return $this->quotes->quote($d['lines'], $d['delivery'], $d['couponCode'] ?? null, $r->user('sanctum'));
    }
}