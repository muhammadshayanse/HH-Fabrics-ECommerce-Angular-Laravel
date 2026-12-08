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
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

class NotificationController extends Controller
{
    private const PER_SOURCE = 10;
    private const LIMIT = 10;

    /**
     * Admin bell: badge counts + sab se naye 10 kaam. Har staff ko sirf wahi jo uski permission mein hon
     * (BadgeController wali permissions). Kaam hal ho jaye (status badal jaye) to list se khud hat jata hai.
     */
    public function index(Request $r)
    {
        $u = $r->user();
        $items = collect();

        if ($u->can('orders.view')) {
            Order::where('order_status', 'pending')->latest('created_at')->latest('id')->limit(self::PER_SOURCE)->get()
                ->each(fn ($o) => $items->push($this->item(
                    'order.new', 'New order ' . $o->order_number . ' - Rs. ' . number_format((int) $o->total),
                    '/admin/orders/' . $o->order_number, $o->created_at
                )));
        }

        if ($u->can('payments.verify')) {
            Payment::with('order:id,order_number')
                ->where('status', 'awaiting_verification')->where('method', '!=', 'cod')
                ->latest('updated_at')->limit(self::PER_SOURCE)->get()
                ->filter(fn ($p) => $p->order)
                ->each(fn ($p) => $items->push($this->item(
                    'payment.verify', 'Payment to verify - ' . $p->order->order_number . ' - Rs. ' . number_format((int) $p->amount),
                    '/admin/orders/' . $p->order->order_number, $p->updated_at
                )));
        }

        if ($u->can('returns.manage')) {
            ReturnRequest::with('order:id,order_number')->where('status', 'pending')
                ->latest('created_at')->latest('id')->limit(self::PER_SOURCE)->get()
                ->each(fn ($x) => $items->push($this->item(
                    'return.pending', ucfirst($x->type) . ' request - ' . ($x->order?->order_number ?? '#' . $x->id),
                    '/admin/returns', $x->created_at
                )));
        }

        if ($u->can('reviews.moderate')) {
            Review::with('product:id,name')->where('status', 'pending')
                ->latest('created_at')->latest('id')->limit(self::PER_SOURCE)->get()
                ->each(fn ($x) => $items->push($this->item(
                    'review.pending', 'Review to moderate - ' . ($x->product?->name ?? 'a product') . ' (' . $x->rating . '/5)',
                    '/admin/reviews', $x->created_at
                )));
        }

        if ($u->can('inquiries.view')) {
            ContactMessage::where('status', 'new')->latest('created_at')->latest('id')->limit(self::PER_SOURCE)->get()
                ->each(fn ($m) => $items->push($this->item(
                    'message.new', 'New message - ' . ($m->subject ?: $m->name), '/admin/messages', $m->created_at
                )));
            SwatchRequest::where('status', 'new')->latest('created_at')->latest('id')->limit(self::PER_SOURCE)->get()
                ->each(fn ($m) => $items->push($this->item(
                    'swatch.new', 'Swatch request - ' . $m->name, '/admin/messages?tab=swatch', $m->created_at
                )));
            WholesaleInquiry::where('status', 'new')->latest('created_at')->latest('id')->limit(self::PER_SOURCE)->get()
                ->each(fn ($m) => $items->push($this->item(
                    'wholesale.new', 'Wholesale inquiry - ' . $m->business_name, '/admin/wholesale', $m->created_at
                )));
        }

        $counts = app(BadgeController::class)->index($r);

        return [
            'counts' => $counts,
            'total' => array_sum($counts),
            'items' => $items->sortByDesc('_ts')->take(self::LIMIT)->map(fn ($i) => Arr::except($i, ['_ts']))->values(),
        ];
    }

    private function item(string $type, string $title, string $link, $at): array
    {
        return [
            'type' => $type,
            'title' => Str::limit($title, 90),
            'link' => $link,
            'createdAt' => $at?->toIso8601String(),
            '_ts' => $at?->getTimestamp() ?? 0,
        ];
    }
}