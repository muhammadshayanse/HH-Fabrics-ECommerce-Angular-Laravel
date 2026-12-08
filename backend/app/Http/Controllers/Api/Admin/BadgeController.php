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

class BadgeController extends Controller
{
    /** Sidebar ke counts: har staff ko sirf wahi jo uski permission me hon. */
    public function index(Request $r)
    {
        $u = $r->user();
        $inbox = $u->can('inquiries.view');

        return [
            'orders' => $u->can('orders.view') ? Order::where('order_status', 'pending')->count() : 0,
            'payments' => $u->can('payments.verify') ? Payment::where('status', 'awaiting_verification')->where('method', '!=', 'cod')->count() : 0,
            'returns' => $u->can('returns.manage') ? ReturnRequest::where('status', 'pending')->count() : 0,
            'reviews' => $u->can('reviews.moderate') ? Review::where('status', 'pending')->count() : 0,
            'messages' => $inbox ? ContactMessage::where('status', 'new')->count() + SwatchRequest::where('status', 'new')->count() : 0,
            'leads' => $inbox ? WholesaleInquiry::where('status', 'new')->count() : 0,
        ];
    }
}