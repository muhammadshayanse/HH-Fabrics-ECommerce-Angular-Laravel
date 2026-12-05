<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Support\Audit;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CouponController extends Controller
{
    private function need(Request $r): void
    {
        abort_unless($r->user()->can('coupons.manage'), 403, 'You do not have permission to manage coupons.');
    }

    private function used(int $id): int
    {
        return (int) DB::table('coupon_usages')->where('coupon_id', $id)->count();
    }

    private function shape(Coupon $c, int $used): array
    {
        return [
            'id' => $c->id, 'code' => $c->code, 'type' => $c->type, 'value' => (int) $c->value,
            'minOrder' => (int) $c->min_subtotal, 'maxDiscount' => (int) ($c->max_discount ?? 0),
            'limit' => (int) ($c->usage_limit ?? 0), 'used' => $used,
            'expires' => $c->expires_at?->format('Y-m-d') ?? '',
            'expired' => (bool) $c->expires_at?->isPast(),
            'active' => (bool) $c->is_active,
        ];
    }

    public function index(Request $r)
    {
        $this->need($r);
        $counts = DB::table('coupon_usages')->selectRaw('coupon_id, COUNT(*) as c')->groupBy('coupon_id')->pluck('c', 'coupon_id');
        $list = Coupon::latest('id')->limit(500)->get();
        return ['coupons' => $list->map(fn ($c) => $this->shape($c, (int) ($counts[$c->id] ?? 0)))->values()];
    }

    public function store(Request $r)
    {
        $this->need($r);
        $r->merge(['code' => strtoupper(trim((string) $r->input('code')))]);
        $d = $r->validate([
            'code' => ['required', 'regex:/^[A-Z0-9]{3,20}$/', 'unique:coupons,code'],
            'type' => 'required|in:percent,fixed',
            'value' => 'required|integer|min:1|max:10000000',
            'minOrder' => 'nullable|integer|min:0|max:100000000',
            'maxDiscount' => 'nullable|integer|min:0|max:100000000',
            'limit' => 'nullable|integer|min:0|max:1000000',
            'expires' => 'nullable|date_format:Y-m-d|after_or_equal:today',
        ], [
            'code.regex' => 'Code must be 3 to 20 letters or numbers, no spaces.',
            'code.unique' => 'That code already exists.',
            'expires.after_or_equal' => 'Expiry date is in the past.',
        ]);

        if ($d['type'] === 'percent' && (int) $d['value'] > 100) {
            throw ValidationException::withMessages(['value' => 'Percentage must be between 1 and 100.']);
        }

        $c = Coupon::create([
            'code' => $d['code'], 'type' => $d['type'], 'value' => (int) $d['value'],
            'min_subtotal' => (int) ($d['minOrder'] ?? 0),
            'max_discount' => ($d['type'] === 'percent' && (int) ($d['maxDiscount'] ?? 0) > 0) ? (int) $d['maxDiscount'] : null,
            'usage_limit' => (int) ($d['limit'] ?? 0) > 0 ? (int) $d['limit'] : null,
            'starts_at' => null,
            'expires_at' => ! empty($d['expires']) ? Carbon::createFromFormat('Y-m-d', $d['expires'])->endOfDay() : null,
            'is_active' => true,
        ]);
        Audit::log($r->user(), 'coupon.create', 'coupon', $c->id, null, $c->only(['code', 'type', 'value']));

        return response()->json($this->shape($c, 0), 201);
    }

    public function setActive(Request $r, $id)
    {
        $this->need($r);
        $d = $r->validate(['active' => 'required|boolean']);
        $c = Coupon::findOrFail($id);
        $old = (bool) $c->is_active;
        $c->update(['is_active' => (bool) $d['active']]);
        Audit::log($r->user(), 'coupon.active', 'coupon', $c->id, ['active' => $old], ['active' => (bool) $d['active']]);
        return $this->shape($c->fresh(), $this->used($c->id));
    }

    public function destroy(Request $r, $id)
    {
        $this->need($r);
        $c = Coupon::findOrFail($id);
        if ($this->used($c->id) > 0) {
            abort(422, 'This coupon has been used. Deactivate it instead of deleting.');
        }
        $c->delete();
        Audit::log($r->user(), 'coupon.delete', 'coupon', (int) $id, ['code' => $c->code], null);
        return response()->json(['message' => 'Coupon deleted.']);
    }
}