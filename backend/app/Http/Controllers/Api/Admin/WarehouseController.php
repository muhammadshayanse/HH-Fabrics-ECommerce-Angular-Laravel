<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\VariantStock;
use App\Models\Warehouse;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class WarehouseController extends Controller
{
    private function shape(Warehouse $w, int $stock): array
    {
        return [
            'id' => $w->id, 'name' => $w->name, 'code' => $w->code, 'city' => $w->city ?? '',
            'active' => (bool) $w->is_active, 'stock' => $stock,
        ];
    }

    public function index(Request $r)
    {
        abort_unless($r->user()->can('inventory.view'), 403, 'You do not have permission to view inventory.');
        $list = Warehouse::withSum('stocks as total', 'quantity_suits')->orderBy('id')->get();
        return ['warehouses' => $list->map(fn ($w) => $this->shape($w, (int) $w->total))->values()];
    }

    public function store(Request $r)
    {
        abort_unless($r->user()->can('inventory.adjust'), 403, 'You do not have permission to manage warehouses.');
        $d = $r->validate([
            'name' => 'required|string|min:2|max:120|unique:warehouses,name',
            'city' => 'nullable|string|max:80',
        ]);
        $name = trim($d['name']);
        $city = trim((string) ($d['city'] ?? ''));

        $seed = $city !== '' ? mb_substr($city, 0, 3) . '-' . $name : $name;
        $base = substr(strtoupper(Str::slug($seed, '-')), 0, 16) ?: 'WH';
        $code = $base;
        $n = 2;
        while (Warehouse::where('code', $code)->exists()) {
            $code = $base . '-' . $n++;
        }

        $w = Warehouse::create(['name' => $name, 'code' => $code, 'city' => $city !== '' ? $city : null, 'is_active' => true]);
        Audit::log($r->user(), 'warehouse.create', 'warehouse', $w->id, null, $w->only(['name', 'code', 'city']));

        return response()->json($this->shape($w, 0), 201);
    }

    public function setActive(Request $r, $id)
    {
        abort_unless($r->user()->can('inventory.adjust'), 403, 'You do not have permission to manage warehouses.');
        $d = $r->validate(['active' => 'required|boolean']);
        $w = Warehouse::findOrFail($id);
        $active = (bool) $d['active'];
        $stock = (int) VariantStock::where('warehouse_id', $w->id)->sum('quantity_suits');

        if (! $active) {
            if ($stock > 0) {
                throw ValidationException::withMessages(['active' => 'Move its stock to another warehouse before deactivating.']);
            }
            $otherActive = Warehouse::where('is_active', true)->where('id', '!=', $w->id)->exists();
            if ($w->is_active && ! $otherActive) {
                throw ValidationException::withMessages(['active' => 'At least one warehouse must stay active.']);
            }
        }

        $old = ['active' => (bool) $w->is_active];
        $w->update(['is_active' => $active]);
        Audit::log($r->user(), 'warehouse.active', 'warehouse', $w->id, $old, ['active' => $active]);

        return $this->shape($w->fresh(), $stock);
    }
}