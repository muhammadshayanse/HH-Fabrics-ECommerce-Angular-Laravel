<?php

namespace App\Services;

use App\Mail\HhMail;
use App\Models\ContactMessage;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\ReturnRequest;
use App\Models\SwatchRequest;
use App\Models\User;
use App\Models\VariantStock;
use App\Models\WholesaleInquiry;
use App\Support\Shop;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

/**
 * Saari email notifications ek jagah. Observers isay bulate hain.
 * Email database commit ke baad queue hoti hai, aur fail ho to kaam (order, payment) nahi rukta.
 */
class Notifier
{
    private const METHOD = ['cod' => 'Cash on Delivery', 'ibft' => 'Bank Transfer (IBFT)', 'easypaisa' => 'Easypaisa', 'jazzcash' => 'JazzCash'];

    // ---------- settings / helpers ----------
    private static function setting(string $key, string $default = ''): string
    {
        $v = DB::table('settings')->where('key', $key)->value('value');
        return ($v === null || trim((string) $v) === '') ? $default : (string) $v;
    }

    public static function storeEmail(): ?string
    {
        $e = self::setting('store.email', (string) config('mail.from.address'));
        return filter_var($e, FILTER_VALIDATE_EMAIL) ? $e : null;
    }

    /** Admin Settings ke notification switches (default: on). */
    public static function ruleOn(string $key): bool
    {
        $r = json_decode(self::setting('notify.private_rules', '{}'), true);
        return is_array($r) ? (bool) ($r[$key] ?? true) : true;
    }

    private static function footer(): array
    {
        $lines = [self::setting('store.name', 'HH Fabrics') . ' - ' . self::setting('store.tagline', 'Unstitched Suiting')];
        if ($a = self::setting('store.address')) $lines[] = $a;
        if ($p = self::setting('store.phone')) $lines[] = 'Phone / WhatsApp: ' . $p;
        if ($h = self::setting('store.hours')) $lines[] = 'Hours: ' . $h;
        return $lines;
    }

    private static function money(int|float $n): string
    {
        return 'Rs. ' . number_format((float) $n);
    }

    private static function link(string $path): string
    {
        return rtrim((string) config('hh.frontend_url'), '/') . $path;
    }

    private static function orderUrl(Order $o): string
    {
        return $o->user_id ? self::link('/account/orders/' . $o->order_number) : self::link('/track-order');
    }

    private static function adminUrl(Order $o): string
    {
        return self::link('/admin/orders/' . $o->order_number);
    }

    private static function mail(string $subject, string $heading, array $lines, array $rows = [], ?string $label = null, ?string $url = null): HhMail
    {
        return new HhMail($subject, $heading, $lines, $rows, $label, $url, self::footer());
    }

    private static function send(?string $to, HhMail $mail): void
    {
        if (! $to || ! filter_var($to, FILTER_VALIDATE_EMAIL)) return;
        try {
            Mail::to($to)->queue($mail);
        } catch (\Throwable $e) {
            Log::warning('Email could not be queued: ' . $e->getMessage());
        }
    }

    private static function customerEmail(Order $o): ?string
    {
        if ($o->customer_email) return $o->customer_email;
        return $o->user_id ? User::whereKey($o->user_id)->value('email') : null;
    }

    private static function toCustomer(Order $o, HhMail $mail, string $waText): void
    {
        self::bell($o, $waText);
        self::send(self::customerEmail($o), $mail);
        WhatsApp::send($o->customer_phone, $waText);
    }

    private static function defer(callable $fn): void
    {
        DB::afterCommit(function () use ($fn) {
            try {
                $fn();
            } catch (\Throwable $e) {
                Log::warning('Notification skipped: ' . $e->getMessage());
            }
        });
    }

    private static function orderRows(Order $o): array
    {
        $rows = [];
        foreach ($o->items as $i) {
            $len = $i->length === 'double' ? 'Double suit' : 'Suit';
            $rows["{$i->product_name}, {$i->color_name} ({$len}) x {$i->quantity}"] = self::money($i->line_total);
        }
        $rows['Subtotal'] = self::money($o->subtotal);
        if ($o->discount_total > 0) $rows['Discount'] = '- ' . self::money($o->discount_total);
        $rows['Delivery'] = $o->delivery_fee > 0 ? self::money($o->delivery_fee) : 'Free';
        $rows['Total'] = self::money($o->total);
        return $rows;
    }

    // ---------- orders ----------
    public static function orderPlaced(Order $order): void
    {
        $id = $order->id;
        self::defer(function () use ($id) {
            $o = Order::with('items')->find($id);
            if (! $o) return;
            $no = $o->order_number;
            $method = self::METHOD[$o->payment_method] ?? $o->payment_method;
            $pay = $o->payment_method === 'cod'
                ? 'You will pay cash when the parcel arrives.'
                : "Please send your {$method} payment and upload the proof from your order page. We confirm the order after we verify it.";

            self::toCustomer($o, self::mail(
                "We received your order {$no}", 'Thank you for your order',
                ["Hi {$o->customer_name}, we have received order {$no}.", $pay, "Delivery to: {$o->address_line}, {$o->city}."],
                self::orderRows($o), 'View your order', self::orderUrl($o)
            ), "HH Fabrics: we received your order {$no}.");

            if (self::ruleOn('newOrder')) {
                self::send(self::storeEmail(), self::mail(
                    "New order {$no}: " . self::money($o->total), 'New order received',
                    ["{$o->customer_name}, {$o->customer_phone}, {$o->city}.", "Payment: {$method}. Delivery: {$o->delivery_method}."],
                    self::orderRows($o), 'Open in admin', self::adminUrl($o)
                ));
            }
        });
    }

    public static function orderStatus(Order $order): void
    {
        $id = $order->id;
        $to = (string) $order->order_status;
        if (! in_array($to, ['confirmed', 'shipped', 'delivered', 'cancelled'], true)) return;

        self::defer(function () use ($id, $to) {
            $o = Order::with('items')->find($id);
            if (! $o) return;
            $no = $o->order_number;
            $hi = "Hi {$o->customer_name},";

            if ($to === 'confirmed') {
                $mail = self::mail("Your order {$no} is confirmed", 'Your order is confirmed',
                    ["{$hi} order {$no} is confirmed. We are packing it for you."],
                    self::orderRows($o), 'View your order', self::orderUrl($o));
                self::toCustomer($o, $mail, "HH Fabrics: your order {$no} is confirmed.");
            }

            if ($to === 'shipped') {
                $s = DB::table('shipments')->where('order_id', $o->id)->latest('id')->first();
                $rows = [];
                if ($s && $s->courier) $rows['Courier'] = $s->courier;
                if ($s && $s->tracking_number) $rows['Tracking number'] = $s->tracking_number;
                $days = self::setting('delivery.' . ($o->delivery_method === 'express' ? 'express' : 'standard') . '_days');
                $lines = ["{$hi} order {$no} has been handed to the courier."];
                if ($days !== '') $lines[] = "Expected in {$days} working days.";
                $hasUrl = $s && $s->tracking_url;
                $mail = self::mail("Your order {$no} is on its way", 'Your order has shipped', $lines, $rows,
                    $hasUrl ? 'Track your parcel' : 'View your order', $hasUrl ? $s->tracking_url : self::orderUrl($o));
                self::toCustomer($o, $mail, "HH Fabrics: order {$no} has shipped." . ($s && $s->tracking_number ? " Tracking: {$s->tracking_number}" : ''));
            }

            if ($to === 'delivered') {
                $days = Shop::returnWindow();
                $mail = self::mail("Your order {$no} was delivered", 'Your order has been delivered',
                    ["{$hi} order {$no} has been delivered. We hope you enjoy the fabric.",
                     "If something is not right, you can request an exchange or return within {$days} days of delivery. The fabric must be uncut and unopened."],
                    [], 'View your order', self::orderUrl($o));
                self::toCustomer($o, $mail, "HH Fabrics: order {$no} was delivered.");
            }

            if ($to === 'cancelled') {
                $lines = ["{$hi} order {$no} was cancelled."];
                if ($o->cancel_reason) $lines[] = 'Reason: ' . $o->cancel_reason;
                if ($o->payment_method !== 'cod' && $o->payment_status === 'paid') {
                    $lines[] = 'You already paid for this order. We will contact you about your refund.';
                }
                $mail = self::mail("Your order {$no} was cancelled", 'Your order was cancelled', $lines, [], 'View your order', self::orderUrl($o));
                self::toCustomer($o, $mail, "HH Fabrics: order {$no} was cancelled.");
            }
        });
    }

    public static function orderPayment(Order $order): void
    {
        $id = $order->id;
        $to = (string) $order->payment_status;
        if (! in_array($to, ['awaiting_verification', 'paid', 'failed'], true)) return;

        self::defer(function () use ($id, $to) {
            $o = Order::find($id);
            if (! $o) return;
            $no = $o->order_number;
            $hi = "Hi {$o->customer_name},";
            $method = self::METHOD[$o->payment_method] ?? $o->payment_method;

            if ($to === 'awaiting_verification' && self::ruleOn('proof')) {
                self::send(self::storeEmail(), self::mail(
                    "Payment proof uploaded for {$no}", 'Payment proof to verify',
                    ["{$o->customer_name} uploaded a payment proof for order {$no}.", 'Check the transfer in your bank or wallet app before verifying.'],
                    ['Method' => $method, 'Order total' => self::money($o->total)], 'Open in admin', self::adminUrl($o)
                ));
            }

            if ($to === 'paid' && $o->payment_method !== 'cod') {
                $mail = self::mail("Payment received for order {$no}", 'Payment received',
                    ["{$hi} we have verified your payment of " . self::money($o->total) . " for order {$no}. Thank you."],
                    [], 'View your order', self::orderUrl($o));
                self::toCustomer($o, $mail, "HH Fabrics: we received your payment for order {$no}.");
            }

            if ($to === 'failed') {
                $note = (string) DB::table('payments')->where('order_id', $o->id)->latest('id')->value('notes');
                $lines = ["{$hi} we could not verify the payment for order {$no}."];
                if ($note !== '') $lines[] = 'Reason: ' . $note;
                $lines[] = 'Please upload a clear proof of payment again from your order page.';
                $mail = self::mail("We could not verify your payment for {$no}", 'Payment could not be verified', $lines, [], 'Upload proof again', self::orderUrl($o));
                self::toCustomer($o, $mail, "HH Fabrics: we could not verify the payment for order {$no}. Please check your email.");
            }
        });
    }

    // ---------- returns ----------
    public static function returnRequested(ReturnRequest $req): void
    {
        $id = $req->id;
        self::defer(function () use ($id) {
            $r = ReturnRequest::find($id);
            $o = $r ? Order::find($r->order_id) : null;
            if (! $r || ! $o) return;
            $no = $o->order_number;
            $type = (string) $r->type;

            if (self::ruleOn('returnReq')) {
                $why = 'Reason: ' . $r->reason . ($r->details ? '. ' . Str::limit((string) $r->details, 400) : '');
                self::send(self::storeEmail(), self::mail(
                    "New {$type} request for {$no}", 'New return or exchange request',
                    ["{$o->customer_name}, {$o->customer_phone}.", $why],
                    ['Order' => $no, 'Type' => ucfirst($type)], 'Open the order', self::adminUrl($o)
                ));
            }

            $mail = self::mail("We received your {$type} request for {$no}", 'We received your request',
                ["Hi {$o->customer_name}, we received your {$type} request for order {$no}. We will review it and contact you soon."],
                [], 'View your order', self::orderUrl($o));
            self::toCustomer($o, $mail, "HH Fabrics: we received your {$type} request for order {$no}.");
        });
    }

    public static function returnDecided(ReturnRequest $req): void
    {
        $id = $req->id;
        $status = (string) $req->status;
        if (! in_array($status, ['approved', 'rejected', 'completed'], true)) return;

        self::defer(function () use ($id, $status) {
            $r = ReturnRequest::find($id);
            $o = $r ? Order::find($r->order_id) : null;
            if (! $r || ! $o) return;
            $no = $o->order_number;
            $type = (string) $r->type;
            $hi = "Hi {$o->customer_name},";
            $note = $r->getAttribute('admin_note') ?? $r->getAttribute('decision_note');

            if ($status === 'approved') {
                $subject = "Your {$type} request for {$no} is approved";
                $lines = ["{$hi} your {$type} request for order {$no} is approved. We will contact you with the next steps."];
            }
            if ($status === 'rejected') {
                $subject = "Your {$type} request for {$no} could not be approved";
                $lines = ["{$hi} we could not approve your {$type} request for order {$no}."];
                if ($note) $lines[] = 'Reason: ' . $note;
                $lines[] = 'If you have questions, please reply to this email or message us on WhatsApp.';
            }
            if ($status === 'completed') {
                $subject = "Your {$type} for {$no} is completed";
                $lines = ["{$hi} your {$type} for order {$no} is completed. Thank you for your patience."];
            }
            $mail = self::mail($subject, 'Update on your request', $lines, [], 'View your order', self::orderUrl($o));
            self::toCustomer($o, $mail, "HH Fabrics: update on your {$type} request for order {$no}.");
        });
    }

    // ---------- in-app bell ----------
    /** Website ke bell icon ke liye notification (email/WhatsApp ke saath-saath). Fail ho to kaam nahi rukta. */
    private static function bell(Order $o, string $text): void
    {
        try {
            $body = trim((string) preg_replace('/^HH Fabrics:\s*/i', '', $text));
            $lower = strtolower($text);
            $type = str_contains($lower, 'payment') ? 'payment'
                : ((str_contains($lower, 'return') || str_contains($lower, 'exchange')) ? 'return' : 'order');
            $title = match ($type) { 'payment' => 'Payment update', 'return' => 'Return update', default => 'Order update' };
            DB::table('customer_notifications')->insert([
                'user_id' => $o->user_id, 'phone' => $o->customer_phone, 'type' => $type,
                'title' => $title . ' - ' . $o->order_number, 'body' => $body,
                'link' => $o->user_id ? '/account/orders/' . $o->order_number : '/track-order',
                'ref' => $o->order_number, 'created_at' => now(),
            ]);
        } catch (\Throwable $e) {
            Log::warning('Bell notification skipped: ' . $e->getMessage());
        }
    }

    /** Admin ne contact message ka jawab diya: bell + email + WhatsApp. */
    public static function contactReplied(ContactMessage $m): void
    {
        $id = $m->id;
        self::defer(function () use ($id) {
            $x = ContactMessage::find($id);
            if (! $x || ! $x->getAttribute('reply')) return;
            $ref = $x->reference ?: ('MSG-' . $x->id);
            $reply = (string) $x->getAttribute('reply');

            DB::table('customer_notifications')->insert([
                'user_id' => $x->user_id, 'phone' => $x->phone, 'type' => 'message',
                'title' => 'We replied to your message', 'body' => $reply,
                'link' => '/notifications', 'ref' => $ref,
                'meta' => json_encode(['yourMessage' => Str::limit((string) $x->message, 300)]),
                'created_at' => now(),
            ]);

            self::send($x->email, self::mail(
                'We replied to your message', 'We replied to your message',
                ["Hi {$x->name}, thank you for contacting us.", 'Our reply:', $reply],
                ['Your reference' => $ref], 'View on website', self::link('/notifications')
            ));
            if ($x->phone) WhatsApp::send($x->phone, "HH Fabrics: we replied to your message ({$ref}).\n" . Str::limit($reply, 500));
        });
    }

    // ---------- forms ----------
    public static function inbox(Model $m): void
    {
        $model = $m::class;
        $id = $m->getKey();
        self::defer(function () use ($model, $id) {
            if (! self::ruleOn('message')) return;
            $x = $model::find($id);
            if (! $x) return;

            if ($x instanceof ContactMessage) {
                $subject = 'New message from ' . $x->name . ($x->subject ? ': ' . Str::limit((string) $x->subject, 60) : '');
                $rows = array_filter(['Name' => $x->name, 'Email' => $x->email, 'Phone' => $x->phone]);
                $lines = [Str::limit((string) $x->message, 700)];
                $heading = 'New contact message';
            } elseif ($x instanceof SwatchRequest) {
                $subject = 'New swatch request from ' . $x->name;
                $rows = array_filter(['Name' => $x->name, 'Phone' => $x->phone, 'City' => $x->city, 'Address' => $x->address_line]);
                $lines = ['Fabrics: ' . Str::limit((string) $x->requested_items, 700)];
                $heading = 'New swatch request';
            } elseif ($x instanceof WholesaleInquiry) {
                $subject = 'New wholesale enquiry: ' . $x->business_name;
                $rows = array_filter([
                    'Business' => $x->business_name, 'Contact' => $x->contact_name, 'Phone' => $x->phone, 'Email' => $x->email,
                    'City' => $x->city, 'Suits per month' => $x->expected_monthly_suits,
                ]);
                $lines = $x->message ? [Str::limit((string) $x->message, 700)] : [];
                $heading = 'New wholesale enquiry';
            } else {
                return;
            }
            self::send(self::storeEmail(), self::mail($subject, $heading, $lines, array_map('strval', $rows), 'Open admin', self::link('/admin/messages')));
        });
    }

    // ---------- stock ----------
    public static function lowStock(int $variantId): void
    {
        self::defer(function () use ($variantId) {
            if (! self::ruleOn('lowStock')) return;
            $threshold = Shop::int('stock.low_threshold', 5);
            $total = (int) VariantStock::where('variant_id', $variantId)->sum('quantity_suits');
            if ($total > $threshold) return;   // transfer jaisi ghalat alarm se bachao

            $v = ProductVariant::with(['product', 'color'])->find($variantId);
            if (! $v) return;
            $name = ($v->product?->name ?? 'Fabric') . ', ' . ($v->color?->name ?? '');
            self::send(self::storeEmail(), self::mail(
                'Low stock: ' . $name, 'Stock is running low',
                ["{$name} has {$total} suit(s) left (alert limit: {$threshold})."],
                ['SKU' => (string) $v->sku, 'Suits left' => (string) $total], 'Open inventory', self::link('/admin/inventory')
            ));
        });
    }

    // ---------- email verification ----------
    public static function emailVerification(User $u, string $url, int $minutes): void
    {
        $valid = $minutes >= 120 ? intdiv($minutes, 60) . ' hours' : $minutes . ' minutes';
        self::send($u->email, self::mail(
            'Verify your email address', 'Verify your email',
            [
                "Hi {$u->name}, please confirm your email address for your HH Fabrics account.",
                "This link works for {$valid}. If you did not create this account, you can ignore this email.",
            ],
            [], 'Verify my email', $url
        ));
    }
}
