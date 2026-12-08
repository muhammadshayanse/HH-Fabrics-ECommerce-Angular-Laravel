<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\User;
use App\Services\OrderService;
use App\Support\Phone;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(private OrderService $orders) {}

    // Guest ya login, dono chalte hain. Token ho to order us user se jur jata hai.
    public function store(Request $r)
    {
        $r->merge(['phone' => Phone::normalize((string) $r->input('phone'))]);
        $d = $r->validate([
            'fullName' => 'required|string|min:3|max:120',
            'phone' => ['required', 'regex:/^03\d{9}$/'],
            'email' => 'nullable|email|max:160',
            'city' => 'required|string|max:80',
            'address' => 'required|string|min:10|max:255',
            'postalCode' => 'nullable|string|max:12',
            'notes' => 'nullable|string|max:1000',
            'payment' => 'required|in:cod,ibft,easypaisa,jazzcash',
            'delivery' => 'required|in:standard,express',
            'couponCode' => 'nullable|string|max:40',
            'lines' => 'required|array|min:1|max:30',
            'lines.*.variantId' => 'required|integer|exists:product_variants,id',
            'lines.*.length' => 'required|in:suit,double',
            'lines.*.qty' => 'required|integer|min:1|max:50',
        ]);

        $this->refuseBlocked($d['phone'], $d['email'] ?? null);

        $order = $this->orders->place($d, $r->user('sanctum'));
        return (new OrderResource($order))->response()->setStatusCode(201);
    }

    /** Block kiye gaye customer ka guest order bhi nahi: phone ya email match ho to roko. */
    private function refuseBlocked(string $phone, ?string $email): void
    {
        $email = $email ? mb_strtolower(trim($email)) : null;
        $blocked = User::role('customer')->where('is_active', false)->get(['phone', 'email']);
        foreach ($blocked as $b) {
            $samePhone = $b->phone && Phone::normalize((string) $b->phone) === $phone;
            $sameEmail = $email && $b->email && mb_strtolower($b->email) === $email;
            if ($samePhone || $sameEmail) abort(403, 'We are unable to take this order. Please contact us.');
        }
    }

    public function index(Request $r)
    {
        $list = Order::with(['items', 'returnRequests', 'shipments'])->where('user_id', $r->user()->id)->orderByDesc('id')->get();
        return OrderResource::collection($list);
    }

    public function show(Request $r, string $no)
    {
        $o = Order::with(['items', 'returnRequests', 'shipments'])->where('order_number', $no)->where('user_id', $r->user()->id)->firstOrFail();
        return new OrderResource($o);
    }

    public function cancel(Request $r, string $no)
    {
        $o = Order::where('order_number', $no)->where('user_id', $r->user()->id)->firstOrFail();
        $reason = $r->validate(['reason' => 'nullable|string|max:255'])['reason'] ?? 'Cancelled by customer';
        return new OrderResource($this->orders->cancel($o, $reason, $r->user()));
    }
}