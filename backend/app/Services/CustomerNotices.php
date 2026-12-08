<?php

namespace App\Services;

use App\Models\Order;
use App\Models\ReturnRequest;
use App\Models\User;
use App\Notifications\CustomerNotice;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/** Order aur return ke status par customer ko in-app notification. Observers bulate hain. */
class CustomerNotices
{
    private const ORDER = [
        'confirmed' => ['Order confirmed', 'is confirmed. We are preparing it for you.'],
        'packed' => ['Order packed', 'is checked and packed.'],
        'shipped' => ['Order shipped', 'has been handed to the courier.'],
        'out_for_delivery' => ['Out for delivery', 'is out for delivery. Please keep your phone nearby.'],
        'delivered' => ['Order delivered', 'was delivered. We hope you enjoy the fabric.'],
        'cancelled' => ['Order cancelled', 'was cancelled.'],
    ];

    private static function defer(callable $fn): void
    {
        DB::afterCommit(function () use ($fn) {
            try {
                $fn();
            } catch (\Throwable $e) {
                Log::warning('Customer notification skipped: ' . $e->getMessage());
            }
        });
    }

    public static function orderStatus(Order $order): void
    {
        $to = (string) $order->order_status;
        if (! isset(self::ORDER[$to]) || ! $order->user_id) return;
        $id = $order->id;

        self::defer(function () use ($id, $to) {
            $o = Order::find($id);
            $u = $o && $o->user_id ? User::find($o->user_id) : null;
            if (! $o || ! $u) return;

            [$title, $text] = self::ORDER[$to];
            $body = "Order {$o->order_number} {$text}";
            if ($to === 'shipped') {
                $t = DB::table('shipments')->where('order_id', $o->id)->latest('id')->value('tracking_number');
                if ($t) $body .= " Tracking: {$t}.";
            }
            if ($to === 'cancelled' && $o->cancel_reason) $body .= " Reason: {$o->cancel_reason}.";

            $u->notify(new CustomerNotice(['type' => 'order.' . $to, 'title' => $title, 'body' => $body, 'orderNo' => $o->order_number]));
        });
    }

    public static function returnDecided(ReturnRequest $req): void
    {
        $status = (string) $req->status;
        if (! in_array($status, ['approved', 'rejected', 'completed'], true)) return;
        $id = $req->id;

        self::defer(function () use ($id, $status) {
            $r = ReturnRequest::find($id);
            $o = $r ? Order::find($r->order_id) : null;
            $uid = $o && $o->user_id ? $o->user_id : ($r->user_id ?? null);
            $u = $uid ? User::find($uid) : null;
            if (! $r || ! $o || ! $u) return;

            $type = (string) $r->type;
            $label = ucfirst($type);
            $no = $o->order_number;
            $note = $r->getAttribute('admin_note') ?? $r->getAttribute('decision_note');

            if ($status === 'approved') {
                $title = "{$label} request approved";
                $body = "Your {$type} request for order {$no} is approved. We will contact you with the next steps.";
            }
            if ($status === 'rejected') {
                $title = "{$label} request not approved";
                $body = "We could not approve your {$type} request for order {$no}." . ($note ? " Reason: {$note}." : '');
            }
            if ($status === 'completed') {
                $title = "{$label} completed";
                $body = "Your {$type} for order {$no} is completed. Thank you for your patience.";
            }
            $u->notify(new CustomerNotice(['type' => 'return.' . $status, 'title' => $title, 'body' => $body, 'orderNo' => $no]));
        });
    }
}