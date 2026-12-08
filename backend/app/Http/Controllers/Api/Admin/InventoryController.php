<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use App\Models\VariantStock;
use App\Models\Warehouse;
use App\Support\Audit;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class InventoryController extends Controller
{
    private const IN = ['purchase', 'return', 'adjustment'];
    private const OUT = ['damage', 'adjustment', 'sale'];

    private function canView(Request $r): void
    {
        abort_unless($r->user()->can('inventory.view'), 403, 'You do not have permission to view inventory.');
    }

    private function canAdjust(Request $r): void
    {
        abort_unless($r->user()->can('inventory.adjust'), 403, 'You do not have permission to change stock.');
    }

    /** settings table se (stock.low_threshold); na mile to 5. */
    public static function threshold(): int
    {
        try {
            $v = DB::table('settings')->where('key', 'stock.low_threshold')->value('value');
        } catch (\Throwable $e) {
            $v = null;
        }
        return $v !== null && (int) $v > 0 ? (int) $v : 5;
    }

    private function rows(): array
    {
        $variants = ProductVariant::with(['product:id,name', 'color:id,name,hex'])
            ->whereHas('product')->orderBy('product_id')->orderBy('id')->get();
        $stocks = VariantStock::whereIn('variant_id', $variants->pluck('id'))->get()->groupBy('variant_id');
        $low = self::threshold();

        return $variants->map(function ($v) use ($stocks, $low) {
            $by = $stocks->get($v->id, collect());
            $total = (int) $by->sum('quantity_suits');
            return [
                'productId' => $v->product_id, 'product' => $v->product->name,
                'variantId' => $v->id, 'sku' => $v->sku,
                'color' => $v->color?->name, 'hex' => $v->color?->hex,
                'active' => (bool) $v->is_active,
                'stock' => $total,
                'byWarehouse' => (object) $by->mapWithKeys(fn ($s) => [(string) $s->warehouse_id => (int) $s->quantity_suits])->all(),
                'status' => $total === 0 ? 'out' : ($total <= $low ? 'low' : 'ok'),
            ];
        })->values()->all();
    }

    private function totalFor(int $variantId): int
    {
        return (int) VariantStock::where('variant_id', $variantId)->sum('quantity_suits');
    }

    public function index(Request $r)
    {
        $this->canView($r);
        return ['lowThreshold' => self::threshold(), 'rows' => $this->rows()];
    }

    public function lowStock(Request $r)
    {
        $this->canView($r);
        $rows = collect($this->rows())->filter(fn ($x) => $x['active'] && $x['status'] !== 'ok')->sortBy('stock')->values()->all();
        return ['lowThreshold' => self::threshold(), 'rows' => $rows];
    }

    public function movements(Request $r)
    {
        $this->canView($r);
        $q = DB::table('stock_movements as m')
            ->join('product_variants as v', 'v.id', '=', 'm.variant_id')
            ->join('products as p', 'p.id', '=', 'v.product_id')
            ->leftJoin('colors as c', 'c.id', '=', 'v.color_id')
            ->leftJoin('users as u', 'u.id', '=', 'm.user_id')
            ->select('m.id', 'm.variant_id', 'm.warehouse_id', 'm.type', 'm.quantity_change', 'm.reason', 'm.created_at',
                'v.sku', 'p.name as product', 'c.name as color', 'u.name as by_name');

        if ($r->filled('variantId')) $q->where('m.variant_id', (int) $r->query('variantId'));
        if ($r->filled('warehouseId')) $q->where('m.warehouse_id', (int) $r->query('warehouseId'));
        if ($r->filled('reason')) {
            $t = (string) $r->query('reason');
            $q->where('m.type', $t === 'opening' ? 'receipt' : $t);
        }
        $page = $q->orderByDesc('m.id')->paginate(30);

        return [
            'movements' => collect($page->items())->map(fn ($m) => [
                'id' => $m->id,
                'at' => $m->created_at ? Carbon::parse($m->created_at)->toIso8601String() : null,
                'variantId' => $m->variant_id, 'sku' => $m->sku, 'product' => $m->product, 'color' => $m->color,
                'warehouseId' => $m->warehouse_id, 'delta' => (int) $m->quantity_change,
                'reason' => $m->type === 'receipt' ? 'opening' : $m->type,
                'note' => (string) ($m->reason ?? ''), 'by' => $m->by_name ?? 'System',
            ])->values(),
            'page' => $page->currentPage(), 'lastPage' => $page->lastPage(),
        ];
    }

    public function adjust(Request $r)
    {
        $this->canAdjust($r);
        $d = $r->validate([
            'variantId' => 'required|integer|exists:product_variants,id',
            'warehouseId' => 'required|integer|exists:warehouses,id',
            'delta' => 'required|integer|not_in:0|between:-100000,100000',
            'reason' => ['required', Rule::in(array_values(array_unique(array_merge(self::IN, self::OUT))))],
            'note' => 'nullable|string|max:255',
        ]);
        $delta = (int) $d['delta'];
        $reason = $d['reason'];
        $note = trim((string) ($d['note'] ?? ''));

        if ($delta > 0 && ! in_array($reason, self::IN, true)) {
            throw ValidationException::withMessages(['reason' => 'That reason cannot be used to add stock.']);
        }
        if ($delta < 0 && ! in_array($reason, self::OUT, true)) {
            throw ValidationException::withMessages(['reason' => 'That reason cannot be used to remove stock.']);
        }
        if (in_array($reason, ['adjustment', 'damage'], true) && mb_strlen($note) < 3) {
            throw ValidationException::withMessages(['note' => 'A note is required for adjustments and damage.']);
        }
        $w = Warehouse::findOrFail($d['warehouseId']);
        if (! $w->is_active) {
            throw ValidationException::withMessages(['warehouseId' => 'That warehouse is inactive.']);
        }

        $vid = (int) $d['variantId'];
        [$before, $after] = DB::transaction(function () use ($vid, $w, $delta, $reason, $note, $r) {
            VariantStock::firstOrCreate(['variant_id' => $vid, 'warehouse_id' => $w->id], ['quantity_suits' => 0, 'low_stock_threshold' => 5]);
            $row = VariantStock::where('variant_id', $vid)->where('warehouse_id', $w->id)->lockForUpdate()->first();
            $before = (int) $row->quantity_suits;
            $after = $before + $delta;
            if ($after < 0) {
                throw ValidationException::withMessages(['delta' => "Not enough stock in that warehouse ($before suits)."]);
            }
            if ($delta < 0) {
                // Checkout mein roka hua (active) stock hataya nahi ja sakta
                $sumBefore = (int) VariantStock::where('variant_id', $vid)->sum('quantity_suits');
                $held = (int) DB::table('stock_reservations')->where('variant_id', $vid)
                    ->where('status', 'active')->where('expires_at', '>', now())->sum('quantity');
                if ($sumBefore + $delta < $held) {
                    throw ValidationException::withMessages(['delta' => $held . ' suit(s) are held for customers who are checking out. You can remove at most ' . max(0, $sumBefore - $held) . ' suit(s) right now.']);
                }
            }
            $row->quantity_suits = $after;
            $row->save();
            DB::table('stock_movements')->insert([
                'variant_id' => $vid, 'warehouse_id' => $w->id, 'type' => $reason,
                'quantity_change' => $delta, 'quantity_after' => $after,
                'reason' => $note !== '' ? $note : null, 'reference_type' => null, 'reference_id' => null,
                'user_id' => $r->user()->id, 'created_at' => now(), 'updated_at' => now(),
            ]);
            return [$before, $after];
        });

        Audit::log($r->user(), 'stock.adjust', 'variant', $vid, ['stock' => $before], [
            'stock' => $after, 'warehouse_id' => $w->id, 'reason' => $reason, 'note' => $note,
        ]);

        return response()->json([
            'variantId' => $vid, 'warehouseId' => $w->id, 'before' => $before, 'after' => $after,
            'stock' => $this->totalFor($vid),
        ], 201);
    }

    public function transfer(Request $r)
    {
        $this->canAdjust($r);
        $d = $r->validate([
            'variantId' => 'required|integer|exists:product_variants,id',
            'fromWarehouseId' => 'required|integer|exists:warehouses,id',
            'toWarehouseId' => 'required|integer|exists:warehouses,id|different:fromWarehouseId',
            'quantity' => 'required|integer|min:1|max:100000',
            'note' => 'nullable|string|max:255',
        ]);
        $vid = (int) $d['variantId'];
        $from = Warehouse::findOrFail($d['fromWarehouseId']);
        $to = Warehouse::findOrFail($d['toWarehouseId']);
        if (! $from->is_active || ! $to->is_active) {
            throw ValidationException::withMessages(['fromWarehouseId' => 'Both warehouses must be active.']);
        }
        $qty = (int) $d['quantity'];
        $note = trim((string) ($d['note'] ?? '')) ?: 'Transfer ' . $from->name . ' to ' . $to->name;

        DB::transaction(function () use ($vid, $from, $to, $qty, $note, $r) {
            foreach ([$from->id, $to->id] as $wid) {
                VariantStock::firstOrCreate(['variant_id' => $vid, 'warehouse_id' => $wid], ['quantity_suits' => 0, 'low_stock_threshold' => 5]);
            }
            // Hamesha warehouse id ki tarteeb mein lock (deadlock se bachao)
            $rows = VariantStock::where('variant_id', $vid)->whereIn('warehouse_id', [$from->id, $to->id])
                ->orderBy('warehouse_id')->lockForUpdate()->get()->keyBy('warehouse_id');
            $src = $rows[$from->id];
            $dst = $rows[$to->id];
            if ((int) $src->quantity_suits < $qty) {
                throw ValidationException::withMessages(['quantity' => 'Not enough stock in the source warehouse (' . (int) $src->quantity_suits . ' suits).']);
            }
            $src->quantity_suits = (int) $src->quantity_suits - $qty;
            $dst->quantity_suits = (int) $dst->quantity_suits + $qty;
            $src->save();
            $dst->save();

            $now = now();
            DB::table('stock_movements')->insert([
                ['variant_id' => $vid, 'warehouse_id' => $from->id, 'type' => 'transfer_out', 'quantity_change' => -$qty,
                    'quantity_after' => $src->quantity_suits, 'reason' => $note, 'reference_type' => 'transfer', 'reference_id' => null,
                    'user_id' => $r->user()->id, 'created_at' => $now, 'updated_at' => $now],
                ['variant_id' => $vid, 'warehouse_id' => $to->id, 'type' => 'transfer_in', 'quantity_change' => $qty,
                    'quantity_after' => $dst->quantity_suits, 'reason' => $note, 'reference_type' => 'transfer', 'reference_id' => null,
                    'user_id' => $r->user()->id, 'created_at' => $now, 'updated_at' => $now],
            ]);
        });

        Audit::log($r->user(), 'stock.transfer', 'variant', $vid, null, [
            'from' => $from->id, 'to' => $to->id, 'quantity' => $qty,
        ]);

        return ['variantId' => $vid, 'stock' => $this->totalFor($vid)];
    }
}