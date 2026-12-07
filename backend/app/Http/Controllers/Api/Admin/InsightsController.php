<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\Order;
use App\Models\Payment;
use App\Models\ReturnRequest;
use App\Models\Review;
use App\Models\SwatchRequest;
use App\Models\WholesaleInquiry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class InsightsController extends Controller
{
    private const STATUS_LABELS = [
        'delivered' => 'Delivered', 'shipped' => 'Shipped', 'packed' => 'Packed',
        'confirmed' => 'Confirmed', 'placed' => 'Placed', 'cancelled' => 'Cancelled',
    ];
    private const METHOD_LABELS = [
        'cod' => 'Cash on Delivery', 'ibft' => 'Bank Transfer (IBFT)', 'easypaisa' => 'Easypaisa', 'jazzcash' => 'JazzCash',
    ];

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

    private function pct(int|float $part, int|float $whole): float
    {
        return $whole > 0 ? round($part / $whole * 100, 1) : 0.0;
    }

    // ---------------- dashboard ----------------
    public function dashboard(Request $r)
    {
        abort_unless($r->user()->can('dashboard.view'), 403, 'You do not have permission to view the dashboard.');

        $awaiting = Payment::query()->where('status', 'awaiting_verification')->where('method', '!=', 'cod');

        $counts = Order::selectRaw('order_status, COUNT(*) as c')->groupBy('order_status')->pluck('c', 'order_status');
        $byStatus = array_fill_keys(array_keys(self::STATUS_LABELS), 0);
        foreach ($counts as $raw => $c) {
            $k = $this->front((string) $raw);
            $byStatus[$k] = ($byStatus[$k] ?? 0) + (int) $c;
        }
        // Frontend ki tarteeb: placed pehle
        $order = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];

        return [
            'totalOrders' => Order::count(),
            'openOrders' => Order::whereIn('order_status', ['pending', 'confirmed', 'processing', 'packed'])->count(),
            'sales' => (int) Order::where('order_status', '!=', 'cancelled')->sum('total'),
            'paymentsToVerify' => (clone $awaiting)->count(),
            'recentOrders' => Order::latest('id')->limit(5)
                ->get(['order_number', 'customer_name', 'city', 'order_status', 'total', 'placed_at', 'created_at'])
                ->map(fn ($o) => [
                    'id' => $o->order_number, 'customer' => $o->customer_name, 'city' => $o->city,
                    'status' => $this->front($o->order_status), 'total' => (int) $o->total,
                    'createdAt' => ($o->placed_at ?? $o->created_at)?->toIso8601String(),
                ])->values(),
            'byStatus' => collect($order)->map(fn ($s) => ['status' => $s, 'count' => (int) $byStatus[$s]])->values(),
            'needsAttention' => (clone $awaiting)->with('order:id,order_number,total')->latest('id')->limit(5)->get()
                ->map(fn ($p) => [
                    'orderNo' => $p->order?->order_number, 'method' => $p->method, 'total' => (int) ($p->order?->total ?? $p->amount),
                ])->values(),
            'badges' => [
                'returns' => ReturnRequest::where('status', 'pending')->count(),
                'reviews' => Review::where('status', 'pending')->count(),
                'messages' => ContactMessage::where('status', 'new')->count() + SwatchRequest::where('status', 'new')->count(),
                'leads' => WholesaleInquiry::where('status', 'new')->count(),
            ],
        ];
    }

    // ---------------- reports ----------------
    public function reports(Request $r)
    {
        abort_unless($r->user()->can('reports.view'), 403, 'You do not have permission to view reports.');
        $period = $r->validate(['period' => 'nullable|in:7d,30d,quarter'])['period'] ?? '30d';
        [$days, $step, $unit] = match ($period) {
            '7d' => [7, 1, 'day'],
            '30d' => [30, 1, 'day'],
            default => [91, 7, 'week'],
        };

        $today = now()->startOfDay();
        $start = $today->copy()->subDays($days - 1);
        $end = now()->endOfDay();

        $orders = Order::whereBetween('placed_at', [$start, $end])
            ->get(['id', 'total', 'order_status', 'payment_method', 'placed_at']);
        $live = $orders->where('order_status', '!=', 'cancelled')->values();
        $revenue = (int) $live->sum('total');
        $count = $live->count();

        // series
        $n = intdiv($days, $step);
        $buckets = array_fill(0, $n, 0);
        foreach ($live as $o) {
            $i = intdiv((int) floor($start->diffInDays($o->placed_at->copy()->startOfDay())), $step);
            if ($i >= 0 && $i < $n) $buckets[$i] += (int) $o->total;
        }
        $series = [];
        for ($i = 0; $i < $n; $i++) {
            $series[] = ['label' => $today->copy()->subDays(($n - 1 - $i) * $step)->format('j M'), 'value' => $buckets[$i]];
        }

        // fabrics
        $items = $live->isEmpty() ? collect() : DB::table('order_items')->whereIn('order_id', $live->pluck('id')->all())
            ->get(['product_name', 'product_slug', 'quantity', 'length', 'line_total']);
        $suits = (int) $items->sum(fn ($i) => (int) $i->quantity * ($i->length === 'double' ? 2 : 1));
        $itemsRevenue = (int) $items->sum('line_total');
        $grouped = $items->groupBy('product_name')->map(fn ($g, $name) => [
            'name' => $name, 'slug' => $g->first()->product_slug,
            'suits' => (int) $g->sum(fn ($i) => (int) $i->quantity * ($i->length === 'double' ? 2 : 1)),
            'revenue' => (int) $g->sum('line_total'),
        ])->sortByDesc('revenue')->take(10)->values();
        $cats = $this->categories($grouped->pluck('slug')->filter()->all());
        $lines = $grouped->map(fn ($g) => [
            'name' => $g['name'], 'category' => $cats[$g['slug']] ?? '', 'suits' => $g['suits'],
            'revenue' => $g['revenue'], 'share' => $this->pct($g['revenue'], $itemsRevenue),
        ])->values();

        // payment methods (cancelled ke baghair) aur statuses (sab orders)
        $methods = collect(self::METHOD_LABELS)->map(function ($label, $key) use ($live, $count) {
            $c = $live->where('payment_method', $key)->count();
            return ['key' => $key, 'label' => $label, 'orders' => $c, 'share' => $this->pct($c, $count)];
        })->values();

        $stCounts = array_fill_keys(array_keys(self::STATUS_LABELS), 0);
        foreach ($orders as $o) {
            $k = $this->front((string) $o->order_status);
            $stCounts[$k] = ($stCounts[$k] ?? 0) + 1;
        }
        $total = $orders->count();
        $statuses = collect(self::STATUS_LABELS)->map(fn ($label, $key) => [
            'key' => $key, 'label' => $label, 'orders' => (int) $stCounts[$key], 'share' => $this->pct($stCounts[$key], $total),
        ])->values();

        $returns = ReturnRequest::whereBetween('created_at', [$start, $end])->count();

        return [
            'period' => $period, 'unit' => $unit,
            'revenue' => $revenue, 'orders' => $count, 'suits' => $suits,
            'avgOrder' => $count ? (int) round($revenue / $count) : 0,
            'codShare' => $methods->firstWhere('key', 'cod')['share'] ?? 0.0,
            'returnRate' => $this->pct($returns, $count),
            'series' => $series, 'lines' => $lines, 'methods' => $methods, 'statuses' => $statuses,
        ];
    }

    private function categories(array $slugs): array
    {
        if ($slugs === [] || ! Schema::hasColumn('products', 'category_id')) return [];
        return DB::table('products')->leftJoin('categories', 'categories.id', '=', 'products.category_id')
            ->whereIn('products.slug', $slugs)->pluck('categories.name', 'products.slug')->all();
    }
}