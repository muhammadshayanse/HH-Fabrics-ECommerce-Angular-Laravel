<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\AdminOrderResource;
use App\Models\Order;
use Illuminate\Http\Request;

class ShipmentController extends Controller
{
    // Tab -> order_status: ready = packed, transit = shipped, delivered = delivered
    public function index(Request $r)
    {
        abort_unless($r->user()->hasAnyPermission(['shipments.manage', 'orders.view']), 403, 'You do not have permission for this action.');
        $d = $r->validate(['tab' => 'nullable|in:ready,transit,delivered']);
        $tab = $d['tab'] ?? 'ready';
        $map = ['ready' => ['packed'], 'transit' => ['shipped', 'out_for_delivery'], 'delivered' => ['delivered']];

        $page = Order::with('shipments')->whereIn('order_status', $map[$tab])->orderByDesc('id')->paginate(20)->withQueryString();

        return [
            'tab' => $tab,
            'orders' => $page->getCollection()->map(fn ($o) => AdminOrderResource::summary($o))->values(),
            'page' => $page->currentPage(), 'lastPage' => $page->lastPage(),
        ];
    }
}