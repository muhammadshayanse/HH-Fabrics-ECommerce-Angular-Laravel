<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\PaymentService;
use App\Support\Phone;
use Illuminate\Http\Request;

class PaymentProofController extends Controller
{
    public function __construct(private PaymentService $payments) {}

    /** Guest: order number + phone. Login user: apna order. Dono na hon to 404 (order ka pata nahi chalta). */
    public function store(Request $r, string $no)
    {
        $order = Order::where('order_number', $no)->firstOrFail();
        $user = $r->user('sanctum');
        $phone = $r->filled('phone') ? Phone::normalize((string) $r->input('phone')) : '';
        $owner = ($user && $order->user_id === $user->id)
            || ($phone !== '' && $phone === Phone::normalize((string) $order->customer_phone));
        abort_unless($owner, 404);

        $d = $r->validate([
            'reference' => 'required|string|min:4|max:120',
            'proof' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $p = $this->payments->attachProof($order, trim($d['reference']), $r->file('proof'));

        return response()->json([
            'orderNo' => $order->order_number, 'status' => $p->status,
            'reference' => $p->reference, 'proofs' => $p->proofs->count(),
        ], 201);
    }
}