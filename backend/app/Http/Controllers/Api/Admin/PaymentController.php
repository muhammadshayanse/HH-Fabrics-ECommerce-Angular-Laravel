<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PaymentController extends Controller
{
    public function __construct(private PaymentService $payments) {}

    private function allow(Request $r): void
    {
        abort_unless($r->user()->can('payments.verify'), 403, 'You do not have permission to verify payments.');
    }

    public function index(Request $r)
    {
        $this->allow($r);
        $status = (string) $r->query('status', 'awaiting_verification');

        $q = Payment::with(['order:id,order_number,customer_name,customer_phone,total', 'proofs:id,payment_id,original_name,size_bytes'])
            ->where('method', '!=', 'cod');
        if ($status !== 'all') $q->where('status', $status);
        $page = $q->latest('id')->paginate(20);

        return [
            'payments' => $page->getCollection()->map(fn ($p) => $this->shape($p))->values(),
            'page' => $page->currentPage(), 'lastPage' => $page->lastPage(),
        ];
    }

    /** Proof private storage se, sirf staff ko. */
    public function proof(Request $r, Payment $payment, int $proof)
    {
        $this->allow($r);
        $p = $payment->proofs()->whereKey($proof)->firstOrFail();
        abort_unless(Storage::disk('local')->exists($p->path), 404);

        return Storage::disk('local')->response($p->path, null, [
            'Content-Type' => $p->mime,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    public function verify(Request $r, Payment $payment)
    {
        $this->allow($r);
        $d = $r->validate(['amountReceived' => 'required|integer|min:1', 'note' => 'nullable|string|max:255']);
        return $this->shape($this->payments->verify($payment, $r->user(), (int) $d['amountReceived'], $d['note'] ?? null));
    }

    public function reject(Request $r, Payment $payment)
    {
        $this->allow($r);
        $d = $r->validate(['note' => 'required|string|min:3|max:255']);
        return $this->shape($this->payments->reject($payment, $r->user(), $d['note']));
    }

    private function shape(Payment $p): array
    {
        $p->loadMissing('order:id,order_number,customer_name,customer_phone,total', 'proofs:id,payment_id,original_name,size_bytes');
        return [
            'id' => $p->id, 'orderNo' => $p->order?->order_number, 'customer' => $p->order?->customer_name,
            'phone' => $p->order?->customer_phone, 'method' => $p->method, 'amount' => (int) $p->amount,
            'status' => $p->status, 'reference' => $p->reference, 'notes' => $p->notes,
            'verifiedAt' => $p->verified_at?->toIso8601String(), 'createdAt' => $p->created_at?->toIso8601String(),
            'proofs' => $p->proofs->map(fn ($x) => ['id' => $x->id, 'name' => $x->original_name, 'size' => (int) $x->size_bytes])->values(),
        ];
    }
}