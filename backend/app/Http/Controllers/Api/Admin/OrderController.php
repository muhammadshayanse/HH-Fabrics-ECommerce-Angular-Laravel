<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\AdminOrderResource;
use App\Models\Order;
use App\Services\AdminOrderService;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(private AdminOrderService $svc) {}

    private function need(Request $r, string ...$perms): void
    {
        abort_unless($r->user()->hasAnyPermission($perms), 403, 'You do not have permission for this action.');
    }

    private function load(string $no): Order
    {
        return Order::with(['items', 'payments.proofs', 'shipments', 'histories'])->where('order_number', $no)->firstOrFail();
    }

    public function index(Request $r)
    {
        $this->need($r, 'orders.view');
        $q = Order::with('shipments');

        $s = trim((string) $r->query('search', ''));
        if ($s !== '') {
            $digits = preg_replace('/\D/', '', $s);
            $q->where(function ($w) use ($s, $digits) {
                $w->where('order_number', 'like', "%{$s}%")->orWhere('customer_name', 'like', "%{$s}%");
                if ($digits !== '') $w->orWhere('customer_phone', 'like', "%{$digits}%");
            });
        }
        if ($st = $r->query('status')) $q->where('order_status', $st);
        $pay = $r->query('payment');
        if ($pay === 'cod') $q->where('payment_method', 'cod');
        if ($pay && $pay !== 'cod') $q->where('payment_status', $pay);

        $page = $q->orderByDesc('id')->paginate(20)->withQueryString();

        return [
            'orders' => $page->getCollection()->map(fn ($o) => AdminOrderResource::summary($o))->values(),
            'counts' => Order::selectRaw('order_status, COUNT(*) as c')->groupBy('order_status')->pluck('c', 'order_status'),
            'page' => $page->currentPage(), 'lastPage' => $page->lastPage(), 'total' => $page->total(),
        ];
    }

    public function show(Request $r, string $no)
    {
        $this->need($r, 'orders.view');
        return AdminOrderResource::detail($this->load($no));
    }

    public function status(Request $r, string $no)
    {
        $this->need($r, 'orders.manage', 'shipments.manage');
        $d = $r->validate(['status' => 'required|in:confirmed,packed,shipped,delivered', 'note' => 'nullable|string|max:255']);
        $this->need($r, in_array($d['status'], ['shipped', 'delivered'], true) ? 'shipments.manage' : 'orders.manage');

        $o = Order::where('order_number', $no)->firstOrFail();
        $this->svc->transition($o, $d['status'], $r->user(), $d['note'] ?? null);
        return AdminOrderResource::detail($this->load($no));
    }

    public function cancel(Request $r, string $no)
    {
        $this->need($r, 'orders.manage');
        $d = $r->validate(['reason' => 'nullable|string|max:255']);
        $o = Order::where('order_number', $no)->firstOrFail();
        $this->svc->cancel($o, $d['reason'] ?? 'Cancelled by staff', $r->user());
        return AdminOrderResource::detail($this->load($no));
    }

    public function shipment(Request $r, string $no)
    {
        $this->need($r, 'shipments.manage');
        $d = $r->validate([
            'courier' => 'required|string|max:80',
            'trackingNumber' => 'required|string|max:80',
            'trackingUrl' => 'nullable|url|max:255',
            'shippingCost' => 'nullable|integer|min:0',
        ]);
        $o = Order::where('order_number', $no)->firstOrFail();
        $this->svc->saveShipment($o, $r->user(), $d);
        return AdminOrderResource::detail($this->load($no));
    }
}