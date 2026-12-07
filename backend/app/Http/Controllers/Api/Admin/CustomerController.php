<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Models\Order;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    private function can(Request $r, string $perm): void
    {
        abort_unless($r->user()->can($perm), 403, 'You do not have permission for this action.');
    }

    /** Customer = wo user jis ke paas koi staff role nahi. */
    private function base()
    {
        return User::query()->whereDoesntHave('roles', fn ($q) => $q->where('name', '!=', 'customer'));
    }

    private function front(string $s): string
    {
        return match ($s) {
            'pending' => 'placed',
            'confirmed', 'processing' => 'confirmed',
            'packed' => 'packed',
            'shipped', 'out_for_delivery' => 'shipped',
            'delivered', 'completed', 'returned' => 'delivered',
            'cancelled' => 'cancelled',
            default => $s,
        };
    }

    /** Har customer ke orders: apne user_id wale, aur usi phone ke guest orders. */
    private function ordersFor($users): array
    {
        $ids = $users->pluck('id')->all();
        $phones = $users->pluck('phone')->filter()->values()->all();
        $orders = Order::query()
            ->where(function ($q) use ($ids, $phones) {
                $q->whereIn('user_id', $ids);
                if ($phones) $q->orWhereIn('customer_phone', $phones);
            })
            ->orderByDesc('id')
            ->get(['id', 'order_number', 'user_id', 'customer_phone', 'city', 'total', 'order_status', 'placed_at', 'created_at']);

        $by = [];
        foreach ($users as $u) {
            $by[$u->id] = $orders->filter(function ($o) use ($u) {
                if ($o->user_id !== null) return (int) $o->user_id === (int) $u->id;
                return $u->phone && $o->customer_phone === $u->phone;
            })->values();
        }
        return $by;
    }

    private function cities(array $ids): array
    {
        return Address::whereIn('user_id', $ids)->orderByDesc('is_default')->get(['user_id', 'city'])
            ->unique('user_id')->pluck('city', 'user_id')->all();
    }

    private function shape(User $u, $orders, ?string $fallbackCity): array
    {
        return [
            'id' => $u->id, 'name' => $u->name, 'phone' => $u->phone ?? '', 'email' => $u->email,
            'city' => $orders->first()?->city ?? $fallbackCity ?? '',
            'orders' => $orders->count(),
            'spent' => (int) $orders->where('order_status', '!=', 'cancelled')->sum('total'),
            'joinedAt' => $u->created_at?->toIso8601String(),
            'lastLoginAt' => $u->last_login_at?->toIso8601String(),
            'blocked' => ! $u->is_active,
        ];
    }

    public function index(Request $r)
    {
        $this->can($r, 'customers.view');
        $q = $this->base()->latest('id');

        $s = trim((string) $r->query('search', ''));
        if ($s !== '') {
            $digits = preg_replace('/\D/', '', $s);
            $q->where(function ($w) use ($s, $digits) {
                $w->where('name', 'like', "%{$s}%")->orWhere('email', 'like', "%{$s}%");
                if ($digits !== '') $w->orWhere('phone', 'like', "%{$digits}%");
            });
        }
        $st = $r->query('status');
        if ($st === 'blocked') $q->where('is_active', false);
        if ($st === 'active') $q->where('is_active', true);

        $page = $q->paginate(30)->withQueryString();
        $users = $page->getCollection();
        $orders = $this->ordersFor($users);
        $cities = $this->cities($users->pluck('id')->all());

        return [
            'customers' => $users->map(fn ($u) => $this->shape($u, $orders[$u->id], $cities[$u->id] ?? null))->values(),
            'counts' => ['total' => $this->base()->count(), 'blocked' => $this->base()->where('is_active', false)->count()],
            'page' => $page->currentPage(), 'lastPage' => $page->lastPage(), 'total' => $page->total(),
        ];
    }

    public function show(Request $r, $id)
    {
        $this->can($r, 'customers.view');
        $u = $this->base()->findOrFail($id);
        $orders = $this->ordersFor(collect([$u]))[$u->id];
        $cities = $this->cities([$u->id]);

        return $this->shape($u, $orders, $cities[$u->id] ?? null) + [
            'orderList' => $orders->map(fn ($o) => [
                'id' => $o->order_number, 'status' => $this->front($o->order_status), 'total' => (int) $o->total,
                'createdAt' => ($o->placed_at ?? $o->created_at)?->toIso8601String(),
            ])->values(),
        ];
    }

    public function block(Request $r, $id)
    {
        $this->can($r, 'customers.manage');
        $d = $r->validate(['blocked' => 'required|boolean']);
        $u = $this->base()->findOrFail($id);
        $blocked = (bool) $d['blocked'];

        $old = ['blocked' => ! $u->is_active];
        $u->forceFill(['is_active' => ! $blocked])->save();
        if ($blocked) $u->tokens()->delete();
        Audit::log($r->user(), $blocked ? 'customer.block' : 'customer.unblock', 'user', $u->id, $old, ['blocked' => $blocked]);

        $orders = $this->ordersFor(collect([$u]))[$u->id];
        return $this->shape($u->fresh(), $orders, ($this->cities([$u->id]))[$u->id] ?? null);
    }
}