<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\ReturnRequest;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

class AfterSalesService
{
    private const DELIVERED = ['delivered', 'completed'];

    public function returnWindowDays(): int
    {
        return (int) config('shop.return_window_days', 7);
    }

    /** Return / exchange: delivered order, 7 din ke andar, uncut fabric, ek waqt mein ek hi open request. */
    public function requestReturn(User $user, string $orderNo, array $d): ReturnRequest
    {
        $window = $this->returnWindowDays();

        return DB::transaction(function () use ($user, $orderNo, $d, $window) {
            $order = Order::with('items')
                ->where('order_number', $orderNo)->where('user_id', $user->id)
                ->lockForUpdate()->firstOrFail();

            if (! in_array($order->order_status, self::DELIVERED, true)) {
                abort(422, 'You can send a return or exchange request after the order is delivered.');
            }
            if (! $order->delivered_at) {
                abort(422, 'The delivery date for this order is missing. Please contact us.');
            }
            if ($order->delivered_at->lt(now()->subDays($window))) {
                abort(422, "The {$window}-day return window for this order has ended.");
            }
            if ($order->returnRequests()->whereIn('status', ['pending', 'approved', 'completed'])->exists()) {
                abort(409, 'A return or exchange request for this order already exists.');
            }

            $valid = $order->items->pluck('id')->all();
            $ids = array_values(array_unique(array_map('intval', $d['items'] ?? [])));
            if ($ids === []) $ids = $valid;
            if (array_diff($ids, $valid)) {
                abort(422, 'One of the selected items is not part of this order.');
            }

            $req = ReturnRequest::create([
                'order_id' => $order->id, 'user_id' => $user->id,
                'type' => $d['type'], 'reason' => $d['reason'], 'details' => $d['details'] ?? null,
                'status' => 'pending',
            ]);
            foreach ($order->items->whereIn('id', $ids) as $item) {
                $req->items()->create(['order_item_id' => $item->id, 'quantity' => $item->quantity]);
            }

            return $req->load('items');
        });
    }

    /** Review: sirf verified purchase (delivered order mein wahi fabric), admin approval se pehle public nahi. */
    public function submitReview(User $user, array $d): Review
    {
        return DB::transaction(function () use ($user, $d) {
            $order = Order::with('items')
                ->where('order_number', $d['orderNo'])->where('user_id', $user->id)->firstOrFail();

            if (! in_array($order->order_status, self::DELIVERED, true)) {
                abort(422, 'You can review a fabric once your order is delivered.');
            }
            $item = $order->items->firstWhere('product_slug', $d['productSlug']);
            if (! $item) {
                abort(422, 'That fabric is not part of this order.');
            }
            $product = Product::where('slug', $d['productSlug'])->first();
            if (! $product) {
                abort(422, 'This fabric is no longer listed.');
            }
            if (Review::where('user_id', $user->id)->where('product_id', $product->id)->exists()) {
                abort(409, 'You have already reviewed this fabric.');
            }

            try {
                return Review::create([
                    'product_id' => $product->id, 'user_id' => $user->id, 'order_item_id' => $item->id,
                    'rating' => $d['rating'], 'title' => $d['title'] ?? null, 'body' => $d['text'],
                    'status' => 'pending',
                ]);
            } catch (UniqueConstraintViolationException) {
                abort(409, 'You have already reviewed this fabric.');
            }
        });
    }
}