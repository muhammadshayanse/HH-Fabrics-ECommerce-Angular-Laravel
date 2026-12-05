<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentService
{
    public const MAX_PROOFS = 5;

    /** Customer proof bhejta hai: payment "awaiting_verification" hoti hai, paid nahi. */
    public function attachProof(Order $order, string $reference, UploadedFile $file): Payment
    {
        return DB::transaction(function () use ($order, $reference, $file) {
            $o = Order::whereKey($order->id)->lockForUpdate()->firstOrFail();

            if ($o->payment_method === 'cod') abort(422, 'Cash on delivery orders do not need a payment proof.');
            if ($o->order_status === 'cancelled') abort(422, 'This order was cancelled.');

            $payment = Payment::where('order_id', $o->id)->latest('id')->lockForUpdate()->first();
            if (! $payment || in_array($payment->status, ['verified', 'collected', 'refunded'], true)) {
                abort(422, 'This payment is already settled.');
            }
            if ($payment->proofs()->count() >= self::MAX_PROOFS) {
                abort(422, 'Too many proofs were uploaded for this order. Please contact us.');
            }

            $size = $file->getSize();
            $mime = $file->getMimeType();
            $path = $file->store('payment-proofs', 'local');   // private disk, random naam

            $payment->proofs()->create([
                'path' => $path,
                'original_name' => Str::limit(basename($file->getClientOriginalName()), 150, ''),
                'mime' => $mime, 'size_bytes' => $size,
            ]);
            $payment->update(['status' => 'awaiting_verification', 'reference' => $reference]);
            $this->setOrderPayment($o, 'awaiting_verification', null, 'Payment proof uploaded');

            return $payment->fresh('proofs');
        });
    }

    public function verify(Payment $payment, User $by, int $amountReceived, ?string $note): Payment
    {
        return DB::transaction(function () use ($payment, $by, $amountReceived, $note) {
            $p = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();
            if ($p->status !== 'awaiting_verification') {
                abort(422, 'Only a payment that is awaiting verification can be verified.');
            }
            $o = Order::whereKey($p->order_id)->lockForUpdate()->firstOrFail();
            if ($o->order_status === 'cancelled') abort(422, 'This order was cancelled.');
            if ($amountReceived !== (int) $p->amount) {
                abort(422, 'The amount received does not match the order total of Rs. ' . number_format($p->amount) . '.');
            }

            $p->update(['status' => 'verified', 'verified_by' => $by->id, 'verified_at' => now(), 'notes' => $note]);
            $this->setOrderPayment($o, 'paid', $by, $note ?: 'Payment verified');

            return $p->fresh();
        });
    }

    public function reject(Payment $payment, User $by, string $note): Payment
    {
        return DB::transaction(function () use ($payment, $by, $note) {
            $p = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();
            if ($p->status !== 'awaiting_verification') {
                abort(422, 'Only a payment that is awaiting verification can be rejected.');
            }
            $o = Order::whereKey($p->order_id)->lockForUpdate()->firstOrFail();

            $p->update(['status' => 'rejected', 'verified_by' => $by->id, 'verified_at' => now(), 'notes' => $note]);
            $this->setOrderPayment($o, 'failed', $by, $note);

            return $p->fresh();
        });
    }

    private function setOrderPayment(Order $order, string $status, ?User $by, ?string $note): void
    {
        $from = $order->payment_status;
        $order->update(['payment_status' => $status]);
        DB::table('order_status_histories')->insert([
            'order_id' => $order->id, 'from_status' => $from, 'to_status' => $status, 'kind' => 'payment',
            'note' => $note, 'changed_by' => $by?->id, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }
}