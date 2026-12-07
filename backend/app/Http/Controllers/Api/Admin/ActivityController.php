<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ActivityController extends Controller
{
    /** Module => action ke pehle hisse (jaise "order.status" ka "order"). */
    private const MODULES = [
        'Orders' => ['order', 'payment', 'shipment'],
        'Products' => ['product', 'variant', 'category', 'color'],
        'Inventory' => ['inventory', 'stock', 'warehouse'],
        'Returns' => ['return'],
        'Reviews' => ['review'],
        'Coupons' => ['coupon'],
        'Customers' => ['customer'],
        'Content' => ['banner', 'page'],
        'Inbox' => ['wholesale', 'message'],
        'Settings' => ['settings'],
        'Users' => ['staff', 'role', 'user'],
    ];

    private function moduleOf(string $action): string
    {
        $p = explode('.', $action)[0];
        foreach (self::MODULES as $module => $prefixes) {
            if (in_array($p, $prefixes, true)) return $module;
        }
        return ucfirst($p);
    }

    private function describe(object $row): string
    {
        $text = ucfirst(str_replace(['.', '_'], ' ', $row->action));
        return $row->auditable_id ? $text . ' (#' . $row->auditable_id . ')' : $text;
    }

    public function index(Request $r)
    {
        abort_unless($r->user()->can('audit.view'), 403, 'You do not have permission to view the activity log.');

        $q = DB::table('audit_logs')->orderByDesc('id');

        $module = $r->query('module');
        if (is_string($module) && isset(self::MODULES[$module])) {
            $q->where(function ($w) use ($module) {
                foreach (self::MODULES[$module] as $p) $w->orWhere('action', 'like', $p . '.%');
            });
        }
        $s = trim((string) $r->query('search', ''));
        if ($s !== '') $q->where('action', 'like', '%' . $s . '%');

        $page = $q->paginate(50)->withQueryString();
        $rows = collect($page->items());

        $users = User::whereIn('id', $rows->pluck('user_id')->filter()->unique()->all())->with('roles')->get()->keyBy('id');

        return [
            'logs' => $rows->map(function ($row) use ($users) {
                $u = $row->user_id ? $users->get($row->user_id) : null;
                $role = $u?->roles->first();
                return [
                    'id' => $row->id,
                    'at' => Carbon::parse($row->created_at)->toIso8601String(),
                    'staff' => $u?->name ?? 'System',
                    'role' => $role ? (($role->label ?? null) ?: ucwords(str_replace('_', ' ', $role->name))) : '',
                    'module' => $this->moduleOf($row->action),
                    'action' => $this->describe($row),
                    'code' => $row->action,
                ];
            })->values(),
            'modules' => array_keys(self::MODULES),
            'page' => $page->currentPage(), 'lastPage' => $page->lastPage(), 'total' => $page->total(),
        ];
    }
}