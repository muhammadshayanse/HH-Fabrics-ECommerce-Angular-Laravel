<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Review;
use App\Services\AfterSalesService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReviewController extends Controller
{
    public function __construct(private AfterSalesService $svc) {}

    public function store(Request $r)
    {
        $d = $r->validate([
            'orderNo' => 'required|string|max:20',
            'productSlug' => 'required|string|max:180',
            'rating' => 'required|integer|between:1,5',
            'title' => 'nullable|string|max:120',
            'text' => 'required|string|min:5|max:2000',
        ]);

        $review = $this->svc->submitReview($r->user(), $d);
        return response()->json($this->shape($review, $d['orderNo'], $d['productSlug']), 201);
    }

    /** Customer ke apne reviews (frontend ke Review interface jaisa). */
    public function mine(Request $r)
    {
        $list = Review::with('product:id,slug')->where('user_id', $r->user()->id)->latest('id')->get();
        $orderNos = DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereIn('order_items.id', $list->pluck('order_item_id')->filter()->all())
            ->pluck('orders.order_number', 'order_items.id');

        return $list->map(fn ($x) => $this->shape($x, $orderNos[$x->order_item_id] ?? null, $x->product?->slug))->values();
    }

    /** Public: sirf approved reviews, summary ke saath. */
    public function forProduct(string $slug)
    {
        $p = Product::where('slug', $slug)->where('status', 'active')->firstOrFail();
        $base = Review::where('product_id', $p->id)->where('status', 'approved');

        $count = (clone $base)->count();
        $avg = $count ? round((float) (clone $base)->avg('rating'), 1) : null;
        $page = $base->with('user:id,name')->latest('id')->paginate(10);

        return [
            'summary' => ['count' => $count, 'average' => $avg],
            'reviews' => $page->getCollection()->map(fn ($x) => [
                'id' => $x->id, 'rating' => $x->rating, 'title' => $x->title, 'text' => $x->body,
                'author' => $this->author($x->user?->name), 'createdAt' => $x->created_at?->toIso8601String(),
            ])->values(),
            'page' => $page->currentPage(),
            'lastPage' => $page->lastPage(),
        ];
    }

    private function shape(Review $r, ?string $orderNo, ?string $slug): array
    {
        return [
            'orderNo' => $orderNo, 'productSlug' => $slug, 'rating' => $r->rating, 'title' => $r->title,
            'text' => $r->body, 'status' => $r->status, 'createdAt' => $r->created_at?->toIso8601String(),
        ];
    }

    /** "Ahmed Raza" -> "Ahmed R." (poora naam public nahi). */
    private function author(?string $name): string
    {
        $parts = preg_split('/\s+/', trim((string) $name)) ?: [];
        $first = $parts[0] ?? '';
        if ($first === '') return 'Customer';
        $last = count($parts) > 1 ? ' ' . mb_strtoupper(mb_substr(end($parts), 0, 1)) . '.' : '';
        return $first . $last;
    }
}