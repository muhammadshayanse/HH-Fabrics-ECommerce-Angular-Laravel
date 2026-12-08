<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReturnRequest;
use App\Models\Review;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AfterSalesController extends Controller
{
    private const DELIVERED = ['delivered', 'completed', 'returned'];

    private function need(Request $r, string $perm, string $msg): void
    {
        abort_unless($r->user()->can($perm), 403, $msg);
    }

    // ---------------- returns ----------------
    private function returnShape(ReturnRequest $x): array
    {
        $x->loadMissing('order:id,order_number,customer_name,customer_phone,delivered_at');
        $o = $x->order;
        $days = ($o?->delivered_at && $x->created_at) ? (int) floor((float) $o->delivered_at->diffInDays($x->created_at)) : null;
        $window = (int) \App\Support\Shop::returnWindow();

        return [
            'id' => $x->id, 'orderId' => $o?->order_number, 'customer' => $o?->customer_name, 'phone' => $o?->customer_phone,
            'type' => $x->type, 'reason' => $x->reason, 'customerNote' => $x->details ?? '',
            'deliveredAt' => $o?->delivered_at?->toIso8601String(),
            'requestedAt' => $x->created_at?->toIso8601String(),
            'daysAfter' => $days, 'inWindow' => $days !== null ? $days <= $window : null,
            'status' => $x->status, 'adminNote' => $x->admin_note ?? '',
            'outcome' => $x->resolution, 'decidedAt' => $x->decided_at?->toIso8601String(),
            'restocked' => DB::table('stock_movements')->where('reference_type', 'return')->where('reference_id', $x->id)->exists(),
        ];
    }

    public function returns(Request $r)
    {
        $this->need($r, 'returns.manage', 'You do not have permission to manage returns.');
        $q = ReturnRequest::with('order:id,order_number,customer_name,customer_phone,delivered_at')->latest('id');
        if ($st = $r->query('status')) $q->where('status', $st);
        $page = $q->paginate(50)->withQueryString();

        return [
            'returns' => $page->getCollection()->map(fn ($x) => $this->returnShape($x))->values(),
            'counts' => ReturnRequest::selectRaw('status, COUNT(*) as c')->groupBy('status')->pluck('c', 'status'),
            'page' => $page->currentPage(), 'lastPage' => $page->lastPage(),
        ];
    }

    public function decide(Request $r, $id)
    {
        $this->need($r, 'returns.manage', 'You do not have permission to manage returns.');
        $d = $r->validate(['status' => 'required|in:approved,rejected', 'note' => 'required|string|min:3|max:255']);

        $x = DB::transaction(function () use ($id, $d, $r) {
            $x = ReturnRequest::whereKey($id)->lockForUpdate()->firstOrFail();
            if ($x->status !== 'pending') abort(422, 'This request has already been decided.');
            $x->update([
                'status' => $d['status'], 'admin_note' => trim($d['note']),
                'decided_by' => $r->user()->id, 'decided_at' => now(),
            ]);
            return $x;
        });

        Audit::log($r->user(), 'return.decide', 'return', $x->id, ['status' => 'pending'], ['status' => $d['status'], 'note' => $d['note']]);
        return $this->returnShape($x->fresh());
    }

    public function complete(Request $r, $id)
    {
        $this->need($r, 'returns.manage', 'You do not have permission to manage returns.');
        $d = $r->validate(['outcome' => 'required|in:refunded,exchanged', 'restock' => 'sometimes|boolean']);
        $restock = (bool) ($d['restock'] ?? false);

        $x = DB::transaction(function () use ($id, $d, $restock, $r) {
            $x = ReturnRequest::whereKey($id)->lockForUpdate()->firstOrFail();
            if ($x->status !== 'approved') abort(422, 'Only an approved request can be completed.');
            $x->update(['status' => 'completed', 'resolution' => $d['outcome']]);
            if ($restock) $this->restockItems($x, (int) $r->user()->id);
            return $x;
        });

        Audit::log($r->user(), 'return.complete', 'return', $x->id, ['status' => 'approved'], ['status' => 'completed', 'outcome' => $d['outcome'], 'restock' => $restock]);
        return $this->returnShape($x->fresh());
    }

    /** Wapas aaya kapda dobara bechne layak ho to stock mein jorho (usi warehouse mein jahan se sale hua tha). */
    private function restockItems(ReturnRequest $x, int $userId): void
    {
        $x->loadMissing('items.orderItem');
        $fallback = \App\Models\Warehouse::where('is_active', true)->orderBy('id')->value('id');
        foreach ($x->items as $ri) {
            $oi = $ri->orderItem;
            if (! $oi || ! $oi->variant_id) continue;
            $suits = (int) $ri->quantity * ($oi->length === 'double' ? 2 : 1);
            if ($suits <= 0) continue;

            $wid = DB::table('stock_movements')->where('reference_type', 'order')->where('reference_id', $x->order_id)
                ->where('variant_id', $oi->variant_id)->where('type', 'sale')->orderBy('id')->value('warehouse_id') ?? $fallback;
            if (! $wid) continue;

            \App\Models\VariantStock::firstOrCreate(['variant_id' => $oi->variant_id, 'warehouse_id' => $wid], ['quantity_suits' => 0, 'low_stock_threshold' => 5]);
            $row = \App\Models\VariantStock::where('variant_id', $oi->variant_id)->where('warehouse_id', $wid)->lockForUpdate()->first();
            $row->quantity_suits = (int) $row->quantity_suits + $suits;
            $row->save();
            DB::table('stock_movements')->insert([
                'variant_id' => $oi->variant_id, 'warehouse_id' => $wid, 'type' => 'return',
                'quantity_change' => $suits, 'quantity_after' => $row->quantity_suits,
                'reason' => 'Return #' . $x->id . ' restocked', 'reference_type' => 'return', 'reference_id' => $x->id,
                'user_id' => $userId, 'created_at' => now(), 'updated_at' => now(),
            ]);
        }
    }

    // ---------------- reviews ----------------
    private function orderInfo(array $itemIds)
    {
        if ($itemIds === []) return collect();
        return DB::table('order_items')->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereIn('order_items.id', $itemIds)
            ->select('order_items.id as item_id', 'orders.order_number', 'orders.order_status')
            ->get()->keyBy('item_id');
    }

    private function reviewShape(Review $x, $info): array
    {
        $i = $x->order_item_id ? $info->get($x->order_item_id) : null;
        return [
            'id' => $x->id, 'product' => $x->product?->name ?? '-', 'customer' => $x->user?->name ?? 'Customer',
            'orderId' => $i?->order_number,
            'verified' => (bool) ($i && in_array($i->order_status, self::DELIVERED, true)),
            'rating' => (int) $x->rating, 'title' => $x->title, 'text' => $x->body,
            'createdAt' => $x->created_at?->toIso8601String(), 'status' => $x->status,
        ];
    }

    public function reviews(Request $r)
    {
        $this->need($r, 'reviews.moderate', 'You do not have permission to moderate reviews.');
        $q = Review::with(['product:id,name', 'user:id,name'])->latest('id');
        if ($st = $r->query('status')) $q->where('status', $st);
        $page = $q->paginate(50)->withQueryString();
        $info = $this->orderInfo($page->getCollection()->pluck('order_item_id')->filter()->values()->all());

        return [
            'reviews' => $page->getCollection()->map(fn ($x) => $this->reviewShape($x, $info))->values(),
            'counts' => Review::selectRaw('status, COUNT(*) as c')->groupBy('status')->pluck('c', 'status'),
            'page' => $page->currentPage(), 'lastPage' => $page->lastPage(),
        ];
    }

    public function moderate(Request $r, $id)
    {
        $this->need($r, 'reviews.moderate', 'You do not have permission to moderate reviews.');
        $d = $r->validate(['status' => 'required|in:approved,rejected']);

        $x = Review::with(['product:id,name', 'user:id,name'])->findOrFail($id);
        $info = $this->orderInfo($x->order_item_id ? [$x->order_item_id] : []);
        $shape = $this->reviewShape($x, $info);

        if ($d['status'] === 'approved' && ! $shape['verified']) {
            abort(422, 'Only verified purchasers can be published. This review has no delivered order.');
        }

        $old = $x->status;
        $x->update(['status' => $d['status'], 'moderated_by' => $r->user()->id, 'moderated_at' => now()]);
        Audit::log($r->user(), 'review.moderate', 'review', $x->id, ['status' => $old], ['status' => $d['status']]);

        return $this->reviewShape($x->fresh(['product:id,name', 'user:id,name']), $info);
    }
}