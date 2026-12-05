<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Shipment;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Support\Facades\DB;

class AdminOrderService
{
    public const FLOW = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'];
    private const LEGACY = ['processing' => 'confirmed', 'out_for_delivery' => 'shipped'];
    private const OPEN = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery'];

    public function __construct(private OrderService $orders) {}

    private function position(string $status): int
    {
        $s = self::LEGACY[$status] ?? $status;
        $i = array_search($s, self::FLOW, true);
        return $i === false ? -1 : $i;
    }

    /** Sirf agla step. Frontend ke qaide server par: payment verify, tracking, COD cash. */
    public function transition(Order $order, string $to, User $by, ?string $note): Order
    {
        return DB::transaction(function () use ($order, $to, $by, $note) {
            $o = Order::whereKey($order->id)->lockForUpdate()->firstOrFail();
            $from = $o->order_status;
            $cur = $this->position($from);
            if ($cur < 0 || $cur >= count(self::FLOW) - 1) abort(422, 'This order can no longer be moved forward.');

            $next = self::FLOW[$cur + 1];
            if ($to !== $next) abort(422, 'The next step for this order is ' . $next . '.');

            if ($to !== 'confirmed' && $o->payment_method !== 'cod' && $o->payment_status !== 'paid') {
                abort(422, 'Verify the payment before moving this order forward.');
            }

            $ship = Shipment::where('order_id', $o->id)->latest('id')->lockForUpdate()->first();
            if ($to === 'shipped' && (! $ship || ! $ship->courier || ! $ship->tracking_number)) {
                abort(422, 'Save the courier and tracking number before marking as shipped.');
            }

            $update = ['order_status' => $to];
            if ($to === 'delivered') $update['delivered_at'] = now();
            $o->update($update);
            $this->history($o->id, $from, $to, 'order', $note, $by);

            if ($to === 'shipped') {
                $ship->update(['status' => 'in_transit', 'shipped_at' => now()]);
                $this->event($ship->id, 'in_transit', 'Handed to ' . $ship->courier);
            }

            if ($to === 'delivered') {
                if ($ship) {
                    $ship->update(['status' => 'delivered', 'delivered_at' => now()]);
                    $this->event($ship->id, 'delivered', 'Delivered');
                }
                if ($o->payment_method === 'cod') {
                    $p = Payment::where('order_id', $o->id)->latest('id')->lockForUpdate()->first();
                    if ($p && $p->status === 'pending') {
                        $p->update(['status' => 'collected', 'verified_by' => $by->id, 'verified_at' => now(), 'notes' => 'Cash collected on delivery']);
                        $fromPay = $o->payment_status;
                        $o->update(['payment_status' => 'paid']);
                        $this->history($o->id, $fromPay, 'paid', 'payment', 'Cash collected on delivery', $by);
                    }
                }
            }

            Audit::log($by, 'order.status', 'order', $o->id, ['status' => $from], ['status' => $to, 'note' => $note]);
            return $o->fresh();
        });
    }

    public function saveShipment(Order $order, User $by, array $d): Shipment
    {
        return DB::transaction(function () use ($order, $by, $d) {
            $o = Order::whereKey($order->id)->lockForUpdate()->firstOrFail();
            if (! in_array($o->order_status, self::OPEN, true)) abort(422, 'Tracking cannot be changed for this order.');

            $s = Shipment::where('order_id', $o->id)->latest('id')->lockForUpdate()->first()
                ?? new Shipment(['order_id' => $o->id, 'status' => 'pending']);
            $old = $s->exists ? ['courier' => $s->courier, 'tracking' => $s->tracking_number] : null;

            $s->fill([
                'courier' => $d['courier'],
                'tracking_number' => $d['trackingNumber'],
                'tracking_url' => $d['trackingUrl'] ?? null,
                'shipping_cost' => $d['shippingCost'] ?? $s->shipping_cost,
            ])->save();

            Audit::log($by, 'shipment.saved', 'order', $o->id, $old, ['courier' => $s->courier, 'tracking' => $s->tracking_number]);
            return $s;
        });
    }

    public function cancel(Order $order, string $reason, User $by): Order
    {
        $from = $order->order_status;
        $o = $this->orders->cancel($order, $reason, $by);
        Audit::log($by, 'order.cancel', 'order', $o->id, ['status' => $from], ['status' => 'cancelled', 'reason' => $reason]);
        return $o;
    }

    private function event(int $shipmentId, string $status, string $text): void
    {
        DB::table('shipment_events')->insert([
            'shipment_id' => $shipmentId, 'status' => $status, 'description' => $text,
            'occurred_at' => now(), 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    private function history(int $orderId, ?string $from, string $to, string $kind, ?string $note, User $by): void
    {
        DB::table('order_status_histories')->insert([
            'order_id' => $orderId, 'from_status' => $from, 'to_status' => $to, 'kind' => $kind,
            'note' => $note, 'changed_by' => $by->id, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }
}